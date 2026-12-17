<?php
// =============================================
// Mars Music Hub - Bands API
// Public: list active bands and read one band.
// Admin:  list / create / update / safely delete bands.
// =============================================

declare(strict_types=1);

require __DIR__ . '/_helpers.php';
require __DIR__ . '/db.php';

$method = method();
$data = $method === 'POST' ? body_json() : $_GET;
$action = str_input($data, 'action', 60);

/**
 * Validate and normalise band form fields.
 */
function band_fields(array $data, bool $creating): array
{
    $name = str_input($data, 'name', 120);
    $slugRaw = str_input($data, 'slug', 120);
    $genre = str_input($data, 'genre', 120);
    $short = str_input($data, 'short_description', 500);
    $bio = str_input($data, 'bio', 2000);
    $image = safe_image_name(str_input($data, 'image_path', 255));
    $email = strtolower(str_input($data, 'contact_email', 190));
    $phone = str_input($data, 'contact_phone', 30);
    $location = str_input($data, 'location', 120);
    $instagram = str_input($data, 'instagram_url', 500);
    $facebook = str_input($data, 'facebook_url', 500);
    $youtube = str_input($data, 'youtube_url', 500);
    $active = bool_input($data, 'is_active', true);

    if (strlen($name) < 2) json_error('Please enter a band name.', 400);
    if ($email !== '' && !valid_email($email)) json_error('Please enter a valid band contact email.', 400);
    if ($phone !== '' && !valid_phone($phone)) json_error('Please enter a valid band contact phone.', 400);
    if (!valid_http_url($instagram) || !valid_http_url($facebook) || !valid_http_url($youtube)) {
        json_error('Social links must start with http:// or https://', 400);
    }
    if (str_input($data, 'image_path', 255) !== '' && $image === '') {
        json_error('Photo must be a simple filename from uploads/gallery.', 400);
    }

    $slug = $slugRaw !== '' ? strtolower($slugRaw) : make_slug($name);
    if (!valid_slug($slug)) {
        $slug = make_slug($slug !== '' ? $slug : $name);
    }

    return [
        'name' => $name,
        'slug' => $slug,
        'genre' => $genre,
        'short_description' => $short,
        'bio' => $bio,
        'image_path' => $image,
        'contact_email' => $email,
        'contact_phone' => $phone,
        'location' => $location,
        'instagram_url' => $instagram,
        'facebook_url' => $facebook,
        'youtube_url' => $youtube,
        'is_active' => $active ? 1 : 0,
    ];
}

// ---------- Public: active bands ----------
if ($action === 'list' && $method === 'GET') {
    try {
        $stmt = db()->query('SELECT * FROM bands WHERE is_active = 1 ORDER BY name ASC, id ASC');
        $bands = [];
        foreach ($stmt->fetchAll() as $row) {
            $bands[] = band_json($row);
        }
        send_json(['ok' => true, 'bands' => $bands]);
    } catch (PDOException $e) {
        json_error('Could not load bands. ' . db_error_message($e), 500);
    }
}

// ---------- Public: one band ----------
if ($action === 'detail' && $method === 'GET') {
    $ref = band_ref($data);
    $band = find_band($ref, true);
    if (!$band) json_error('Band not found.', 404);
    send_json(['ok' => true, 'band' => band_json($band)]);
}

// ---------- Admin: all bands ----------
if ($action === 'admin_list' && $method === 'GET') {
    require_admin();
    try {
        $stmt = db()->query(
            'SELECT b.*,
                    (SELECT COUNT(*) FROM gigs g WHERE g.band_id = b.id) AS gig_count,
                    (SELECT COUNT(*) FROM gallery_photos p WHERE p.band_id = b.id) AS photo_count,
                    (SELECT COUNT(*) FROM bookings k WHERE k.band_id = b.id) AS booking_count
             FROM bands b
             ORDER BY b.is_active DESC, b.name ASC, b.id ASC'
        );
        $bands = [];
        foreach ($stmt->fetchAll() as $row) {
            $item = band_json($row);
            $item['gig_count'] = (int)$row['gig_count'];
            $item['photo_count'] = (int)$row['photo_count'];
            $item['booking_count'] = (int)$row['booking_count'];
            $bands[] = $item;
        }
        send_json(['ok' => true, 'bands' => $bands]);
    } catch (PDOException $e) {
        json_error('Could not load bands. ' . db_error_message($e), 500);
    }
}

// ---------- Admin: create ----------
if ($action === 'create' && $method === 'POST') {
    require_admin();
    verify_csrf($data);
    $f = band_fields($data, true);

    try {
        $check = db()->prepare('SELECT id FROM bands WHERE slug = ? LIMIT 1');
        $check->execute([$f['slug']]);
        if ($check->fetch()) json_error('That band URL is already used. Please choose another one.', 409);

        $stmt = db()->prepare(
            'INSERT INTO bands
              (name, slug, genre, short_description, bio, image_path,
               contact_email, contact_phone, location,
               instagram_url, facebook_url, youtube_url, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $f['name'], $f['slug'], $f['genre'], $f['short_description'], $f['bio'],
            $f['image_path'], $f['contact_email'], $f['contact_phone'], $f['location'],
            $f['instagram_url'], $f['facebook_url'], $f['youtube_url'], $f['is_active'],
        ]);
        send_json(['ok' => true, 'id' => (int)db()->lastInsertId(), 'message' => 'Band added.']);
    } catch (PDOException $e) {
        json_error(db_error_message($e), ($e->errorInfo[1] ?? 0) == 1062 ? 409 : 500);
    }
}

