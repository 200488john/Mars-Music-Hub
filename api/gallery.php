<?php
// =============================================
// Mars Music Hub - Gallery API
// Public: read photo list for active bands. Admin: upload / delete photos.
// Files are stored in uploads/gallery (NOT in the database).
// =============================================

declare(strict_types=1);

require __DIR__ . '/_helpers.php';
require __DIR__ . '/db.php';

$config = app_config();
$method = method();
$data = $method === 'POST'
    ? (!empty($_FILES) || !empty($_POST) ? $_POST : body_json())
    : $_GET;
$action = str_input($data, 'action', 60);

/**
 * Build a browser URL for a stored filename.
 */
function photo_url(string $fileName): string
{
    $cfg = app_config();
    return rtrim((string)$cfg['upload_url_prefix'], '/') . '/' . rawurlencode(basename($fileName));
}

/**
 * Shape a gallery row for JSON.
 */
function gallery_json(array $row): array
{
    return [
        'id' => (int)$row['id'],
        'band_id' => (int)$row['band_id'],
        'band_name' => (string)($row['band_name'] ?? ''),
        'band_slug' => (string)($row['band_slug'] ?? ''),
        'image_path' => (string)$row['image_path'],
        'caption' => (string)$row['caption'],
        'created_at' => (string)$row['created_at'],
        'url' => photo_url((string)$row['image_path']),
    ];
}

$selectPhotos =
    "SELECT p.id, p.band_id, b.name AS band_name, b.slug AS band_slug,
            p.image_path, p.caption, p.created_at
     FROM gallery_photos p
     INNER JOIN bands b ON b.id = p.band_id";

// ---------- Public: list ----------
if ($action === 'list' && $method === 'GET') {
    try {
        $where = ' WHERE b.is_active = 1';
        $params = [];
        $ref = band_ref($data);
        if ($ref !== '') {
            $band = find_band($ref, true);
            if (!$band) {
                send_json(['ok' => true, 'photos' => []]);
            }
            $where .= ' AND p.band_id = ?';
            $params[] = (int)$band['id'];
        }
        $stmt = db()->prepare(
            $selectPhotos . $where . ' ORDER BY p.created_at DESC, p.id DESC LIMIT 120'
        );
        $stmt->execute($params);
        $photos = [];
        foreach ($stmt->fetchAll() as $row) {
            $photos[] = gallery_json($row);
        }
        send_json(['ok' => true, 'photos' => $photos]);
    } catch (PDOException $e) {
        json_error('Could not load the gallery. ' . db_error_message($e), 500);
    }
}

// ---------- Admin: list all bands ----------
if ($action === 'admin_list' && $method === 'GET') {
    require_admin();
    try {
        $where = '';
        $params = [];
        $ref = band_ref($data);
        if ($ref !== '') {
            $band = find_band($ref, false);
            if (!$band) json_error('Band not found.', 404);
            $where = ' WHERE p.band_id = ?';
            $params[] = (int)$band['id'];
        }
        $stmt = db()->prepare(
            $selectPhotos . $where . ' ORDER BY p.created_at DESC, p.id DESC LIMIT 300'
        );
        $stmt->execute($params);
        $photos = [];
        foreach ($stmt->fetchAll() as $row) {
            $photos[] = gallery_json($row);
        }
        send_json(['ok' => true, 'photos' => $photos]);
    } catch (PDOException $e) {
        json_error('Could not load the gallery. ' . db_error_message($e), 500);
    }
}

// ---------- Admin: upload (multipart/form-data) ----------
if ($action === 'upload' && $method === 'POST') {
    require_admin();
    verify_csrf($_POST);

    $ref = band_ref($_POST);
    $band = $ref !== '' ? find_band($ref, false) : find_band('1', false);
    if (!$band) json_error('Please choose a valid band.', 400);

    if (empty($_FILES['image']) || !is_uploaded_file($_FILES['image']['tmp_name'])) {
        json_error('Please choose a photo to upload.', 400);
    }

    $file = $_FILES['image'];
    if ((int)($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
        json_error('The upload failed. Please try a smaller image.', 400);
    }
    if ((int)($file['size'] ?? 0) > (int)$config['max_upload_bytes']) {
        json_error('That file is too large. Please use an image under 5 MB.', 400);
    }

    // Real MIME check (do not trust the browser-provided type).
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string)$finfo->file($file['tmp_name']);
    $allowed = array_map('strtolower', (array)$config['allowed_image_mimes']);
    if (!in_array($mime, $allowed, true)) {
        json_error('Please upload a JPG, PNG, WebP, or GIF image.', 400);
    }

    $extMap = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];
    $ext = $extMap[$mime];
    $caption = str_input($_POST, 'caption', 150);
    $fileName = date('Ymd-His') . '-' . bin2hex(random_bytes(6)) . '.' . $ext;

    $uploadDir = rtrim((string)$config['upload_dir'], '/\\');
    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) {
        json_error('The upload folder could not be created. Check folder permissions.', 500);
    }
    $target = $uploadDir . DIRECTORY_SEPARATOR . $fileName;

    if (!move_uploaded_file($file['tmp_name'], $target)) {
        json_error('The photo could not be saved. Check folder permissions.', 500);
    }

    try {
        $stmt = db()->prepare(
            "INSERT INTO gallery_photos (band_id, image_path, caption, uploaded_by) VALUES (?, ?, ?, ?)"
        );
        $stmt->execute([
            (int)$band['id'],
            $fileName,
            $caption,
            (int)($_SESSION['admin_id'] ?? 0) ?: null,
        ]);
        send_json([
            'ok' => true,
            'id' => (int)db()->lastInsertId(),
            'band' => $band['name'],
            'url' => photo_url($fileName),
        ]);
    } catch (PDOException $e) {
        @unlink($target); // roll back the file if the DB write failed
        json_error(db_error_message($e), 500);
    }
}

// ---------- Admin: delete ----------
if ($action === 'delete' && $method === 'POST') {
    require_admin();
    verify_csrf($data);

    $id = int_input($data, 'id');
    if ($id <= 0) json_error('Invalid photo.', 400);

    try {
        $stmt = db()->prepare("SELECT image_path FROM gallery_photos WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) json_error('The photo could not be found.', 404);

        $del = db()->prepare("DELETE FROM gallery_photos WHERE id = ? LIMIT 1");
        $del->execute([$id]);

        $uploadDir = rtrim((string)$config['upload_dir'], '/\\');
        $safeName = basename((string)$row['image_path']);
        if ($safeName !== '' && $safeName !== '.' && $safeName !== '..') {
            $path = $uploadDir . DIRECTORY_SEPARATOR . $safeName;
            if (is_file($path)) @unlink($path);
        }

        send_json(['ok' => true]);
    } catch (PDOException $e) {
        json_error(db_error_message($e), 500);
    }
}

json_error('Unknown gallery request.', 404);
