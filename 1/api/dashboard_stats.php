<?php
include_once __DIR__ . '/../includes/auth.php';
include_once __DIR__ . '/../includes/portal_functions.php';

header('Content-Type: application/json');

if (!isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

$role = $_SESSION['user_role'] ?? 'user';
$stats = ($role === 'admin') ? getAnalyticsStats() : null;

echo json_encode([
    'role' => $role,
    'stats' => $stats
]);
