-- =============================================
-- Mars Music Hub - WAMPServer / MySQL Database
-- Multi-band edition
-- =============================================
-- HOW TO IMPORT (two clicks):
--   1. Start WAMPServer, then open http://localhost/phpmyadmin
--   2. Click the "Import" tab, choose THIS file, click "Go"
--
-- That is all. The database, all tables, the default admin account,
-- the safety rules (triggers), the first band (Mars Music Hub) and a
-- small sample lineup are created for you.
--
-- Already have the old single-band database? Import
-- migration_multi_band.sql instead to keep your existing bookings,
-- gigs and photos. That migration moves old rows to band id 1.
--
-- DEFAULT ADMIN LOGIN (change it after your first login):
--   Email:    admin@marsmusichub.com
--   Password: MarsAdmin123!
--
-- The password is stored as a PHP password_hash (bcrypt) value.
-- To create a different admin password, see README.md.
-- =============================================

CREATE DATABASE IF NOT EXISTS `mars_music_hub`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `mars_music_hub`;

-- Drop in child-first order so re-importing this file is safe.
DROP TRIGGER IF EXISTS `trg_bookings_before_insert`;
DROP TRIGGER IF EXISTS `trg_bookings_before_update`;
DROP TABLE IF EXISTS `gallery_photos`;
DROP TABLE IF EXISTS `gigs`;
DROP TABLE IF EXISTS `bookings`;
DROP TABLE IF EXISTS `bands`;
DROP TABLE IF EXISTS `admins`;

