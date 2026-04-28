<?php
session_start();
session_unset();
session_destroy();

// Redirect or return JSON
if (isset($_GET['redirect'])) {
    header("Location: ../index.html");
} else {
    header('Content-Type: application/json');
    echo json_encode(['success' => true]);
}
exit();
