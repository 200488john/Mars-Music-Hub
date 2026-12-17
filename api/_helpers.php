<?php
// api/_helpers.php - shared helpers for the API

declare(strict_types=1);

function send_json($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function json_error(string $message, int $status = 400): void
{
    send_json(['ok' => false, 'error' => $message], $status);
}

function method(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

function body_json(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function str_input(array $data, string $key, int $maxLen = 1000): string
{
    if (!array_key_exists($key, $data)) {
        return '';
    }
    $v = $data[$key];
    if (!is_scalar($v)) {
        return '';
    }
    $v = trim((string)$v);
    if (function_exists('mb_substr')) {
        return mb_substr($v, 0, $maxLen);
    }
    return substr($v, 0, $maxLen);
}

function int_input(array $data, string $key, int $default = 0): int
{
    if (!array_key_exists($key, $data) || !is_scalar($data[$key])) {
        return $default;
    }
    $v = trim((string)$data[$key]);
    if ($v === '' || !preg_match('/^-?\d+$/', $v)) {
        return $default;
    }
    return (int)$v;
}

function bool_input(array $data, string $key, bool $default = false): bool
{
    if (!array_key_exists($key, $data)) {
        return $default;
    }
    $v = $data[$key];
    if (is_bool($v)) {
        return $v;
    }
    if (is_scalar($v)) {
        $s = strtolower(trim((string)$v));
        return in_array($s, ['1', 'true', 'yes', 'on'], true);
    }
    return $default;
}

function valid_email(string $email): bool
{
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function valid_phone(string $phone): bool
{
    $digits = preg_replace('/\D/', '', $phone) ?? '';
    return strlen($digits) >= 7 && preg_match('/^[0-9+()\-\s.]+$/', $phone) === 1;
}

function valid_date(string $date): bool
{
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        return false;
    }
    $parts = explode('-', $date);
    return checkdate((int)$parts[1], (int)$parts[2], (int)$parts[0]);
}

function valid_time(string $time): bool
{
    return preg_match('/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/', $time) === 1;
}

function valid_http_url(string $url): bool
{
    if ($url === '') return true;
    return preg_match('/^https?:\/\//i', $url) === 1;
}

function valid_slug(string $slug): bool
{
    return preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/', $slug) === 1;
}

function make_slug(string $value): string
{
    $slug = strtolower($value);
    if (function_exists('iconv')) {
        $converted = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $slug);
        if (is_string($converted) && $converted !== '') {
            $slug = $converted;
        }
    }
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
    $slug = trim($slug, '-');
    return $slug !== '' ? substr($slug, 0, 100) : 'band-' . substr(bin2hex(random_bytes(3)), 0, 6);
}

function safe_image_name(string $value): string
{
    $value = basename(str_replace('\\', '/', trim($value)));
    if ($value === '' || $value === '.' || $value === '..') {
        return '';
    }
    if (!preg_match('/^[A-Za-z0-9._-]{1,255}$/', $value)) {
        return '';
    }
    return $value;
}

function secure_session_start(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_name('mars_admin_session');
        session_set_cookie_params([
            'httponly' => true,
            'samesite' => 'Strict',
            'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        ]);
        session_start();
    }
}

function is_admin_logged_in(): bool
{
    secure_session_start();
    return !empty($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
}

function require_admin(): void
{
    if (!is_admin_logged_in()) {
        json_error('Admin login required.', 401);
    }
}

function csrf_token(): string
{
    secure_session_start();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return (string)$_SESSION['csrf_token'];
}

function verify_csrf(array $data): void
{
    secure_session_start();
    $token = str_input($data, 'csrf_token', 200);
    $expected = $_SESSION['csrf_token'] ?? '';
    if ($token === '' || $expected === '' || !hash_equals($expected, $token)) {
        json_error('Security check failed. Please reload the page and try again.', 403);
    }
}

/**
 * Read the band selector from a request. Accepts either a numeric id or a
 * slug in `band_id`, `band` or `band_slug`. Returns '' when nothing was sent.
 */
function band_ref(array $data): string
{
    foreach (['band_id', 'band', 'band_slug'] as $key) {
        $value = str_input($data, $key, 120);
        if ($value !== '') {
            return $value;
        }
    }
    return '';
}

/**
 * Find one band by id or slug. Set $activeOnly for public requests.
 */
function find_band(string $ref, bool $activeOnly = true): ?array
{
    $ref = trim($ref);
    if ($ref === '') {
        return null;
    }

    $sql = 'SELECT * FROM bands WHERE ';
    $param = $ref;
    if (ctype_digit($ref)) {
        $sql .= 'id = ?';
        $param = (int)$ref;
    } else {
        $sql .= 'slug = ?';
    }
    if ($activeOnly) {
        $sql .= ' AND is_active = 1';
    }
    $sql .= ' LIMIT 1';

    try {
        $stmt = db()->prepare($sql);
        $stmt->execute([$param]);
        $row = $stmt->fetch();
        return $row ?: null;
    } catch (PDOException $e) {
        return null;
    }
}

/**
 * Resolve a band for a public submit. Returns [id, row] or null.
 */
function resolve_public_band(string $ref): ?array
{
    $band = find_band($ref, true);
    if ($band) {
        return [(int)$band['id'], $band];
    }

    // Legacy callers with no band selector use the first active band.
    if ($ref === '') {
        try {
            $stmt = db()->query('SELECT * FROM bands WHERE is_active = 1 ORDER BY id ASC LIMIT 1');
            $row = $stmt->fetch();
            if ($row) {
                return [(int)$row['id'], $row];
            }
        } catch (PDOException $e) {
            return null;
        }
    }
    return null;
}

/**
 * Public-safe band object for JSON. Never exposes internal-only fields.
 */
function band_json(array $band): array
{
    $cfg = app_config();
    $prefix = rtrim((string)($cfg['upload_url_prefix'] ?? 'uploads/gallery'), '/');
    $image = safe_image_name((string)($band['image_path'] ?? ''));
    return [
        'id' => (int)$band['id'],
        'name' => (string)$band['name'],
        'slug' => (string)$band['slug'],
        'genre' => (string)$band['genre'],
        'short_description' => (string)$band['short_description'],
        'bio' => (string)$band['bio'],
        'image_path' => $image,
        'image_url' => $image !== '' ? $prefix . '/' . rawurlencode($image) : '',
        'contact_email' => (string)($band['contact_email'] ?? ''),
        'contact_phone' => (string)($band['contact_phone'] ?? ''),
        'location' => (string)($band['location'] ?? ''),
        'instagram_url' => (string)($band['instagram_url'] ?? ''),
        'facebook_url' => (string)($band['facebook_url'] ?? ''),
        'youtube_url' => (string)($band['youtube_url'] ?? ''),
        'is_active' => (int)($band['is_active'] ?? 0) === 1,
    ];
}

/**
 * Turn a database exception into a short, user-safe message.
 * MySQL SIGNAL messages from our triggers appear in errorInfo[2].
 */
function db_error_message(Throwable $e): string
{
    if ($e instanceof PDOException && isset($e->errorInfo[2]) && $e->errorInfo[2] !== '') {
        $msg = (string)$e->errorInfo[2];
        if (stripos($msg, 'uniq_band_slug') !== false || stripos($msg, 'choose a band url') !== false) {
            return 'That band URL is already used. Please choose another one.';
        }
        if (stripos($msg, 'already confirmed') !== false) {
            return 'That date is already confirmed for this band. Please choose a different date.';
        }
        if (stripos($msg, '3 pending') !== false) {
            return 'You already have 3 pending booking requests with this email. Please wait for us to respond.';
        }
        if (stripos($msg, '24 hours') !== false) {
            return 'Too many booking requests from this email in the last 24 hours. Please try again later.';
        }
        if (stripos($msg, 'in the past') !== false) {
            return 'That event date is in the past. Please choose a future date.';
        }
        if (stripos($msg, 'valid band') !== false || stripos($msg, 'choose a band') !== false) {
            return 'Please choose a valid band.';
        }
        if (stripos($msg, 'Duplicate entry') !== false) {
            return 'That date is already confirmed for this band. Please choose a different date.';
        }
        return $msg;
    }
    return 'The database could not complete the request. Please try again.';
}