-- -------------------------------------------------
-- 1. Admin accounts (login for admin.html)
-- -------------------------------------------------
CREATE TABLE `admins` (
  `id`           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email`        VARCHAR(190) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default admin: admin@marsmusichub.com / MarsAdmin123!
INSERT INTO `admins` (`email`, `password_hash`) VALUES
('admin@marsmusichub.com', '$2y$10$Xj1EvHsLfq5kHVa6BOPQSOe8iODGgVMPO7Pthh6BDCjFIc7uWtX3S');

-- -------------------------------------------------
-- 2. Bands
--    The hub can promote more than one act. Every gig,
--    photo and booking request belongs to exactly one band.
-- -------------------------------------------------
CREATE TABLE `bands` (
  `id`               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`             VARCHAR(120) NOT NULL,
  `slug`             VARCHAR(120) NOT NULL,
  `genre`            VARCHAR(120) NOT NULL DEFAULT '',
  `short_description` VARCHAR(500) NOT NULL DEFAULT '',
  `bio`              VARCHAR(2000) NOT NULL DEFAULT '',
  `image_path`       VARCHAR(255) NOT NULL DEFAULT '',
  `contact_email`    VARCHAR(190) NOT NULL DEFAULT '',
  `contact_phone`    VARCHAR(30)  NOT NULL DEFAULT '',
  `location`         VARCHAR(120) NOT NULL DEFAULT '',
  `instagram_url`    VARCHAR(500) NOT NULL DEFAULT '',
  `facebook_url`     VARCHAR(500) NOT NULL DEFAULT '',
  `youtube_url`      VARCHAR(500) NOT NULL DEFAULT '',
  `is_active`        TINYINT(1) NOT NULL DEFAULT 1,
  `created_at`       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_band_slug` (`slug`),
  KEY `idx_bands_active` (`is_active`, `name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- The original site becomes the first band. The other two are
-- editable examples so the multi-band navigation is visible immediately.
INSERT INTO `bands`
  (`id`, `name`, `slug`, `genre`, `short_description`, `bio`, `image_path`,
   `contact_email`, `contact_phone`, `location`,
   `instagram_url`, `facebook_url`, `youtube_url`, `is_active`)
VALUES
  (1, 'Mars Music Hub', 'mars-music-hub', 'Roots reggae + groove',
   'The house band of the hub. Deep bass, bright guitar, and a chorus that pulls the whole room in.',
   'Mars Music Hub grew out of late-night sessions in Mars, PA. The lineup plays roots reggae, rocksteady and soulful originals with a live steppers groove. Expect warm harmonies, a rhythm section that locks in hard, and a set built around the crowd in front of them.',
   '', 'bookings@marsmusichub.com', '+1 (555) 014-MARS', 'Mars, PA, USA',
   'https://instagram.com/', 'https://facebook.com/', 'https://youtube.com/', 1),
  (2, 'Dub Side Collective', 'dub-side-collective', 'Dub + version excursions',
   'Echo-heavy instrumentals, tape-delay dubs and a bass bin that does the talking.',
   'Dub Side Collective is the late-night side of the hub: stripped-back rhythms, wandering melodies and plenty of space between the notes. Their sets move from spacious roots dub to bigger, driving versions when the floor is ready.',
   '', 'bookings@marsmusichub.com', '+1 (555) 014-DUBS', 'Mars, PA, USA',
   'https://instagram.com/', '', 'https://youtube.com/', 1),
  (3, 'Golden Hour Riddim', 'golden-hour-riddim', 'Reggae fusion + sunny soul',
   'Sunset-ready reggae fusion with bright keys, soft horns and hooks that stick.',
   'Golden Hour Riddim brings a warmer, brighter shade to the roster. Think reggae Pocket grooves crossed with soul, a little soca bounce and harmonies made for outdoor stages, weddings and long summer nights.',
   '', 'bookings@marsmusichub.com', '+1 (555) 014-SUNS', 'Mars, PA, USA',
   'https://instagram.com/', 'https://facebook.com/', '', 1);

-- -------------------------------------------------
-- 3. Booking requests
--    A request is ALWAYS pending when first created.
--    Only an admin can change it to confirmed/declined.
--    A confirmed date blocks that date for THAT BAND ONLY.
-- -------------------------------------------------
CREATE TABLE `bookings` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `created_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `band_id`       INT UNSIGNED NOT NULL DEFAULT 1,
  `name`          VARCHAR(100) NOT NULL,
  `email`         VARCHAR(200) NOT NULL,
  `phone`         VARCHAR(30)  NOT NULL,
  `event_date`    DATE NOT NULL,
  `event_type`    VARCHAR(60)  NOT NULL,
  `venue`         VARCHAR(200) NOT NULL,
  `message`       VARCHAR(1000) NOT NULL DEFAULT '',
  `status`        ENUM('pending','confirmed','declined') NOT NULL DEFAULT 'pending',

  -- Maintained by the triggers below. Only CONFIRMED requests occupy a
  -- date. The UNIQUE key makes date conflicts impossible, even if two
  -- admins confirm at exactly the same moment.
  `confirmed_key` VARCHAR(120) DEFAULT NULL,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_confirmed_band_date` (`confirmed_key`),
  KEY `idx_bookings_status_date` (`status`, `event_date`),
  KEY `idx_bookings_band_date` (`band_id`, `event_date`),
  KEY `idx_bookings_email_created` (`email`, `created_at`),
  KEY `idx_bookings_created` (`created_at`),
  CONSTRAINT `fk_bookings_band`
    FOREIGN KEY (`band_id`) REFERENCES `bands` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------
-- 4. Gigs (public read, admin write)
-- -------------------------------------------------
CREATE TABLE `gigs` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `band_id`    INT UNSIGNED NOT NULL DEFAULT 1,
  `title`      VARCHAR(120) NOT NULL,
  `gig_date`   DATE NOT NULL,
  `venue`      VARCHAR(200) NOT NULL,
  `city`       VARCHAR(120) NOT NULL DEFAULT '',
  `start_time` TIME NULL DEFAULT NULL,
  `ticket_url` VARCHAR(500) NOT NULL DEFAULT '',
  `map_url`    VARCHAR(500) NOT NULL DEFAULT '',
  `notes`      VARCHAR(500) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `idx_gigs_date` (`gig_date`),
  KEY `idx_gigs_band_date` (`band_id`, `gig_date`),
  CONSTRAINT `fk_gigs_band`
    FOREIGN KEY (`band_id`) REFERENCES `bands` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One sample gig per band so the multi-band pages are not empty after import.
INSERT INTO `gigs` (`band_id`, `title`, `gig_date`, `venue`, `city`, `start_time`, `ticket_url`, `map_url`, `notes`) VALUES
(1, 'Mars Music Hub Live', DATE_ADD(CURDATE(), INTERVAL 14 DAY), 'The Red Room', 'Mars, PA', '20:00:00', '', 'https://maps.google.com/?q=The+Red+Room+Mars+PA', 'Doors at 7:30 PM. Come early for the best spot!'),
(2, 'Dub Side Collective — Version Night', DATE_ADD(CURDATE(), INTERVAL 21 DAY), 'The Basement', 'Mars, PA', '21:00:00', '', 'https://maps.google.com/?q=Mars+PA', 'Late set. Bring your dancing shoes.'),
(3, 'Golden Hour Riddim — Sunset Session', DATE_ADD(CURDATE(), INTERVAL 28 DAY), 'Riverside Pavilion', 'Mars, PA', '18:30:00', '', 'https://maps.google.com/?q=Riverside+Pavilion+Mars+PA', 'Outdoor show. All ages.');

-- -------------------------------------------------
-- 5. Gallery photos (files live in uploads/gallery)
-- -------------------------------------------------
CREATE TABLE `gallery_photos` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `band_id`    INT UNSIGNED NOT NULL DEFAULT 1,
  `image_path` VARCHAR(255) NOT NULL,
  `caption`    VARCHAR(150) NOT NULL DEFAULT '',
  `uploaded_by` INT UNSIGNED NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_gallery_created` (`created_at`),
  KEY `idx_gallery_band` (`band_id`, `created_at`),
  CONSTRAINT `fk_gallery_band`
    FOREIGN KEY (`band_id`) REFERENCES `bands` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------
-- 6. Database-level safety rules (triggers)
--    These run even if somebody bypasses the website and
--    writes to the table directly in phpMyAdmin.
-- -------------------------------------------------
DELIMITER $$

DROP TRIGGER IF EXISTS `trg_bookings_before_insert`$$
CREATE TRIGGER `trg_bookings_before_insert`
BEFORE INSERT ON `bookings`
FOR EACH ROW
BEGIN
  -- Visitors can only ever create pending requests.
  SET NEW.`status` = 'pending';
  SET NEW.`confirmed_key` = NULL;

  IF NEW.`band_id` IS NULL OR NEW.`band_id` <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Please choose a band';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM `bands` WHERE `id` = NEW.`band_id`) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Please choose a valid band';
  END IF;

  IF NEW.`event_date` < CURDATE() THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Event date cannot be in the past';
  END IF;

  IF EXISTS (
    SELECT 1 FROM `bookings` b
    WHERE b.`status` = 'confirmed'
      AND b.`band_id` = NEW.`band_id`
      AND b.`event_date` = NEW.`event_date`
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'That date is already confirmed for this band';
  END IF;

  IF (
    SELECT COUNT(*) FROM `bookings` b
    WHERE b.`email` = NEW.`email` AND b.`status` = 'pending'
  ) >= 3 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'You already have 3 pending booking requests with this email';
  END IF;

  IF (
    SELECT COUNT(*) FROM `bookings` b
    WHERE b.`email` = NEW.`email`
      AND b.`created_at` >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
  ) >= 5 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Too many booking requests from this email in the last 24 hours';
  END IF;
END$$

DROP TRIGGER IF EXISTS `trg_bookings_before_update`$$
CREATE TRIGGER `trg_bookings_before_update`
BEFORE UPDATE ON `bookings`
FOR EACH ROW
BEGIN
  IF NEW.`band_id` IS NULL OR NEW.`band_id` <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Please choose a band';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM `bands` WHERE `id` = NEW.`band_id`) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Please choose a valid band';
  END IF;

  -- The key is NULL unless the request is confirmed, so pending and
  -- declined requests never occupy a date.
  SET NEW.`confirmed_key` = CASE
    WHEN NEW.`status` = 'confirmed'
      THEN CONCAT(NEW.`band_id`, '|', DATE_FORMAT(NEW.`event_date`, '%Y-%m-%d'))
    ELSE NULL
  END;

  IF NEW.`status` = 'confirmed' AND NEW.`event_date` < CURDATE() THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A past date cannot be confirmed';
  END IF;

  IF NEW.`status` = 'confirmed' AND EXISTS (
    SELECT 1 FROM `bookings` b
    WHERE b.`status` = 'confirmed'
      AND b.`band_id` = NEW.`band_id`
      AND b.`event_date` = NEW.`event_date`
      AND b.`id` <> NEW.`id`
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'That date is already confirmed for this band';
  END IF;
END$$

DELIMITER ;

-- Done. Open admin.html and log in with the default admin above.
