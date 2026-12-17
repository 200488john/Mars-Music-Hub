<?php
// =============================================
// Mars Music Hub - Server configuration
// =============================================
// Edit these values for your WAMPServer/MySQL setup.
// Default WAMPServer settings usually work as-is.

declare(strict_types=1);

return [
    // Database
    'db_host' => '127.0.0.1',
    'db_name' => 'mars_music_hub',
    'db_user' => 'root',
    'db_pass' => '',          // WAMPServer default is empty. Change if you set a MySQL password.
    'db_charset' => 'utf8mb4',

    // App
    'timezone' => 'UTC',

    // Uploads (relative to project root)
    'upload_dir' => __DIR__ . '/../uploads/gallery',
    'upload_url_prefix' => 'uploads/gallery',
    'max_upload_bytes' => 5 * 1024 * 1024, // 5 MB
    'allowed_image_mimes' => ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],

    // Anti-spam limits for booking requests
    'max_pending_per_email' => 3,
    'max_requests_per_email_per_24h' => 5,
];
