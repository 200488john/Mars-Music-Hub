<?php
// =============================================
// Mars Music Hub - Gigs API
// Public: read gigs for active bands. Admin: add / delete gigs.
// =============================================

declare(strict_types=1);

require __DIR__ . '/_helpers.php';
require __DIR__ . '/db.php';

$method = method();
$data = $method === 'POST' ? body_json() : $_GET;
$action = str_input($data, 'action', 60);

$selectGigs =
    "SELECT g.id, g.band_id, b.name AS band_name, b.slug AS band_slug,
            DATE_FORMAT(g.gig_date, '%Y-%m-%d') AS gig_date,
            g.title, g.venue, g.city,
            TIME_FORMAT(g.start_time, '%H:%i') AS start_time,
            g.ticket_url, g.map_url, g.notes
     FROM gigs g
     INNER JOIN bands b ON b.id = g.band_id";

// ---------- Public: list ----------
if ($action === 'list' && $method === 'GET') {
    try {
        $where = ' WHERE b.is_active = 1';
        $params = [];
        $ref = band_ref($data);
        if ($ref !== '') {
            $band = find_band($ref, true);
            if (!$band) {
                send_json(['ok' => true, 'gigs' => []]);
            }
            $where .= ' AND g.band_id = ?';
            $params[] = (int)$band['id'];
        }
        $stmt = db()->prepare(
            $selectGigs . $where . ' ORDER BY g.gig_date ASC, g.start_time ASC, g.id ASC LIMIT 200'
        );
        $stmt->execute($params);
        send_json(['ok' => true, 'gigs' => $stmt->fetchAll()]);
    } catch (PDOException $e) {
        json_error('Could not load gigs. ' . db_error_message($e), 500);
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
            $where = ' WHERE g.band_id = ?';
            $params[] = (int)$band['id'];
        }
        $stmt = db()->prepare(
            $selectGigs . $where . ' ORDER BY g.gig_date ASC, g.start_time ASC, g.id ASC LIMIT 400'
        );
        $stmt->execute($params);
        send_json(['ok' => true, 'gigs' => $stmt->fetchAll()]);
    } catch (PDOException $e) {
        json_error('Could not load gigs. ' . db_error_message($e), 500);
    }
}

// ---------- Admin: add ----------
if ($action === 'create' && $method === 'POST') {
    require_admin();
    verify_csrf($data);

    $ref = band_ref($data);
    $band = $ref !== '' ? find_band($ref, false) : find_band('1', false);
    if (!$band) json_error('Please choose a valid band.', 400);

    $title     = str_input($data, 'title', 120);
    $date      = str_input($data, 'event_date', 10);
    $venue     = str_input($data, 'venue', 200);
    $city      = str_input($data, 'city', 120);
    $time      = str_input($data, 'start_time', 5);
    $mapUrl    = str_input($data, 'map_url', 500);
    $ticketUrl = str_input($data, 'ticket_url', 500);
    $notes     = str_input($data, 'notes', 500);

    if (strlen($title) < 2) json_error('Please enter a show title.', 400);
    if (!valid_date($date)) json_error('Please select a valid date.', 400);
    if (strlen($venue) < 2) json_error('Please enter a venue.', 400);
    if ($time !== '' && !valid_time($time)) json_error('Please enter a valid start time.', 400);
    if (!valid_http_url($mapUrl)) json_error('Map link must start with http:// or https://', 400);
    if (!valid_http_url($ticketUrl)) json_error('Ticket link must start with http:// or https://', 400);

    try {
        $stmt = db()->prepare(
            "INSERT INTO gigs (band_id, title, gig_date, venue, city, start_time, map_url, ticket_url, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([
            (int)$band['id'],
            $title,
            $date,
            $venue,
            $city,
            $time === '' ? null : $time,
            $mapUrl,
            $ticketUrl,
            $notes,
        ]);
        send_json(['ok' => true, 'id' => (int)db()->lastInsertId(), 'band' => $band['name']]);
    } catch (PDOException $e) {
        json_error(db_error_message($e), 500);
    }
}

// ---------- Admin: delete ----------
if ($action === 'delete' && $method === 'POST') {
    require_admin();
    verify_csrf($data);

    $id = int_input($data, 'id');
    if ($id <= 0) json_error('Invalid gig.', 400);

    try {
        $stmt = db()->prepare("DELETE FROM gigs WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        if ($stmt->rowCount() === 0) json_error('The gig could not be found.', 404);
        send_json(['ok' => true]);
    } catch (PDOException $e) {
        json_error(db_error_message($e), 500);
    }
}

json_error('Unknown gig request.', 404);
