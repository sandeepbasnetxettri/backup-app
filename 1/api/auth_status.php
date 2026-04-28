<?php
include_once __DIR__ . '/../includes/auth.php';

header('Content-Type: application/json');

echo json_encode([
    'loggedIn' => isLoggedIn(),
    'isAdmin' => isAdmin(),
    'user' => $_SESSION['user'] ?? null
]);
