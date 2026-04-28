<?php
include_once __DIR__ . '/../includes/auth.php';
include_once __DIR__ . '/../includes/product_functions.php';

header('Content-Type: application/json');

if (!isAdmin()) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Forbidden']);
    exit();
}

$id = $_POST['id'] ?? $_GET['id'] ?? null;
$name = $_POST['p-name'] ?? '';
$price = $_POST['p-price'] ?? 0;
$category = $_POST['p-category'] ?? '';
$description = $_POST['p-desc'] ?? '';
$imagePath = null;

if (isset($_FILES['p-image']) && $_FILES['p-image']['error'] == 0) {
    $targetDir = "../assets/";
    $fileName = time() . "_" . basename($_FILES["p-image"]["name"]);
    $targetFilePath = $targetDir . $fileName;
    
    if (move_uploaded_file($_FILES["p-image"]["tmp_name"], $targetFilePath)) {
        $imagePath = "assets/" . $fileName;
    }
}

if ($id && $name && $price) {
    if (updateProduct($id, $name, $price, $category, $description, $imagePath)) {
        echo json_encode(['success' => true, 'message' => 'Product updated successfully']);
    } else {
        echo json_encode(['success' => false, 'error' => 'Database error']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Missing required fields']);
}
