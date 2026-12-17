<?php
// =============================================
// Mars Music Hub - Booking requests API
// Public: read confirmed dates, INSERT a pending request.
// Admin:  list all requests, confirm / decline / delete.
// A confirmed date blocks that date for ONE BAND only.
// =============================================

declare(strict_types=1);

require __DIR__ . '/_helpers.php';
require __DIR__ . '/db.php';

$method = method();
$data = $method === 'POST' ? body_json() : $_GET;
$action = str_input($data, 'action', 60);

// ---------- Public: dates that are already confirmed ----------
// With ?band=slug the answer is band-specific. With no band parameter,
// legacy callers receive the old global list (single-band behaviour).
if ($action === 'confirmed_dates' && $method === 'GET') {
    try {
        $where = "WHERE status = 'confirmed' AND event_date >= CURDATE()";
        $params = [];
        $ref = band_ref($data);
        if ($ref !== '') {
            $band = find_band($ref, true);
            if (!$band) {
                send_json(['ok' => true, 'dates' => []]);
            }
            $where .= ' AND band_id = ?';
            $params[] = (int)$band['id'];
        }
        $stmt = db()->prepare(
            "SELECT DISTINCT DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date
             FROM bookings
             {$where}
             ORDER BY event_date ASC"
        );
        $stmt->execute($params);
        send_json(['ok' => true, 'dates' => $stmt->fetchAll(PDO::FETCH_COLUMN)]);
    } catch (PDOException $e) {
        json_error('Could not load unavailable dates. ' . db_error_message($e), 500);
    }
}

// ---------- Admin: all requests ----------
if ($action === 'list' && $method === 'GET') {
    require_admin();
    try {
        $where = '';
        $params = [];
        $ref = band_ref($data);
        if ($ref !== '') {
            $band = find_band($ref, false);
            if (!$band) json_error('Band not found.', 404);
            $where = ' WHERE k.band_id = ?';
            $params[] = (int)$band['id'];
        }
        $stmt = db()->prepare(
            "SELECT k.id, k.created_at, k.band_id, b.name AS band_name, b.slug AS band_slug,
                    k.name, k.email, k.phone,
                    DATE_FORMAT(k.event_date, '%Y-%m-%d') AS event_date,
                    k.event_type, k.venue, k.message, k.status
             FROM bookings k
             INNER JOIN bands b ON b.id = k.band_id
             {$where}
             ORDER BY k.created_at DESC, k.id DESC
             LIMIT 300"
        );
        $stmt->execute($params);
        send_json(['ok' => true, 'bookings' => $stmt->fetchAll()]);
    } catch (PDOException $e) {
        json_error('Could not load bookings. ' . db_error_message($e), 500);
    }
}

// ---------- Public: create a pending request ----------
if ($action === 'create' && $method === 'POST') {
    verify_csrf($data);

    $resolved = resolve_public_band(band_ref($data));
    if (!$resolved) json_error('Please choose a valid band.', 400);
    $bandId = $resolved[0];

    $name      = str_input($data, 'name', 100);
    $email     = strtolower(str_input($data, 'email', 200));
    $phone     = str_input($data, 'phone', 30);
    $date      = str_input($data, 'event_date', 10);
    $eventType = str_input($data, 'event_type', 60);
    $venue     = str_input($data, 'venue', 200);
    $message   = str_input($data, 'message', 1000);

    if (strlen($name) < 2) json_error('Please enter your full name.', 400);
    if (!valid_email($email)) json_error('Please enter a valid email address.', 400);
    if (!valid_phone($phone)) json_error('Please enter a valid phone number.', 400);
    if (!valid_date($date)) json_error('Please select a valid event date.', 400);
    if ($date < date('Y-m-d')) json_error('That event date is in the past.', 400);
    if ($eventType === '') json_error('Please select an event type.', 400);
    if (strlen($venue) < 2) json_error('Please enter the venue.', 400);

    // Server-side guard: a date confirmed for THIS band cannot be requested again.
    // The client checks this too, but the API must not rely on the browser.
    try {
        $blocked = db()->prepare(
            "SELECT id FROM bookings WHERE band_id = ? AND event_date = ? AND status = 'confirmed' LIMIT 1"
        );
        $blocked->execute([$bandId, $date]);
        if ($blocked->fetch()) {
            json_error('That date is already confirmed for this band. Please choose another date.', 409);
        }
    } catch (PDOException $e) {
        json_error(db_error_message($e), 500);
    }

    try {
        // status is forced to 'pending' by the DB trigger as well.
        $stmt = db()->prepare(
            "INSERT INTO bookings (band_id, name, email, phone, event_date, event_type, venue, message, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')"
        );
        $stmt->execute([$bandId, $name, $email, $phone, $date, $eventType, $venue, $message]);

        send_json([
            'ok' => true,
            'band' => $resolved[1]['name'],
            'message' => 'Your booking request was sent. It is NOT a confirmed booking yet.',
        ]);
    } catch (PDOException $e) {
        $code = ($e->errorInfo[1] ?? 0) == 1062 ? 409 : 400;
        json_error(db_error_message($e), $code);
    }
}

// ---------- Admin: confirm or decline ----------
if ($action === 'update_status' && $method === 'POST') {
    require_admin();
    verify_csrf($data);

    $id = int_input($data, 'id');
    $status = str_input($data, 'status', 20);

    if ($id <= 0) json_error('Invalid booking.', 400);
    if (!in_array($status, ['confirmed', 'declined'], true)) {
        json_error('Invalid status.', 400);
    }

    try {
        $stmt = db()->prepare("UPDATE bookings SET status = ? WHERE id = ? LIMIT 1");
        $stmt->execute([$status, $id]);
        if ($stmt->rowCount() === 0) {
            // MySQL reports 0 when the status was already the requested value.
            $check = db()->prepare('SELECT id FROM bookings WHERE id = ? LIMIT 1');
            $check->execute([$id]);
            if (!$check->fetch()) {
                json_error('The booking could not be updated. It may have already been removed.', 404);
            }
        }
        send_json(['ok' => true, 'status' => $status]);
    } catch (PDOException $e) {
        json_error(db_error_message($e), ($e->errorInfo[1] ?? 0) == 1062 ? 409 : 400);
    }
}

// ---------- Admin: delete a booking request ----------
if ($action === 'delete' && $method === 'POST') {
    require_admin();
    verify_csrf($data);

    $id = int_input($data, 'id');
    if ($id <= 0) json_error('Invalid booking.', 400);

    try {
        $stmt = db()->prepare("DELETE FROM bookings WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) {
            json_error('The booking request could not be found. It may have already been deleted.', 404);
        }
        send_json(['ok' => true, 'message' => 'Booking request deleted.']);
    } catch (PDOException $e) {
        json_error(db_error_message($e), 500);
    }
}

json_error('Unknown booking request.', 404);
