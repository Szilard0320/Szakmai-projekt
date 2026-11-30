<?php
declare(strict_types=1);

session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
require_once __DIR__ . '/config.php';

function respond(array $data, int $status = 200): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function currentUser(PDO $pdo): ?array {
    if (empty($_SESSION['user_id'])) return null;
    $stmt = $pdo->prepare('SELECT id, username, balance FROM users WHERE id = ?');
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch();
    if (!$user) {
        unset($_SESSION['user_id']);
        return null;
    }
    return $user;
}

try {
    $pdo = db();
    $action = $_GET['action'] ?? '';

    if ($action === 'me' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $user = currentUser($pdo);
        respond(['success' => true, 'user' => $user]);
    }

    if ($action === 'logout' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
        }
        session_destroy();
        respond(['success' => true]);
    }

    if ($action === 'register' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = trim((string)($input['username'] ?? ''));
        $password = (string)($input['password'] ?? '');
        $confirmed = (string)($input['password2'] ?? '');
        $ageAccepted = ($input['ageAccepted'] ?? false) === true;

        if (mb_strlen($name) < 3 || mb_strlen($name) > 20) respond(['success' => false, 'message' => 'A felhasználónév 3–20 karakter hosszú legyen.'], 422);
        if (!preg_match('/^[\p{L}\p{N}_.-]+$/u', $name)) respond(['success' => false, 'message' => 'A felhasználónév csak betűt, számot, pontot, kötőjelet és alsó vonalat tartalmazhat.'], 422);
        if (strlen($password) < 6) respond(['success' => false, 'message' => 'A jelszó legalább 6 karakter legyen.'], 422);
        if ($password !== $confirmed) respond(['success' => false, 'message' => 'A két jelszó nem egyezik.'], 422);
        if (!$ageAccepted) respond(['success' => false, 'message' => 'A regisztrációhoz fogadd el a 18+ feltételt.'], 422);

        $key = mb_strtolower($name, 'UTF-8');
        $stmt = $pdo->prepare('SELECT id FROM users WHERE username_key = ?');
        $stmt->execute([$key]);
        if ($stmt->fetch()) respond(['success' => false, 'message' => 'Ez a felhasználónév már foglalt.'], 409);

        $stmt = $pdo->prepare('INSERT INTO users (username, username_key, password_hash, balance) VALUES (?, ?, ?, 10000)');
        $stmt->execute([$name, $key, password_hash($password, PASSWORD_DEFAULT)]);
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int)$pdo->lastInsertId();
        respond(['success' => true, 'user' => currentUser($pdo)]);
    }

    if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = trim((string)($input['username'] ?? ''));
        $password = (string)($input['password'] ?? '');
        $key = mb_strtolower($name, 'UTF-8');

        $stmt = $pdo->prepare('SELECT id, password_hash FROM users WHERE username_key = ?');
        $stmt->execute([$key]);
        $user = $stmt->fetch();
        if (!$user || !password_verify($password, $user['password_hash'])) {
            respond(['success' => false, 'message' => 'Hibás felhasználónév vagy jelszó.'], 401);
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int)$user['id'];
        respond(['success' => true, 'user' => currentUser($pdo)]);
    }

    respond(['success' => false, 'message' => 'Ismeretlen kérés.'], 404);
} catch (PDOException $e) {
    error_log($e->getMessage());
    respond(['success' => false, 'message' => 'Adatbázis-hiba. Ellenőrizd a config.php beállításait és importáld a db.sql fájlt.'], 500);
} catch (Throwable $e) {
    error_log($e->getMessage());
    respond(['success' => false, 'message' => 'Váratlan szerverhiba történt.'], 500);
}