// ---------- Admin: update ----------
if ($action === 'update' && $method === 'POST') {
    require_admin();
    verify_csrf($data);
    $id = int_input($data, 'id');
    if ($id <= 0) json_error('Invalid band.', 400);
    $f = band_fields($data, false);

    try {
        $oldStmt = db()->prepare('SELECT is_active FROM bands WHERE id = ? LIMIT 1');
        $oldStmt->execute([$id]);
        $old = $oldStmt->fetch();
        if (!$old) json_error('The band could not be found.', 404);

        $dupe = db()->prepare('SELECT id FROM bands WHERE slug = ? AND id <> ? LIMIT 1');
        $dupe->execute([$f['slug'], $id]);
        if ($dupe->fetch()) json_error('That band URL is already used. Please choose another one.', 409);

        // Never leave the site with no visible band.
        if ((int)$old['is_active'] === 1 && $f['is_active'] === 0) {
            $active = db()->query('SELECT COUNT(*) FROM bands WHERE is_active = 1')->fetchColumn();
            if ((int)$active <= 1) {
                json_error('This is the last active band. Add another band before deactivating this one.', 409);
            }
        }

        $stmt = db()->prepare(
            'UPDATE bands SET
               name = ?, slug = ?, genre = ?, short_description = ?, bio = ?, image_path = ?,
               contact_email = ?, contact_phone = ?, location = ?,
               instagram_url = ?, facebook_url = ?, youtube_url = ?, is_active = ?
             WHERE id = ? LIMIT 1'
        );
        $stmt->execute([
            $f['name'], $f['slug'], $f['genre'], $f['short_description'], $f['bio'],
            $f['image_path'], $f['contact_email'], $f['contact_phone'], $f['location'],
            $f['instagram_url'], $f['facebook_url'], $f['youtube_url'], $f['is_active'],
            $id,
        ]);
        send_json(['ok' => true, 'message' => 'Band saved.']);
    } catch (PDOException $e) {
        json_error(db_error_message($e), ($e->errorInfo[1] ?? 0) == 1062 ? 409 : 500);
    }
}

// ---------- Admin: quick activate / deactivate ----------
if ($action === 'set_active' && $method === 'POST') {
    require_admin();
    verify_csrf($data);
    $id = int_input($data, 'id');
    $active = bool_input($data, 'is_active', false);
    if ($id <= 0) json_error('Invalid band.', 400);

    try {
        $stmt = db()->prepare('SELECT is_active FROM bands WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) json_error('The band could not be found.', 404);

        if ((int)$row['is_active'] === 1 && !$active) {
            $count = db()->query('SELECT COUNT(*) FROM bands WHERE is_active = 1')->fetchColumn();
            if ((int)$count <= 1) {
                json_error('This is the last active band. Add another band first.', 409);
            }
        }

        $up = db()->prepare('UPDATE bands SET is_active = ? WHERE id = ? LIMIT 1');
        $up->execute([$active ? 1 : 0, $id]);
        send_json(['ok' => true, 'message' => $active ? 'Band activated.' : 'Band deactivated.']);
    } catch (PDOException $e) {
        json_error(db_error_message($e), 500);
    }
}

// ---------- Admin: safe delete ----------
// A band with records is NOT orphaned. Its gigs, photos and bookings are
// reassigned to another active band inside one transaction. If there is no
// other active band, deletion is refused. Deactivate is always available.
if ($action === 'delete' && $method === 'POST') {
    require_admin();
    verify_csrf($data);
    $id = int_input($data, 'id');
    if ($id <= 0) json_error('Invalid band.', 400);

    try {
        $db = db();
        $db->beginTransaction();

        $stmt = $db->prepare('SELECT id, name FROM bands WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $band = $stmt->fetch();
        if (!$band) {
            $db->rollBack();
            json_error('The band could not be found.', 404);
        }

        $fallbackStmt = $db->prepare(
            'SELECT id, name FROM bands
             WHERE is_active = 1 AND id <> ?
             ORDER BY (slug = "mars-music-hub") DESC, id ASC
             LIMIT 1'
        );
        $fallbackStmt->execute([$id]);
        $fallback = $fallbackStmt->fetch();
        if (!$fallback) {
            $db->rollBack();
            json_error('Create another active band before deleting this one. Its records need a safe home.', 409);
        }

        $counts = [];
        foreach (['gigs' => 'gigs', 'gallery_photos' => 'photos', 'bookings' => 'bookings'] as $table => $label) {
            $c = $db->prepare("SELECT COUNT(*) FROM {$table} WHERE band_id = ?");
            $c->execute([$id]);
            $counts[$label] = (int)$c->fetchColumn();
            $move = $db->prepare("UPDATE {$table} SET band_id = ? WHERE band_id = ?");
            $move->execute([(int)$fallback['id'], $id]);
        }

        $del = $db->prepare('DELETE FROM bands WHERE id = ? LIMIT 1');
        $del->execute([$id]);
        $db->commit();

        $moved = $counts['gigs'] + $counts['photos'] + $counts['bookings'];
        send_json([
            'ok' => true,
            'message' => 'Band deleted. ' . ($moved > 0
                ? $moved . ' related record(s) were moved to ' . $fallback['name'] . '.'
                : 'No related records needed moving.'),
        ]);
    } catch (PDOException $e) {
        if (isset($db) && $db->inTransaction()) $db->rollBack();
        json_error(db_error_message($e), 500);
    }
}

json_error('Unknown band request.', 404);
