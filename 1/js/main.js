// Product Data
let products = [];

// Initialize Cart
let cart = JSON.parse(localStorage.getItem('vesture_cart')) || [];

// Header Scroll Effect
window.addEventListener('scroll', () => {
    if (header) {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
});

// Update Cart Count Badge
function updateCartCount() {
    const countEl = document.getElementById('cart-count');
    if (!countEl) return;

    const count = cart.reduce((acc, item) => acc + item.quantity, 0);
    countEl.innerText = count;

    if (count > 0) {
        countEl.classList.add('show');
    } else {
        countEl.classList.remove('show');
    }
}

// Check Auth Status (replacing PHP injection)
async function checkAuthStatus() {
    try {
        // We assume an endpoint that returns current user status
        // If it doesn't exist yet, we fallback to session cookie checks
        const response = await fetch(`${window.basePath}api/auth_status.php`);
        const data = await response.json();

        window.isLoggedIn = data.loggedIn;
        window.isAdmin = data.isAdmin;
        window.user = data.user;

        updateHeaderAuthUI();

        if (window.isLoggedIn) {
            syncCartWithDB().then(() => fetchCart());
        }
    } catch (err) {
        console.log('Auth check failed or not implemented, relying on defaults');
        // If API fails, check for a session cookie as a fallback
        window.isLoggedIn = document.cookie.includes('PHPSESSID');
        updateHeaderAuthUI();
    }
}

function updateHeaderAuthUI() {
    const navIcons = document.querySelector('.nav-icons');
    if (!navIcons) return;

    // Find the user icon or login link
    let authLink = navIcons.querySelector('a[href*="login.html"], a[href*="logout.php"]');

    if (window.isLoggedIn) {
        if (authLink) {
            authLink.href = `${window.basePath}api/logout.php?redirect=true`;
            authLink.innerHTML = 'Logout';
            authLink.className = 'nav-link';
            authLink.style.marginLeft = '1.5rem';
            authLink.style.fontSize = '0.75rem';
            authLink.style.textTransform = 'uppercase';
            authLink.style.letterSpacing = '0.1rem';
            authLink.style.border = '1px solid var(--color-primary)';
            authLink.style.padding = '0.5rem 1rem';
        }
    } else {
        if (authLink) {
            authLink.href = `${window.basePath}pages/login.html`;
            authLink.innerHTML = '<ion-icon name="person-outline"></ion-icon>';
            authLink.className = 'nav-icon';
            authLink.style = ''; // Reset custom styles
        }
    }
}

// Create Product Card
function createProductCard(product, isNew = false) {
    const imgBase = window.basePath || '';
    const imagePath = `${imgBase}${product.image.startsWith('assets/') ? '' : 'assets/'}${product.image}`;
    return `
        <div class="product-card">
            <div class="product-image">
                <img src="${imagePath}" alt="${product.name}">
                ${isNew ? '<span class="product-badge">New</span>' : ''}
                <div class="product-actions">
                    ${window.isAdmin ? `
                    <a href="${window.basePath}pages/edit_product.html?id=${product.id}" class="action-btn" title="Edit Product">
                        <ion-icon name="create-outline"></ion-icon>
                    </a>
                    ` : ""}
                    <div class="action-btn" onclick="addToWishlist(${product.id})">
                        <ion-icon name="heart-outline"></ion-icon>
                    </div>
                    <div class="action-btn" onclick="addToCart(${product.id})">
                        <ion-icon name="cart-outline"></ion-icon>
                    </div>
                    <a href="${window.basePath}pages/product.html?id=${product.id}" class="action-btn">
                        <ion-icon name="eye-outline"></ion-icon>
                    </a>
                </div>
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">Rs. ${parseFloat(product.price).toFixed(2)}</div>
            </div>
        </div>
    `;
}

// Render Featured Products
function renderFeatured() {
    if (!featuredGrid) return;
    // Show top 8 as New Arrivals
    featuredGrid.innerHTML = products.slice(0, 8).map(p => createProductCard(p, true)).join('');
}

// Sync Cart with DB
async function syncCartWithDB() {
    if (!cart.length) return;

    try {
        for (const item of cart) {
            await fetch(`${window.basePath}api/cart.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: item.id, quantity: item.quantity })
            });
        }
    } catch (err) {
        console.error('Failed to sync cart:', err);
    }
}

// Fetch Cart from DB
async function fetchCart() {
    try {
        const response = await fetch(`${window.basePath}api/cart.php`);
        const data = await response.json();
        if (!data.error) {
            // Map DB items to match our cart structure
            cart = data.map(item => ({
                id: parseInt(item.product_id),
                name: item.name,
                price: parseFloat(item.price),
                image: item.image,
                quantity: parseInt(item.quantity)
            }));
            updateLocalStorage();
            updateCartCount();
            window.dispatchEvent(new CustomEvent('cartUpdated'));
        }
    } catch (err) {
        console.error('Failed to fetch cart:', err);
    }
}

// Add to Cart Logic
window.addToCart = async function (id, productData = null) {
    const productId = parseInt(id);
    let product = productData || products.find(p => parseInt(p.id) === productId) || cart.find(p => parseInt(p.id) === productId);

    if (!product) {
        try {
            const resp = await fetch(`${window.basePath}api/products.php`);
            const allProducts = await resp.json();
            product = allProducts.find(p => parseInt(p.id) === productId);
        } catch (e) { console.error("Could not fetch products for cart adding fallback", e); }
    }

    if (!product) return;

    const existing = cart.find(item => item.id === parseInt(id));

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, id: productId, quantity: 1, price: parseFloat(product.price) });
    }

    updateLocalStorage();
    updateCartCount();
    showNotification(`${product.name} added to cart!`);

    // Sync to DB if logged in
    if (window.isLoggedIn) {
        try {
            await fetch(`${window.basePath}api/cart.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: productId, quantity: existing ? existing.quantity : 1 })
            });
        } catch (err) {
            console.error('Failed to sync item to DB:', err);
        }
    }
};

function updateLocalStorage() {
    localStorage.setItem('vesture_cart', JSON.stringify(cart));
}

function showNotification(msg) {
    const toast = document.createElement('div');
    toast.className = 'notification show';
    toast.style.transform = 'translateY(0)';
    toast.innerText = msg;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.remove('show');
        toast.style.transform = 'translateY(100px)';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

// DOM Elements
const header = document.getElementById('header');
const featuredGrid = document.getElementById('featured-products');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Ensure basePath is set
    if (typeof window.basePath === 'undefined') {
        window.basePath = './';
    }

    checkAuthStatus();
    fetchProducts();
    updateCartCount();

    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = menuToggle.querySelector('ion-icon');
            icon.setAttribute('name', navLinks.classList.contains('active') ? 'close-outline' : 'menu-outline');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                menuToggle.querySelector('ion-icon').setAttribute('name', 'menu-outline');
            });
        });
    }
});

async function fetchProducts() {
    try {
        const response = await fetch(`${window.basePath}api/products.php`);
        products = await response.json();
        if (featuredGrid) renderFeatured();
        window.dispatchEvent(new CustomEvent('productsLoaded'));
    } catch (err) {
        console.error('Failed to fetch products:', err);
    }
}
