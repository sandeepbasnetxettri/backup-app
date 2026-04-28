<?php
include_once __DIR__ . '/../includes/auth.php';
include_once __DIR__ . '/../includes/product_functions.php';

header('Content-Type: application/json');

if (!isAdmin()) {
    http_response_code(403);
    echo json_encode(['error' => 'Forbidden']);
    exit();
}

$id = $_GET['id'] ?? null;

if ($id && deleteProduct($id)) {
    echo json_encode(['success' => true]);
} else {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid product ID or delete failed']);
}
