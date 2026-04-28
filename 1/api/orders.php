<?php
include_once __DIR__ . '/../includes/auth.php';
include_once __DIR__ . '/../includes/portal_functions.php';

header('Content-Type: application/json');

if (!isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

$user_id = $_SESSION['user_id'];
$role = $_SESSION['user_role'] ?? 'user';

// If admin, they can see all orders or specific user orders if provided
if ($role === 'admin') {
    $orders = getOrders();
} else {
    $orders = getOrders($user_id);
}

echo json_encode($orders);
