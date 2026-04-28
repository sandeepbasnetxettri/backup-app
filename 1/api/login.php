<?php
header('Content-Type: application/json');
require_once '../includes/auth.php';

$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($email) || empty($password)) {
    echo json_encode(['success' => false, 'error' => 'Email and password are required.']);
    exit();
}

if (loginUser($email, $password)) {
    echo json_encode([
        'success' => true,
        'message' => 'Login successful',
        'user' => [
            'name' => $_SESSION['user_name'],
            'role' => $_SESSION['user_role']
        ]
    ]);
} else {
    echo json_encode(['success' => false, 'error' => 'Invalid email or password.']);
}
?>
