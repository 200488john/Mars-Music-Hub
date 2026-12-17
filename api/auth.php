<?php
// =============================================
// Mars Music Hub - Admin authentication API
// Uses PHP sessions (stored server-side). Never exposes passwords to the browser.
// =============================================

declare(strict_types=1);

require __DIR__ . '/_helpers.php';
require __DIR__ . '/db.php';

$method = method();
$data = $method === 'POST' ? body_json() : $_GET;
$action = str_input($data, 'action', 60);

// ---------- Get CSRF token (needed before any POST) ----------
if ($action === 'csrf' && $method === 'GET') {
    send_json(['ok' => true, 'csrf_token' => csrf_token()]);
}

// ---------- Who am I? ----------
if ($action === 'me' && $method === 'GET') {
    if (!is_admin_logged_in()) {
        send_json(['ok' => true, 'logged_in' => false]);
    }
    send_json([
        'ok' => true,
        'logged_in' => true,
        'email' => (string)($_SESSION['admin_email'] ?? ''),
    ]);
}

// ---------- Login ----------
if ($action === 'login' && $method === 'POST') {
    verify_csrf($data);

    // Simple per-session throttle (stops casual password guessing).
    $now = time();
    if (empty($_SESSION['login_attempts']) || ($now - (int)($_SESSION['login_attempts_at'] ?? 0)) > 600) {
        $_SESSION['login_attempts'] = 0;
        $_SESSION['login_attempts_at'] = $now;
    }
    if ((int)$_SESSION['login_attempts'] >= 10) {
        json_error('Too many login attempts. Please wait a few minutes and try again.', 429);
    }

    $email = strtolower(str_input($data, 'email', 190));
    $password = isset($data['password']) && is_scalar($data['password']) ? (string)$data['password'] : '';

    if (!valid_email($email) || $password === '') {
        $_SESSION['login_attempts'] = (int)$_SESSION['login_attempts'] + 1;
        json_error('Please enter a valid email and password.', 400);
    }

    try {
        $stmt = db()->prepare('SELECT id, email, password_hash FROM admins WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $admin = $stmt->fetch();

        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            $_SESSION['login_attempts'] = (int)$_SESSION['login_attempts'] + 1;
            json_error('Incorrect email or password.', 401);
        }

        // Success: prevent session fixation.
        session_regenerate_id(true);
        $_SESSION['admin_logged_in'] = true;
        $_SESSION['admin_id'] = (int)$admin['id'];
        $_SESSION['admin_email'] = (string)$admin['email'];
        $_SESSION['login_attempts'] = 0;

        send_json(['ok' => true, 'email' => (string)$admin['email']]);
    } catch (PDOException $e) {
        json_error('Database error. Did you import mars_music_hub.sql into WAMPServer?', 500);
    }
}

// ---------- Logout ----------
if ($action === 'logout' && $method === 'POST') {
    verify_csrf($data);
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
    send_json(['ok' => true]);
}

json_error('Unknown authentication request.', 404);
