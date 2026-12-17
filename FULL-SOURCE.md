# Mars Music Hub - Complete Multi-Band Source Report

Canonical source: C:\wamp64\www\Mars-Music-Hub-WAMP\
Served copy: C:\wamp64\www\Mars-Music-Hub\
Open: http://localhost/Mars-Music-Hub/

Every file below is reproduced verbatim, with its exact path relative to the canonical source folder.

## File index

- mars_music_hub.sql - 12726 bytes
- migration_multi_band.sql - 11709 bytes
- README.md - 14484 bytes
- index.html - 14115 bytes
- about.html - 8874 bytes
- gallery.html - 8090 bytes
- gigs.html - 7475 bytes
- book.html - 11352 bytes
- contact.html - 13385 bytes
- admin.html - 22781 bytes
- css\styles.css - 80784 bytes
- js\config.js - 1288 bytes
- js\api.js - 7078 bytes
- js\common.js - 8031 bytes
- js\bands.js - 9822 bytes
- js\home.js - 6286 bytes
- js\gallery.js - 9203 bytes
- js\gigs.js - 9478 bytes
- js\booking.js - 12170 bytes
- js\admin.js - 39256 bytes
- api\config.php - 963 bytes
- api\db.php - 870 bytes
- api\_helpers.php - 9312 bytes
- api\auth.php - 3177 bytes
- api\bands.php - 11062 bytes
- api\bookings.php - 7178 bytes
- api\gigs.php - 4809 bytes
- api\gallery.php - 6977 bytes
- favicon.svg - 870 bytes
- uploads\gallery\.htaccess - 200 bytes
- uploads\gallery\index.html - 112 bytes

---

## mars_music_hub.sql

````sql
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
````

## migration_multi_band.sql

````sql
-- =============================================
-- Mars Music Hub - UPGRADE: single band -> multi-band
-- =============================================
-- Use this file ONLY if you already imported the older
-- mars_music_hub.sql and want to KEEP your bookings, gigs
-- and gallery photos.
--
-- HOW TO RUN:
--   1. Start WAMPServer, open http://localhost/phpmyadmin
--   2. Select the `mars_music_hub` database (click it in the left list).
--   3. Click the "SQL" tab.
--   4. Paste this whole file and click "Go".
--   5. Refresh the site. Your old records now belong to
--      "Mars Music Hub" (band id 1).
--
-- This migration is safe to run more than once.
-- New installs should import mars_music_hub.sql instead.
-- =============================================

USE `mars_music_hub`;

-- -------------------------------------------------
-- 1. Band table + the original band as id 1
-- -------------------------------------------------
CREATE TABLE IF NOT EXISTS `bands` (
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

INSERT INTO `bands`
  (`id`, `name`, `slug`, `genre`, `short_description`, `bio`,
   `contact_email`, `contact_phone`, `location`,
   `instagram_url`, `facebook_url`, `youtube_url`, `is_active`)
SELECT
  1, 'Mars Music Hub', 'mars-music-hub', 'Roots reggae + groove',
  'The house band of the hub. Deep bass, bright guitar, and a chorus that pulls the whole room in.',
  'Mars Music Hub grew out of late-night sessions in Mars, PA. The lineup plays roots reggae, rocksteady and soulful originals with a live steppers groove.',
  'bookings@marsmusichub.com', '+1 (555) 014-MARS', 'Mars, PA, USA',
  'https://instagram.com/', 'https://facebook.com/', 'https://youtube.com/', 1
WHERE NOT EXISTS (SELECT 1 FROM `bands` WHERE `id` = 1)
  AND NOT EXISTS (SELECT 1 FROM `bands` WHERE `slug` = 'mars-music-hub');

-- Two example acts so the multi-band switcher has something to show.
-- Delete or edit them from Admin at any time.
INSERT INTO `bands`
  (`name`, `slug`, `genre`, `short_description`, `bio`, `contact_email`, `location`, `is_active`)
SELECT 'Dub Side Collective', 'dub-side-collective', 'Dub + version excursions',
       'Echo-heavy instrumentals, tape-delay dubs and a bass bin that does the talking.',
       'Dub Side Collective is the late-night side of the hub: stripped-back rhythms, wandering melodies and plenty of space between the notes.',
       'bookings@marsmusichub.com', 'Mars, PA, USA', 1
WHERE NOT EXISTS (SELECT 1 FROM `bands` WHERE `slug` = 'dub-side-collective');

INSERT INTO `bands`
  (`name`, `slug`, `genre`, `short_description`, `bio`, `contact_email`, `location`, `is_active`)
SELECT 'Golden Hour Riddim', 'golden-hour-riddim', 'Reggae fusion + sunny soul',
       'Sunset-ready reggae fusion with bright keys, soft horns and hooks that stick.',
       'Golden Hour Riddim brings a warmer, brighter shade to the roster: reggae Pocket grooves crossed with soul and a little soca bounce.',
       'bookings@marsmusichub.com', 'Mars, PA, USA', 1
WHERE NOT EXISTS (SELECT 1 FROM `bands` WHERE `slug` = 'golden-hour-riddim');

-- -------------------------------------------------
-- 2. Small helper procedures for safe, repeatable ALTERs
-- -------------------------------------------------
DROP PROCEDURE IF EXISTS `mmh_add_column`;
DROP PROCEDURE IF EXISTS `mmh_drop_index`;
DROP PROCEDURE IF EXISTS `mmh_add_index`;
DROP PROCEDURE IF EXISTS `mmh_add_fk`;

DELIMITER $$

CREATE PROCEDURE `mmh_add_column`(IN p_table VARCHAR(64), IN p_column VARCHAR(64), IN p_ddl TEXT)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = p_table AND COLUMN_NAME = p_column
  ) THEN
    SET @mmh_sql = p_ddl;
    PREPARE mmh_stmt FROM @mmh_sql;
    EXECUTE mmh_stmt;
    DEALLOCATE PREPARE mmh_stmt;
  END IF;
END$$

CREATE PROCEDURE `mmh_drop_index`(IN p_table VARCHAR(64), IN p_index VARCHAR(64))
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = p_table AND INDEX_NAME = p_index
  ) THEN
    SET @mmh_sql = CONCAT('ALTER TABLE `', p_table, '` DROP INDEX `', p_index, '`');
    PREPARE mmh_stmt FROM @mmh_sql;
    EXECUTE mmh_stmt;
    DEALLOCATE PREPARE mmh_stmt;
  END IF;
END$$

CREATE PROCEDURE `mmh_add_index`(IN p_table VARCHAR(64), IN p_index VARCHAR(64), IN p_ddl TEXT)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = p_table AND INDEX_NAME = p_index
  ) THEN
    SET @mmh_sql = p_ddl;
    PREPARE mmh_stmt FROM @mmh_sql;
    EXECUTE mmh_stmt;
    DEALLOCATE PREPARE mmh_stmt;
  END IF;
END$$

CREATE PROCEDURE `mmh_add_fk`(IN p_table VARCHAR(64), IN p_name VARCHAR(64), IN p_ddl TEXT)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.TABLE_CONSTRAINTS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = p_table
      AND CONSTRAINT_NAME = p_name
      AND CONSTRAINT_TYPE = 'FOREIGN KEY'
  ) THEN
    SET @mmh_sql = p_ddl;
    PREPARE mmh_stmt FROM @mmh_sql;
    EXECUTE mmh_stmt;
    DEALLOCATE PREPARE mmh_stmt;
  END IF;
END$$

DELIMITER ;

-- -------------------------------------------------
-- 3. Add band_id to every related table
-- -------------------------------------------------
CALL mmh_add_column('bookings', 'band_id', 'ALTER TABLE `bookings` ADD COLUMN `band_id` INT UNSIGNED NOT NULL DEFAULT 1 AFTER `created_at`');
CALL mmh_add_column('gigs', 'band_id', 'ALTER TABLE `gigs` ADD COLUMN `band_id` INT UNSIGNED NOT NULL DEFAULT 1 AFTER `created_at`');
CALL mmh_add_column('gallery_photos', 'band_id', 'ALTER TABLE `gallery_photos` ADD COLUMN `band_id` INT UNSIGNED NOT NULL DEFAULT 1 AFTER `created_at`');

UPDATE `bookings` SET `band_id` = 1 WHERE `band_id` IS NULL OR `band_id` = 0;
UPDATE `gigs` SET `band_id` = 1 WHERE `band_id` IS NULL OR `band_id` = 0;
UPDATE `gallery_photos` SET `band_id` = 1 WHERE `band_id` IS NULL OR `band_id` = 0;

-- -------------------------------------------------
-- 4. Replace the old global confirmed-date rule with a per-band key
-- -------------------------------------------------
CALL mmh_drop_index('bookings', 'uniq_confirmed_booking_date');
CALL mmh_add_column('bookings', 'confirmed_key', 'ALTER TABLE `bookings` ADD COLUMN `confirmed_key` VARCHAR(120) DEFAULT NULL AFTER `status`');

-- Fill the key for any already-confirmed rows in existing data.
UPDATE `bookings`
SET `confirmed_key` = CONCAT(`band_id`, '|', DATE_FORMAT(`event_date`, '%Y-%m-%d'))
WHERE `status` = 'confirmed';

CALL mmh_add_index('bookings', 'uniq_confirmed_band_date', 'ALTER TABLE `bookings` ADD UNIQUE KEY `uniq_confirmed_band_date` (`confirmed_key`)');
CALL mmh_add_index('bookings', 'idx_bookings_band_date', 'ALTER TABLE `bookings` ADD KEY `idx_bookings_band_date` (`band_id`, `event_date`)');
CALL mmh_add_index('gigs', 'idx_gigs_band_date', 'ALTER TABLE `gigs` ADD KEY `idx_gigs_band_date` (`band_id`, `gig_date`)');
CALL mmh_add_index('gallery_photos', 'idx_gallery_band', 'ALTER TABLE `gallery_photos` ADD KEY `idx_gallery_band` (`band_id`, `created_at`)');

CALL mmh_add_fk('bookings', 'fk_bookings_band', 'ALTER TABLE `bookings` ADD CONSTRAINT `fk_bookings_band` FOREIGN KEY (`band_id`) REFERENCES `bands` (`id`) ON UPDATE CASCADE ON DELETE RESTRICT');
CALL mmh_add_fk('gigs', 'fk_gigs_band', 'ALTER TABLE `gigs` ADD CONSTRAINT `fk_gigs_band` FOREIGN KEY (`band_id`) REFERENCES `bands` (`id`) ON UPDATE CASCADE ON DELETE RESTRICT');
CALL mmh_add_fk('gallery_photos', 'fk_gallery_band', 'ALTER TABLE `gallery_photos` ADD CONSTRAINT `fk_gallery_band` FOREIGN KEY (`band_id`) REFERENCES `bands` (`id`) ON UPDATE CASCADE ON DELETE RESTRICT');

-- -------------------------------------------------
-- 5. Recreate the booking safety triggers (band-aware)
-- -------------------------------------------------
DROP TRIGGER IF EXISTS `trg_bookings_before_insert`;
DROP TRIGGER IF EXISTS `trg_bookings_before_update`;

DELIMITER $$

CREATE TRIGGER `trg_bookings_before_insert`
BEFORE INSERT ON `bookings`
FOR EACH ROW
BEGIN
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

  IF (SELECT COUNT(*) FROM `bookings` b WHERE b.`email` = NEW.`email` AND b.`status` = 'pending') >= 3 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'You already have 3 pending booking requests with this email';
  END IF;

  IF (SELECT COUNT(*) FROM `bookings` b WHERE b.`email` = NEW.`email` AND b.`created_at` >= DATE_SUB(NOW(), INTERVAL 24 HOUR)) >= 5 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Too many booking requests from this email in the last 24 hours';
  END IF;
END$$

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

DROP PROCEDURE IF EXISTS `mmh_add_column`;
DROP PROCEDURE IF EXISTS `mmh_drop_index`;
DROP PROCEDURE IF EXISTS `mmh_add_index`;
DROP PROCEDURE IF EXISTS `mmh_add_fk`;

-- Migration complete. Existing bookings/gigs/photos now show under
-- "Mars Music Hub". Use Admin -> Bands to add, edit, deactivate or
-- safely delete bands. See README.md for the deletion rule.
````

## README.md

````markdown
# Mars Music Hub — WAMPServer Edition (Multi-Band)

**Tagline:** Feel the beat. Live the music.

A complete local-music hub: Home, About the Bands, Gallery &amp; Music, Upcoming Gigs, Book a Band, Contact, and a password-protected Admin dashboard — now built for **multiple bands** with shared booking, gig and gallery tools.

**This version uses WAMPServer (Apache + PHP + MySQL) instead of Supabase.**  
You get **one SQL file to import** — nothing else to configure.

> A booking request is **NOT** a confirmed booking. Visitors can only send `pending` requests. Only an admin can confirm or decline them. A confirmed date blocks **that band only**.

---

## What is in the folder

```
Mars-Music-Hub-WAMP/
├── index.html                  Home + band roster
├── about.html                  Band profiles + full roster
├── gallery.html                Band-filtered photos + demo audio
├── gigs.html                   Band-filtered upcoming gigs + Google Maps links
├── book.html                   Band-aware booking request form
├── contact.html                Hub contact details
├── admin.html                  Password-protected admin dashboard
├── favicon.svg
├── mars_music_hub.sql          <<< IMPORT THIS FOR A FRESH INSTALL
├── migration_multi_band.sql    <<< RUN THIS ONLY IF UPGRADING AN OLDER INSTALL
├── css/
│   └── styles.css              Responsive single-theme reggae styling
├── js/
│   ├── config.js               Hub contact details + polling interval
│   ├── api.js                  Browser -> PHP API client (CSRF aware)
│   ├── common.js               Shared utilities, nav, escaping, dates
│   ├── bands.js                Band loader, ?band=slug switcher, roster/detail renderer
│   ├── home.js                 Home roster + next-show card
│   ├── gallery.js              Gallery + built-in demo audio
│   ├── gigs.js                 Gig list + filters
│   ├── booking.js              Booking form + per-band confirmed dates
│   └── admin.js                Login, live inbox, band/gig/gallery management
├── api/                        PHP backend (runs on WAMP's localhost only)
│   ├── config.php              Database settings (root / no password by default)
│   ├── db.php                  PDO connection
│   ├── _helpers.php            Sessions, CSRF, validation, band helpers
│   ├── auth.php                Login / logout / session check / CSRF
│   ├── bands.php               Public band list/detail + admin band CRUD
│   ├── bookings.php            Requests + per-band confirmed dates + actions
│   ├── gigs.php                Band-aware gig list / add / delete
│   └── gallery.php             Band-aware photo list / upload / delete
├── uploads/gallery/            Uploaded photos live here
│   └── .htaccess               Blocks PHP execution in the upload folder
└── FULL-SOURCE.md              Every source file in one document
```

No npm, no build tools, no frameworks, no packages to install.

---

## Setup guide (beginner, step by step)

### 1. Install and start WAMPServer
- Download WAMPServer (64-bit) from wampserver.com and install it.
- Start WAMP. Wait until the taskbar icon turns **green**.
- If port 80 is busy (Skype/IIS), WAMP may not turn green — see “Most likely errors” below.

### 2. Put the project in WAMP's `www` folder
- Copy this whole folder to `C:\wamp64\www\Mars-Music-Hub`
  (or `C:\wamp\www\Mars-Music-Hub` on a 32-bit install).
- The final path to the homepage should be:
  `C:\wamp64\www\Mars-Music-Hub\index.html`

> **Important:** Open the site through `http://localhost/Mars-Music-Hub/`.
> Do **not** double-click `index.html`, and do **not** use Live Server for this edition —
> the PHP API only runs on WAMP's localhost server.

### 3A. Fresh install: import the database
1. With WAMP green, open **http://localhost/phpmyadmin**
2. Click the **Import** tab at the top.
3. Click **Choose File** and select `mars_music_hub.sql` from this folder.
4. Click **Go**. You should see a green success message.

This creates:
- database `mars_music_hub`
- tables `admins`, `bands`, `bookings`, `gigs`, `gallery_photos`
- band `1` = **Mars Music Hub** plus two example acts
- one sample gig per band
- the default admin account
- database triggers that enforce the safety rules

### 3B. Upgrading an older single-band install
If you already have the old `mars_music_hub` database and want to keep its bookings/gigs/photos:

1. **Back up the database first** in phpMyAdmin → Export.
2. In phpMyAdmin, select `mars_music_hub` → **Import**.
3. Choose `migration_multi_band.sql` and click **Go**.
4. The migration adds the `bands` table, adds `band_id` to gigs/photos/bookings, backfills existing rows to band `1`, replaces the old global confirmed-date unique key with the per-band key, and recreates the triggers.
5. Copy the new `api/`, `js/`, `css/` and HTML files over the old site, then hard-refresh the browser.

> The migration is repeatable: it checks for existing columns/indexes before adding them.

### 4. Open the website
- Go to **http://localhost/Mars-Music-Hub/**
- Home, About, Gigs, Gallery, Book and Contact should load with no errors.
- If you still see the old page after copying files, press **Ctrl+F5** (hard refresh).

### 5. Log in to the Admin page
- Go to **http://localhost/Mars-Music-Hub/admin.html**
- Email: `admin@marsmusichub.com`
- Password: `MarsAdmin123!`

**Change this password before you share the site.** Two ways:

**Easiest — phpMyAdmin SQL tab:**
1. Open phpMyAdmin → select database `mars_music_hub` → **SQL** tab.
2. Paste this (replace the text with your new password) and click **Go**:
   ```sql
   UPDATE admins
   SET password_hash = 'PASTE-NEW-HASH-HERE'
   WHERE email = 'admin@marsmusichub.com';
   ```
3. To make the hash, open Windows Command Prompt and run:
   ```
   C:\wamp64\bin\php\php8.3.28\php.exe -r "echo password_hash('YourNewPassword!', PASSWORD_DEFAULT);"
   ```
   (Use the PHP version folder you have installed.)
4. Copy the printed `$2y$...` string into the SQL statement above.

**Or use the WAMP PHP console** to generate the hash, then update the row in phpMyAdmin → `admins` → Edit.

### 6. Use the admin page
- **Bands:** add, edit, deactivate or reactivate acts. The public site only shows active bands.
- **Booking requests:** new requests appear automatically every 5 seconds. Confirm, decline, or delete them.
- **Add gigs:** choose a band, fill the form. Add a Google Maps URL to show a “View map” button.
- **Upload photos:** choose a band, pick a JPG/PNG/WebP/GIF under 5 MB, add a caption, click Upload.
- Open `gallery.html` and `gigs.html` to see the public result.

#### What happens when you delete a band?
Deactivation hides a band and its public content. Hard deletion is safe:

- The band’s gigs, photos and booking requests are **reassigned in one transaction** to another active band (the hub band, `mars-music-hub`, is preferred).
- The admin message tells you how many records moved and where.
- If there is no other active band, deletion is refused so records are never orphaned.
- The last active band can never be deleted.

### 7. Optional settings
Everything you may want to change is in two files:

- `js/config.js` — hub email/phone/location, social links, `LIVE_REFRESH_MS` (default `5000`), API base.
- `api/config.php` — MySQL user/password and upload limits (WAMP default: user `root`, empty password).

Individual band contact details, bios, photos and social links come from the `bands` table in Admin — not from browser code.

### 8. Publishing online (optional)
This edition needs **PHP + MySQL**, so free static-only hosts (Netlify, Vercel) will **not** work.
Use a free PHP host instead, for example InfinityFree, AwardSpace, or 000webhost:
1. Create a hosting account with MySQL.
2. Upload all files (including the `api` and `uploads` folders) via the host's File Manager or FTP.
3. In the host's control panel create a MySQL database and user, then import `mars_music_hub.sql` via their phpMyAdmin.
4. Edit `api/config.php` with the host's database name, user, password and host.
5. Make sure `uploads/gallery` is writable (chmod 755).
6. Visit your new domain. The site works the same way online.

---

## Multi-band behaviour

- Public band selection is stored in `?band=slug` and shared across pages.
- `js/bands.js` loads `api/bands.php?action=list` and dispatches a `mars:bandchange` event.
- The Home roster and About profiles list every active band.
- Gigs and Gallery default to **all bands**, with a band filter; a `?band=slug` link starts filtered.
- The Booking form always asks which band, then loads that band’s confirmed dates.
- Confirmed-date uniqueness is stored as `confirmed_key = CONCAT(band_id, '|', event_date)` with `UNIQUE uniq_confirmed_band_date`, so two bands can play the same date but one band cannot be double-booked.
- Old rows without `band_id` are treated as band `1` (Mars Music Hub).

---

## 12 quick manual tests

1. **Homepage** opens at `http://localhost/Mars-Music-Hub/` with no console errors (F12 → Console). The roster shows three active bands and the mobile menu opens/closes.
2. **SQL import worked:** phpMyAdmin shows `admins`, `bands`, `bookings`, `gigs`, `gallery_photos` and three band rows.
3. **Admin login** works with `admin@marsmusichub.com` / `MarsAdmin123!`; a wrong password shows a clear error. Sign out, then sign back in — the CSRF token refreshes correctly.
4. **Band selection:** on Gigs or Gallery choose “Dub Side Collective”; the URL gains `?band=dub-side-collective` and only that band’s items show. Choose “All bands” to restore everything.
5. **About profiles:** open `about.html?band=golden-hour-riddim` — the band detail panel shows Golden Hour Riddim and the roster marks the current act.
6. **Booking validation:** submit an empty form — each field shows a red error and focus moves to the first bad field.
7. **Booking happy path:** submit a valid request for Mars Music Hub — the success message says it is **NOT** a confirmed booking; the row appears in Admin within ~5 seconds with status `pending`.
8. **Per-band date blocking:** confirm that request in Admin, then try to book the same date for Mars Music Hub — the form refuses it. Try the same date for Dub Side Collective — it is accepted.
9. **Race safety:** in phpMyAdmin, try to insert two `confirmed` bookings for the same band and date — the second fails on `uniq_confirmed_band_date`.
10. **Gigs + Maps:** add a gig for any band with a `https://maps.google.com/...` link in Admin, then open `gigs.html` — the card shows the band name and “View map” opens Google Maps. Delete the test gig.
11. **Gallery:** upload a photo for any band in Admin — it appears in Admin and on `gallery.html`; clicking opens the lightbox; deleting removes it from both places.
12. **Band delete safety:** add a temporary band with one gig, delete the band in Admin — the gig is reassigned to Mars Music Hub and the admin message confirms the move. Delete the moved gig afterwards.

---

## Most likely errors and fixes

| Problem | Cause | Fix |
|---|---|---|
| WAMP icon is not green | Another program uses port 80 (IIS, Skype) | WAMP tray icon → **Services** → **Stop/Start all services**, or change Apache port in `httpd.conf` (then use `http://localhost:8080/Mars-Music-Hub/`). |
| `Can't reach the site server…` | Opened the HTML directly (file://) or via Live Server | Open `http://localhost/Mars-Music-Hub/` — PHP does not run from `file://` or Live Server. |
| Login says “Security token expired” after sign out | Old JS cached in the browser | Hard-refresh (**Ctrl+F5**). The current `api.js` clears the old CSRF token on logout. |
| Login says “Incorrect email or password” | SQL not imported, or password changed | Re-import `mars_music_hub.sql`; check the `admins` table row; regenerate a hash with `password_hash()` if needed. |
| “Database error. Did you import…?” | MySQL not running or wrong credentials | Start WAMP; check `api/config.php` (`db_user` = `root`, `db_pass` = `''` by default). |
| Tables missing / “Table doesn't exist” | SQL import failed | Open phpMyAdmin → import `mars_music_hub.sql` again. It drops and recreates the tables safely. |
| Booking says “already confirmed” unexpectedly | That date is confirmed for the selected band | Choose another date or another band. Dates are per band now. |
| “This is the last active band” | You tried to deactivate/delete the only active band | Add or reactivate another band first. |
| “Create another active band first” | There is no safe fallback for a delete | Reactivate another band, then delete. |
| Photo upload fails / “folder could not be created” | `uploads/gallery` not writable | Right-click the folder → Properties → remove **Read-only**; on hosting set chmod 755. |
| Photos show broken image icons | Project moved after upload, or file deleted manually | Re-upload from Admin; paths are stored relative to `uploads/gallery`. |
| Admin booking list does not auto-update | Browser tab sleeping or session expired | Click the **Refresh** button, or sign in again. Auto-refresh is every 5 seconds while the tab is active. |
| CSS looks unstyled / old copy | Browser cache | Press **Ctrl+F5**; confirm the URL is `http://localhost/Mars-Music-Hub/`. |

---

## Safety details

- Public visitors can **only insert pending bookings**. They cannot read, edit or delete any booking.
- Admin endpoints check a server-side PHP session and a CSRF token on every change.
- Passwords are stored as bcrypt hashes (`password_hash` / `password_verify`). No plain-text passwords.
- All SQL uses prepared statements. All user text is escaped in JavaScript before display.
- Confirmed-date uniqueness, pending-request limits and past-date checks are enforced by **database triggers** and the per-band unique key.
- Uploaded files are checked with `finfo` (real MIME type), renamed randomly, and PHP execution is blocked in `uploads/gallery/.htaccess`.
- No secrets are stored in browser code. There is no `localStorage` use for important data.
- Only one fixed reggae dark theme is shipped — no theme toggle, no light theme, no browser-stored theme flag.
````

## index.html

````html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Mars Music Hub - a home for local roots, dub and reggae bands. Meet the roster, catch a gig, or book a band for your event.">
  <title>Mars Music Hub | Feel the beat. Live the music.</title>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header" id="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="index.html" aria-label="Mars Music Hub home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
            <circle cx="32" cy="32" r="22" stroke="currentColor" stroke-width="2.5"/>
            <circle cx="32" cy="32" r="5" fill="#F2C230"/>
            <path d="M10 32h10M44 32h10M32 10v10M32 44v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M16 20c6-2 10 2 16 2s10-4 16-2" stroke="#F2C230" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 38c8 4 14-2 18-2s10 6 18 2" stroke="#1F9D55" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="brand-name">MARS <span class="brand-accent">MUSIC HUB</span></span>
      </a>

      <nav class="site-nav" id="site-nav" aria-label="Primary">
        <ul class="nav-list">
          <li><a class="nav-link active" href="index.html" aria-current="page">Home</a></li>
          <li><a class="nav-link" href="about.html">About the Bands</a></li>
          <li><a class="nav-link" href="gallery.html">Gallery &amp; Music</a></li>
          <li><a class="nav-link" href="gigs.html">Upcoming Gigs</a></li>
          <li><a class="nav-link" href="contact.html">Contact</a></li>
          <li><a class="nav-link nav-link-cta" href="book.html">Book a Band</a></li>
        </ul>
      </nav>

      <button class="nav-toggle" id="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <span class="nav-toggle-bar"></span>
        <span class="nav-toggle-bar"></span>
        <span class="nav-toggle-bar"></span>
      </button>
    </div>
  </header>

  <main id="main">
    <!-- HERO -->
    <section class="hero" aria-label="Introduction">
      <div class="hero-bg" aria-hidden="true">
        <div class="hero-glow hero-glow-a"></div>
        <div class="hero-glow hero-glow-b"></div>
        <div class="hero-grid"></div>
      </div>
      <div class="container hero-layout">
        <div class="hero-copy">
          <p class="eyebrow hero-eyebrow">
            <span class="eyebrow-line" aria-hidden="true"></span>
            <span>Mars Music Hub &bull; Local live music</span>
          </p>
          <h1 class="hero-title">
            <span class="hero-title-top">FEEL THE BEAT.</span>
            <span class="hero-title-bottom">LIVE THE <span class="text-gradient">MUSIC.</span></span>
          </h1>
          <p class="hero-lead">
            One stage, a whole roster. Roots reggae, echo-heavy dub and sunset soul from the acts that call Mars Music Hub home. Pick your sound, then come feel it live.
          </p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="book.html">
              <span>Book a Band</span>
              <svg class="btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </a>
            <a class="btn btn-outline" href="#the-roster">Meet the Roster</a>
          </div>
        </div>
        <aside class="hero-panel" aria-label="Hub highlights">
          <p class="hero-panel-label">What&rsquo;s on</p>
          <div class="hero-stats">
            <div class="stat">
              <span class="stat-num" id="home-band-count">&mdash;</span>
              <span class="stat-label">Active bands</span>
            </div>
            <div class="stat">
              <span class="stat-num">3<span class="stat-accent">+</span></span>
              <span class="stat-label">Distinct sounds</span>
            </div>
            <div class="stat">
              <span class="stat-num">1</span>
              <span class="stat-label">Shared stage</span>
            </div>
          </div>
          <div class="hero-panel-note">
            <span class="hero-panel-dot" aria-hidden="true"></span>
            <p>Parties, venues, weddings and festivals &mdash; there&rsquo;s a band for the room.</p>
          </div>
        </aside>
      </div>
      <a class="hero-scroll" href="#next-show" aria-label="Scroll to next show">
        <span class="hero-scroll-line" aria-hidden="true"></span>
        <span>Scroll</span>
      </a>
    </section>

    <!-- THE ROSTER -->
    <section class="section" id="the-roster" aria-labelledby="roster-heading">
      <div class="container">
        <div class="section-header section-header-row">
          <div>
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>The roster</span></p>
            <h2 class="section-title" id="roster-heading">Choose your <span class="text-accent">sound.</span></h2>
            <p class="section-lead section-lead-left">Every act has its own story, its own gigs and its own calendar. Start here, then dig deeper.</p>
          </div>
          <a class="btn btn-outline btn-small" href="about.html">How the hub works</a>
        </div>
        <div id="home-band-roster" class="band-roster" aria-live="polite">
          <div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading the lineup&hellip;</p></div>
        </div>
      </div>
    </section>

    <!-- NEXT SHOW -->
    <section class="section section-dark" id="next-show" aria-labelledby="next-show-heading">
      <div class="container">
        <div class="section-header section-header-row">
          <div>
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Don&rsquo;t miss it</span></p>
            <h2 class="section-title" id="next-show-heading">Next <span class="text-accent">Show</span></h2>
            <p class="section-lead section-lead-left">The next date on the selected band&rsquo;s calendar.</p>
          </div>
          <a class="btn btn-outline btn-small" href="gigs.html">View all gigs</a>
        </div>
        <div id="home-next-gig" class="next-gig-card" aria-live="polite">
          <div class="next-gig-loading"><span class="spinner" aria-hidden="true"></span><p>Loading next show&hellip;</p></div>
        </div>
      </div>
    </section>

    <!-- WHY BOOK FROM THE HUB -->
    <section class="section" aria-labelledby="why-heading">
      <div class="container">
        <div class="section-header section-header-center">
          <p class="eyebrow eyebrow-center"><span class="eyebrow-line" aria-hidden="true"></span><span>Why Mars Music Hub</span><span class="eyebrow-line" aria-hidden="true"></span></p>
          <h2 class="section-title" id="why-heading">A real band. <span class="text-accent">A real good night.</span></h2>
          <p class="section-lead">No mystery packages, no generic stage banter. Just local players, honest communication and a set built around your crowd.</p>
        </div>
        <div class="features-grid">
          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none"><path d="M13 2 4 14h7l-1 8 10-12h-7l0 0z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
            </div>
            <h3 class="feature-title">Live Energy</h3>
            <p class="feature-text">Bass you feel in your chest, guitar in the pocket, and a room that stays on its feet.</p>
          </article>
          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none"><path d="M9 18V5l10-2v13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="7" cy="18" r="2" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="16" r="2" stroke="currentColor" stroke-width="1.8"/></svg>
            </div>
            <h3 class="feature-title">Sets That Fit</h3>
            <p class="feature-text">Tell us the room and the mood. Each act shapes its own list around your event.</p>
          </article>
          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none"><path d="M4 7h11v8H4V7Z" stroke="currentColor" stroke-width="1.8"/><path d="M15 10h2l3 3v2h-5v-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8" cy="17" r="2" stroke="currentColor" stroke-width="1.8"/><circle cx="18" cy="17" r="2" stroke="currentColor" stroke-width="1.8"/></svg>
            </div>
            <h3 class="feature-title">Straight Answers</h3>
            <p class="feature-text">Send a request, hear back from a real person. Requests are never auto-confirmed.</p>
          </article>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="section cta-banner" aria-labelledby="cta-heading">
      <div class="cta-banner-bg" aria-hidden="true"><div class="hero-glow hero-glow-a"></div></div>
      <div class="container cta-banner-inner">
        <p class="eyebrow eyebrow-center"><span class="eyebrow-line" aria-hidden="true"></span><span>Let&rsquo;s make it loud</span><span class="eyebrow-line" aria-hidden="true"></span></p>
        <h2 class="section-title section-title-xl" id="cta-heading">Got an event? <span class="text-accent">We&rsquo;ve got the sound.</span></h2>
        <p class="section-lead">Pick the band, tell us the date and venue, and we&rsquo;ll get back to you about availability.</p>
        <div class="hero-actions hero-actions-center">
          <a class="btn btn-primary" href="book.html">Request a Booking</a>
          <a class="btn btn-outline" href="contact.html">Talk to Us</a>
        </div>
        <p class="cta-note">Sending a request does <strong>not</strong> confirm a booking &mdash; we&rsquo;ll confirm with you directly.</p>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <p class="footer-logo">MARS <span class="text-accent">MUSIC HUB</span></p>
        <p class="footer-tagline">Feel the beat. Live the music.</p>
        <p class="footer-note" style="margin-top:14px; max-width:28ch;">Roots, dub and reggae for venues, parties and events.</p>
        <div class="footer-socials">
          <a class="social-link" href="https://instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><circle cx="17.35" cy="6.65" r="1" fill="currentColor"/></svg>
          </a>
          <a class="social-link" href="https://facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M17 3h-3a5 5 0 0 0-5 5v3H6v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1h3V3Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </a>
          <a class="social-link" href="https://youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M23 12s0-3.5-.45-5.2a2.5 2.5 0 0 0-1.77-1.77C19.05 4.58 12 4.58 12 4.58s-7.05 0-8.78.45A2.5 2.5 0 0 0 1.45 6.8C1 8.5 1 12 1 12s0 3.5.45 5.2a2.5 2.5 0 0 0 1.77 1.77c1.73.45 8.78.45 8.78.45s7.05 0 8.78-.45a2.5 2.5 0 0 0 1.77-1.77c.45-1.7.45-5.2.45-5.2Z" stroke="currentColor" stroke-width="1.8"/><path d="m9.75 15.02 5.75-3.02-5.75-3.02v6.04Z" fill="currentColor"/></svg>
          </a>
        </div>
      </div>
      <div class="footer-nav">
        <p class="footer-heading">Explore</p>
        <ul class="footer-links">
          <li><a href="about.html">About the Bands</a></li>
          <li><a href="gallery.html">Gallery &amp; Music</a></li>
          <li><a href="gigs.html">Upcoming Gigs</a></li>
          <li><a href="book.html">Book a Band</a></li>
          <li><a href="contact.html">Contact Us</a></li>
        </ul>
      </div>
      <div class="footer-contact">
        <p class="footer-heading">Contact</p>
        <ul class="footer-links">
          <li><a href="mailto:bookings@marsmusichub.com">bookings@marsmusichub.com</a></li>
          <li><span>+1 (555) 014-MARS</span></li>
          <li><span>Mars, PA, USA</span></li>
        </ul>
        <p class="footer-note">Booking requests are not confirmed until you hear from us.</p>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>&copy; <span id="footer-year"></span> Mars Music Hub. All rights reserved.</p>
      <a class="footer-admin-link" href="admin.html">Admin</a>
    </div>
  </footer>

  <script src="js/config.js"></script>
  <script src="js/api.js"></script>
  <script src="js/common.js"></script>
  <script src="js/bands.js"></script>
  <script src="js/home.js"></script>
</body>
</html>
````

## about.html

````html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Meet the bands of Mars Music Hub - local roots reggae, dub and reggae fusion acts with their own sound and story.">
  <title>About the Bands | Mars Music Hub</title>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header" id="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="index.html" aria-label="Mars Music Hub home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
            <circle cx="32" cy="32" r="22" stroke="currentColor" stroke-width="2.5"/>
            <circle cx="32" cy="32" r="5" fill="#F2C230"/>
            <path d="M10 32h10M44 32h10M32 10v10M32 44v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M16 20c6-2 10 2 16 2s10-4 16-2" stroke="#F2C230" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 38c8 4 14-2 18-2s10 6 18 2" stroke="#1F9D55" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="brand-name">MARS <span class="brand-accent">MUSIC HUB</span></span>
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        <ul class="nav-list">
          <li><a class="nav-link" href="index.html">Home</a></li>
          <li><a class="nav-link active" href="about.html" aria-current="page">About the Bands</a></li>
          <li><a class="nav-link" href="gallery.html">Gallery &amp; Music</a></li>
          <li><a class="nav-link" href="gigs.html">Upcoming Gigs</a></li>
          <li><a class="nav-link" href="contact.html">Contact</a></li>
          <li><a class="nav-link nav-link-cta" href="book.html">Book a Band</a></li>
        </ul>
      </nav>
      <button class="nav-toggle" id="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span>
      </button>
    </div>
  </header>

  <main id="main">
    <section class="page-hero" aria-labelledby="about-page-title">
      <div class="container page-hero-inner">
        <div>
          <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>About the hub</span></p>
          <h1 class="page-title" id="about-page-title">One hub. <span class="text-accent">Three ways to move a room.</span></h1>
          <p class="page-lead">Mars Music Hub is a home for local players, not a one-size-fits-all act. Browse the roster, pick a sound, and read the story behind the band you want at your event.</p>
        </div>
        <div class="page-hero-mark" aria-hidden="true">
          <span class="page-hero-ring"></span>
          <span class="page-hero-word">LIVE&nbsp;/&nbsp;LOCAL&nbsp;/&nbsp;LOUD</span>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="band-detail-heading">
      <div class="container">
        <div class="section-header section-header-row">
          <div>
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Band profile</span></p>
            <h2 class="section-title" id="band-detail-heading">Get to know <span class="text-accent">the act.</span></h2>
          </div>
          <div class="field band-picker">
            <label class="field-label" for="about-band-select">Choose a band</label>
            <select class="field-input" id="about-band-select" aria-label="Choose a band to read about"></select>
          </div>
        </div>
        <div id="band-detail" class="band-detail" aria-live="polite">
          <div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading band details&hellip;</p></div>
        </div>
      </div>
    </section>

    <section class="section section-dark" aria-labelledby="all-bands-heading">
      <div class="container">
        <div class="section-header section-header-row">
          <div>
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>The full lineup</span></p>
            <h2 class="section-title" id="all-bands-heading">Every band <span class="text-accent">in the hub.</span></h2>
            <p class="section-lead section-lead-left">Each band keeps its own gigs, gallery photos and booking dates. Follow a link to see just that act.</p>
          </div>
        </div>
        <div id="about-band-roster" class="band-roster" aria-live="polite">
          <div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading the lineup&hellip;</p></div>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="hub-story-heading">
      <div class="container split">
        <div class="split-media">
          <div class="poster-frame">
            <div class="poster-inner">
              <div class="poster-top">
                <span class="poster-label">EST. IN MARS</span>
                <span class="poster-label poster-label-accent">LOCAL SOUND</span>
              </div>
              <div class="poster-center">
                <p class="poster-kicker">The sound of</p>
                <p class="poster-title">MARS</p>
                <p class="poster-sub">MUSIC HUB</p>
              </div>
              <div class="poster-bottom">
                <span class="poster-line" aria-hidden="true"></span>
                <span class="poster-tag">Roots &bull; Dub &bull; Soul</span>
                <span class="poster-line" aria-hidden="true"></span>
              </div>
              <div class="poster-rings" aria-hidden="true"><span></span><span></span><span></span></div>
            </div>
          </div>
        </div>
        <div class="split-content">
          <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>How it started</span></p>
          <h2 class="section-title" id="hub-story-heading">Built by players. <span class="text-accent">Run for the crowd.</span></h2>
          <p class="lead-text">It started with one house band and a habit of turning any room into a dance floor. As more local acts came through the door, the hub grew &mdash; but the rule stayed the same: play honest, keep it tight, and leave the crowd wanting one more.</p>
          <p class="body-text">Today the roster covers roots reggae, tape-delay dub and brighter reggae fusion. Different lineups, same promise: a real live show, clear communication, and no surprises on the night.</p>
          <a class="btn btn-primary" href="book.html">Book a Band</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <p class="footer-logo">MARS <span class="text-accent">MUSIC HUB</span></p>
        <p class="footer-tagline">Feel the beat. Live the music.</p>
        <p class="footer-note" style="margin-top:14px; max-width:28ch;">A home for local live bands.</p>
      </div>
      <div class="footer-nav">
        <p class="footer-heading">Explore</p>
        <ul class="footer-links">
          <li><a href="index.html">Home</a></li>
          <li><a href="gallery.html">Gallery &amp; Music</a></li>
          <li><a href="gigs.html">Upcoming Gigs</a></li>
          <li><a href="book.html">Book a Band</a></li>
          <li><a href="contact.html">Contact Us</a></li>
        </ul>
      </div>
      <div class="footer-contact">
        <p class="footer-heading">Contact</p>
        <ul class="footer-links">
          <li><a href="mailto:bookings@marsmusichub.com">bookings@marsmusichub.com</a></li>
          <li><span>+1 (555) 014-MARS</span></li>
          <li><span>Mars, PA, USA</span></li>
        </ul>
        <p class="footer-note">Booking requests are not confirmed until you hear from us.</p>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>&copy; <span id="footer-year"></span> Mars Music Hub. All rights reserved.</p>
      <a class="footer-admin-link" href="admin.html">Admin</a>
    </div>
  </footer>

  <script src="js/config.js"></script>
  <script src="js/api.js"></script>
  <script src="js/common.js"></script>
  <script src="js/bands.js"></script>
</body>
</html>
````

## gallery.html

````html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Photos and demo audio from the Mars Music Hub bands. Filter the gallery by band and hear a taste of the live sound.">
  <title>Gallery &amp; Music | Mars Music Hub</title>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header" id="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="index.html" aria-label="Mars Music Hub home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
            <circle cx="32" cy="32" r="22" stroke="currentColor" stroke-width="2.5"/>
            <circle cx="32" cy="32" r="5" fill="#F2C230"/>
            <path d="M10 32h10M44 32h10M32 10v10M32 44v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M16 20c6-2 10 2 16 2s10-4 16-2" stroke="#F2C230" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 38c8 4 14-2 18-2s10 6 18 2" stroke="#1F9D55" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="brand-name">MARS <span class="brand-accent">MUSIC HUB</span></span>
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        <ul class="nav-list">
          <li><a class="nav-link" href="index.html">Home</a></li>
          <li><a class="nav-link" href="about.html">About the Bands</a></li>
          <li><a class="nav-link active" href="gallery.html" aria-current="page">Gallery &amp; Music</a></li>
          <li><a class="nav-link" href="gigs.html">Upcoming Gigs</a></li>
          <li><a class="nav-link" href="contact.html">Contact</a></li>
          <li><a class="nav-link nav-link-cta" href="book.html">Book a Band</a></li>
        </ul>
      </nav>
      <button class="nav-toggle" id="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span>
      </button>
    </div>
  </header>

  <main id="main">
    <section class="page-hero page-hero-compact" aria-labelledby="gallery-page-title">
      <div class="container page-hero-inner">
        <div>
          <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>From the stage</span></p>
          <h1 class="page-title" id="gallery-page-title">Gallery <span class="text-accent">&amp; Music</span></h1>
          <p class="page-lead">Real show photos from the roster, plus a little demo groove. Choose a band to see only their shots.</p>
        </div>
        <div class="page-hero-mark" aria-hidden="true"><span class="page-hero-ring"></span><span class="page-hero-word">TURN&nbsp;IT&nbsp;UP</span></div>
      </div>
    </section>

    <section class="section" aria-labelledby="gallery-heading">
      <div class="container">
        <div class="gigs-toolbar">
          <div class="gigs-toolbar-copy">
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>The photos</span></p>
            <h2 class="section-title" id="gallery-heading">Caught <span class="text-accent">in the act.</span></h2>
            <div class="list-meta">
              <span id="gallery-count" class="list-count" aria-live="polite"></span>
              <span id="gallery-status" class="list-status" aria-live="polite"></span>
            </div>
          </div>
          <div class="gigs-controls">
            <div class="field">
              <label class="field-label" for="gallery-band-filter">Filter by band</label>
              <select class="field-input" id="gallery-band-filter"><option value="">All bands</option></select>
            </div>
            <button type="button" class="btn btn-outline btn-small" id="refresh-gallery-btn">Refresh</button>
          </div>
        </div>

        <div id="gallery-grid" class="gallery-grid" aria-live="polite">
          <div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading photos&hellip;</p></div>
        </div>
      </div>
    </section>

    <section class="section section-dark" aria-labelledby="music-heading">
      <div class="container">
        <div class="section-header section-header-center">
          <p class="eyebrow eyebrow-center"><span class="eyebrow-line" aria-hidden="true"></span><span>Featured demo</span><span class="eyebrow-line" aria-hidden="true"></span></p>
          <h2 class="section-title" id="music-heading">Feel the <span class="text-accent">sound.</span></h2>
          <p class="section-lead">A short, built-in groove so you can get a feel for the pocket. Press play &mdash; no external audio file needed.</p>
        </div>
        <div class="music-card">
          <div class="music-card-visual" aria-hidden="true">
            <div class="music-disc"><div class="music-disc-inner"><span class="music-disc-label">MARS</span></div></div>
          </div>
          <div class="music-card-body">
            <p class="music-eyebrow">Built-in demo</p>
            <h3 class="music-title">Mars Music Hub &mdash; Live Session Sketch</h3>
            <p class="music-desc">A taste of the bass-and-drums pocket we build a set around.</p>
            <div class="audio-player-wrap">
              <p class="audio-label" id="demo-audio-label"><span>Demo groove (generated in your browser)</span></p>
              <audio id="demo-audio" class="audio-player" controls preload="none" aria-labelledby="demo-audio-label">
                Your browser does not support the audio element.
              </audio>
              <p class="audio-note">Swap in your own track anytime by replacing the demo source in · <code>js/gallery.js</code>.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <p class="footer-logo">MARS <span class="text-accent">MUSIC HUB</span></p>
        <p class="footer-tagline">Feel the beat. Live the music.</p>
        <p class="footer-note" style="margin-top:14px; max-width:28ch;">Roots, dub and reggae for venues, parties and events.</p>
      </div>
      <div class="footer-nav">
        <p class="footer-heading">Explore</p>
        <ul class="footer-links">
          <li><a href="index.html">Home</a></li>
          <li><a href="about.html">About the Bands</a></li>
          <li><a href="gigs.html">Upcoming Gigs</a></li>
          <li><a href="book.html">Book a Band</a></li>
          <li><a href="contact.html">Contact Us</a></li>
        </ul>
      </div>
      <div class="footer-contact">
        <p class="footer-heading">Contact</p>
        <ul class="footer-links">
          <li><a href="mailto:bookings@marsmusichub.com">bookings@marsmusichub.com</a></li>
          <li><span>+1 (555) 014-MARS</span></li>
          <li><span>Mars, PA, USA</span></li>
        </ul>
        <p class="footer-note">Booking requests are not confirmed until you hear from us.</p>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>&copy; <span id="footer-year"></span> Mars Music Hub. All rights reserved.</p>
      <a class="footer-admin-link" href="admin.html">Admin</a>
    </div>
  </footer>

  <script src="js/config.js"></script>
  <script src="js/api.js"></script>
  <script src="js/common.js"></script>
  <script src="js/bands.js"></script>
  <script src="js/gallery.js"></script>
</body>
</html>
````

## gigs.html

````html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="See upcoming gigs from every Mars Music Hub band, with Google Maps links and band filters.">
  <title>Upcoming Gigs | Mars Music Hub</title>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header" id="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="index.html" aria-label="Mars Music Hub home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
            <circle cx="32" cy="32" r="22" stroke="currentColor" stroke-width="2.5"/>
            <circle cx="32" cy="32" r="5" fill="#F2C230"/>
            <path d="M10 32h10M44 32h10M32 10v10M32 44v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M16 20c6-2 10 2 16 2s10-4 16-2" stroke="#F2C230" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 38c8 4 14-2 18-2s10 6 18 2" stroke="#1F9D55" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="brand-name">MARS <span class="brand-accent">MUSIC HUB</span></span>
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        <ul class="nav-list">
          <li><a class="nav-link" href="index.html">Home</a></li>
          <li><a class="nav-link" href="about.html">About the Bands</a></li>
          <li><a class="nav-link" href="gallery.html">Gallery &amp; Music</a></li>
          <li><a class="nav-link active" href="gigs.html" aria-current="page">Upcoming Gigs</a></li>
          <li><a class="nav-link" href="contact.html">Contact</a></li>
          <li><a class="nav-link nav-link-cta" href="book.html">Book a Band</a></li>
        </ul>
      </nav>
      <button class="nav-toggle" id="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span>
      </button>
    </div>
  </header>

  <main id="main">
    <section class="page-hero page-hero-compact" aria-labelledby="gigs-page-title">
      <div class="container page-hero-inner">
        <div>
          <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>On the calendar</span></p>
          <h1 class="page-title" id="gigs-page-title">Upcoming <span class="text-accent">Gigs</span></h1>
          <p class="page-lead">Pick a band or see the whole roster. Every show has a venue, a time and a map link so you can find us easy.</p>
        </div>
        <div class="page-hero-mark" aria-hidden="true"><span class="page-hero-ring"></span><span class="page-hero-word">SEE&nbsp;YOU&nbsp;THERE</span></div>
      </div>
    </section>

    <section class="section" aria-labelledby="gigs-list-heading">
      <div class="container">
        <div class="gigs-toolbar">
          <div class="gigs-toolbar-copy">
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Live dates</span></p>
            <h2 class="section-title" id="gigs-list-heading">Where we&rsquo;re <span class="text-accent">playing.</span></h2>
            <div class="list-meta">
              <span id="gigs-count" class="list-count" aria-live="polite"></span>
              <span id="gigs-status" class="list-status" aria-live="polite"></span>
            </div>
          </div>
          <div class="gigs-controls">
            <div class="field">
              <label class="field-label" for="gig-band-filter">Filter by band</label>
              <select class="field-input" id="gig-band-filter"><option value="">All bands</option></select>
            </div>
            <div class="filter-tabs" role="group" aria-label="Filter gigs by date">
              <button type="button" class="filter-tab active" data-filter="upcoming" aria-pressed="true">Upcoming</button>
              <button type="button" class="filter-tab" data-filter="all" aria-pressed="false">All shows</button>
            </div>
            <button type="button" class="btn btn-outline btn-small" id="refresh-gigs-btn">Refresh</button>
          </div>
        </div>

        <div id="gigs-list" class="gigs-list" aria-live="polite">
          <div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading gigs&hellip;</p></div>
        </div>
      </div>
    </section>

    <section class="section section-dark" aria-labelledby="gigs-cta-heading">
      <div class="container cta-banner-inner">
        <p class="eyebrow eyebrow-center"><span class="eyebrow-line" aria-hidden="true"></span><span>Want us at your place?</span><span class="eyebrow-line" aria-hidden="true"></span></p>
        <h2 class="section-title" id="gigs-cta-heading">Bring the band to <span class="text-accent">your stage.</span></h2>
        <p class="section-lead">Send a booking request and we&rsquo;ll get back to you about the date.</p>
        <div class="hero-actions hero-actions-center">
          <a class="btn btn-primary" href="book.html">Book a Band</a>
          <a class="btn btn-outline" href="contact.html">Contact the Hub</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <p class="footer-logo">MARS <span class="text-accent">MUSIC HUB</span></p>
        <p class="footer-tagline">Feel the beat. Live the music.</p>
        <p class="footer-note" style="margin-top:14px; max-width:28ch;">Roots, dub and reggae for venues, parties and events.</p>
      </div>
      <div class="footer-nav">
        <p class="footer-heading">Explore</p>
        <ul class="footer-links">
          <li><a href="index.html">Home</a></li>
          <li><a href="about.html">About the Bands</a></li>
          <li><a href="gallery.html">Gallery &amp; Music</a></li>
          <li><a href="book.html">Book a Band</a></li>
          <li><a href="contact.html">Contact Us</a></li>
        </ul>
      </div>
      <div class="footer-contact">
        <p class="footer-heading">Contact</p>
        <ul class="footer-links">
          <li><a href="mailto:bookings@marsmusichub.com">bookings@marsmusichub.com</a></li>
          <li><span>+1 (555) 014-MARS</span></li>
          <li><span>Mars, PA, USA</span></li>
        </ul>
        <p class="footer-note">Booking requests are not confirmed until you hear from us.</p>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>&copy; <span id="footer-year"></span> Mars Music Hub. All rights reserved.</p>
      <a class="footer-admin-link" href="admin.html">Admin</a>
    </div>
  </footer>

  <script src="js/config.js"></script>
  <script src="js/api.js"></script>
  <script src="js/common.js"></script>
  <script src="js/bands.js"></script>
  <script src="js/gigs.js"></script>
</body>
</html>
````

## book.html

````html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Request a booking for a Mars Music Hub band. Tell us about your event and we'll confirm availability with you.">
  <title>Book a Band | Mars Music Hub</title>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header" id="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="index.html" aria-label="Mars Music Hub home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
            <circle cx="32" cy="32" r="22" stroke="currentColor" stroke-width="2.5"/>
            <circle cx="32" cy="32" r="5" fill="#F2C230"/>
            <path d="M10 32h10M44 32h10M32 10v10M32 44v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M16 20c6-2 10 2 16 2s10-4 16-2" stroke="#F2C230" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 38c8 4 14-2 18-2s10 6 18 2" stroke="#1F9D55" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="brand-name">MARS <span class="brand-accent">MUSIC HUB</span></span>
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        <ul class="nav-list">
          <li><a class="nav-link" href="index.html">Home</a></li>
          <li><a class="nav-link" href="about.html">About the Bands</a></li>
          <li><a class="nav-link" href="gallery.html">Gallery &amp; Music</a></li>
          <li><a class="nav-link" href="gigs.html">Upcoming Gigs</a></li>
          <li><a class="nav-link" href="contact.html">Contact</a></li>
          <li><a class="nav-link nav-link-cta active" href="book.html" aria-current="page">Book a Band</a></li>
        </ul>
      </nav>
      <button class="nav-toggle" id="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span><span class="nav-toggle-bar"></span>
      </button>
    </div>
  </header>

  <main id="main">
    <section class="page-hero page-hero-compact" aria-labelledby="book-page-title">
      <div class="container page-hero-inner">
        <div>
          <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Book the band</span></p>
          <h1 class="page-title" id="book-page-title">Bring us <span class="text-accent">your event.</span></h1>
          <p class="page-lead">Choose the act you want, tell us the date and venue, and we&rsquo;ll get back to you. A request is not a confirmed booking until we say so.</p>
        </div>
        <div class="page-hero-mark" aria-hidden="true"><span class="page-hero-ring"></span><span class="page-hero-word">LET&rsquo;S&nbsp;PLAY</span></div>
      </div>
    </section>

    <section class="section" aria-labelledby="booking-form-heading">
      <div class="container booking-layout">
        <div class="booking-form-wrap">
          <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Request form</span></p>
          <h2 class="section-title" id="booking-form-heading">Tell us <span class="text-accent">the plan.</span></h2>
          <div id="booking-form-message" class="form-message" role="status" aria-live="polite" aria-atomic="true"></div>

          <form id="booking-form" class="booking-form" novalidate>
            <div class="field">
              <label class="field-label" for="booking-band">Which band? <span class="req">*</span></label>
              <select class="field-input" id="booking-band" name="band" required></select>
              <p class="field-error" id="err-band" aria-live="polite"></p>
              <p class="field-hint" id="booking-band-note">Choose a band to see their confirmed dates.</p>
            </div>

            <div class="form-grid">
              <div class="field">
                <label class="field-label" for="booking-name">Your name <span class="req">*</span></label>
                <input class="field-input" type="text" id="booking-name" name="name" autocomplete="name" maxlength="100" required placeholder="Full name">
                <p class="field-error" id="err-name" aria-live="polite"></p>
              </div>
              <div class="field">
                <label class="field-label" for="booking-email">Email <span class="req">*</span></label>
                <input class="field-input" type="email" id="booking-email" name="email" autocomplete="email" maxlength="200" required placeholder="you@example.com">
                <p class="field-error" id="err-email" aria-live="polite"></p>
              </div>
            </div>

            <div class="form-grid">
              <div class="field">
                <label class="field-label" for="booking-phone-input">Phone <span class="req">*</span></label>
                <input class="field-input" type="tel" id="booking-phone-input" name="phone" autocomplete="tel" maxlength="30" required placeholder="+1 (555) 000-0000">
                <p class="field-error" id="err-phone" aria-live="polite"></p>
              </div>
              <div class="field">
                <label class="field-label" for="booking-date">Event date <span class="req">*</span></label>
                <input class="field-input" type="date" id="booking-date" name="event_date" required>
                <p class="field-error" id="err-date" aria-live="polite"></p>
                <p class="field-hint" id="date-hint">Dates that are already confirmed are unavailable.</p>
              </div>
            </div>

            <div class="form-grid">
              <div class="field">
                <label class="field-label" for="booking-event-type">Event type <span class="req">*</span></label>
                <select class="field-input" id="booking-event-type" name="event_type" required>
                  <option value="">Choose one</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Party">Party</option>
                  <option value="Bar / Club">Bar / Club</option>
                  <option value="Festival">Festival</option>
                  <option value="Corporate Event">Corporate Event</option>
                  <option value="Other">Other</option>
                </select>
                <p class="field-error" id="err-event-type" aria-live="polite"></p>
              </div>
              <div class="field">
                <label class="field-label" for="booking-venue">Venue <span class="req">*</span></label>
                <input class="field-input" type="text" id="booking-venue" name="venue" maxlength="200" required placeholder="Venue name and city">
                <p class="field-error" id="err-venue" aria-live="polite"></p>
              </div>
            </div>

            <div class="field">
              <label class="field-label" for="booking-message">Anything else? <span class="field-optional">(optional)</span></label>
              <textarea class="field-input field-textarea" id="booking-message" name="message" rows="5" maxlength="1000" placeholder="Set length, stage setup, songs you love..."></textarea>
              <p class="field-hint"><span id="message-char-current">0</span>/1000 characters</p>
              <p class="field-error" id="err-message" aria-live="polite"></p>
            </div>

            <button type="submit" class="btn btn-primary booking-submit" id="booking-submit-btn">
              <span class="btn-label">Send Booking Request</span>
            </button>
            <p class="booking-disclaimer">We&rsquo;ll reply to confirm availability. Submitting this form does <strong>not</strong> confirm a booking.</p>
          </form>
        </div>

        <aside class="booking-aside" aria-label="Booking notes">
          <div class="booking-note-card">
            <p class="booking-note-label">Before you hit send</p>
            <h3 class="booking-note-title">Good to know</h3>
            <ul class="booking-note-list">
              <li><strong>One band per request.</strong> Different sound in mind? Send one request per act.</li>
              <li><strong>Dates are per band.</strong> A date taken by one act can still be open for another.</li>
              <li><strong>No payment here.</strong> We sort out details and payment once we&rsquo;ve confirmed.</li>
              <li><strong>Real reply, fast.</strong> We read every request ourselves &mdash; no robot confirmations.</li>
            </ul>
          </div>
          <div class="booking-note-card booking-note-card-accent">
            <p class="booking-note-label">Rather talk?</p>
            <p class="booking-note-big"><a href="mailto:bookings@marsmusichub.com">bookings@marsmusichub.com</a></p>
            <p class="booking-note-small">Or call <a href="tel:+1555014MARS">+1 (555) 014-MARS</a>. We&rsquo;re based in Mars, PA.</p>
            <a class="btn btn-outline btn-small" href="contact.html">More ways to reach us</a>
          </div>
        </aside>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <p class="footer-logo">MARS <span class="text-accent">MUSIC HUB</span></p>
        <p class="footer-tagline">Feel the beat. Live the music.</p>
        <p class="footer-note" style="margin-top:14px; max-width:28ch;">Roots, dub and reggae for venues, parties and events.</p>
      </div>
      <div class="footer-nav">
        <p class="footer-heading">Explore</p>
        <ul class="footer-links">
          <li><a href="index.html">Home</a></li>
          <li><a href="about.html">About the Bands</a></li>
          <li><a href="gallery.html">Gallery &amp; Music</a></li>
          <li><a href="gigs.html">Upcoming Gigs</a></li>
          <li><a href="contact.html">Contact Us</a></li>
        </ul>
      </div>
      <div class="footer-contact">
        <p class="footer-heading">Contact</p>
        <ul class="footer-links">
          <li><a href="mailto:bookings@marsmusichub.com">bookings@marsmusichub.com</a></li>
          <li><span>+1 (555) 014-MARS</span></li>
          <li><span>Mars, PA, USA</span></li>
        </ul>
        <p class="footer-note">Booking requests are not confirmed until you hear from us.</p>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>&copy; <span id="footer-year"></span> Mars Music Hub. All rights reserved.</p>
      <a class="footer-admin-link" href="admin.html">Admin</a>
    </div>
  </footer>

  <script src="js/config.js"></script>
  <script src="js/api.js"></script>
  <script src="js/common.js"></script>
  <script src="js/bands.js"></script>
  <script src="js/booking.js"></script>
</body>
</html>
````

## contact.html

````html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Contact Mars Music Hub for bookings, questions, and event inquiries across our roster of local bands.">
  <title>Contact Us | Mars Music Hub</title>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header" id="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="index.html" aria-label="Mars Music Hub home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
            <circle cx="32" cy="32" r="22" stroke="currentColor" stroke-width="2.5"/>
            <circle cx="32" cy="32" r="5" fill="#F2C230"/>
            <path d="M10 32h10M44 32h10M32 10v10M32 44v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M16 20c6-2 10 2 16 2s10-4 16-2" stroke="#F2C230" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 38c8 4 14-2 18-2s10 6 18 2" stroke="#1F9D55" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="brand-name">MARS <span class="brand-accent">MUSIC HUB</span></span>
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        <ul class="nav-list">
          <li><a class="nav-link" href="index.html">Home</a></li>
          <li><a class="nav-link" href="about.html">About the Bands</a></li>
          <li><a class="nav-link" href="gallery.html">Gallery &amp; Music</a></li>
          <li><a class="nav-link" href="gigs.html">Upcoming Gigs</a></li>
          <li><a class="nav-link active" href="contact.html" aria-current="page">Contact</a></li>
          <li><a class="nav-link nav-link-cta" href="book.html">Book a Band</a></li>
        </ul>
      </nav>
      <button class="nav-toggle" id="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <span class="nav-toggle-bar"></span>
        <span class="nav-toggle-bar"></span>
        <span class="nav-toggle-bar"></span>
      </button>
    </div>
  </header>

  <main id="main">
    <section class="page-hero" aria-labelledby="page-title">
      <div class="page-hero-bg" aria-hidden="true">
        <div class="hero-glow hero-glow-a"></div>
        <div class="hero-glow hero-glow-b"></div>
      </div>
      <div class="container page-hero-inner">
        <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Say hello</span></p>
        <h1 class="page-title" id="page-title">Contact <span class="text-accent">Us</span></h1>
        <p class="page-lead">Got a question, an idea, or an event in mind? Reach the hub about any band on our roster &mdash; we&rsquo;d love to hear from you.</p>
      </div>
    </section>

    <section class="section" aria-labelledby="contact-heading">
      <div class="container contact-layout">
        <div class="contact-main">
          <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Get in touch</span></p>
          <h2 class="section-title" id="contact-heading">Let&rsquo;s make some <span class="text-accent">noise.</span></h2>
          <p class="lead-text">For bookings, the fastest way is our booking request form &mdash; pick the band you want there. For everything else, drop us a line using the details below.</p>

          <div class="contact-cards">
            <article class="contact-card">
              <div class="contact-card-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M4 6h16v12H4V6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m22 7-9.4 6.5a1 1 0 0 1-1.2 0L2 7" stroke="currentColor" stroke-width="1.8"/></svg>
              </div>
              <div>
                <p class="contact-card-label">Email</p>
                <a class="contact-card-value text-link" id="contact-email-link" href="mailto:bookings@marsmusichub.com">bookings@marsmusichub.com</a>
                <p class="contact-card-note">Best for booking details and general questions.</p>
              </div>
            </article>

            <article class="contact-card">
              <div class="contact-card-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M22 16.9v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07A19.5 19.5 0 0 1 5.17 12.8 19.8 19.8 0 0 1 2.11 4.14 2 2 0 0 1 4.09 2h3a2 2 0 0 1 2 1.72c.13 1 .37 1.98.72 2.92a2 2 0 0 1-.45 2.11L8.09 10a16 16 0 0 0 5.91 5.91l1.27-1.27a2 2 0 0 1 2.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0 1 22 16.9Z" stroke="currentColor" stroke-width="1.8"/></svg>
              </div>
              <div>
                <p class="contact-card-label">Phone</p>
                <p class="contact-card-value" id="contact-phone">+1 (555) 014-MARS</p>
                <p class="contact-card-note">Call or text for quick questions.</p>
              </div>
            </article>

            <article class="contact-card">
              <div class="contact-card-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none"><path d="M12 22s7-5.4 7-11.2A7 7 0 1 0 5 10.8C5 16.6 12 22 12 22Z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.8"/></svg>
              </div>
              <div>
                <p class="contact-card-label">Based in</p>
                <p class="contact-card-value" id="contact-location">Mars, PA, USA</p>
                <p class="contact-card-note">Available for local and regional events.</p>
              </div>
            </article>
          </div>

          <div class="contact-socials-block">
            <p class="contact-card-label">Follow the noise</p>
            <div class="social-links-row">
              <a class="social-pill" data-social="instagram" href="https://instagram.com/" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><circle cx="17.35" cy="6.65" r="1" fill="currentColor"/></svg>
                <span>Instagram</span>
              </a>
              <a class="social-pill" data-social="facebook" href="https://facebook.com/" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M17 3h-3a5 5 0 0 0-5 5v3H6v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1h3V3Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <span>Facebook</span>
              </a>
              <a class="social-pill" data-social="youtube" href="https://youtube.com/" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M23 12s0-3.5-.45-5.2a2.5 2.5 0 0 0-1.77-1.77C19.05 4.58 12 4.58 12 4.58s-7.05 0-8.78.45A2.5 2.5 0 0 0 1.45 6.8C1 8.5 1 12 1 12s0 3.5.45 5.2a2.5 2.5 0 0 0 1.77 1.77c1.73.45 8.78.45 8.78.45s7.05 0 8.78-.45a2.5 2.5 0 0 0 1.77-1.77c.45-1.7.45-5.2.45-5.2Z" stroke="currentColor" stroke-width="1.8"/><path d="m9.75 15.02 5.75-3.02-5.75-3.02v6.04Z" fill="currentColor"/></svg>
                <span>YouTube</span>
              </a>
            </div>
          </div>
        </div>

        <div class="contact-aside">
          <div class="contact-cta-card">
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Ready to book?</span></p>
            <h3 class="contact-cta-title">Want us at your event?</h3>
            <p class="contact-cta-text">The booking form is the best way to lock in a conversation about your date. It only takes a minute.</p>
            <a class="btn btn-primary" href="book.html">Request a Booking</a>
            <p class="cta-note" style="margin-top:14px; text-align:left;">A request is not a confirmed booking until we get back to you.</p>
          </div>

          <div class="contact-note-card">
            <h3 class="contact-note-title">Good to know</h3>
            <ul class="check-list">
              <li>
                <span class="check-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="m5 12 4 4 10-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
                <span>We play private events, bars, weddings, and more.</span>
              </li>
              <li>
                <span class="check-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="m5 12 4 4 10-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
                <span>We&rsquo;ll confirm availability for the band you choose before anything is locked in.</span>
              </li>
              <li>
                <span class="check-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="m5 12 4 4 10-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
                <span>Tell us your vibe &mdash; we&rsquo;ll tailor the set to your crowd.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <p class="footer-logo">MARS <span class="text-accent">MUSIC HUB</span></p>
        <p class="footer-tagline">Feel the beat. Live the music.</p>
        <p class="footer-note" style="margin-top:14px; max-width:28ch;">Roots, dub and reggae for venues, parties and events.</p>
        <div class="footer-socials">
          <a class="social-link" data-social="instagram" href="https://instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><circle cx="17.35" cy="6.65" r="1" fill="currentColor"/></svg>
          </a>
          <a class="social-link" data-social="facebook" href="https://facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M17 3h-3a5 5 0 0 0-5 5v3H6v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1h3V3Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </a>
          <a class="social-link" data-social="youtube" href="https://youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M23 12s0-3.5-.45-5.2a2.5 2.5 0 0 0-1.77-1.77C19.05 4.58 12 4.58 12 4.58s-7.05 0-8.78.45A2.5 2.5 0 0 0 1.45 6.8C1 8.5 1 12 1 12s0 3.5.45 5.2a2.5 2.5 0 0 0 1.77 1.77c1.73.45 8.78.45 8.78.45s7.05 0 8.78-.45a2.5 2.5 0 0 0 1.77-1.77c.45-1.7.45-5.2.45-5.2Z" stroke="currentColor" stroke-width="1.8"/><path d="m9.75 15.02 5.75-3.02-5.75-3.02v6.04Z" fill="currentColor"/></svg>
          </a>
        </div>
      </div>
      <div class="footer-nav">
        <p class="footer-heading">Explore</p>
        <ul class="footer-links">
          <li><a href="about.html">About the Bands</a></li>
          <li><a href="gallery.html">Gallery &amp; Music</a></li>
          <li><a href="gigs.html">Upcoming Gigs</a></li>
          <li><a href="book.html">Book a Band</a></li>
          <li><a href="contact.html">Contact Us</a></li>
        </ul>
      </div>
      <div class="footer-contact">
        <p class="footer-heading">Contact</p>
        <ul class="footer-links">
          <li><a id="footer-email" href="mailto:bookings@marsmusichub.com">bookings@marsmusichub.com</a></li>
          <li><span id="footer-phone">+1 (555) 014-MARS</span></li>
          <li><span id="footer-location">Mars, PA, USA</span></li>
        </ul>
        <p class="footer-note">Booking requests are not confirmed until you hear from us.</p>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>&copy; <span id="footer-year"></span> Mars Music Hub. All rights reserved.</p>
      <a class="footer-admin-link" href="admin.html">Admin</a>
    </div>
  </footer>
  <script src="js/config.js"></script>
  <script src="js/api.js"></script>
  <script src="js/common.js"></script>
</body>
</html>
````

## admin.html

````html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Mars Music Hub admin - manage bands, bookings, gigs, and gallery.">
  <meta name="robots" content="noindex, nofollow">
  <title>Admin | Mars Music Hub</title>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
</head>
<body class="admin-body">
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header" id="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="index.html" aria-label="Mars Music Hub home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="38" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
            <circle cx="32" cy="32" r="22" stroke="currentColor" stroke-width="2.5"/>
            <circle cx="32" cy="32" r="5" fill="#F2C230"/>
            <path d="M10 32h10M44 32h10M32 10v10M32 44v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M16 20c6-2 10 2 16 2s10-4 16-2" stroke="#F2C230" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 38c8 4 14-2 18-2s10 6 18 2" stroke="#1F9D55" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </span>
        <span class="brand-name">MARS <span class="brand-accent">MUSIC HUB</span></span>
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Primary">
        <ul class="nav-list">
          <li><a class="nav-link" href="index.html">Home</a></li>
          <li><a class="nav-link" href="about.html">About the Bands</a></li>
          <li><a class="nav-link" href="gallery.html">Gallery &amp; Music</a></li>
          <li><a class="nav-link" href="gigs.html">Upcoming Gigs</a></li>
          <li><a class="nav-link" href="contact.html">Contact</a></li>
          <li><a class="nav-link nav-link-cta" href="book.html">Book a Band</a></li>
        </ul>
      </nav>
      <button class="nav-toggle" id="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <span class="nav-toggle-bar"></span>
        <span class="nav-toggle-bar"></span>
        <span class="nav-toggle-bar"></span>
      </button>
    </div>
  </header>

  <main id="main" class="admin-main">
    <div class="container">
      <div class="admin-page-header">
        <div>
          <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Hub control room</span></p>
          <h1 class="page-title admin-page-title">Admin <span class="text-accent">Dashboard</span></h1>
          <p class="page-lead admin-page-lead">Manage the roster, booking requests, gigs, and gallery photos.</p>
        </div>
      </div>

      <div id="admin-config-warning" class="admin-config-warning" style="display:none;"></div>

      <!-- LOGIN PANEL -->
      <section class="admin-panel" id="admin-login-panel" aria-labelledby="login-heading">
        <div class="admin-panel-inner admin-login-card">
          <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Secure access</span></p>
          <h2 class="section-title admin-section-title" id="login-heading">Admin <span class="text-accent">login</span></h2>
          <p class="body-text" style="margin-bottom:20px;">Sign in with your admin email and password. The default login is in · <code>mars_music_hub.sql</code> (admin@marsmusichub.com / MarsAdmin123!).</p>
          <div id="login-message" class="form-message" role="status" aria-live="polite" aria-atomic="true"></div>
          <form id="login-form" class="admin-form" novalidate>
            <div class="field">
              <label class="field-label" for="login-email">Email</label>
              <input class="field-input" type="email" id="login-email" name="email" autocomplete="email" required placeholder="admin@example.com">
            </div>
            <div class="field">
              <label class="field-label" for="login-password">Password</label>
              <input class="field-input" type="password" id="login-password" name="password" autocomplete="current-password" required placeholder="Your password">
            </div>
            <button type="submit" class="btn btn-primary" id="login-btn"><span class="btn-label">Sign in</span></button>
          </form>
          <p class="admin-login-note">Forgot your password? Reset it in phpMyAdmin (table · <code>admins</code>, field · <code>password_hash</code>) &mdash; see README.md.</p>
        </div>
      </section>

      <!-- DASHBOARD -->
      <div id="admin-dashboard" class="admin-dashboard" style="display:none;">
        <div class="admin-topbar">
          <div class="admin-topbar-left">
            <p class="admin-signed-in-label">Signed in as</p>
            <p class="admin-signed-in-email" id="admin-user-email"></p>
          </div>
          <div class="admin-topbar-right">
            <span class="admin-live-badge" id="admin-live-badge" title="Realtime status">
              <span class="admin-live-dot" id="admin-live-dot"></span>
              <span id="admin-live-text">Connecting&hellip;</span>
            </span>
            <button type="button" class="btn btn-outline btn-small" id="logout-btn">Sign out</button>
          </div>
        </div>

        <div id="admin-global-message" class="form-message" role="status" aria-live="polite" aria-atomic="true"></div>

        <!-- BANDS -->
        <section class="admin-panel" aria-labelledby="manage-bands-heading">
          <div class="admin-panel-header">
            <div>
              <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>The roster</span></p>
              <h2 class="section-title admin-section-title" id="manage-bands-heading">Manage <span class="text-accent">bands</span></h2>
              <p class="admin-panel-sub">Add, edit or deactivate acts. Deleting moves their gigs, photos and bookings to another active band.</p>
            </div>
            <button type="button" class="btn btn-outline btn-small" id="refresh-bands-btn">Refresh</button>
          </div>

          <div class="admin-split">
            <div class="admin-form-wrap">
              <h3 class="admin-subheading">Band details</h3>
              <div id="band-form-message" class="form-message" role="status" aria-live="polite" aria-atomic="true"></div>
              <form id="band-form" class="admin-form" novalidate>
                <input type="hidden" id="band-id" name="id" value="">
                <div class="form-grid">
                  <div class="field">
                    <label class="field-label" for="band-name">Band name <span class="req">*</span></label>
                    <input class="field-input" type="text" id="band-name" maxlength="120" required placeholder="e.g. Dub Side Collective">
                  </div>
                  <div class="field">
                    <label class="field-label" for="band-slug">Band URL <span class="field-optional">(auto if blank)</span></label>
                    <input class="field-input" type="text" id="band-slug" maxlength="120" placeholder="dub-side-collective">
                    <p class="field-hint">Lowercase letters, numbers and hyphens only.</p>
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="band-genre">Style / genre</label>
                  <input class="field-input" type="text" id="band-genre" maxlength="120" placeholder="e.g. Roots reggae + groove">
                </div>
                <div class="field">
                  <label class="field-label" for="band-short">Short description</label>
                  <input class="field-input" type="text" id="band-short" maxlength="500" placeholder="One line for the roster">
                </div>
                <div class="field">
                  <label class="field-label" for="band-bio">Bio</label>
                  <textarea class="field-input field-textarea" id="band-bio" rows="4" maxlength="2000" placeholder="Tell the story of this act..."></textarea>
                </div>
                <div class="form-grid">
                  <div class="field">
                    <label class="field-label" for="band-email">Booking email</label>
                    <input class="field-input" type="email" id="band-email" maxlength="190" placeholder="bookings@example.com">
                  </div>
                  <div class="field">
                    <label class="field-label" for="band-phone">Phone</label>
                    <input class="field-input" type="tel" id="band-phone" maxlength="30" placeholder="+1 (555) 000-0000">
                  </div>
                </div>
                <div class="form-grid">
                  <div class="field">
                    <label class="field-label" for="band-location">Based in</label>
                    <input class="field-input" type="text" id="band-location" maxlength="120" placeholder="Mars, PA, USA">
                  </div>
                  <div class="field">
                    <label class="field-label" for="band-image">Photo filename <span class="field-optional">(optional)</span></label>
                    <input class="field-input" type="text" id="band-image" maxlength="255" placeholder="20260101-120000-abc.jpg">
                    <p class="field-hint">A file already in · <code>uploads/gallery/</code>.</p>
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="band-instagram">Instagram URL</label>
                  <input class="field-input" type="url" id="band-instagram" maxlength="500" placeholder="https://instagram.com/...">
                </div>
                <div class="field">
                  <label class="field-label" for="band-facebook">Facebook URL</label>
                  <input class="field-input" type="url" id="band-facebook" maxlength="500" placeholder="https://facebook.com/...">
                </div>
                <div class="field">
                  <label class="field-label" for="band-youtube">YouTube URL</label>
                  <input class="field-input" type="url" id="band-youtube" maxlength="500" placeholder="https://youtube.com/...">
                </div>
                <div class="checkbox-field">
                  <input type="checkbox" id="band-active" checked>
                  <label for="band-active">Active (show this band on the public site)</label>
                </div>
                <div class="admin-form-actions">
                  <button type="submit" class="btn btn-primary" id="band-submit-btn"><span class="btn-label">Add band</span></button>
                  <button type="button" class="btn btn-outline btn-small" id="band-reset-btn">Clear form</button>
                </div>
              </form>
            </div>

            <div class="admin-list-wrap">
              <div class="admin-list-header">
                <h3 class="admin-subheading">Current bands</h3>
                <span class="admin-list-hint">Use Edit to change details.</span>
              </div>
              <div id="band-list" class="admin-band-list" aria-live="polite">
                <div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading bands&hellip;</p></div>
              </div>
            </div>
          </div>
        </section>

        <!-- BOOKINGS -->
        <section class="admin-panel" aria-labelledby="bookings-heading">
          <div class="admin-panel-header">
            <div>
              <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Inbox</span></p>
              <h2 class="section-title admin-section-title" id="bookings-heading">Booking <span class="text-accent">requests</span></h2>
              <p class="admin-panel-sub">New requests appear here live. Confirming blocks that date for that band only.</p>
            </div>
            <button type="button" class="btn btn-outline btn-small" id="refresh-bookings-btn">Refresh</button>
          </div>

          <div class="admin-stats" id="booking-stats">
            <div class="admin-stat"><span class="admin-stat-num" id="stat-pending">0</span><span class="admin-stat-label">Pending</span></div>
            <div class="admin-stat"><span class="admin-stat-num" id="stat-confirmed">0</span><span class="admin-stat-label">Confirmed</span></div>
            <div class="admin-stat"><span class="admin-stat-num" id="stat-declined">0</span><span class="admin-stat-label">Declined</span></div>
            <div class="admin-stat"><span class="admin-stat-num" id="stat-total">0</span><span class="admin-stat-label">Total</span></div>
          </div>

          <div class="admin-toolbar">
            <div class="filter-tabs" role="group" aria-label="Filter bookings">
              <button type="button" class="filter-tab active" data-booking-filter="all" aria-pressed="true">All</button>
              <button type="button" class="filter-tab" data-booking-filter="pending" aria-pressed="false">Pending</button>
              <button type="button" class="filter-tab" data-booking-filter="confirmed" aria-pressed="false">Confirmed</button>
              <button type="button" class="filter-tab" data-booking-filter="declined" aria-pressed="false">Declined</button>
            </div>
          </div>

          <div id="bookings-list" class="admin-bookings-list" aria-live="polite">
            <div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading bookings&hellip;</p></div>
          </div>
        </section>

        <!-- GIGS -->
        <section class="admin-panel" aria-labelledby="manage-gigs-heading">
          <div class="admin-panel-header">
            <div>
              <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Live dates</span></p>
              <h2 class="section-title admin-section-title" id="manage-gigs-heading">Manage <span class="text-accent">gigs</span></h2>
              <p class="admin-panel-sub">Add a show for any band. It appears on the public Gigs page automatically.</p>
            </div>
          </div>

          <div class="admin-split">
            <div class="admin-form-wrap">
              <h3 class="admin-subheading">Add a gig</h3>
              <div id="gig-form-message" class="form-message" role="status" aria-live="polite" aria-atomic="true"></div>
              <form id="gig-form" class="admin-form" novalidate>
                <div class="field">
                  <label class="field-label" for="gig-band">Band <span class="req">*</span></label>
                  <select class="field-input" id="gig-band" required></select>
                </div>
                <div class="field">
                  <label class="field-label" for="gig-title">Show title <span class="req">*</span></label>
                  <input class="field-input" type="text" id="gig-title" required maxlength="120" placeholder="e.g. Friday Night Live">
                </div>
                <div class="form-grid">
                  <div class="field">
                    <label class="field-label" for="gig-date">Date <span class="req">*</span></label>
                    <input class="field-input" type="date" id="gig-date" required>
                  </div>
                  <div class="field">
                    <label class="field-label" for="gig-time">Start time <span class="field-optional">(optional)</span></label>
                    <input class="field-input" type="time" id="gig-time">
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="gig-venue">Venue <span class="req">*</span></label>
                  <input class="field-input" type="text" id="gig-venue" required maxlength="200" placeholder="Venue name">
                </div>
                <div class="field">
                  <label class="field-label" for="gig-city">City <span class="field-optional">(optional)</span></label>
                  <input class="field-input" type="text" id="gig-city" maxlength="120" placeholder="City, State">
                </div>
                <div class="field">
                  <label class="field-label" for="gig-map-url">Google Maps link <span class="field-optional">(optional)</span></label>
                  <input class="field-input" type="url" id="gig-map-url" maxlength="500" placeholder="https://maps.google.com/...">
                  <p class="field-hint">Paste a Google Maps share link for the venue.</p>
                </div>
                <div class="field">
                  <label class="field-label" for="gig-ticket-url">Ticket / info link <span class="field-optional">(optional)</span></label>
                  <input class="field-input" type="url" id="gig-ticket-url" maxlength="500" placeholder="https://...">
                </div>
                <div class="field">
                  <label class="field-label" for="gig-notes">Notes <span class="field-optional">(optional)</span></label>
                  <textarea class="field-input field-textarea" id="gig-notes" rows="3" maxlength="500" placeholder="e.g. Doors at 8pm, 21+"></textarea>
                </div>
                <button type="submit" class="btn btn-primary" id="gig-submit-btn"><span class="btn-label">Add gig</span></button>
              </form>
            </div>

            <div class="admin-list-wrap">
              <div class="admin-list-header">
                <h3 class="admin-subheading">Existing gigs</h3>
                <button type="button" class="btn btn-outline btn-small" id="refresh-gigs-admin-btn">Refresh</button>
              </div>
              <div id="admin-gigs-list" class="admin-gigs-list" aria-live="polite">
                <div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading gigs&hellip;</p></div>
              </div>
            </div>
          </div>
        </section>

        <!-- GALLERY -->
        <section class="admin-panel" aria-labelledby="manage-gallery-heading">
          <div class="admin-panel-header">
            <div>
              <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>Photos</span></p>
              <h2 class="section-title admin-section-title" id="manage-gallery-heading">Manage <span class="text-accent">gallery</span></h2>
              <p class="admin-panel-sub">Upload a photo for any band. Supported: JPG, PNG, WebP, GIF (max 5 MB).</p>
            </div>
          </div>

          <div class="admin-split">
            <div class="admin-form-wrap">
              <h3 class="admin-subheading">Upload a photo</h3>
              <div id="gallery-form-message" class="form-message" role="status" aria-live="polite" aria-atomic="true"></div>
              <form id="gallery-form" class="admin-form" novalidate>
                <div class="field">
                  <label class="field-label" for="gallery-band">Band <span class="req">*</span></label>
                  <select class="field-input" id="gallery-band" required></select>
                </div>
                <div class="field">
                  <label class="field-label" for="gallery-image">Photo file <span class="req">*</span></label>
                  <input class="field-input field-input-file" type="file" id="gallery-image" accept="image/jpeg,image/png,image/webp,image/gif" required>
                  <p class="field-hint">Max 5 MB. JPG, PNG, WebP, or GIF.</p>
                </div>
                <div class="field">
                  <label class="field-label" for="gallery-caption">Caption <span class="field-optional">(optional)</span></label>
                  <input class="field-input" type="text" id="gallery-caption" maxlength="150" placeholder="e.g. Live at The Red Room">
                </div>
                <div class="upload-preview" id="upload-preview-wrap" style="display:none;">
                  <p class="field-label">Preview</p>
                  <img id="upload-preview" class="upload-preview-img" src="" alt="Selected photo preview">
                </div>
                <button type="submit" class="btn btn-primary" id="gallery-submit-btn"><span class="btn-label">Upload photo</span></button>
              </form>
            </div>

            <div class="admin-list-wrap">
              <div class="admin-list-header">
                <h3 class="admin-subheading">Gallery photos</h3>
                <button type="button" class="btn btn-outline btn-small" id="refresh-gallery-admin-btn">Refresh</button>
              </div>
              <div id="admin-gallery-list" class="admin-gallery-list" aria-live="polite">
                <div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading photos&hellip;</p></div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <p class="footer-logo">MARS <span class="text-accent">MUSIC HUB</span></p>
        <p class="footer-tagline">Feel the beat. Live the music.</p>
        <p class="footer-note" style="margin-top:14px; max-width:28ch;">Admin tools for the whole roster.</p>
      </div>
      <div class="footer-nav">
        <p class="footer-heading">Quick links</p>
        <ul class="footer-links">
          <li><a href="index.html">Home</a></li>
          <li><a href="gigs.html">Upcoming Gigs</a></li>
          <li><a href="book.html">Book a Band</a></li>
        </ul>
      </div>
      <div class="footer-contact">
        <p class="footer-heading">Admin</p>
        <p class="footer-note">This page is for hub administrators only.</p>
        <a class="footer-admin-link" href="index.html" style="margin-top:10px; display:inline-block;">Back to site</a>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>&copy; <span id="footer-year"></span> Mars Music Hub. All rights reserved.</p>
      <span class="footer-note">Secure admin area</span>
    </div>
  </footer>
  <script src="js/config.js"></script>
  <script src="js/api.js"></script>
  <script src="js/common.js"></script>
  <script src="js/admin.js"></script>
</body>
</html>
````

## css\styles.css

````css
/* ==========================================
   MARS MUSIC HUB - Global Styles
   Theme: reggae charcoal / green / gold / red (single dark theme)
   ========================================== */

:root {
  /* Reggae dark (default): charcoal + Rasta green/gold/red */
  --bg: #0f1410;
  --bg-elev: #171d18;
  --bg-elev-2: #1e2620;
  --bg-soft: #141a15;
  --ink: #f5f1e8;
  --ink-muted: #d2cabb;
  --ink-dim: #9eaa9b;
  --line: #2a332b;
  --line-light: #3a463c;
  --red: #D64545;
  --red-dark: #a73535;
  --orange: #F2C230;        /* reggae gold (primary accent) */
  --orange-soft: #ffd75a;
  --orange-glow: rgba(242, 194, 48, 0.18);
  --green: #1F9D55;
  --green-dark: #177a42;
  --white: #ffffff;
  --danger: #e36a5e;
  --danger-bg: #2a1716;
  --success: #4caf7a;
  --success-bg: #12261b;
  --info: #f2c230;
  --info-bg: #2a2412;
  --radius: 4px;
  --radius-lg: 10px;
  --transition: 180ms cubic-bezier(0.2, 0.6, 0.3, 1);
  --shadow: 0 8px 30px rgba(0,0,0,0.35);
  --maxw: 1200px;
  --header-h: 78px;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-family: 'Barlow', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  font-size: 17px;
  line-height: 1.65;
  color: var(--ink);
  background: var(--bg);
  background-image:
    radial-gradient(900px 420px at 10% -10%, rgba(31, 157, 85, 0.10), transparent 60%),
    radial-gradient(700px 360px at 90% 0%, rgba(214, 69, 69, 0.08), transparent 60%);
  min-width: 320px;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

img, svg, video {
  display: block;
}

img {
  max-width: 100%;
  height: auto;
}

a {
  color: var(--orange);
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}

a:hover {
  color: var(--orange-soft);
}

p, h1, h2, h3, h4, h5, h6 {
  margin: 0;
}

ul, ol {
  margin: 0;
  padding: 0;
  list-style: none;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: none;
  padding: 0;
  margin: 0;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

input, select, textarea {
  font: inherit;
  color: inherit;
  margin: 0;
}

table {
  border-collapse: collapse;
  width: 100%;
}

code {
  font-family: ui-monospace, 'SFMono-Regular', Consolas, monospace;
  font-size: 0.9em;
  background: #1f1a18;
  padding: 2px 6px;
  border-radius: 3px;
  color: #f2c9b8;
  word-break: break-word;
}

/* Utility */
.container {
  width: min(100% - 48px, var(--maxw));
  margin-inline: auto;
}

/* Keep anchored sections clear of the fixed header */
#main,
section[id] {
  scroll-margin-top: calc(var(--header-h) + 16px);
}

.sr-only {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(1px, 1px, 1px, 1px) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

.skip-link {
  position: absolute;
  left: -9999px;
  top: auto;
  width: 1px;
  height: 1px;
  overflow: hidden;
  z-index: 10000;
}
.skip-link:focus {
  position: fixed;
  left: 16px;
  top: 16px;
  width: auto;
  height: auto;
  padding: 14px 20px;
  background: var(--orange);
  color: #111;
  font-weight: 700;
  border-radius: 4px;
  z-index: 10000;
  outline: 3px solid #fff;
  outline-offset: 2px;
}

/* Focus visible */
:focus-visible {
  outline: 2px solid var(--orange);
  outline-offset: 3px;
}
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid var(--orange);
  outline-offset: 0px;
  border-color: var(--orange);
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  font-family: 'Barlow', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: none;
  border: 1px solid transparent;
  border-radius: 3px;
  transition: background-color var(--transition), color var(--transition), border-color var(--transition), transform var(--transition), box-shadow var(--transition);
  cursor: pointer;
  white-space: nowrap;
  position: relative;
}
.btn:hover {
  transform: translateY(-1px);
}
.btn:active {
  transform: translateY(0);
}
.btn-primary {
  background: var(--orange);
  color: #111;
  border-color: var(--orange);
}
.btn-primary:hover {
  background: #f06a35;
  border-color: #f06a35;
  color: #111;
}
.btn-outline {
  background: transparent;
  color: var(--ink);
  border-color: #6a5f59;
}
.btn-outline:hover {
  border-color: var(--orange);
  color: var(--orange);
  background: rgba(232, 93, 36, 0.06);
}
.btn-small {
  padding: 10px 18px;
  font-size: 0.8rem;
}
.btn-icon {
  flex-shrink: 0;
  transition: transform var(--transition);
}
.btn:hover .btn-icon {
  transform: translateX(4px);
}
.btn[disabled],
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* Eyebrow */
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--orange);
  margin-bottom: 18px;
}
.eyebrow-line {
  display: inline-block;
  width: 32px;
  height: 2px;
  background: var(--orange);
  flex-shrink: 0;
}
.eyebrow-center {
  justify-content: center;
}

/* Section titles */
.section-title {
  font-family: 'Bebas Neue', Impact, 'Arial Black', sans-serif;
  font-size: clamp(2.4rem, 6vw, 4.2rem);
  line-height: 0.95;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--ink);
  margin-bottom: 24px;
  text-wrap: balance;
}
.section-title-xl {
  font-size: clamp(2.8rem, 7vw, 5.4rem);
}
.text-accent {
  color: var(--orange);
}
.text-gradient {
  color: var(--orange);
}
.lead-text {
  font-size: 1.15rem;
  line-height: 1.8;
  color: #e6ddd7;
  margin-bottom: 20px;
  max-width: 640px;
}
.body-text {
  font-size: 1rem;
  line-height: 1.85;
  color: var(--ink-muted);
  margin-bottom: 18px;
  max-width: 640px;
}
.section-lead {
  font-size: 1.1rem;
  line-height: 1.8;
  color: var(--ink-muted);
  max-width: 640px;
  margin-inline: auto;
}
.section-lead-left {
  margin-inline: 0;
  margin-top: -8px;
}

/* ==========================================
   HEADER / NAV
   ========================================== */
.site-header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 500;
  background: rgba(15, 20, 16, 0.86);
  backdrop-filter: saturate(120%) blur(14px);
  -webkit-backdrop-filter: saturate(120%) blur(14px);
  border-bottom: 1px solid rgba(255,255,255,0.05);
  transition: background-color 220ms ease, box-shadow 220ms ease;
}
.site-header.scrolled {
  background: rgba(15, 20, 16, 0.97);
  box-shadow: 0 4px 24px rgba(0,0,0,0.35);
}
.nav-wrap {
  min-height: var(--header-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding-block: 10px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: var(--ink);
  flex-shrink: 0;
  position: relative;
  z-index: 5;
}
.brand-mark {
  color: var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform var(--transition);
}
.brand:hover .brand-mark {
  transform: rotate(-8deg);
}
.brand-name {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 1.7rem;
  letter-spacing: 0.06em;
  line-height: 1;
  padding-top: 3px;
  color: var(--ink);
}
.brand-accent {
  color: var(--orange);
}

/* Primary navigation (desktop) */
.site-nav {
  display: flex;
  align-items: center;
  margin-left: auto;
}
.nav-list {
  display: flex;
  align-items: center;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}
.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 10px 12px;
  color: var(--ink-muted);
  text-decoration: none;
  font-size: 0.84rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  transition: color var(--transition), background-color var(--transition);
}
.nav-link:hover,
.nav-link:focus-visible,
.nav-link.active {
  color: var(--orange);
}
.nav-link.active::after {
  content: "";
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 3px;
  height: 2px;
  background: var(--orange);
  border-radius: 2px;
}
.nav-link-cta {
  margin-left: 8px;
  padding: 10px 16px;
  color: #111;
  background: var(--orange);
  border-radius: 3px;
}
.nav-link-cta:hover,
.nav-link-cta:focus-visible,
.nav-link-cta.active {
  color: #111;
  background: #f06a35;
}
.nav-link-cta.active::after {
  display: none;
}

/* Mobile nav toggle */
.nav-toggle {
  display: none;
  width: 46px;
  height: 46px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1px solid #3a4a3d;
  border-radius: 6px;
  background: rgba(23, 29, 24, 0.85);
  color: var(--ink);
  margin-left: auto;
  flex-shrink: 0;
  position: relative;
  z-index: 5;
}
.nav-toggle:hover {
  color: var(--orange);
  border-color: #6a5a3a;
  background: rgba(31, 157, 85, 0.08);
}
.nav-toggle-bar {
  display: block;
  width: 20px;
  height: 2px;
  background: currentColor;
  border-radius: 2px;
  transition: transform var(--transition), opacity var(--transition);
}
.nav-toggle[aria-expanded="true"] .nav-toggle-bar:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.nav-toggle[aria-expanded="true"] .nav-toggle-bar:nth-child(2) { opacity: 0; }
.nav-toggle[aria-expanded="true"] .nav-toggle-bar:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* ==========================================
   HERO
   ========================================== */
.hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding-top: calc(var(--header-h) + 40px);
  padding-bottom: 72px;
  background: #0b0b0b;
  overflow: hidden;
  border-bottom: 1px solid #1f1a18;
}
.hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background:
    radial-gradient(ellipse 900px 500px at 75% 35%, rgba(192, 57, 43, 0.28), transparent 70%),
    radial-gradient(ellipse 700px 500px at 20% 70%, rgba(232, 93, 36, 0.20), transparent 70%),
    linear-gradient(180deg, #0b0b0b 0%, #120e0d 50%, #0b0b0b 100%);
}
.hero-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(2px);
}
.hero-glow-a {
  width: 520px;
  height: 520px;
  top: 8%;
  right: 8%;
  background: radial-gradient(circle at 30% 30%, rgba(232, 93, 36, 0.55), rgba(192, 57, 43, 0.15) 45%, transparent 70%);
  opacity: 0.7;
}
.hero-glow-b {
  width: 320px;
  height: 320px;
  bottom: 10%;
  left: 5%;
  background: radial-gradient(circle at 30% 30%, rgba(192, 57, 43, 0.5), transparent 70%);
  opacity: 0.6;
}
.hero-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.012) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.012) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(ellipse 70% 70% at 50% 40%, black 30%, transparent 100%);
  -webkit-mask-image: radial-gradient(ellipse 70% 70% at 50% 40%, black 30%, transparent 100%);
}

.hero-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 0.85fr);
  gap: 36px;
  align-items: center;
}
.hero-copy { min-width: 0; }
.hero-panel {
  background: rgba(23, 29, 24, 0.72);
  border: 1px solid rgba(242, 194, 48, 0.20);
  border-radius: 14px;
  padding: 28px 26px;
  backdrop-filter: blur(6px);
  box-shadow: 0 16px 40px rgba(0,0,0,0.25);
}
.hero-panel-label {
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--orange);
  margin-bottom: 18px;
}
.hero-panel-note {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
  display: flex;
  gap: 12px;
  align-items: flex-start;
  color: var(--ink-muted);
  font-size: 0.95rem;
}
.hero-panel-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 0 5px rgba(31,157,85,0.12);
  flex-shrink: 0;
  margin-top: 6px;
}
.section-lead-left { margin-inline: 0; text-align: left; }
.hero-inner {
  position: relative;
  z-index: 2;
  max-width: 980px;
  padding-block: 30px;
}
.hero-eyebrow {
  margin-bottom: 28px;
}
.hero-title {
  font-family: 'Bebas Neue', Impact, 'Arial Black', sans-serif;
  line-height: 0.88;
  letter-spacing: 0.01em;
  text-transform: uppercase;
  margin-bottom: 30px;
}
.hero-title-top {
  display: block;
  font-size: clamp(3.4rem, 11vw, 8.6rem);
  color: var(--ink);
}
.hero-title-bottom {
  display: block;
  font-size: clamp(3.4rem, 11vw, 8.6rem);
  color: var(--ink);
  -webkit-text-stroke: 0px;
}
.hero-lead {
  font-size: clamp(1.02rem, 2.2vw, 1.28rem);
  line-height: 1.85;
  color: #ddd3cb;
  max-width: 680px;
  margin-bottom: 36px;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-bottom: 44px;
}
.hero-actions-center {
  justify-content: center;
}
.hero-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 28px 48px;
  padding-top: 28px;
  border-top: 1px solid rgba(255,255,255,0.1);
  max-width: 680px;
}
.stat {
  min-width: 100px;
}
.stat-num {
  display: block;
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 2.6rem;
  line-height: 1;
  color: var(--ink);
  letter-spacing: 0.02em;
  margin-bottom: 6px;
}
.stat-accent {
  color: var(--orange);
}
.stat-label {
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #a9a099;
}
.hero-scroll {
  position: absolute;
  right: 28px;
  bottom: 28px;
  display: inline-flex;
  align-items: center;
  gap: 14px;
  color: #a9a099;
  text-decoration: none;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  z-index: 2;
  padding: 8px;
}
.hero-scroll:hover {
  color: var(--orange);
}
.hero-scroll-line {
  width: 1px;
  height: 40px;
  background: linear-gradient(to bottom, var(--orange), transparent);
}

/* ==========================================
   SECTIONS
   ========================================== */
.section {
  padding: 96px 0;
  position: relative;
}
.section-dark {
  background: #100e0d;
  border-top: 1px solid #1f1a18;
  border-bottom: 1px solid #1f1a18;
}
.section-header {
  margin-bottom: 44px;
}
.section-header-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}
.section-header-center {
  text-align: center;
  margin-bottom: 52px;
}
.link-arrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--ink);
  text-decoration: none;
  font-size: 0.86rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 6px 0;
  border-bottom: 1px solid #5a504a;
  transition: color var(--transition), border-color var(--transition), gap var(--transition);
  white-space: nowrap;
}
.link-arrow:hover {
  color: var(--orange);
  border-color: var(--orange);
  gap: 14px;
}

/* Split layout */
.split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 64px;
  align-items: center;
}
.split-align-start {
  align-items: start;
}
.split-content {
  min-width: 0;
}
.split-media {
  min-width: 0;
}

/* Poster / visual frame */
.poster-frame {
  background: linear-gradient(160deg, #2a1410 0%, #141110 40%, #0f0d0c 100%);
  border: 1px solid #3a2a24;
  padding: 14px;
  border-radius: 2px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.4);
  position: relative;
}
.poster-frame::before {
  content: "";
  position: absolute;
  top: 6px;
  left: 6px;
  right: 6px;
  bottom: 6px;
  border: 1px solid rgba(232, 93, 36, 0.25);
  pointer-events: none;
  border-radius: 1px;
}
.poster-inner {
  background:
    radial-gradient(ellipse 60% 50% at 50% 35%, rgba(232, 93, 36, 0.28), transparent 70%),
    linear-gradient(180deg, #1a1210 0%, #100d0c 100%);
  border: 1px solid #3a2a24;
  min-height: 480px;
  padding: 36px 32px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  position: relative;
  overflow: hidden;
}
.poster-inner-alt {
  min-height: 520px;
}
.poster-frame-tall .poster-inner {
  min-height: 560px;
}
.poster-top {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  position: relative;
  z-index: 2;
}
.poster-label {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #cfc2b8;
}
.poster-label-accent {
  color: var(--orange);
}
.poster-center {
  text-align: center;
  padding: 30px 0;
  position: relative;
  z-index: 2;
}
.poster-kicker {
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #d8cdc4;
  margin-bottom: 10px;
}
.poster-title {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: clamp(5rem, 10vw, 8.5rem);
  line-height: 0.85;
  color: var(--ink);
  letter-spacing: 0.02em;
  margin-bottom: 8px;
}
.poster-title-mid {
  font-size: clamp(4.2rem, 9vw, 7rem);
}
.poster-sub {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: clamp(1.6rem, 3.5vw, 2.8rem);
  line-height: 1;
  letter-spacing: 0.28em;
  color: var(--orange);
  margin-left: 0.28em;
}
.poster-bottom {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  position: relative;
  z-index: 2;
}
.poster-line {
  flex: 1;
  height: 1px;
  background: #5a3a30;
  max-width: 120px;
}
.poster-tag {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #d8cdc4;
  white-space: nowrap;
}
.poster-rings {
  position: absolute;
  right: -60px;
  bottom: -60px;
  width: 280px;
  height: 280px;
  pointer-events: none;
}
.poster-rings span {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(232, 93, 36, 0.28);
}
.poster-rings span:nth-child(1) { inset: 0; }
.poster-rings span:nth-child(2) { inset: 40px; border-color: rgba(192, 57, 43, 0.28); }
.poster-rings span:nth-child(3) { inset: 80px; }
.poster-vibe-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin: 10px 0 24px;
  position: relative;
  z-index: 2;
}
.vibe-pill {
  display: inline-block;
  padding: 8px 14px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #f0e6df;
  border: 1px solid #6a3a2a;
  background: rgba(0,0,0,0.25);
  border-radius: 2px;
}

/* Features */
.features-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;
}
.features-grid-three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.feature-card {
  background: #161312;
  border: 1px solid #2a2422;
  padding: 32px 28px;
  border-radius: 4px;
  transition: transform var(--transition), border-color var(--transition), background-color var(--transition);
  min-width: 0;
}
.feature-card:hover {
  transform: translateY(-3px);
  border-color: #5a3328;
  background: #1a1513;
}
.feature-icon {
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--orange);
  background: rgba(232, 93, 36, 0.1);
  border: 1px solid rgba(232, 93, 36, 0.25);
  border-radius: 4px;
  margin-bottom: 22px;
}
.feature-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 10px;
  line-height: 1.3;
}
.feature-text {
  font-size: 0.94rem;
  line-height: 1.75;
  color: #cfc5be;
}

/* CTA banner */
.cta-banner {
  position: relative;
  background: #100d0c;
  padding: 100px 0;
  border-bottom: 1px solid #1f1a18;
  overflow: hidden;
}
.cta-banner-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 700px 400px at 50% 100%, rgba(192, 57, 43, 0.25), transparent 70%),
    radial-gradient(ellipse 500px 300px at 20% 20%, rgba(232, 93, 36, 0.12), transparent 70%);
}
.cta-banner-bg .hero-glow-a {
  top: -100px;
  left: 50%;
  right: auto;
  transform: translateX(-50%);
  width: 600px;
  height: 300px;
}
.cta-banner-inner {
  position: relative;
  z-index: 2;
  text-align: center;
  max-width: 860px;
  margin-inline: auto;
}
.cta-banner .section-lead {
  margin-bottom: 32px;
}
.cta-note {
  margin-top: 22px;
  font-size: 0.88rem;
  color: #b8aea7;
  line-height: 1.7;
}
.cta-note strong {
  color: #e6ddd6;
}
/* ==========================================
   FOOTER
   ========================================== */
.site-footer {
  background: #080707;
  border-top: 1px solid #241e1c;
  padding: 64px 0 0;
  color: #d5ccc5;
}
.footer-inner {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.5fr) minmax(0, 0.7fr);
  gap: 48px;
  padding-bottom: 40px;
  border-bottom: 1px solid #241e1c;
  align-items: start;
}
.footer-logo {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 2rem;
  letter-spacing: 0.04em;
  color: var(--ink);
  margin-bottom: 8px;
  line-height: 1.1;
}
.footer-tagline {
  font-size: 0.95rem;
  color: #bfb5ae;
  margin-bottom: 24px;
}
.footer-socials {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.social-link {
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #3a3330;
  border-radius: 4px;
  color: #d8d0c9;
  text-decoration: none;
  transition: all var(--transition);
}
.social-link:hover {
  color: var(--orange);
  border-color: var(--orange);
  background: rgba(232, 93, 36, 0.08);
  transform: translateY(-2px);
}
.footer-heading {
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #f0eae5;
  margin-bottom: 18px;
}
.footer-links {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.footer-links a {
  color: #cfc5be;
  text-decoration: none;
  font-size: 0.94rem;
  transition: color var(--transition);
}
.footer-links a:hover {
  color: var(--orange);
}
.footer-contact li {
  font-size: 0.94rem;
  line-height: 1.7;
  color: #cfc5be;
}
.footer-note {
  margin-top: 20px;
  font-size: 0.82rem;
  color: #a9a099;
  line-height: 1.7;
  max-width: 280px;
}
.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 22px 0 32px;
  font-size: 0.82rem;
  color: #8f8680;
  flex-wrap: wrap;
}
.footer-admin-link {
  color: #8f8680;
  text-decoration: none;
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  padding: 6px 0;
  border-bottom: 1px solid transparent;
  transition: color var(--transition), border-color var(--transition);
}
.footer-admin-link:hover {
  color: #cfc5be;
  border-color: #6a5f59;
}

/* ==========================================
   PAGE HERO (inner pages)
   ========================================== */
.page-hero {
  position: relative;
  padding: calc(var(--header-h) + 72px) 0 64px;
  background: #0d0b0a;
  border-bottom: 1px solid #1f1a18;
  overflow: hidden;
}
.page-hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 700px 350px at 75% 30%, rgba(192, 57, 43, 0.25), transparent 70%),
    radial-gradient(ellipse 500px 300px at 10% 80%, rgba(232, 93, 36, 0.16), transparent 70%);
}
.page-hero-inner {
  position: relative;
  z-index: 2;
  display: grid;
  gap: 10px;
}
.page-hero .page-lead { max-width: 640px; }
.page-title {
  font-family: 'Bebas Neue', Impact, 'Arial Black', sans-serif;
  font-size: clamp(3rem, 8vw, 5.8rem);
  line-height: 0.92;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--ink);
  margin-bottom: 20px;
  text-wrap: balance;
}
.page-lead {
  font-size: 1.1rem;
  line-height: 1.85;
  color: #d9d0c9;
  max-width: 700px;
}

/* ==========================================
   ABOUT PAGE
   ========================================== */
.inline-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 20px 40px;
  margin-top: 32px;
  padding-top: 28px;
  border-top: 1px solid #2f2825;
}
.inline-stat-num {
  display: block;
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 2.2rem;
  line-height: 1;
  color: var(--orange);
  margin-bottom: 6px;
}
.inline-stat-label {
  display: block;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #bdb3ac;
}

.members-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;
}
.member-card {
  background: #161312;
  border: 1px solid #2a2422;
  padding: 32px 24px;
  border-radius: 4px;
  text-align: center;
  transition: transform var(--transition), border-color var(--transition);
  min-width: 0;
}
.member-card:hover {
  transform: translateY(-3px);
  border-color: #5a3328;
}
.member-avatar {
  width: 96px;
  height: 96px;
  margin: 0 auto 20px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #4a2118, #1a1311 70%);
  border: 2px solid #5a3328;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.member-initial {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 2.6rem;
  color: #f0e8e2;
  line-height: 1;
  padding-top: 4px;
}
.member-icon {
  position: absolute;
  right: -4px;
  bottom: -4px;
  width: 34px;
  height: 34px;
  background: var(--orange);
  color: #111;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid #161312;
}
.member-role {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--orange);
  margin-bottom: 6px;
}
.member-name {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 1.8rem;
  color: var(--ink);
  letter-spacing: 0.02em;
  margin-bottom: 10px;
  line-height: 1.1;
}
.member-bio {
  font-size: 0.9rem;
  line-height: 1.75;
  color: #cfc5be;
}
.members-note {
  margin-top: 36px;
  text-align: center;
  color: #cfc5be;
  font-size: 0.96rem;
}
.text-link {
  color: var(--orange);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.text-link:hover {
  color: #f28a62;
}

/* ==========================================
   GALLERY
   ========================================== */
.music-card {
  display: grid;
  grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
  gap: 40px;
  align-items: center;
  background: #161312;
  border: 1px solid #2f2725;
  border-radius: 6px;
  padding: 32px;
}
.music-card-visual {
  background: radial-gradient(ellipse 80% 80% at 40% 35%, rgba(232,93,36,0.35), rgba(192,57,43,0.15) 45%, #120f0e 75%);
  border: 1px solid #3a2a24;
  border-radius: 6px;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 28px;
  padding: 32px;
  position: relative;
  overflow: hidden;
}
.music-disc {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 50%, #111 0 14px, #e85d24 14px 16px, #1a1412 16px 28px, #2a1f1c 28px 30px, #1a1412 30px 44px, #2a1f1c 44px 46px, #141110 46px 70px, #2a1a16 70px 72px, #111 72px 100%);
  box-shadow: 0 10px 40px rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.music-disc-inner {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(160deg, #f07a4a, #c0392b);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid #111;
}
.music-disc-label {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 1rem;
  letter-spacing: 0.1em;
  color: #111;
  padding-top: 2px;
}
.eq-bars {
  display: flex;
  align-items: flex-end;
  gap: 5px;
  height: 48px;
}
.eq-bars span {
  width: 6px;
  background: linear-gradient(to top, var(--red), var(--orange));
  border-radius: 2px;
  height: 20px;
  animation: eq 0.9s ease-in-out infinite alternate;
  transform-origin: bottom;
}
.eq-bars span:nth-child(1) { height: 16px; animation-delay: 0s; }
.eq-bars span:nth-child(2) { height: 32px; animation-delay: 0.1s; }
.eq-bars span:nth-child(3) { height: 22px; animation-delay: 0.2s; }
.eq-bars span:nth-child(4) { height: 40px; animation-delay: 0.05s; }
.eq-bars span:nth-child(5) { height: 28px; animation-delay: 0.25s; }
.eq-bars span:nth-child(6) { height: 44px; animation-delay: 0.15s; }
.eq-bars span:nth-child(7) { height: 20px; animation-delay: 0.3s; }
.eq-bars span:nth-child(8) { height: 36px; animation-delay: 0.12s; }
.eq-bars span:nth-child(9) { height: 24px; animation-delay: 0.22s; }
.eq-bars span:nth-child(10) { height: 14px; animation-delay: 0.08s; }
@keyframes eq {
  from { transform: scaleY(0.35); opacity: 0.6; }
  to { transform: scaleY(1); opacity: 1; }
}
.music-eyebrow {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--orange);
  margin-bottom: 10px;
}
.music-title {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: clamp(2rem, 4vw, 3rem);
  line-height: 1;
  color: var(--ink);
  margin-bottom: 14px;
  letter-spacing: 0.02em;
}
.music-desc {
  color: #d6cdc6;
  line-height: 1.8;
  margin-bottom: 24px;
  max-width: 560px;
}
.audio-label {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 0.84rem;
  font-weight: 600;
  color: #efe8e2;
  margin-bottom: 10px;
}
.audio-player {
  width: 100%;
  max-width: 520px;
  height: 48px;
  border-radius: 6px;
  display: block;
}
.audio-note {
  margin-top: 14px;
  font-size: 0.8rem;
  color: #a9a099;
  line-height: 1.75;
  max-width: 560px;
}

/* Gallery grid */
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}
.gallery-loading {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 48px 20px;
  color: #cfc5be;
  font-size: 0.96rem;
}
.spinner {
  width: 22px;
  height: 22px;
  border: 2px solid #3a3330;
  border-top-color: var(--orange);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  flex-shrink: 0;
}
@keyframes spin { to { transform: rotate(360deg); } }

.gallery-card {
  margin: 0;
  min-width: 0;
}
.gallery-trigger {
  display: block;
  width: 100%;
  padding: 0;
  margin: 0;
  border: 1px solid #2f2825;
  background: #1a1615;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  aspect-ratio: 4 / 5;
}
.gallery-trigger img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: saturate(0.72) brightness(0.82);
  transition: transform 320ms ease, filter 320ms ease;
}
.gallery-trigger:hover img,
.gallery-trigger:focus-visible img {
  transform: scale(1.03);
  filter: saturate(0.95) brightness(0.95);
}
.gallery-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.05) 55%);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding: 18px;
  opacity: 0;
  transition: opacity 220ms ease;
}
.gallery-trigger:hover .gallery-overlay,
.gallery-trigger:focus-visible .gallery-overlay {
  opacity: 1;
}
.gallery-overlay-caption {
  font-size: 0.84rem;
  font-weight: 600;
  color: #fff;
  text-align: left;
  line-height: 1.4;
}
.gallery-overlay-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(232, 93, 36, 0.9);
  color: #111;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.gallery-card-caption {
  padding: 10px 2px 0;
  font-size: 0.8rem;
  color: #bdb3ac;
  line-height: 1.5;
  min-height: 1.2em;
}

/* Skeleton cards for demo gallery */
.gallery-skeleton {
  aspect-ratio: 4 / 5;
  border-radius: 4px;
  border: 1px solid #2f2825;
  position: relative;
  overflow: hidden;
  background: #1a1615;
}
.gallery-skeleton-inner {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 20px;
  background: linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.0) 55%);
}
.gallery-skeleton-label {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 1.4rem;
  color: #f0eae5;
  letter-spacing: 0.03em;
  line-height: 1.1;
}
.gallery-skeleton-sub {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #f0a070;
  margin-top: 6px;
}
.sk-a { background: radial-gradient(ellipse 80% 60% at 60% 30%, #6a2a1a, #1a1311 70%); }
.sk-b { background: radial-gradient(ellipse 80% 60% at 30% 60%, #7a3a1a, #1a1311 70%); }
.sk-c { background: radial-gradient(ellipse 80% 60% at 70% 50%, #5a2a22, #1a1311 70%); }
.sk-d { background: radial-gradient(ellipse 80% 60% at 40% 30%, #7a3218, #1a1311 70%); }
.sk-e { background: radial-gradient(ellipse 80% 60% at 50% 40%, #632a1e, #1a1311 70%); }
.sk-f { background: radial-gradient(ellipse 80% 60% at 30% 30%, #7a3f1a, #1a1311 70%); }
.sk-g { background: radial-gradient(ellipse 80% 60% at 65% 55%, #5a2520, #1a1311 70%); }
.sk-h { background: radial-gradient(ellipse 80% 60% at 45% 35%, #6d2f18, #1a1311 70%); }

.gallery-empty {
  grid-column: 1 / -1;
  padding: 44px 28px;
  background: #161312;
  border: 1px dashed #3a3330;
  border-radius: 6px;
  text-align: center;
  color: #d6cdc6;
}
.gallery-empty-icon {
  color: #6a5f59;
  margin: 0 auto 16px;
  width: 48px;
  height: 48px;
}
.gallery-empty h3 {
  font-size: 1.2rem;
  color: #f0eae5;
  margin-bottom: 8px;
  font-weight: 700;
}
.gallery-empty p {
  color: #bdb3ac;
  line-height: 1.75;
  max-width: 520px;
  margin-inline: auto;
}
/* ==========================================
   LIGHTBOX
   ========================================== */
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 800;
  display: none;
  padding: 20px;
}
.lightbox.is-open {
  display: flex;
  align-items: center;
  justify-content: center;
}
.lightbox-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.88);
}
.lightbox-panel {
  position: relative;
  z-index: 2;
  width: min(100%, 1100px);
  max-height: calc(100vh - 40px);
  display: flex;
  flex-direction: column;
  margin-inline: auto;
}
.lightbox-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 4px 14px;
}
.lightbox-counter {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #d8d0c9;
}
.lightbox-close {
  width: 46px;
  height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  border: 1px solid #4a4441;
  border-radius: 4px;
  background: rgba(20,18,17,0.7);
}
.lightbox-close:hover {
  color: var(--orange);
  border-color: var(--orange);
}
.lightbox-figure {
  margin: 0;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
  min-width: 0;
}
.lightbox-image-wrap {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f0d0c;
  border: 1px solid #2a2422;
  border-radius: 4px;
  min-height: 200px;
  max-height: calc(100vh - 170px);
  overflow: hidden;
}
.lightbox-img {
  max-width: 100%;
  max-height: calc(100vh - 170px);
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
}
.lightbox-nav {
  width: 48px;
  height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  border: 1px solid #4a4441;
  border-radius: 4px;
  background: rgba(20,18,17,0.7);
  flex-shrink: 0;
}
.lightbox-nav:hover {
  color: var(--orange);
  border-color: var(--orange);
}
.lightbox-caption {
  min-height: 1.2em;
  padding: 14px 64px 0;
  text-align: center;
  font-size: 0.92rem;
  color: #e6ddd6;
  line-height: 1.6;
}

/* ==========================================
   GIGS
   ========================================== */
.gigs-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.filter-tab {
  padding: 10px 18px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #d0c7c0;
  background: transparent;
  border: 1px solid #3a3330;
  border-radius: 3px;
  transition: all var(--transition);
}
.filter-tab:hover {
  color: #fff;
  border-color: #6a5f59;
}
.filter-tab.active {
  background: var(--orange);
  color: #111;
  border-color: var(--orange);
}
.gigs-count {
  font-size: 0.84rem;
  color: #bdb3ac;
}
.gigs-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.gig-card {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr) auto;
  gap: 24px;
  align-items: start;
  padding: 24px;
  background: #161312;
  border: 1px solid #2a2422;
  border-radius: 6px;
  transition: border-color var(--transition);
  min-width: 0;
}
.gig-card:hover {
  border-color: #4a3a34;
}
.gig-date-block {
  width: 92px;
  min-height: 92px;
  background: linear-gradient(180deg, #2a1612 0%, #1a1210 100%);
  border: 1px solid #4a2d24;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px;
  text-align: center;
  flex-shrink: 0;
}
.gig-month {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--orange);
  line-height: 1.2;
}
.gig-day {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 2.8rem;
  line-height: 0.95;
  color: #f5f1ee;
  margin: 4px 0;
}
.gig-year {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #bdb3ac;
}
.gig-body {
  min-width: 0;
  padding-top: 2px;
}
.gig-meta-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  margin-bottom: 8px;
}
.gig-badge {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  border-radius: 3px;
  border: 1px solid transparent;
}
.gig-badge-upcoming {
  color: #ffd9c9;
  background: rgba(232, 93, 36, 0.14);
  border-color: rgba(232, 93, 36, 0.35);
}
.gig-badge-past {
  color: #cfc5be;
  background: rgba(255,255,255,0.04);
  border-color: #3a3330;
}
.gig-weekday {
  font-size: 0.8rem;
  color: #bdb3ac;
  font-weight: 500;
}
.gig-title {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 2rem;
  line-height: 1;
  letter-spacing: 0.02em;
  color: #f5f1ee;
  margin-bottom: 12px;
  word-wrap: break-word;
}
.gig-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  margin-bottom: 10px;
}
.gig-detail {
  display: inline-flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.9rem;
  color: #d8d0c9;
  line-height: 1.5;
  min-width: 0;
}
.gig-detail svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--orange);
}
.gig-detail span {
  min-width: 0;
  overflow-wrap: break-word;
}
.gig-notes {
  font-size: 0.88rem;
  color: #bdb3ac;
  line-height: 1.75;
  margin-top: 10px;
  max-width: 720px;
  white-space: pre-wrap;
  overflow-wrap: break-word;
}
.gig-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-end;
  padding-top: 4px;
}
.map-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #f0e8e2;
  text-decoration: none;
  border: 1px solid #4a4441;
  border-radius: 3px;
  background: transparent;
  transition: all var(--transition);
  white-space: nowrap;
}
.map-link:hover {
  color: var(--orange);
  border-color: var(--orange);
  background: rgba(232, 93, 36, 0.06);
}
.map-link svg {
  flex-shrink: 0;
}

/* Next show card (home) */
.next-gig-card {
  min-width: 0;
}
.next-gig-loading {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 28px 0;
  color: #cfc5be;
}
.next-show-card {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr) auto;
  gap: 32px;
  align-items: center;
  padding: 32px;
  background: #161312;
  border: 1px solid #3a2a24;
  border-radius: 6px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}
.next-show-date {
  width: 120px;
  min-height: 120px;
  background: linear-gradient(180deg, #3a1a14 0%, #1a1210 100%);
  border: 1px solid #6a3326;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px;
  text-align: center;
}
.next-show-month {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--orange);
}
.next-show-day {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 3.6rem;
  line-height: 0.9;
  color: #f5f1ee;
  margin: 6px 0;
}
.next-show-weekday {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #d8d0c9;
}
.next-show-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--orange);
  margin-bottom: 10px;
}
.next-show-label::before {
  content: "";
  width: 7px;
  height: 7px;
  background: var(--orange);
  border-radius: 50%;
  box-shadow: 0 0 0 4px rgba(232,93,36,0.15);
}
.next-show-title {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: clamp(2rem, 4.5vw, 3.4rem);
  line-height: 0.95;
  color: #f5f1ee;
  margin-bottom: 14px;
  letter-spacing: 0.02em;
  word-wrap: break-word;
}
.next-show-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
}
.next-show-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-end;
}
.next-show-empty {
  padding: 36px 28px;
  background: #161312;
  border: 1px dashed #3a3330;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}
.next-show-empty-title {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 1.8rem;
  color: #f0eae5;
  margin-bottom: 6px;
  letter-spacing: 0.02em;
}
.next-show-empty-text {
  color: #cfc5be;
  line-height: 1.75;
  max-width: 620px;
}
/* ==========================================
   FORMS / BOOKING
   ========================================== */
.booking-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 48px;
  align-items: start;
}
.booking-info {
  min-width: 0;
}
.booking-form-wrap {
  min-width: 0;
}
.form-card {
  background: #161312;
  border: 1px solid #2f2825;
  border-radius: 8px;
  padding: 32px;
  box-shadow: var(--shadow);
}
.form-card-header {
  margin-bottom: 22px;
  padding-bottom: 20px;
  border-bottom: 1px solid #2f2825;
}
.form-card-title {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 2rem;
  line-height: 1;
  color: #f5f1ee;
  margin-bottom: 6px;
  letter-spacing: 0.02em;
}
.form-card-sub {
  font-size: 0.86rem;
  color: #bdb3ac;
}
.req {
  color: var(--orange);
  font-weight: 700;
}

.form-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 18px;
}
.field {
  min-width: 0;
}
.field-full {
  grid-column: 1 / -1;
}
.field-label {
  display: inline-block;
  font-size: 0.84rem;
  font-weight: 700;
  color: #f0eae5;
  margin-bottom: 8px;
}
.field-optional {
  color: #a9a099;
  font-weight: 500;
}
.field-input {
  display: block;
  width: 100%;
  min-width: 0;
  padding: 14px 14px;
  font-size: 0.96rem;
  line-height: 1.4;
  color: #f5f1ee;
  background: #100e0d;
  border: 1px solid #4a4441;
  border-radius: 4px;
  transition: border-color var(--transition), box-shadow var(--transition), background-color var(--transition);
  min-height: 50px;
}
.field-input::placeholder {
  color: #7f7771;
}
.field-input:hover {
  border-color: #7a6a62;
}
.field-input:focus {
  border-color: var(--orange);
  box-shadow: 0 0 0 3px rgba(232, 93, 36, 0.12);
  outline: none;
}
.field-input[aria-invalid="true"] {
  border-color: #d86a5a;
  box-shadow: 0 0 0 1px rgba(216, 106, 90, 0.25);
}
.field-textarea {
  resize: vertical;
  min-height: 140px;
  line-height: 1.7;
}
select.field-input {
  cursor: pointer;
  padding-right: 38px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none'%3E%3Cpath d='m6 9 6 6 6-6' stroke='%23d8d0c9' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}
select.field-input option {
  background: #161312;
  color: #f5f1ee;
}
.field-input[type="date"],
.field-input[type="time"] {
  min-width: 0;
}
.field-hint {
  margin-top: 8px;
  font-size: 0.78rem;
  color: #a9a099;
  line-height: 1.65;
}
.field-error {
  min-height: 1.2em;
  margin-top: 8px;
  font-size: 0.78rem;
  line-height: 1.5;
  color: #ff9a8d;
}
.field-error:empty {
  margin-top: 0;
  min-height: 0;
}
.field-meta {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.char-count {
  margin-top: 8px;
  font-size: 0.76rem;
  color: #a9a099;
  white-space: nowrap;
  flex-shrink: 0;
  margin-left: auto;
}
.field-meta .field-error {
  flex: 1;
}

.form-message {
  display: none;
  padding: 14px 16px;
  border-radius: 4px;
  font-size: 0.9rem;
  line-height: 1.7;
  margin-bottom: 20px;
  border: 1px solid transparent;
}
.form-message.show {
  display: block;
}
.form-message.is-success {
  display: block;
  background: #10261b;
  color: #cfeee0;
  border-color: #2e6a4e;
}
.form-message.is-error {
  display: block;
  background: #2a1412;
  color: #ffd8d3;
  border-color: #7a3330;
}
.form-message.is-info {
  display: block;
  background: #2a2012;
  color: #ffe8c7;
  border-color: #7a5a2a;
}

.form-footer {
  margin-top: 26px;
  padding-top: 22px;
  border-top: 1px solid #2f2825;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}
.form-footnote {
  font-size: 0.78rem;
  color: #a9a099;
  line-height: 1.75;
  max-width: 320px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.form-footnote svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: #cfc5be;
}
.btn-submit {
  min-width: 220px;
  justify-content: center;
}
.btn-submit.is-loading {
  opacity: 0.75;
}

/* Steps */
.steps-list {
  list-style: none;
  margin: 28px 0 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.step-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}
.step-num {
  width: 34px;
  height: 34px;
  background: rgba(232, 93, 36, 0.12);
  border: 1px solid rgba(232, 93, 36, 0.35);
  color: var(--orange);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.82rem;
  font-weight: 800;
  flex-shrink: 0;
}
.step-title {
  font-weight: 700;
  color: #f0eae5;
  margin-bottom: 4px;
  font-size: 0.96rem;
}
.step-text {
  font-size: 0.88rem;
  color: #cfc5be;
  line-height: 1.75;
}

.notice-card {
  display: flex;
  gap: 16px;
  padding: 20px;
  background: #1a1412;
  border: 1px solid #5a3328;
  border-left: 4px solid var(--orange);
  border-radius: 4px;
  margin-bottom: 28px;
}
.notice-icon {
  color: var(--orange);
  flex-shrink: 0;
  margin-top: 2px;
}
.notice-title {
  font-weight: 700;
  color: #f5f1ee;
  margin-bottom: 4px;
  font-size: 0.94rem;
}
.notice-text {
  font-size: 0.86rem;
  color: #d6cdc6;
  line-height: 1.75;
}

.contact-mini-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #bdb3ac;
  margin-bottom: 8px;
}
.contact-mini-phone {
  color: #d6cdc6;
  margin-top: 6px;
  font-size: 0.94rem;
}

/* ==========================================
   CONTACT PAGE
   ========================================== */
.contact-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.8fr);
  gap: 48px;
  align-items: start;
}
.contact-cards {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-top: 32px;
  margin-bottom: 32px;
}
.contact-card {
  display: flex;
  gap: 18px;
  padding: 22px 0;
  border-bottom: 1px solid #2a2422;
  align-items: flex-start;
}
.contact-card:last-child {
  border-bottom: none;
  padding-bottom: 0;
}
.contact-card:first-of-type {
  padding-top: 0;
}
.contact-card-icon {
  width: 48px;
  height: 48px;
  background: rgba(232, 93, 36, 0.1);
  border: 1px solid rgba(232, 93, 36, 0.25);
  color: var(--orange);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.contact-card-label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #bdb3ac;
  margin-bottom: 6px;
}
.contact-card-value {
  font-size: 1.05rem;
  color: #f0eae5;
  line-height: 1.5;
  word-wrap: break-word;
}
.contact-card-note {
  margin-top: 6px;
  font-size: 0.84rem;
  color: #a9a099;
  line-height: 1.7;
}

.social-links-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 14px;
}
.social-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  background: #161312;
  border: 1px solid #3a3330;
  border-radius: 4px;
  color: #e6ddd6;
  text-decoration: none;
  font-size: 0.86rem;
  font-weight: 600;
  transition: all var(--transition);
}
.social-pill:hover {
  color: var(--orange);
  border-color: var(--orange);
  background: rgba(232,93,36,0.06);
}

.contact-aside {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.contact-cta-card {
  background: linear-gradient(180deg, #201412 0%, #161312 100%);
  border: 1px solid #4a2d24;
  border-radius: 8px;
  padding: 32px;
}
.contact-cta-title {
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 2.2rem;
  line-height: 1;
  color: #f5f1ee;
  margin-bottom: 14px;
  letter-spacing: 0.02em;
}
.contact-cta-text {
  color: #d6cdc6;
  line-height: 1.8;
  margin-bottom: 24px;
  font-size: 0.96rem;
}
.contact-note-card {
  background: #161312;
  border: 1px solid #2f2825;
  border-radius: 8px;
  padding: 28px 32px;
}
.contact-note-title {
  font-size: 1rem;
  font-weight: 700;
  color: #f0eae5;
  margin-bottom: 18px;
}
.check-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.check-list li {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  font-size: 0.9rem;
  color: #d6cdc6;
  line-height: 1.7;
}
.check-icon {
  color: var(--orange);
  flex-shrink: 0;
  margin-top: 2px;
}

/* ==========================================
   ADMIN
   ========================================== */
.admin-body {
  background: #0b0b0b;
}
.admin-main {
  padding-top: calc(var(--header-h) + 48px);
  padding-bottom: 64px;
  min-height: calc(100vh - 100px);
}
.admin-page-header {
  margin-bottom: 28px;
}
.admin-page-title {
  font-size: clamp(2.6rem, 7vw, 4.6rem);
  margin-bottom: 10px;
}
.admin-page-lead {
  font-size: 1rem;
}
.admin-config-warning {
  padding: 18px 20px;
  background: #2a2012;
  border: 1px solid #7a5a2a;
  color: #ffe8c7;
  border-radius: 6px;
  margin-bottom: 24px;
  line-height: 1.75;
  font-size: 0.92rem;
}
.admin-config-warning strong {
  color: #fff4df;
}
.admin-dashboard { min-width: 0; }
.admin-topbar-left { min-width: 0; }
.next-show-body { min-width: 0; }

.admin-config-warning a {
  color: #ffd08a;
}

.admin-panel {
  background: #141210;
  border: 1px solid #2a2422;
  border-radius: 8px;
  padding: 28px;
  margin-bottom: 28px;
}
.admin-panel-inner {
  max-width: 520px;
  margin-inline: auto;
}
.admin-login-card {
  max-width: 480px;
  margin-inline: auto;
}
.admin-section-title {
  font-size: clamp(1.8rem, 4vw, 2.8rem);
  margin-bottom: 10px;
}
.admin-panel-sub {
  color: #bdb3ac;
  font-size: 0.9rem;
  line-height: 1.75;
  margin-top: -6px;
}
.admin-panel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.admin-login-note {
  margin-top: 18px;
  font-size: 0.8rem;
  color: #a9a099;
  line-height: 1.7;
}

.admin-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.admin-form .btn {
  align-self: flex-start;
  margin-top: 6px;
}

.admin-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding: 18px 22px;
  background: #161312;
  border: 1px solid #2a2422;
  border-radius: 8px;
  margin-bottom: 24px;
}
.admin-signed-in-label {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #a9a099;
  margin-bottom: 4px;
}
.admin-signed-in-email {
  font-size: 0.96rem;
  color: #f0eae5;
  font-weight: 600;
  word-break: break-word;
}
.admin-topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.admin-live-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #d6cdc6;
  padding: 8px 12px;
  background: #100e0d;
  border: 1px solid #2f2825;
  border-radius: 4px;
}
.admin-live-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #7a706a;
  flex-shrink: 0;
}
.admin-live-dot.is-live {
  background: #4caf7a;
  box-shadow: 0 0 0 4px rgba(76, 175, 122, 0.15);
}
.admin-live-dot.is-error {
  background: #e05a4a;
  box-shadow: 0 0 0 4px rgba(224, 90, 74, 0.12);
}

.admin-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
.admin-stat {
  background: #100e0d;
  border: 1px solid #2a2422;
  border-radius: 6px;
  padding: 20px 18px;
  min-width: 0;
}
.admin-stat-num {
  display: block;
  font-family: 'Bebas Neue', Impact, sans-serif;
  font-size: 2.4rem;
  line-height: 1;
  color: var(--orange);
  margin-bottom: 6px;
}
.admin-stat-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #bdb3ac;
}

.admin-toolbar {
  margin-bottom: 20px;
}
.admin-bookings-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.booking-admin-card {
  background: #100e0d;
  border: 1px solid #2f2825;
  border-radius: 6px;
  padding: 20px;
  min-width: 0;
}
.booking-admin-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.booking-admin-name {
  font-size: 1.1rem;
  font-weight: 700;
  color: #f5f1ee;
  margin-bottom: 4px;
  word-wrap: break-word;
}
.booking-admin-sub {
  font-size: 0.8rem;
  color: #a9a099;
}
.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  border-radius: 3px;
  border: 1px solid transparent;
  white-space: nowrap;
  flex-shrink: 0;
}
.status-pending {
  color: #ffe0a3;
  background: rgba(232, 164, 74, 0.12);
  border-color: rgba(232, 164, 74, 0.35);
}
.status-confirmed {
  color: #bfead5;
  background: rgba(76, 175, 122, 0.12);
  border-color: rgba(76, 175, 122, 0.35);
}
.status-declined {
  color: #ffbdb4;
  background: rgba(224, 90, 74, 0.10);
  border-color: rgba(224, 90, 74, 0.30);
}

.booking-admin-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px 20px;
  margin-bottom: 14px;
}
.booking-field-label {
  display: block;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #a9a099;
  margin-bottom: 5px;
}
.booking-field-value {
  font-size: 0.9rem;
  color: #e6ddd6;
  line-height: 1.65;
  word-wrap: break-word;
  overflow-wrap: break-word;
}
.booking-field-value a {
  color: #f0a070;
}
.booking-message-block {
  padding-top: 14px;
  border-top: 1px solid #24201e;
  margin-top: 4px;
}
.booking-admin-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid #24201e;
}
.btn-action {
  padding: 10px 16px;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  border-radius: 4px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all var(--transition);
  font-family: 'Barlow', sans-serif;
}
.btn-confirm {
  background: rgba(76, 175, 122, 0.14);
  color: #c9f0dc;
  border-color: rgba(76, 175, 122, 0.4);
}
.btn-confirm:hover {
  background: rgba(76, 175, 122, 0.24);
}
.btn-decline {
  background: rgba(224, 90, 74, 0.10);
  color: #ffd0ca;
  border-color: rgba(224, 90, 74, 0.35);
}
.btn-decline:hover {
  background: rgba(224, 90, 74, 0.2);
}
.btn-action:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.admin-split {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: 32px;
  align-items: start;
}
.admin-form-wrap {
  min-width: 0;
  padding: 24px;
  background: #100e0d;
  border: 1px solid #2a2422;
  border-radius: 6px;
}
.admin-list-wrap {
  min-width: 0;
}
.admin-subheading {
  font-size: 1rem;
  font-weight: 700;
  color: #f0eae5;
  margin-bottom: 18px;
}
.admin-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.admin-list-header .admin-subheading {
  margin-bottom: 0;
}

/* Admin gigs list */
.admin-gigs-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.admin-gig-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  background: #100e0d;
  border: 1px solid #2a2422;
  border-radius: 6px;
  min-width: 0;
}
.admin-gig-info {
  min-width: 0;
  flex: 1;
}
.admin-gig-title {
  font-weight: 700;
  color: #f0eae5;
  margin-bottom: 4px;
  font-size: 0.96rem;
  word-wrap: break-word;
}
.admin-gig-meta {
  font-size: 0.8rem;
  color: #bdb3ac;
  line-height: 1.7;
}
.admin-gig-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
  align-items: flex-start;
}
.btn-danger {
  padding: 9px 14px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  border-radius: 4px;
  border: 1px solid rgba(224, 90, 74, 0.35);
  background: transparent;
  color: #ffbdb4;
  cursor: pointer;
  font-family: 'Barlow', sans-serif;
  transition: all var(--transition);
}
.btn-danger:hover {
  background: rgba(224, 90, 74, 0.12);
}
.btn-danger:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* Admin gallery */
.admin-gallery-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
.admin-photo-card {
  background: #100e0d;
  border: 1px solid #2a2422;
  border-radius: 6px;
  overflow: hidden;
  min-width: 0;
}
.admin-photo-thumb {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  display: block;
  background: #1a1615;
}
.admin-photo-body {
  padding: 14px;
}
.admin-photo-caption {
  font-size: 0.84rem;
  color: #e6ddd6;
  line-height: 1.6;
  margin-bottom: 10px;
  word-wrap: break-word;
  min-height: 1.2em;
}
.admin-photo-meta {
  font-size: 0.72rem;
  color: #a9a099;
  margin-bottom: 12px;
}
.admin-photo-actions {
  display: flex;
  gap: 8px;
}

.field-input-file {
  padding: 10px 12px;
  height: auto;
}
.field-input-file::file-selector-button {
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 8px 12px;
  margin-right: 12px;
  border: 1px solid #5a504a;
  border-radius: 4px;
  background: #1f1a18;
  color: #f0eae5;
  cursor: pointer;
}
.field-input-file::file-selector-button:hover {
  border-color: var(--orange);
  color: var(--orange);
}
.upload-preview {
  margin-top: 4px;
}
.upload-preview-img {
  width: 100%;
  max-width: 320px;
  height: auto;
  border-radius: 6px;
  border: 1px solid #3a3330;
  display: block;
  background: #100e0d;
}

.empty-state {
  padding: 28px 22px;
  background: #100e0d;
  border: 1px dashed #3a3330;
  border-radius: 6px;
  text-align: center;
  color: #cfc5be;
}
.empty-state-title {
  font-weight: 700;
  color: #f0eae5;
  margin-bottom: 6px;
  font-size: 1rem;
}
.empty-state-text {
  font-size: 0.86rem;
  line-height: 1.75;
  color: #bdb3ac;
}
.empty-state-error {
  border-color: #6a3330;
  background: #1a1211;
}
.empty-state-error .empty-state-title {
  color: #ffd8d3;
}

.status-message {
  margin-top: 16px;
  font-size: 0.88rem;
  color: #cfc5be;
  line-height: 1.7;
  min-height: 1.2em;
}
.status-message:empty {
  min-height: 0;
  margin-top: 0;
}
.status-message.is-error {
  color: #ffbdb4;
}

/* ==========================================
   RESPONSIVE
   ========================================== */
@media (max-width: 1120px) {
  .features-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .members-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .gallery-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .booking-admin-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .next-show-card {
    grid-template-columns: 110px minmax(0, 1fr);
  }
  .next-show-actions {
    grid-column: 1 / -1;
    align-items: flex-start;
    flex-direction: row;
    flex-wrap: wrap;
  }
}

@media (max-width: 980px) {
  .split,
  .booking-layout,
  .contact-layout,
  .admin-split {
    grid-template-columns: minmax(0, 1fr);
    gap: 36px;
  }
  .music-card {
    grid-template-columns: minmax(0, 1fr);
  }
  .footer-inner {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 32px;
  }
  .footer-brand {
    grid-column: 1 / -1;
  }
  .gig-card {
    grid-template-columns: 84px minmax(0, 1fr);
  }
  .gig-actions {
    grid-column: 1 / -1;
    align-items: flex-start;
    padding-top: 0;
  }
}

@media (max-width: 980px) {
  :root {
    --header-h: 74px;
  }
  .nav-toggle {
    display: inline-flex;
  }
  .site-nav {
    position: absolute;
    top: calc(100% + 1px);
    left: 0;
    right: 0;
    background: rgba(11, 11, 11, 0.98);
    border-bottom: 1px solid #2a2422;
    padding: 10px 0 18px;
    display: none;
    margin-left: 0;
    max-height: calc(100vh - var(--header-h));
    overflow-y: auto;
  }
  .site-nav.is-open {
    display: block;
  }
  .nav-list {
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
    width: min(100% - 48px, var(--maxw));
    margin-inline: auto;
  }
  .nav-link {
    display: block;
    padding: 14px 10px;
  }
  .nav-link.active::after {
    display: none;
  }
  .nav-link-cta {
    margin-left: 0;
    margin-top: 10px;
    text-align: center;
  }
  .hero {
    min-height: auto;
    padding-top: calc(var(--header-h) + 36px);
    padding-bottom: 56px;
  }
  .hero-scroll {
    display: none;
  }
  .admin-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .section {
    padding: 72px 0;
  }
  .container {
    width: min(100% - 40px, var(--maxw));
  }
  .form-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .field-full {
    grid-column: auto;
  }
  .gallery-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .members-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .features-grid,
  .features-grid-three {
    grid-template-columns: minmax(0, 1fr);
  }
  .next-show-card {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    padding: 24px;
  }
  .next-show-date {
    width: 100px;
    min-height: 100px;
  }
  .next-show-actions {
    flex-direction: column;
    align-items: flex-start;
  }
  .gig-card {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .gig-date-block {
    width: 84px;
    min-height: 84px;
  }
  .form-card {
    padding: 24px 20px;
  }
  .form-footer {
    flex-direction: column;
    align-items: flex-start;
  }
  .btn-submit {
    width: 100%;
  }
  .footer-inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
  .booking-admin-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .admin-gallery-list {
    grid-template-columns: minmax(0, 1fr);
  }
  .lightbox-figure {
    grid-template-columns: 1fr 1fr;
    grid-template-areas:
      "img img"
      "prev next";
    gap: 10px;
  }
  .lightbox-image-wrap { grid-area: img; }
  .lightbox-prev { grid-area: prev; justify-self: start; }
  .lightbox-next { grid-area: next; justify-self: end; }
  .lightbox-caption { padding: 14px 10px 0; }
  .admin-panel { padding: 22px 18px; }
  .admin-form-wrap { padding: 20px 16px; }
  .admin-gig-row { flex-direction: column; }
}

@media (max-width: 420px) {
  .container {
    width: min(100% - 32px, var(--maxw));
  }
  .gallery-grid {
    grid-template-columns: 1fr;
  }
  .hero-actions {
    flex-direction: column;
    align-items: flex-start;
  }
  .hero-actions .btn {
    width: 100%;
    max-width: 320px;
    justify-content: center;
  }
  .hero-actions-center .btn {
    max-width: 320px;
  }
  .stat { min-width: 80px; }
  .stat-num { font-size: 2.2rem; }
  .poster-inner { padding: 28px 20px; min-height: 400px; }
  .poster-title { font-size: 4.8rem; }
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}


/* Single fixed reggae dark theme (theme toggle removed). */

/* ==========================================
   MULTI-BAND ADDITIONS
   Roster, band detail, band-aware lists, admin
   ========================================== */

/* Page hero accents */
.page-hero-mark {
  position: relative;
  width: min(260px, 40vw);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  color: var(--orange);
  flex-shrink: 0;
}
.page-hero-ring {
  position: absolute;
  inset: 8%;
  border: 2px solid rgba(242, 194, 48, 0.5);
  border-radius: 50%;
  box-shadow: inset 0 0 0 18px rgba(31, 157, 85, 0.08), 0 0 0 12px rgba(214, 69, 69, 0.06);
}
.page-hero-ring::before,
.page-hero-ring::after {
  content: "";
  position: absolute;
  inset: 18%;
  border: 1px dashed rgba(242, 194, 48, 0.35);
  border-radius: 50%;
}
.page-hero-ring::after { inset: 34%; }
.page-hero-word {
  position: relative;
  font-family: 'Bebas Neue', sans-serif;
  letter-spacing: 0.08em;
  font-size: clamp(0.9rem, 1.6vw, 1.2rem);
  text-align: center;
  line-height: 1.5;
  padding: 0 12px;
}
.page-hero-compact .page-hero-inner { align-items: center; }

/* Band roster */
.band-roster {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--line);
}
.band-roster-row {
  display: grid;
  grid-template-columns: 44px 92px minmax(0, 1fr) auto;
  gap: 20px;
  align-items: center;
  padding: 22px 6px;
  border-bottom: 1px solid var(--line);
  transition: background var(--transition);
}
.band-roster-row:hover,
.band-roster-row.is-current {
  background: linear-gradient(90deg, rgba(242, 194, 48, 0.06), transparent 70%);
}
.band-roster-row.is-current {
  box-shadow: inset 3px 0 0 var(--orange);
}
.band-roster-num {
  font-family: 'Bebas Neue', sans-serif;
  font-size: 2rem;
  color: rgba(242, 194, 48, 0.5);
  line-height: 1;
}
.band-roster-mark {
  width: 92px;
  height: 92px;
  border-radius: 6px;
  overflow: hidden;
  background: linear-gradient(135deg, var(--green-dark), #101710);
  display: grid;
  place-items: center;
  border: 1px solid var(--line-light);
}
.band-roster-mark img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.band-roster-initial,
.band-detail-initial {
  font-family: 'Bebas Neue', sans-serif;
  font-size: 3rem;
  color: var(--orange);
  line-height: 1;
}
.band-roster-copy { min-width: 0; }
.band-roster-genre {
  margin: 0 0 4px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--orange);
}
.band-roster-name {
  margin: 0 0 6px;
  font-family: 'Bebas Neue', sans-serif;
  font-size: clamp(1.7rem, 3vw, 2.4rem);
  letter-spacing: 0.02em;
  line-height: 1.05;
}
.band-roster-desc {
  margin: 0;
  color: var(--ink-muted);
  font-size: 0.95rem;
  line-height: 1.6;
}
.band-roster-links {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.band-roster-links a {
  color: var(--ink-muted);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-decoration: none;
  padding: 6px 2px;
  border-bottom: 1px solid transparent;
}
.band-roster-links a:hover,
.band-roster-links a:focus-visible {
  color: var(--orange);
  border-bottom-color: var(--orange);
}
.band-roster-links .band-roster-book {
  color: #12160f;
  background: var(--orange);
  border: 1px solid var(--orange);
  padding: 9px 13px;
  border-bottom-color: var(--orange);
}
.band-roster-links .band-roster-book:hover,
.band-roster-links .band-roster-book:focus-visible {
  background: var(--orange-soft);
  color: #12160f;
}

/* Band detail panel */
.band-detail { margin-top: 28px; }
.band-detail-card {
  display: grid;
  grid-template-columns: minmax(200px, 320px) minmax(0, 1fr);
  gap: 32px;
  padding: 28px;
  border: 1px solid var(--line-light);
  background: var(--bg-elev);
  box-shadow: var(--shadow);
}
.band-detail-art {
  position: relative;
  min-height: 260px;
  overflow: hidden;
  background: linear-gradient(150deg, var(--green-dark), #0d120d 70%);
  display: grid;
  place-items: center;
  border: 1px solid var(--line-light);
}
.band-detail-art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.band-detail-name {
  margin: 0 0 12px;
  font-family: 'Bebas Neue', sans-serif;
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  line-height: 1;
  letter-spacing: 0.02em;
}
.band-detail-short {
  margin: 0 0 16px;
  font-size: 1.1rem;
  color: var(--orange-soft);
  line-height: 1.55;
}
.band-detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 26px;
  margin: 20px 0 0;
  font-size: 0.9rem;
  color: var(--ink-muted);
}
.band-detail-meta strong {
  color: var(--ink);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-right: 6px;
}
.band-detail-meta a { color: var(--orange); }
.band-detail-socials {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 16px;
}
.band-detail-socials a {
  color: var(--ink-muted);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-decoration: none;
  border-bottom: 1px solid var(--line-light);
  padding-bottom: 2px;
}
.band-detail-socials a:hover { color: var(--orange); border-bottom-color: var(--orange); }
.band-detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}
.band-picker { min-width: 220px; }

/* Next show band tag */
.gig-band-tag {
  display: inline-flex;
  align-items: center;
  color: var(--green);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-decoration: none;
  border: 1px solid rgba(31, 157, 85, 0.4);
  padding: 3px 8px;
  border-radius: 999px;
}
.gig-band-tag:hover { border-color: var(--green); color: var(--green-dark); }
.section-dark .gig-band-tag,
.next-show-card .gig-band-tag { color: #69d396; }
.next-show-label {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 0 0 8px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--orange);
}

/* Gigs / gallery toolbars and lists */
.gigs-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 28px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--line);
}
.gigs-toolbar-copy { min-width: 0; }
.gigs-controls {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}
.gigs-controls .field { min-width: 190px; }
.list-meta {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 10px;
  font-size: 0.82rem;
  color: var(--ink-dim);
}
.list-count { color: var(--orange); font-weight: 700; }
.list-status:empty { display: none; }
.gigs-list { display: flex; flex-direction: column; gap: 14px; }

.gig-card {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr) auto;
  gap: 22px;
  align-items: center;
  padding: 20px;
  background: var(--bg-elev);
  border: 1px solid var(--line);
  border-left: 3px solid var(--green);
  transition: transform var(--transition), border-color var(--transition);
}
.gig-card:hover { transform: translateX(3px); border-color: var(--line-light); border-left-color: var(--orange); }
.gig-date-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 92px;
  background: var(--bg-soft);
  border: 1px solid var(--line-light);
}
.gig-month {
  font-family: 'Bebas Neue', sans-serif;
  font-size: 0.95rem;
  letter-spacing: 0.16em;
  color: var(--orange);
  text-transform: uppercase;
}
.gig-day { font-family: 'Bebas Neue', sans-serif; font-size: 2.8rem; line-height: 0.95; }
.gig-year { font-size: 0.72rem; color: var(--ink-dim); letter-spacing: 0.1em; }
.gig-body { min-width: 0; }
.gig-meta-top {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 7px;
}
.gig-weekday { font-size: 0.78rem; color: var(--ink-dim); }
.gig-badge {
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 3px 7px;
  border-radius: 2px;
}
.gig-badge-upcoming { background: rgba(31,157,85,0.16); color: #6bd39a; }
.gig-badge-past { background: rgba(158,170,155,0.12); color: var(--ink-dim); }
.gig-title {
  margin: 0 0 9px;
  font-family: 'Bebas Neue', sans-serif;
  font-size: clamp(1.5rem, 3vw, 2rem);
  letter-spacing: 0.02em;
  line-height: 1.1;
}
.gig-details { display: flex; flex-wrap: wrap; gap: 8px 20px; }
.gig-detail {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--ink-muted);
  font-size: 0.88rem;
}
.gig-detail svg { color: var(--orange); flex-shrink: 0; }
.gig-notes {
  margin: 12px 0 0;
  color: var(--ink-dim);
  font-size: 0.86rem;
  line-height: 1.5;
}
.gig-actions { display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
.map-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--orange);
  font-size: 0.73rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
}
.map-link:hover { color: var(--orange-soft); }

/* Gallery items / lightbox */
.gallery-item {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 1px solid var(--line);
  background: var(--bg-elev);
  cursor: pointer;
  overflow: hidden;
  color: inherit;
}
.gallery-item img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  transition: transform var(--transition);
}
.gallery-item:hover img { transform: scale(1.04); }
.gallery-item-caption {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 12px 14px;
  text-align: left;
}
.gallery-item-caption strong { font-size: 0.9rem; }
.gallery-item-caption small {
  color: var(--orange);
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  padding: 28px;
  background: rgba(6, 9, 7, 0.92);
}
.lightbox figure { margin: 0; max-width: min(100%, 1100px); }
.lightbox img {
  display: block;
  max-width: 100%;
  max-height: 78vh;
  border: 1px solid var(--line-light);
}
.lightbox figcaption { margin-top: 12px; text-align: center; color: var(--ink-muted); }
.lightbox-close {
  position: absolute;
  top: 18px;
  right: 22px;
  width: 42px;
  height: 42px;
  border: 1px solid var(--line-light);
  background: var(--bg-elev);
  color: var(--ink);
  font-size: 1.6rem;
  cursor: pointer;
}

/* Booking layout */
.booking-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(260px, 0.85fr);
  gap: 34px;
  align-items: start;
}
.booking-form-wrap {
  padding: 28px;
  background: var(--bg-elev);
  border: 1px solid var(--line);
}
.booking-form { margin-top: 22px; }
.booking-submit { width: 100%; margin-top: 6px; }
.booking-disclaimer {
  margin: 14px 0 0;
  color: var(--ink-dim);
  font-size: 0.82rem;
  line-height: 1.6;
}
.booking-aside { display: flex; flex-direction: column; gap: 18px; }
.booking-note-card {
  padding: 24px;
  border: 1px solid var(--line);
  background: var(--bg-soft);
}
.booking-note-card-accent {
  border-left: 3px solid var(--orange);
  background: linear-gradient(135deg, rgba(242,194,48,0.08), var(--bg-elev));
}
.booking-note-label {
  margin: 0 0 7px;
  color: var(--orange);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.booking-note-title {
  margin: 0 0 16px;
  font-family: 'Bebas Neue', sans-serif;
  font-size: 1.7rem;
  letter-spacing: 0.02em;
}
.booking-note-list { margin: 0; padding-left: 1.1rem; color: var(--ink-muted); font-size: 0.9rem; line-height: 1.7; }
.booking-note-list li + li { margin-top: 10px; }
.booking-note-list strong { color: var(--ink); }
.booking-note-big { margin: 0 0 8px; font-size: 1rem; overflow-wrap: anywhere; }
.booking-note-big a { color: var(--orange); }
.booking-note-small { margin: 0 0 16px; color: var(--ink-muted); font-size: 0.86rem; }
.booking-note-small a { color: var(--orange); }

/* Admin band management */
.admin-band-list { display: flex; flex-direction: column; gap: 10px; }
.admin-band-row {
  display: grid;
  grid-template-columns: 54px minmax(0, 1fr) auto;
  gap: 14px;
  align-items: center;
  padding: 14px;
  border: 1px solid var(--line);
  background: var(--bg-elev);
}
.admin-band-row.is-inactive { opacity: 0.72; border-style: dashed; }
.admin-band-art {
  width: 54px;
  height: 54px;
  overflow: hidden;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, var(--green-dark), #0d120d);
  color: var(--orange);
  font-family: 'Bebas Neue', sans-serif;
  font-size: 1.8rem;
}
.admin-band-art img { width: 100%; height: 100%; object-fit: cover; }
.admin-band-copy { min-width: 0; }
.admin-band-heading { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.admin-band-heading h3 { margin: 0; font-family: 'Bebas Neue', sans-serif; font-size: 1.35rem; letter-spacing: 0.02em; }
.admin-band-sub,
.admin-band-desc,
.admin-band-counts { margin: 4px 0 0; font-size: 0.82rem; color: var(--ink-muted); line-height: 1.5; }
.admin-band-sub code { color: var(--orange); font-size: 0.78rem; }
.admin-band-counts { color: var(--ink-dim); font-size: 0.75rem; }
.admin-band-actions { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.admin-band-pill {
  display: inline-block;
  color: var(--orange);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.admin-list-hint { color: var(--ink-dim); font-size: 0.78rem; }
.checkbox-field {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 6px 0 16px;
  color: var(--ink-muted);
  font-size: 0.9rem;
}
.checkbox-field input { width: 16px; height: 16px; accent-color: var(--green); }
.admin-form-actions { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.muted-dash { color: #8f8680; }

/* Responsive additions */
@media (max-width: 980px) {
  .page-hero-mark { display: none; }
  .band-roster-row { grid-template-columns: 36px 72px minmax(0, 1fr); gap: 14px; }
  .band-roster-mark { width: 72px; height: 72px; }
  .band-roster-links { grid-column: 2 / -1; justify-content: flex-start; }
  .band-detail-card { grid-template-columns: 1fr; }
  .band-detail-art { min-height: 200px; max-height: 280px; }
  .gig-card { grid-template-columns: 76px minmax(0, 1fr); gap: 16px; }
  .gig-actions { grid-column: 2 / -1; flex-direction: row; justify-content: flex-start; }
  .booking-layout { grid-template-columns: 1fr; }
  .admin-band-row { grid-template-columns: 48px minmax(0, 1fr); }
  .admin-band-actions { grid-column: 2 / -1; justify-content: flex-start; }
}

@media (max-width: 640px) {
  .band-roster-row { grid-template-columns: 28px minmax(0, 1fr); gap: 10px; padding: 18px 2px; }
  .band-roster-mark { display: none; }
  .band-roster-links { grid-column: 2 / -1; }
  .band-detail-card { padding: 18px; gap: 18px; }
  .gigs-toolbar { align-items: stretch; }
  .gigs-controls { width: 100%; }
  .gigs-controls .field { flex: 1 1 100%; }
  .gig-card { grid-template-columns: 1fr; padding: 16px; }
  .gig-date-block {
    flex-direction: row;
    gap: 8px;
    min-height: auto;
    width: fit-content;
    padding: 6px 12px;
  }
  .gig-day { font-size: 2rem; }
  .gig-actions { grid-column: 1 / -1; }
  .booking-form-wrap { padding: 18px; }
  .lightbox { padding: 14px; }
  .admin-band-actions { grid-column: 1 / -1; }
}
````

## js\config.js

````javascript
// =============================================
// MARS MUSIC HUB - ONE CONFIG FILE
// =============================================
// WAMPServer setup (do this once):
//   1. Start WAMPServer.
//   2. Put this whole project folder inside C:\wamp64\www\  (e.g. www\Mars-Music-Hub)
//   3. Open http://localhost/phpmyadmin and Import mars_music_hub.sql.
//   4. Open http://localhost/Mars-Music-Hub/  (NOT file:// and NOT Live Server:
//      the PHP API needs WAMP's localhost server).
//
// You normally do NOT need to change anything below.
// If you rename the project folder, keep API_BASE as "api" (relative to these pages).
window.MARS_CONFIG = {
  // Folder that contains the PHP API files (relative to the HTML pages).
  API_BASE: "api",

  // How often the admin booking inbox refreshes itself, in milliseconds.
  LIVE_REFRESH_MS: 5000,

  // Hub contact details shown on the Contact / Book / Footer areas.
  // Individual band contact details come from the bands table via the API.
  HUB_EMAIL: "bookings@marsmusichub.com",
  HUB_PHONE: "+1 (555) 014-MARS",
  HUB_LOCATION: "Mars, PA, USA",

  // Social links (set to "" to hide a link).
  SOCIAL: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    youtube: "https://youtube.com/"
  }
};
````

## js\api.js

````javascript
/**
 * Mars Music Hub - API client for the WAMPServer / PHP backend.
 * Replaces the old Supabase client. All data goes through the `api/` folder.
 * Uses the anon-free, session-based API only; no secrets are stored in the browser.
 */
(function () {
  "use strict";

  var cfg = window.MARS_CONFIG || {};
  var base = String(cfg.API_BASE || "api").replace(/\/+$/, "");
  var csrfToken = "";
  var csrfPromise = null;

  function networkMessage() {
    return "Can't reach the site server. Start WAMPServer and open this page from http://localhost/ (PHP is required).";
  }

  async function ensureCsrf() {
    if (csrfToken) return csrfToken;
    if (csrfPromise) return csrfPromise;

    csrfPromise = fetch(base + "/auth.php?action=csrf", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store"
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (!data || !data.ok || !data.csrf_token) {
          throw new Error("Security token could not be loaded. Refresh the page.");
        }
        csrfToken = data.csrf_token;
        return csrfToken;
      })
      .catch(function (err) {
        throw new Error(err && err.message ? err.message : networkMessage());
      })
      .finally(function () { csrfPromise = null; });

    return csrfPromise;
  }

  async function request(endpoint, params, options) {
    options = options || {};
    params = params || {};
    var method = String(options.method || "GET").toUpperCase();
    var url = base + "/" + endpoint;

    if (method === "GET") {
      var query = new URLSearchParams();
      Object.keys(params).forEach(function (key) {
        if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
          query.append(key, String(params[key]));
        }
      });
      var qs = query.toString();
      if (qs) url += "?" + qs;
    }

    var fetchOptions = {
      method: method,
      credentials: "same-origin",
      cache: "no-store",
      headers: {}
    };

    if (options.formData) {
      fetchOptions.body = options.formData;
    } else if (method !== "GET") {
      var token = await ensureCsrf();
      var payload = Object.assign({}, params, { csrf_token: token });
      fetchOptions.headers["Content-Type"] = "application/json";
      fetchOptions.body = JSON.stringify(payload);
    }

    var res;
    try {
      res = await fetch(url, fetchOptions);
    } catch (err) {
      throw new Error(networkMessage());
    }

    var data = null;
    try {
      data = await res.json();
    } catch (err) {
      throw new Error("The server returned an unexpected response. Is the project inside WAMPServer's www folder?");
    }

    if (!res.ok || !data || data.ok !== true) {
      var message = data && data.error ? String(data.error) : "The request failed. Please try again.";
      if (res.status === 401) {
        message = "Your admin session has expired. Please sign in again.";
      }
      // If CSRF/session token is stale, clear it so the next POST can recover after refresh/login.
      if (res.status === 403 && /security check failed/i.test(message)) {
        csrfToken = "";
      }
      var error = new Error(message);
      error.status = res.status;
      if (res.status === 401) error.isAuthError = true;
      throw error;
    }

    return data;
  }

  function get(endpoint, params) {
    return request(endpoint, params, { method: "GET" });
  }

  function post(endpoint, params) {
    return request(endpoint, params, { method: "POST" });
  }

  async function postForm(endpoint, formData, params) {
    var token = await ensureCsrf();
    if (formData instanceof FormData) {
      formData.append("csrf_token", token);
    } else {
      formData = new FormData();
      formData.append("csrf_token", token);
    }
    params = params || {};
    Object.keys(params).forEach(function (key) {
      if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
        formData.append(key, String(params[key]));
      }
    });
    return request(endpoint, {}, { method: "POST", formData: formData });
  }

  window.MarsApi = {
    get: get,
    post: post,
    postForm: postForm,
    baseUrl: base,

    auth: {
      csrf: function () { return get("auth.php", { action: "csrf" }); },
      me: function () { return get("auth.php", { action: "me" }); },
      login: function (email, password) { return post("auth.php", { action: "login", email: email, password: password }); },
      // Logout destroys the PHP session, so the cached token belongs to a dead session.
      // Clear it here; the next POST will fetch a fresh token from the new session.
      logout: function () {
        return post("auth.php", { action: "logout" }).then(function (data) {
          csrfToken = "";
          csrfPromise = null;
          return data;
        }, function (err) {
          csrfToken = "";
          csrfPromise = null;
          throw err;
        });
      }
    },

    bands: {
      list: function () { return get("bands.php", { action: "list" }); },
      detail: function (band) { return get("bands.php", { action: "detail", band: band }); },
      adminList: function () { return get("bands.php", { action: "admin_list" }); },
      create: function (fields) { return post("bands.php", Object.assign({ action: "create" }, fields)); },
      update: function (fields) { return post("bands.php", Object.assign({ action: "update" }, fields)); },
      setActive: function (id, isActive) { return post("bands.php", { action: "set_active", id: id, is_active: isActive }); },
      delete: function (id) { return post("bands.php", { action: "delete", id: id }); }
    },

    gigs: {
      list: function (band) { return get("gigs.php", { action: "list", band: band }); },
      adminList: function (band) { return get("gigs.php", { action: "admin_list", band: band }); },
      create: function (fields) { return post("gigs.php", Object.assign({ action: "create" }, fields)); },
      delete: function (id) { return post("gigs.php", { action: "delete", id: id }); }
    },

    gallery: {
      list: function (band) { return get("gallery.php", { action: "list", band: band }); },
      adminList: function (band) { return get("gallery.php", { action: "admin_list", band: band }); },
      upload: function (formData) { return postForm("gallery.php", formData, { action: "upload" }); },
      delete: function (id) { return post("gallery.php", { action: "delete", id: id }); }
    },

    bookings: {
      confirmedDates: function (band) { return get("bookings.php", { action: "confirmed_dates", band: band }); },
      list: function (band) { return get("bookings.php", { action: "list", band: band }); },
      create: function (fields) { return post("bookings.php", Object.assign({ action: "create" }, fields)); },
      updateStatus: function (id, status) { return post("bookings.php", { action: "update_status", id: id, status: status }); },
      delete: function (id) { return post("bookings.php", { action: "delete", id: id }); }
    }
  };
})();
````

## js\common.js

````javascript
/**
 * Mars Music Hub - Shared UI + utilities
 */
(function () {
  "use strict";

  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeText(value) {
    return String(value == null ? "" : value).trim();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  }

  function isValidPhone(phone) {
    var cleaned = String(phone || "").trim();
    // Allow common phone characters; require at least 7 digits.
    var digits = cleaned.replace(/\D/g, "");
    return /^[0-9+()\-\s.]{7,30}$/.test(cleaned) && digits.length >= 7;
  }

  function formatDateLong(dateStr) {
    if (!dateStr) return "";
    var parts = String(dateStr).split("-");
    if (parts.length !== 3) return escapeHTML(dateStr);
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    var d = Number(parts[2]);
    if (!y || !m || !d) return escapeHTML(dateStr);
    var dt = new Date(y, m - 1, d);
    if (isNaN(dt.getTime())) return escapeHTML(dateStr);
    return dt.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  }

  function formatDateMedium(dateStr) {
    if (!dateStr) return { month: "", day: "", year: "", weekday: "" };
    var parts = String(dateStr).split("-");
    if (parts.length !== 3) return { month: "", day: String(dateStr), year: "", weekday: "" };
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    var d = Number(parts[2]);
    var dt = new Date(y, m - 1, d);
    if (isNaN(dt.getTime())) return { month: "", day: String(dateStr), year: "", weekday: "" };
    return {
      month: dt.toLocaleDateString(undefined, { month: "short" }).toUpperCase(),
      day: String(dt.getDate()),
      year: String(dt.getFullYear()),
      weekday: dt.toLocaleDateString(undefined, { weekday: "long" })
    };
  }

  function formatTime(timeStr) {
    if (!timeStr) return "";
    var parts = String(timeStr).split(":");
    if (parts.length < 2) return String(timeStr);
    var h = Number(parts[0]);
    var m = Number(parts[1]);
    if (isNaN(h) || isNaN(m)) return String(timeStr);
    var dt = new Date();
    dt.setHours(h, m, 0, 0);
    return dt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  }

  function todayISO() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, "0");
    var d = String(now.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function showMessage(el, text, type) {
    if (!el) return;
    el.className = "form-message show " + (type === "error" ? "is-error" : type === "success" ? "is-success" : "is-info");
    el.textContent = text;
  }

  function clearMessage(el) {
    if (!el) return;
    el.className = "form-message";
    el.textContent = "";
  }

  function setButtonLoading(btn, isLoading, loadingText) {
    if (!btn) return;
    var label = btn.querySelector(".btn-label");
    if (!btn.dataset.originalLabel) {
      btn.dataset.originalLabel = label ? label.textContent : btn.textContent;
    }
    btn.disabled = !!isLoading;
    btn.classList.toggle("is-loading", !!isLoading);
    if (label) {
      label.textContent = isLoading ? loadingText : btn.dataset.originalLabel;
    } else {
      btn.textContent = isLoading ? loadingText : btn.dataset.originalLabel;
    }
  }

  function setStatusMessage(el, text, isError) {
    if (!el) return;
    el.textContent = text || "";
    el.className = "status-message" + (isError ? " is-error" : "");
  }

  function getConfig() {
    return window.MARS_CONFIG || {};
  }

  function applyConfigToPage() {
    var cfg = getConfig();
    var yearEl = document.getElementById("footer-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    var email = String(cfg.HUB_EMAIL || cfg.BAND_EMAIL || "").trim();
    var phone = String(cfg.HUB_PHONE || cfg.BAND_PHONE || "").trim();
    var location = String(cfg.HUB_LOCATION || cfg.BAND_LOCATION || "").trim();

    function setEmailLink(id) {
      var el = document.getElementById(id);
      if (el && email) {
        el.textContent = email;
        el.setAttribute("href", "mailto:" + email);
      }
    }
    function setText(id, value) {
      var el = document.getElementById(id);
      if (el && value) el.textContent = value;
    }

    setEmailLink("footer-email");
    setEmailLink("contact-email-link");
    setEmailLink("booking-email-link");
    setText("footer-phone", phone);
    setText("contact-phone", phone);
    setText("booking-phone", phone);
    setText("footer-location", location);
    setText("contact-location", location);

    // Social links
    var socials = cfg.SOCIAL || {};
    var socialLinks = document.querySelectorAll("[data-social]");
    socialLinks.forEach(function (link) {
      var key = link.getAttribute("data-social");
      var val = socials && socials[key] ? String(socials[key]).trim() : "";
      if (!val) {
        // Hide if not configured
        link.style.display = "none";
      } else {
        link.style.display = "";
        link.setAttribute("href", val);
      }
    });
  }


  function initHeader() {
    var header = document.getElementById("site-header");
    var toggle = document.getElementById("nav-toggle");
    var nav = document.getElementById("site-nav");

    function updateHeader() {
      if (!header) return;
      if (window.scrollY > 10) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var isOpen = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      });

      // Close menu when a nav link is clicked (mobile)
      nav.addEventListener("click", function (e) {
        var link = e.target.closest("a");
        if (link && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open menu");
        }
      });

      // Close menu on Escape
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open menu");
          toggle.focus();
        }
      });

      // Reset menu state when resizing to desktop
      var resizeTimer = null;
      window.addEventListener("resize", function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(function () {
          if (window.innerWidth > 980 && nav.classList.contains("is-open")) {
            nav.classList.remove("is-open");
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "Open menu");
          }
        }, 100);
      });
    }
  }

  function init() {
    initHeader();
    applyConfigToPage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.MarsCommon = {
    escapeHTML: escapeHTML,
    normalizeText: normalizeText,
    isValidEmail: isValidEmail,
    isValidPhone: isValidPhone,
    formatDateLong: formatDateLong,
    formatDateMedium: formatDateMedium,
    formatTime: formatTime,
    todayISO: todayISO,
    showMessage: showMessage,
    clearMessage: clearMessage,
    setButtonLoading: setButtonLoading,
    setStatusMessage: setStatusMessage,
    getConfig: getConfig
  };
})();
````

## js\bands.js

````javascript
/**
 * Mars Music Hub - shared band switcher
 * Loads the active bands once per page, remembers the selected band in the
 * URL (?band=slug), and exposes small helpers for filters, booking forms,
 * the home roster and the About page detail panel.
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var bands = [];
  var currentSlug = "";
  var loadPromise = null;

  function esc(value) {
    return MC.escapeHTML(value == null ? "" : value);
  }

  function urlBand() {
    try {
      return new URLSearchParams(window.location.search).get("band") || "";
    } catch (e) {
      return "";
    }
  }

  function writeUrl(slug) {
    try {
      var url = new URL(window.location.href);
      if (slug) url.searchParams.set("band", slug);
      else url.searchParams.delete("band");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    } catch (e) {
      // Older browsers: selection still works in memory.
    }
  }

  function find(value) {
    var ref = String(value || "").trim();
    if (!ref) return null;
    for (var i = 0; i < bands.length; i++) {
      if (bands[i].slug === ref || String(bands[i].id) === ref) return bands[i];
    }
    return null;
  }

  function setCurrent(value, options) {
    options = options || {};
    var band = find(value);
    currentSlug = band ? band.slug : "";
    if (options.updateUrl !== false) writeUrl(currentSlug);
    if (options.silent !== true) {
      document.dispatchEvent(new CustomEvent("mars:bandchange", {
        detail: { slug: currentSlug, band: band, value: value }
      }));
    }
    return band;
  }

  function load() {
    if (loadPromise) return loadPromise;
    if (!window.MarsApi || !window.MarsApi.bands) {
      loadPromise = Promise.reject(new Error("The site API could not be loaded."));
      return loadPromise;
    }

    loadPromise = window.MarsApi.bands.list().then(function (data) {
      bands = (data && data.bands) || [];
      var requested = urlBand();
      var selected = find(requested) || bands[0] || null;
      currentSlug = selected ? selected.slug : "";
      return bands;
    }).catch(function (err) {
      loadPromise = null;
      throw err;
    });

    return loadPromise;
  }

  function optionsHTML(includeAll, selected) {
    var html = includeAll ? '<option value="">All bands</option>' : "";
    bands.forEach(function (band) {
      var isSelected = selected === band.slug ? " selected" : "";
      html += '<option value="' + esc(band.slug) + '"' + isSelected + '>' + esc(band.name) + '</option>';
    });
    return html;
  }

  function initSelect(select, options) {
    options = options || {};
    if (!select) return;
    var includeAll = !!options.includeAll;
    var initial = options.value !== undefined
      ? options.value
      : (includeAll && !urlBand() ? "" : (currentSlug || (bands[0] && bands[0].slug) || ""));

    select.innerHTML = optionsHTML(includeAll, initial);
    setCurrent(initial, { silent: true, updateUrl: false });

    select.addEventListener("change", function () {
      var value = select.value || "";
      var band = setCurrent(value, { updateUrl: options.updateUrl !== false });
      if (typeof options.onChange === "function") options.onChange(value, band);
    });
  }

  function bandUrl(page, slug) {
    return page + "?band=" + encodeURIComponent(slug);
  }

  function renderRoster(container, options) {
    options = options || {};
    if (!container) return;

    if (!bands.length) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<p class="empty-state-title">No active bands yet</p>' +
          '<p class="empty-state-text">Add a band from the admin dashboard to fill this roster.</p>' +
        '</div>';
      return;
    }

    var html = "";
    bands.forEach(function (band, index) {
      var isCurrent = currentSlug === band.slug;
      var image = band.image_url
        ? '<img class="band-roster-img" src="' + esc(band.image_url) + '" alt="' + esc(band.name) + '" loading="lazy" decoding="async">'
        : '<span class="band-roster-initial" aria-hidden="true">' + esc((band.name || "?").charAt(0).toUpperCase()) + '</span>';

      html +=
        '<article class="band-roster-row' + (isCurrent ? ' is-current' : '') + '">' +
          '<span class="band-roster-num" aria-hidden="true">' + String(index + 1).padStart(2, "0") + '</span>' +
          '<div class="band-roster-mark">' + image + '</div>' +
          '<div class="band-roster-copy">' +
            '<p class="band-roster-genre">' + esc(band.genre || "Live music") + '</p>' +
            '<h3 class="band-roster-name">' + esc(band.name) + '</h3>' +
            '<p class="band-roster-desc">' + esc(band.short_description || "") + '</p>' +
          '</div>' +
          '<div class="band-roster-links">' +
            '<a href="' + bandUrl("about.html", band.slug) + '">Details</a>' +
            '<a href="' + bandUrl("gigs.html", band.slug) + '">Gigs</a>' +
            '<a class="band-roster-book" href="' + bandUrl("book.html", band.slug) + '">Book ' + esc(band.name.split(" ")[0]) + '</a>' +
          '</div>' +
        '</article>';
    });
    container.innerHTML = html;
  }

  function renderDetail(container, band) {
    if (!container) return;
    if (!band) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<p class="empty-state-title">Band not found</p>' +
          '<p class="empty-state-text">Pick a band from the roster above.</p>' +
        '</div>';
      return;
    }

    var image = band.image_url
      ? '<img src="' + esc(band.image_url) + '" alt="' + esc(band.name) + '" loading="lazy" decoding="async">'
      : '<div class="band-detail-initial" aria-hidden="true">' + esc((band.name || "?").charAt(0).toUpperCase()) + '</div>';

    var socials = "";
    var socialMap = [
      ["instagram_url", "Instagram"],
      ["facebook_url", "Facebook"],
      ["youtube_url", "YouTube"]
    ];
    socialMap.forEach(function (item) {
      if (band[item[0]]) {
        socials += '<a href="' + esc(band[item[0]]) + '" target="_blank" rel="noopener noreferrer">' + esc(item[1]) + '</a>';
      }
    });

    container.innerHTML =
      '<div class="band-detail-card">' +
        '<div class="band-detail-art">' + image + '</div>' +
        '<div class="band-detail-content">' +
          '<p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>' + esc(band.genre || "Live band") + '</span></p>' +
          '<h3 class="band-detail-name">' + esc(band.name) + '</h3>' +
          '<p class="band-detail-short">' + esc(band.short_description || "") + '</p>' +
          '<p class="body-text">' + esc(band.bio || "") + '</p>' +
          '<div class="band-detail-meta">' +
            (band.location ? '<span><strong>Based</strong> ' + esc(band.location) + '</span>' : '') +
            (band.contact_email ? '<span><strong>Bookings</strong> <a href="mailto:' + esc(band.contact_email) + '">' + esc(band.contact_email) + '</a></span>' : '') +
            (band.contact_phone ? '<span><strong>Phone</strong> ' + esc(band.contact_phone) + '</span>' : '') +
          '</div>' +
          (socials ? '<div class="band-detail-socials">' + socials + '</div>' : '') +
          '<div class="band-detail-actions">' +
            '<a class="btn btn-primary btn-small" href="' + bandUrl("book.html", band.slug) + '">Book ' + esc(band.name.split(" ")[0]) + '</a>' +
            '<a class="btn btn-outline btn-small" href="' + bandUrl("gigs.html", band.slug) + '">See their gigs</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function initPublic() {
    if (!document.getElementById("home-band-roster") &&
        !document.getElementById("about-band-roster") &&
        !document.getElementById("band-detail")) {
      return;
    }

    var countEl = document.getElementById("home-band-count");
    load().then(function () {
      if (countEl) countEl.textContent = String(bands.length);
      renderRoster(document.getElementById("home-band-roster"));
      renderRoster(document.getElementById("about-band-roster"));
      renderDetail(document.getElementById("band-detail"), find(currentSlug));
      initSelect(document.getElementById("about-band-select"), {
        includeAll: false,
        onChange: function () {
          renderDetail(document.getElementById("band-detail"), current());
        }
      });
    }).catch(function (err) {
      console.warn("Band roster load error:", err);
      if (countEl) countEl.textContent = "—";
      var msg = '<div class="empty-state empty-state-error"><p class="empty-state-title">Couldn\'t load the lineup</p><p class="empty-state-text">' + esc(err && err.message ? err.message : "Please try again.") + '</p></div>';
      if (document.getElementById("home-band-roster")) document.getElementById("home-band-roster").innerHTML = msg;
      if (document.getElementById("about-band-roster")) document.getElementById("about-band-roster").innerHTML = msg;
    });

    document.addEventListener("mars:bandchange", function (e) {
      renderDetail(document.getElementById("band-detail"), e.detail && e.detail.band ? e.detail.band : find(currentSlug));
      var aboutRoster = document.getElementById("about-band-roster");
      if (aboutRoster) renderRoster(aboutRoster);
    });
  }

  window.MarsBands = {
    load: load,
    all: function () { return bands.slice(); },
    current: function () { return find(currentSlug); },
    currentSlug: function () { return currentSlug; },
    get: find,
    setCurrent: setCurrent,
    initSelect: initSelect,
    renderRoster: renderRoster,
    renderDetail: renderDetail
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPublic);
  } else {
    initPublic();
  }
})();
````

## js\home.js

````javascript
/**
 * Mars Music Hub - Home page
 * Renders the next upcoming gig (band-aware) into #home-next-gig.
 * The band roster itself is rendered by js/bands.js.
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;

  function container() {
    return document.getElementById("home-next-gig");
  }

  function renderNotConfigured(el) {
    el.innerHTML =
      '<div class="next-show-empty">' +
        '<div>' +
          '<p class="next-show-empty-title">Gigs coming soon</p>' +
          '<p class="next-show-empty-text">Start WAMPServer and open this site from · <code>http://localhost/</code> to show your upcoming gigs here.</p>' +
        '</div>' +
        '<a class="btn btn-outline" href="gigs.html">View gigs page</a>' +
      '</div>';
  }

  function renderNoGigs(el, band) {
    var who = band ? " for " + MC.escapeHTML(band.name) : "";
    el.innerHTML =
      '<div class="next-show-empty">' +
        '<div>' +
          '<p class="next-show-empty-title">No upcoming shows yet' + who + '</p>' +
          '<p class="next-show-empty-text">We\'re cooking up the next date. Check back soon, or bring the band to your own event.</p>' +
        '</div>' +
        '<a class="btn btn-primary" href="book.html">Book a Band</a>' +
      '</div>';
  }

  function renderError(el, message) {
    el.innerHTML =
      '<div class="next-show-empty empty-state-error">' +
        '<div>' +
          '<p class="next-show-empty-title">Couldn\'t load the next show</p>' +
          '<p class="next-show-empty-text">' + MC.escapeHTML(message) + '</p>' +
        '</div>' +
        '<button type="button" class="btn btn-outline" id="home-retry-gig">Try again</button>' +
      '</div>';
    var retry = el.querySelector("#home-retry-gig");
    if (retry) retry.addEventListener("click", loadNextGig);
  }

  function renderGig(el, gig) {
    var d = MC.formatDateMedium(gig.gig_date);
    var title = MC.escapeHTML(gig.title || "Live Show");
    var venue = MC.escapeHTML(gig.venue || "");
    var city = MC.escapeHTML(gig.city || "");
    var time = MC.formatTime(gig.start_time);
    var location = venue + (city ? (venue ? ", " : "") + city : "");
    var mapUrl = (gig.map_url || "").trim();
    var bandName = MC.escapeHTML(gig.band_name || "Mars Music Hub");
    var bandSlug = String(gig.band_slug || "");
    var bandLink = bandSlug ? "gigs.html?band=" + encodeURIComponent(bandSlug) : "gigs.html";

    var detailsHTML = "";
    if (location) {
      detailsHTML += '<span class="gig-detail">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M12 22s7-5.4 7-11.2A7 7 0 1 0 5 10.8C5 16.6 12 22 12 22Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.7"/></svg>' +
        '<span>' + location + '</span>' +
      '</span>';
    }
    detailsHTML += '<span class="gig-detail">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
      '<span>' + MC.escapeHTML(MC.formatDateLong(gig.gig_date)) + '</span>' +
    '</span>';
    if (time) {
      detailsHTML += '<span class="gig-detail">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
        '<span>' + MC.escapeHTML(time) + '</span>' +
      '</span>';
    }

    var mapBtn = "";
    if (mapUrl && /^https?:\/\//i.test(mapUrl)) {
      mapBtn = '<a class="map-link" href="' + MC.escapeHTML(mapUrl) + '" target="_blank" rel="noopener noreferrer">' +
        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><path d="M12 22s7-5.4 7-11.2A7 7 0 1 0 5 10.8C5 16.6 12 22 12 22Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.7"/></svg>' +
        '<span>View map</span>' +
      '</a>';
    }

    el.innerHTML =
      '<article class="next-show-card">' +
        '<div class="next-show-date" aria-hidden="true">' +
          '<span class="next-show-month">' + MC.escapeHTML(d.month) + '</span>' +
          '<span class="next-show-day">' + MC.escapeHTML(d.day) + '</span>' +
          '<span class="next-show-weekday">' + MC.escapeHTML(d.weekday) + '</span>' +
        '</div>' +
        '<div class="next-show-body">' +
          '<p class="next-show-label">Next up <span class="gig-band-tag"><a href="' + bandLink + '">' + bandName + '</a></span></p>' +
          '<h3 class="next-show-title">' + title + '</h3>' +
          '<div class="next-show-details">' + detailsHTML + '</div>' +
        '</div>' +
        '<div class="next-show-actions">' +
          mapBtn +
          '<a class="btn btn-primary btn-small" href="' + bandLink + '">All gigs</a>' +
        '</div>' +
      '</article>';
  }

  async function loadNextGig() {
    var el = container();
    if (!el) return;

    el.innerHTML =
      '<div class="next-gig-loading">' +
        '<span class="spinner" aria-hidden="true"></span>' +
        '<p>Loading next show&hellip;</p>' +
      '</div>';

    if (!window.MarsApi || !window.MarsBands) {
      renderNotConfigured(el);
      return;
    }

    try {
      await window.MarsBands.load();
      var band = window.MarsBands.current();
      var data = await window.MarsApi.gigs.list(band ? band.slug : "");
      var gigs = data.gigs || [];
      var today = MC.todayISO();
      var upcoming = gigs.filter(function (g) {
        return String(g.gig_date || "") >= today;
      });
      if (upcoming.length === 0) {
        renderNoGigs(el, band);
      } else {
        renderGig(el, upcoming[0]);
      }
    } catch (err) {
      console.error("Home next gig load error:", err);
      renderError(el, err && err.message ? err.message : "Please check your connection and try again.");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadNextGig);
  } else {
    loadNextGig();
  }
})();
````

## js\gallery.js

````javascript
/**
 * Mars Music Hub - Gallery & Music page (PHP API, multi-band)
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var allPhotos = [];
  var currentFilter = "all";

  function getElements() {
    return {
      list: document.getElementById("gallery-grid"),
      status: document.getElementById("gallery-status"),
      count: document.getElementById("gallery-count"),
      refresh: document.getElementById("refresh-gallery-btn"),
      bandSelect: document.getElementById("gallery-band-filter")
    };
  }

  function renderLoading() {
    var list = getElements().list;
    if (!list) return;
    list.innerHTML =
      '<div class="gallery-loading">' +
        '<span class="spinner" aria-hidden="true"></span>' +
        '<p>Loading photos&hellip;</p>' +
      '</div>';
  }

  function renderError(message) {
    var els = getElements();
    if (!els.list) return;
    els.list.innerHTML =
      '<div class="empty-state empty-state-error">' +
        '<p class="empty-state-title">Couldn’t load the gallery</p>' +
        '<p class="empty-state-text">' + MC.escapeHTML(message) + '</p>' +
        '<p style="margin-top:14px;"><button type="button" class="btn btn-outline btn-small" id="gallery-retry-btn">Try again</button></p>' +
      '</div>';
    var retry = els.list.querySelector("#gallery-retry-btn");
    if (retry) retry.addEventListener("click", loadGallery);
  }

  function openLightbox(photo) {
    var existing = document.getElementById("mmh-lightbox");
    if (existing) existing.remove();

    var box = document.createElement("div");
    box.id = "mmh-lightbox";
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Photo viewer");
    box.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="Close photo">&times;</button>' +
      '<figure>' +
        '<img src="' + MC.escapeHTML(photo.url) + '" alt="' + MC.escapeHTML(photo.caption || "Band photo") + '">' +
        (photo.caption ? '<figcaption>' + MC.escapeHTML(photo.caption) + '</figcaption>' : '') +
      '</figure>';
    document.body.appendChild(box);

    function close() {
      if (document.body.contains(box)) document.body.removeChild(box);
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("lightbox-close")) close(); });
    document.addEventListener("keydown", onKey);
    var closeBtn = box.querySelector(".lightbox-close");
    if (closeBtn) closeBtn.focus();
  }

  function render() {
    var els = getElements();
    if (!els.list) return;

    var photos = currentFilter === "all"
      ? allPhotos
      : allPhotos.filter(function (p) { return String(p.band_id) === String(currentFilter); });

    if (els.count) {
      var label = photos.length === 1 ? "photo" : "photos";
      els.count.textContent = photos.length + " " + label;
    }

    if (!photos.length) {
      els.list.innerHTML =
        '<div class="gallery-empty">' +
          '<div class="gallery-empty-icon" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" width="48" height="48" fill="none"><rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><circle cx="8.5" cy="9.5" r="1.8" stroke="currentColor" stroke-width="1.5"/><path d="M21 16l-5-5-5 5-3-3-5 5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' +
          '</div>' +
          '<h3>No photos here yet</h3>' +
          '<p>Upload show photos from the admin page and they will appear in this gallery.</p>' +
        '</div>';
      return;
    }

    var html = "";
    photos.forEach(function (photo) {
      var url = MC.escapeHTML(photo.url);
      var caption = MC.escapeHTML(photo.caption || "");
      var band = MC.escapeHTML(photo.band_name || "");
      html +=
        '<button type="button" class="gallery-item" data-url="' + url + '" data-caption="' + caption + '" aria-label="View photo: ' + (caption || band) + '">' +
          '<img src="' + url + '" alt="' + (caption || (band + " live show photo")) + '" loading="lazy" decoding="async">' +
          '<span class="gallery-item-caption">' +
            '<strong>' + (caption || "Live at the hub") + '</strong>' +
            (band ? '<small>' + band + '</small>' : '') +
          '</span>' +
        '</button>';
    });
    els.list.innerHTML = html;

    Array.prototype.forEach.call(els.list.querySelectorAll("[data-url]"), function (button) {
      button.addEventListener("click", function () {
        openLightbox({
          url: button.getAttribute("data-url") || "",
          caption: button.getAttribute("data-caption") || ""
        });
      });
    });
  }

  async function loadGallery() {
    var els = getElements();
    if (!els.list) return;
    renderLoading();
    MC.setStatusMessage(els.status, "", false);

    if (!window.MarsApi || !window.MarsBands) {
      renderError("The site API could not be loaded. Make sure js/api.js and js/bands.js are included.");
      if (els.count) els.count.textContent = "";
      return;
    }

    try {
      await window.MarsBands.load();
      var data = await window.MarsApi.gallery.list(window.MarsBands.currentSlug());
      allPhotos = (data && data.photos) || [];
      currentFilter = "all";
      render();
    } catch (err) {
      console.error("Gallery load error:", err);
      renderError(err && err.message ? err.message : "Please check your connection and try again.");
      if (els.count) els.count.textContent = "";
    }
  }

  // ---------- Built-in demo audio (no external file) ----------
  function buildDemoWavDataUrl() {
    var sampleRate = 22050;
    var duration = 6;
    var numSamples = sampleRate * duration;
    var buffer = new ArrayBuffer(44 + numSamples * 2);
    var view = new DataView(buffer);

    function writeString(offset, str) {
      for (var i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    }
    writeString(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, numSamples * 2, true);

    var bpm = 110;
    var beatDur = 60 / bpm;
    var notes = [55, 55, 73.42, 55, 82.41, 73.42, 55, 65.41];
    for (var i = 0; i < numSamples; i++) {
      var t = i / sampleRate;
      var beat = t / beatDur;
      var beatIndex = Math.floor(beat % 8);
      var beatPhase = beat % 1;
      var freq = notes[beatIndex];
      var bass = Math.sin(2 * Math.PI * freq * t) * 0.45;
      bass += Math.sin(2 * Math.PI * freq * 2 * t) * 0.12;
      bass *= Math.exp(-beatPhase * 4.5);
      var kick = 0;
      var kickPhase = beat % 4;
      if (kickPhase < 0.18) {
        var kf = 70 - kickPhase * 180;
        kick = Math.sin(2 * Math.PI * kf * t) * Math.exp(-kickPhase * 22) * 0.7;
      }
      var snare = 0;
      var snarePhase = (beat + 2) % 4;
      if (snarePhase < 0.12) snare = (Math.random() * 2 - 1) * Math.exp(-snarePhase * 35) * 0.18;
      var hat = 0;
      var hatPhase = (beat * 2) % 1;
      if (hatPhase < 0.03) hat = (Math.random() * 2 - 1) * Math.exp(-hatPhase * 120) * 0.06;
      var sample = Math.max(-1, Math.min(1, (bass + kick + snare + hat) * 0.9));
      var intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
      view.setInt16(44 + i * 2, intSample, true);
    }
    var bytes = new Uint8Array(buffer);
    var binary = "";
    for (var j = 0; j < bytes.length; j += 0x8000) {
      binary += String.fromCharCode.apply(null, bytes.subarray(j, j + 0x8000));
    }
    return "data:audio/wav;base64," + btoa(binary);
  }

  function initDemoAudio() {
    var audio = document.getElementById("demo-audio");
    if (!audio) return;
    try {
      audio.src = buildDemoWavDataUrl();
    } catch (e) {
      console.warn("Demo audio could not be generated:", e);
      var wrap = audio.closest(".audio-player-wrap");
      if (wrap) {
        var note = wrap.querySelector(".audio-note");
        if (note) note.textContent = "Audio demo is unavailable in this browser.";
      }
    }
  }

  function init() {
    var els = getElements();
    if (!els.list) return;
    initDemoAudio();
    if (els.refresh) {
      els.refresh.addEventListener("click", loadGallery);
    }
    loadGallery();
    if (els.bandSelect && window.MarsBands) {
      window.MarsBands.load().then(function () {
        window.MarsBands.initSelect(els.bandSelect, {
          includeAll: true,
          onChange: function () { loadGallery(); }
        });
      }).catch(function (err) {
        console.warn("Band filter could not load:", err);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
````

## js\gigs.js

````javascript
/**
 * Mars Music Hub - Gigs page (PHP API, multi-band)
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var allGigs = [];
  var currentFilter = "upcoming"; // "upcoming" | "all"

  function getElements() {
    return {
      list: document.getElementById("gigs-list"),
      status: document.getElementById("gigs-status"),
      count: document.getElementById("gigs-count"),
      refresh: document.getElementById("refresh-gigs-btn"),
      bandSelect: document.getElementById("gig-band-filter")
    };
  }

  function setLoading() {
    var els = getElements();
    if (els.list) {
      els.list.innerHTML =
        '<div class="gallery-loading">' +
          '<span class="spinner" aria-hidden="true"></span>' +
          '<p>Loading gigs&hellip;</p>' +
        '</div>';
    }
  }

  function renderEmpty(message, sub) {
    var els = getElements();
    if (els.list) {
      els.list.innerHTML =
        '<div class="gallery-empty">' +
          '<div class="gallery-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="48" height="48" fill="none"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>' +
          '<h3>' + MC.escapeHTML(message) + '</h3>' +
          '<p>' + MC.escapeHTML(sub) + '</p>' +
        '</div>';
    }
  }

  function renderError(message) {
    var els = getElements();
    if (els.list) {
      els.list.innerHTML =
        '<div class="empty-state empty-state-error">' +
          '<p class="empty-state-title">Couldn\'t load gigs</p>' +
          '<p class="empty-state-text">' + MC.escapeHTML(message) + '</p>' +
          '<p style="margin-top:14px;"><button type="button" class="btn btn-outline btn-small" id="gigs-retry-btn">Try again</button></p>' +
        '</div>';
      var retry = els.list.querySelector("#gigs-retry-btn");
      if (retry) retry.addEventListener("click", loadGigs);
    }
  }

  function renderGigs() {
    var els = getElements();
    if (!els.list) return;

    var today = MC.todayISO();
    var filtered = allGigs.filter(function (g) {
      if (currentFilter === "upcoming") return String(g.gig_date) >= today;
      return true;
    });

    if (els.count) {
      var label = filtered.length === 1 ? "show" : "shows";
      els.count.textContent = filtered.length + " " + label;
    }

    if (filtered.length === 0) {
      if (currentFilter === "upcoming") {
        renderEmpty("No upcoming gigs yet", "New dates will show up here as soon as they’re announced. Want a band at your venue? Send a booking request.");
      } else {
        renderEmpty("No gigs to show", "There are no gigs in the system yet. Add one from the admin page.");
      }
      return;
    }

    var html = "";
    filtered.forEach(function (gig) {
      var d = MC.formatDateMedium(gig.gig_date);
      var isUpcoming = String(gig.gig_date) >= today;
      var title = MC.escapeHTML(gig.title || "Live Show");
      var venue = MC.escapeHTML(gig.venue || "");
      var city = MC.escapeHTML(gig.city || "");
      var time = MC.formatTime(gig.start_time);
      var location = venue + (city ? (venue ? ", " : "") + city : "");
      var notes = MC.escapeHTML(gig.notes || "");
      var mapUrl = (gig.map_url || "").trim();
      var ticketUrl = (gig.ticket_url || "").trim();
      var bandName = MC.escapeHTML(gig.band_name || "Band");
      var bandSlug = String(gig.band_slug || "");
      var bandHref = bandSlug ? "gigs.html?band=" + encodeURIComponent(bandSlug) : "about.html";

      var details = "";
      if (location) {
        details += '<span class="gig-detail">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M12 22s7-5.4 7-11.2A7 7 0 1 0 5 10.8C5 16.6 12 22 12 22Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.7"/></svg>' +
          '<span>' + location + '</span>' +
        '</span>';
      }
      if (time) {
        details += '<span class="gig-detail">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
          '<span>' + MC.escapeHTML(time) + '</span>' +
        '</span>';
      }
      details += '<span class="gig-detail">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
        '<span>' + MC.escapeHTML(MC.formatDateLong(gig.gig_date)) + '</span>' +
      '</span>';

      var actions = "";
      if (mapUrl && /^https?:\/\//i.test(mapUrl)) {
        actions += '<a class="map-link" href="' + MC.escapeHTML(mapUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><path d="M12 22s7-5.4 7-11.2A7 7 0 1 0 5 10.8C5 16.6 12 22 12 22Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.7"/></svg>' +
          '<span>View map</span>' +
        '</a>';
      }
      if (ticketUrl && /^https?:\/\//i.test(ticketUrl)) {
        actions += '<a class="map-link" href="' + MC.escapeHTML(ticketUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><path d="M15 5l-1.4 1.4L16.2 9H9a3 3 0 1 0 0 6h1v-2H9a1 1 0 1 1 0-2h7.2l-2.6 2.6L15 15l5-5-5-5Z" fill="currentColor"/></svg>' +
          '<span>Tickets / Info</span>' +
        '</a>';
      }

      html +=
        '<article class="gig-card">' +
          '<div class="gig-date-block" aria-hidden="true">' +
            '<span class="gig-month">' + MC.escapeHTML(d.month) + '</span>' +
            '<span class="gig-day">' + MC.escapeHTML(d.day) + '</span>' +
            '<span class="gig-year">' + MC.escapeHTML(d.year) + '</span>' +
          '</div>' +
          '<div class="gig-body">' +
            '<div class="gig-meta-top">' +
              '<span class="gig-badge ' + (isUpcoming ? 'gig-badge-upcoming' : 'gig-badge-past') + '">' + (isUpcoming ? 'Upcoming' : 'Past show') + '</span>' +
              '<a class="gig-band-tag" href="' + bandHref + '">' + bandName + '</a>' +
              '<span class="gig-weekday">' + MC.escapeHTML(d.weekday) + '</span>' +
            '</div>' +
            '<h3 class="gig-title">' + title + '</h3>' +
            '<div class="gig-details">' + details + '</div>' +
            (notes ? '<p class="gig-notes">' + notes + '</p>' : '') +
          '</div>' +
          '<div class="gig-actions">' + actions + '</div>' +
        '</article>';
    });

    els.list.innerHTML = html;
  }

  async function loadGigs() {
    var els = getElements();
    if (!els.list) return;

    setLoading();
    MC.setStatusMessage(els.status, "", false);

    if (!window.MarsApi || !window.MarsBands) {
      renderError("The site API could not be loaded. Make sure js/api.js and js/bands.js are included.");
      if (els.count) els.count.textContent = "";
      return;
    }

    try {
      await window.MarsBands.load();
      var bandSlug = window.MarsBands.currentSlug();
      var data = await window.MarsApi.gigs.list(bandSlug);
      var rows = data.gigs || [];

      // Upcoming first (soonest), then past shows (most recent).
      var today = MC.todayISO();
      var upcoming = rows.filter(function (g) { return String(g.gig_date) >= today; });
      var past = rows.filter(function (g) { return String(g.gig_date) < today; }).reverse();
      allGigs = upcoming.concat(past);

      renderGigs();
    } catch (err) {
      console.error("Gigs load error:", err);
      renderError(err && err.message ? err.message : "Please check your connection and try again.");
      if (els.count) els.count.textContent = "";
    }
  }

  function initFilters() {
    var tabs = document.querySelectorAll("[data-filter]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var value = tab.getAttribute("data-filter");
        if (!value) return;
        currentFilter = value;
        tabs.forEach(function (t) {
          var isActive = t.getAttribute("data-filter") === currentFilter;
          t.classList.toggle("active", isActive);
          t.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
        renderGigs();
      });
    });
  }

  function init() {
    var els = getElements();
    if (!els.list) return; // not on gigs page
    initFilters();
    if (els.refresh) {
      els.refresh.addEventListener("click", function () { loadGigs(); });
    }
    loadGigs();
    if (els.bandSelect && window.MarsBands) {
      window.MarsBands.load().then(function () {
        window.MarsBands.initSelect(els.bandSelect, {
          includeAll: true,
          onChange: function () { loadGigs(); }
        });
      }).catch(function (err) {
        console.warn("Band filter could not load:", err);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
````

## js\booking.js

````javascript
/**
 * Mars Music Hub - Booking form (PHP API version, multi-band)
 * Validates input, loads confirmed dates for the chosen band, and sends a
 * PENDING request. A request is never a confirmed booking.
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var confirmedDates = new Set();
  var isSubmitting = false;
  var selectedBand = null;

  function getEls() {
    return {
      form: document.getElementById("booking-form"),
      band: document.getElementById("booking-band"),
      bandNote: document.getElementById("booking-band-note"),
      name: document.getElementById("booking-name"),
      email: document.getElementById("booking-email"),
      phone: document.getElementById("booking-phone-input"),
      date: document.getElementById("booking-date"),
      eventType: document.getElementById("booking-event-type"),
      venue: document.getElementById("booking-venue"),
      message: document.getElementById("booking-message"),
      submit: document.getElementById("booking-submit-btn"),
      formMessage: document.getElementById("booking-form-message"),
      charCurrent: document.getElementById("message-char-current"),
      dateHint: document.getElementById("date-hint")
    };
  }

  function setError(field, message) {
    if (!field) return;
    var errIdMap = {
      "booking-band": "err-band",
      "booking-name": "err-name",
      "booking-email": "err-email",
      "booking-phone-input": "err-phone",
      "booking-date": "err-date",
      "booking-event-type": "err-event-type",
      "booking-venue": "err-venue",
      "booking-message": "err-message"
    };
    var errEl = document.getElementById(errIdMap[field.id]);
    if (errEl) errEl.textContent = message || "";
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function clearAllErrors() {
    var els = getEls();
    [els.band, els.name, els.email, els.phone, els.date, els.eventType, els.venue, els.message].forEach(function (f) {
      setError(f, "");
    });
  }

  function validate() {
    var els = getEls();
    var valid = true;
    var firstInvalid = null;

    var band = els.band ? els.band.value : "";
    var name = MC.normalizeText(els.name.value);
    var email = MC.normalizeText(els.email.value).toLowerCase();
    var phone = MC.normalizeText(els.phone.value);
    var date = MC.normalizeText(els.date.value);
    var eventType = MC.normalizeText(els.eventType.value);
    var venue = MC.normalizeText(els.venue.value);
    var message = String(els.message.value || "").trim();

    clearAllErrors();

    if (!band) {
      setError(els.band, "Please choose the band you want to book.");
      valid = false; firstInvalid = firstInvalid || els.band;
    }
    if (name.length < 2) {
      setError(els.name, "Please enter your full name (at least 2 characters).");
      valid = false; firstInvalid = firstInvalid || els.name;
    } else if (name.length > 100) {
      setError(els.name, "Name is too long (max 100 characters).");
      valid = false; firstInvalid = firstInvalid || els.name;
    }

    if (!email) {
      setError(els.email, "Please enter your email address.");
      valid = false; firstInvalid = firstInvalid || els.email;
    } else if (!MC.isValidEmail(email)) {
      setError(els.email, "Please enter a valid email address (like you@example.com).");
      valid = false; firstInvalid = firstInvalid || els.email;
    } else if (email.length > 200) {
      setError(els.email, "Email is too long.");
      valid = false; firstInvalid = firstInvalid || els.email;
    }

    if (!phone) {
      setError(els.phone, "Please enter a phone number.");
      valid = false; firstInvalid = firstInvalid || els.phone;
    } else if (!MC.isValidPhone(phone)) {
      setError(els.phone, "Please enter a valid phone number.");
      valid = false; firstInvalid = firstInvalid || els.phone;
    }

    var today = MC.todayISO();
    if (!date) {
      setError(els.date, "Please select an event date.");
      valid = false; firstInvalid = firstInvalid || els.date;
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError(els.date, "Please enter a valid date.");
      valid = false; firstInvalid = firstInvalid || els.date;
    } else if (date < today) {
      setError(els.date, "That date is in the past. Please choose a future date.");
      valid = false; firstInvalid = firstInvalid || els.date;
    } else if (confirmedDates.has(date)) {
      setError(els.date, "That date is already confirmed for " + (selectedBand ? selectedBand.name : "this band") + ". Please choose another date.");
      valid = false; firstInvalid = firstInvalid || els.date;
    }

    if (!eventType) {
      setError(els.eventType, "Please select an event type.");
      valid = false; firstInvalid = firstInvalid || els.eventType;
    }

    if (venue.length < 2) {
      setError(els.venue, "Please enter the venue name and location.");
      valid = false; firstInvalid = firstInvalid || els.venue;
    } else if (venue.length > 200) {
      setError(els.venue, "Venue is too long (max 200 characters).");
      valid = false; firstInvalid = firstInvalid || els.venue;
    }

    if (message.length > 1000) {
      setError(els.message, "Message is too long (max 1000 characters).");
      valid = false; firstInvalid = firstInvalid || els.message;
    }

    return {
      valid: valid,
      firstInvalid: firstInvalid,
      values: {
        band: band,
        name: name,
        email: email,
        phone: phone,
        event_date: date,
        event_type: eventType,
        venue: venue,
        message: message
      }
    };
  }

  function updateCharCount() {
    var els = getEls();
    if (!els.message || !els.charCurrent) return;
    els.charCurrent.textContent = String(els.message.value.length);
  }

  function updateBandNote() {
    var els = getEls();
    if (!els.bandNote) return;
    if (!selectedBand) {
      els.bandNote.textContent = "Choose a band to see their confirmed dates.";
      return;
    }
    els.bandNote.textContent = selectedBand.genre
      ? selectedBand.name + " — " + selectedBand.genre
      : selectedBand.name;
  }

  function friendlyErrorMessage(err) {
    var msg = (err && err.message) ? String(err.message) : "Something went wrong.";
    var lower = msg.toLowerCase();

    if (lower.indexOf("already confirmed") !== -1) {
      return "That date was just confirmed for " + (selectedBand ? selectedBand.name : "this band") + ". Please choose a different date.";
    }
    if (lower.indexOf("3 pending") !== -1) {
      return "You already have 3 pending booking requests with this email. Please wait for us to respond before sending another.";
    }
    if (lower.indexOf("24 hours") !== -1) {
      return "Too many booking requests were sent from this email in the last 24 hours. Please try again later.";
    }
    if (lower.indexOf("in the past") !== -1) {
      return "That event date is in the past. Please choose a future date.";
    }
    if (lower.indexOf("can't reach") !== -1 || lower.indexOf("failed to fetch") !== -1) {
      return "Network error. Start WAMPServer and open the site from http://localhost/, then try again.";
    }
    if (lower.indexOf("security token") !== -1 || lower.indexOf("reload the page") !== -1) {
      return "Your security token expired. Refresh the page and try again.";
    }
    return msg;
  }

  async function loadConfirmedDates() {
    var els = getEls();
    if (!window.MarsApi || !window.MarsBands || !els.band) return;

    var slug = els.band.value || "";
    selectedBand = window.MarsBands.get(slug);
    updateBandNote();

    // Stop an in-flight answer from an older band from overwriting the new one.
    var requestedSlug = slug;
    try {
      var data = await window.MarsApi.bookings.confirmedDates(slug);
      if (els.band.value !== requestedSlug) return;
      confirmedDates = new Set();
      ((data && data.dates) || []).forEach(function (d) {
        if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) confirmedDates.add(d);
      });

      if (els.dateHint) {
        var name = selectedBand ? selectedBand.name : "this band";
        els.dateHint.textContent = confirmedDates.size > 0
          ? "Dates already confirmed for " + name + " are unavailable. Pick another date."
          : "No dates are blocked for " + name + " right now.";
      }
    } catch (err) {
      console.warn("Could not load confirmed dates:", err);
      if (els.band.value !== requestedSlug) return;
      confirmedDates = new Set();
      if (els.dateHint) {
        els.dateHint.textContent = "We couldn’t load unavailable dates right now. You can still submit — we’ll confirm availability.";
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;

    var els = getEls();
    MC.clearMessage(els.formMessage);

    if (!window.MarsApi || !window.MarsBands) {
      MC.showMessage(els.formMessage, "The site API could not be loaded. Make sure js/api.js and js/bands.js are included.", "error");
      return;
    }

    var result = validate();
    if (!result.valid) {
      MC.showMessage(els.formMessage, "Please fix the highlighted fields and try again.", "error");
      if (result.firstInvalid && typeof result.firstInvalid.focus === "function") result.firstInvalid.focus();
      return;
    }

    isSubmitting = true;
    MC.setButtonLoading(els.submit, true, "Sending...");

    try {
      var data = await window.MarsApi.bookings.create(result.values);
      els.form.reset();
      updateCharCount();
      clearAllErrors();
      confirmedDates = new Set();
      MC.showMessage(
        els.formMessage,
        "Thanks! Your request for " + (data.band || (selectedBand ? selectedBand.name : "the band")) + " was sent. We’ll get back to you to confirm availability. This request is NOT a confirmed booking yet.",
        "success"
      );
      els.formMessage.scrollIntoView({ block: "nearest", behavior: "smooth" });
      loadConfirmedDates();
    } catch (err) {
      console.error("Booking submit error:", err);
      MC.showMessage(els.formMessage, friendlyErrorMessage(err), "error");
      var msg = (err && err.message ? String(err.message).toLowerCase() : "");
      if (msg.indexOf("already confirmed") !== -1 || msg.indexOf("duplicate") !== -1) {
        setError(els.date, "That date is already confirmed for this band. Please choose a different date.");
        loadConfirmedDates();
        els.date.focus();
      }
    } finally {
      isSubmitting = false;
      MC.setButtonLoading(els.submit, false, "Send Booking Request");
    }
  }

  function attachLiveValidation() {
    var els = getEls();
    [els.name, els.email, els.phone, els.date, els.eventType, els.venue, els.message].forEach(function (field) {
      if (!field) return;
      field.addEventListener("input", function () { setError(field, ""); });
      field.addEventListener("change", function () { setError(field, ""); });
    });
  }

  function init() {
    var els = getEls();
    if (!els.form) return;
    if (els.date) els.date.min = MC.todayISO();

    updateCharCount();
    if (els.message) els.message.addEventListener("input", updateCharCount);
    attachLiveValidation();
    els.form.addEventListener("submit", handleSubmit);

    if (els.band && window.MarsBands) {
      window.MarsBands.load().then(function () {
        window.MarsBands.initSelect(els.band, {
          includeAll: false,
          onChange: function () {
            setError(els.band, "");
            confirmedDates = new Set();
            loadConfirmedDates();
          }
        });
        selectedBand = window.MarsBands.get(els.band.value);
        updateBandNote();
        loadConfirmedDates();
      }).catch(function (err) {
        console.warn("Band list could not load:", err);
        MC.showMessage(els.formMessage, "We couldn’t load the band list. Start WAMPServer and refresh this page.", "error");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
````

## js\admin.js

````javascript
/**
 * Mars Music Hub - Admin dashboard (PHP API version, multi-band)
 * Login, live booking inbox, band management, gigs and gallery.
 * Every state-changing call carries a PHP-session CSRF token.
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var currentUser = null;
  var allBands = [];
  var allBookings = [];
  var allGigs = [];
  var allPhotos = [];
  var bookingFilter = "all";
  var pollTimer = null;
  var isRefreshingBookings = false;

  function $(id) { return document.getElementById(id); }

  function showGlobalMessage(text, type) { MC.showMessage($("admin-global-message"), text, type); }
  function clearGlobalMessage() { MC.clearMessage($("admin-global-message")); }

  function friendlyError(err) {
    var msg = (err && err.message) ? String(err.message) : "Something went wrong.";
    var lower = msg.toLowerCase();
    if (lower.indexOf("can't reach") !== -1 || lower.indexOf("failed to fetch") !== -1) {
      return "Network error. Start WAMPServer and open the site from http://localhost/.";
    }
    if (lower.indexOf("incorrect email or password") !== -1) return "Incorrect email or password. Please try again.";
    if (lower.indexOf("session has expired") !== -1 || lower.indexOf("admin login required") !== -1) {
      return "Your admin session has expired. Please sign in again.";
    }
    if (lower.indexOf("already confirmed") !== -1 || lower.indexOf("duplicate entry") !== -1) {
      return "That date is already confirmed for this band. Decline or change the other booking first.";
    }
    if (lower.indexOf("security check failed") !== -1 || lower.indexOf("reload the page") !== -1) {
      return "Your security token expired. Refresh the page and sign in again.";
    }
    if (lower.indexOf("last active band") !== -1) {
      return "This is the last active band. Add another band before hiding this one.";
    }
    if (lower.indexOf("create another active band") !== -1) {
      return "Create another active band first. It will safely receive this band’s records.";
    }
    if (lower.indexOf("already used") !== -1) return "That band URL is already used. Choose another one.";
    if (lower.indexOf("database") !== -1 && lower.indexOf("import") !== -1) {
      return "Database error. Did you import mars_music_hub.sql into WAMPServer?";
    }
    return msg;
  }

  function isSafeHttpUrl(url) { return /^https?:\/\//i.test(String(url || "").trim()); }

  function fmtDateTime(isoStr) {
    if (!isoStr) return "";
    var d = new Date(isoStr.replace(" ", "T"));
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  function escapeOrDash(value) {
    var v = MC.normalizeText(value);
    return v ? MC.escapeHTML(v) : '<span class="muted-dash">—</span>';
  }

  function bandName(id) {
    for (var i = 0; i < allBands.length; i++) {
      if (String(allBands[i].id) === String(id)) return allBands[i].name;
    }
    return "Unknown band";
  }

  function showConfigWarning(message) {
    var el = $("admin-config-warning");
    if (!el) return;
    el.style.display = "block";
    el.innerHTML = "<strong>Setup needed:</strong> " + MC.escapeHTML(message) +
      '<br><span>Put this folder in · <code>C:\\wamp64\\www\\</code>, start WAMPServer, import · <code>mars_music_hub.sql</code>, then open · <code>http://localhost/your-folder/admin.html</code>.</span>';
  }

  function setLoggedOutUI() {
    $("admin-login-panel").style.display = "";
    $("admin-dashboard").style.display = "none";
    $("admin-user-email").textContent = "";
    stopPolling();
  }

  function setLoggedInUI(email) {
    $("admin-login-panel").style.display = "none";
    $("admin-dashboard").style.display = "";
    $("admin-user-email").textContent = email || "";
  }

  async function checkSession() {
    var data = await window.MarsApi.auth.me();
    if (!data.logged_in) {
      currentUser = null;
      setLoggedOutUI();
      return false;
    }
    currentUser = { email: data.email };
    return true;
  }

  async function onLoggedIn() {
    setLoggedInUI(currentUser ? currentUser.email : "");
    MC.clearMessage($("login-message"));
    clearGlobalMessage();
    await refreshAll();
    startPolling();
  }

  async function handleLogin(e) {
    e.preventDefault();
    MC.clearMessage($("login-message"));
    if (!window.MarsApi) {
      MC.showMessage($("login-message"), "The site API could not be loaded. Open this page from WAMPServer at http://localhost/.", "error");
      return;
    }
    var email = MC.normalizeText($("login-email").value).toLowerCase();
    var password = String($("login-password").value || "");
    if (!email || !MC.isValidEmail(email)) {
      MC.showMessage($("login-message"), "Please enter a valid email address.", "error");
      $("login-email").focus();
      return;
    }
    if (!password) {
      MC.showMessage($("login-message"), "Please enter your password.", "error");
      $("login-password").focus();
      return;
    }
    var btn = $("login-btn");
    MC.setButtonLoading(btn, true, "Signing in...");
    try {
      var data = await window.MarsApi.auth.login(email, password);
      currentUser = { email: data.email || email };
      $("login-password").value = "";
      await onLoggedIn();
    } catch (err) {
      console.error("Login error:", err);
      currentUser = null;
      setLoggedOutUI();
      MC.showMessage($("login-message"), friendlyError(err), "error");
    } finally {
      MC.setButtonLoading(btn, false, "Sign in");
    }
  }

  async function handleLogout() {
    var btn = $("logout-btn");
    btn.disabled = true;
    try {
      await window.MarsApi.auth.logout();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      btn.disabled = false;
      currentUser = null;
      setLoggedOutUI();
    }
  }

  // ---------- Live status ----------
  function setLiveStatus(state, text) {
    var dot = $("admin-live-dot");
    var label = $("admin-live-text");
    if (dot) dot.className = "admin-live-dot" + (state === "live" ? " is-live" : state === "error" ? " is-error" : "");
    if (label) label.textContent = text;
  }

  function startPolling() {
    stopPolling();
    if (!currentUser) return;
    setLiveStatus("live", "Live updates on (auto-refresh)");
    var interval = Number((window.MARS_CONFIG && window.MARS_CONFIG.LIVE_REFRESH_MS) || 5000);
    if (interval < 2000) interval = 2000;
    pollTimer = window.setInterval(function () {
      if (!currentUser) { stopPolling(); return; }
      loadBookings(true, true).catch(function () { setLiveStatus("error", "Live updates paused"); });
    }, interval);
  }

  function stopPolling() {
    if (pollTimer) window.clearInterval(pollTimer);
    pollTimer = null;
    setLiveStatus("connecting", "Offline");
  }

  // ---------- Bands ----------
  function bandOptions(includeAll, selected) {
    var html = includeAll ? '<option value="">All bands</option>' : "";
    allBands.forEach(function (b) {
      var sel = String(selected || "") === String(b.id) ? " selected" : "";
      html += '<option value="' + MC.escapeHTML(b.id) + '"' + sel + '>' + MC.escapeHTML(b.name) + (b.is_active ? "" : " (inactive)") + '</option>';
    });
    return html;
  }

  function fillBandSelects() {
    ["gig-band", "gallery-band"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      var keep = el.value;
      el.innerHTML = bandOptions(false, keep || (allBands[0] && allBands[0].id));
    });
  }

  function resetBandForm() {
    var form = $("band-form");
    if (!form) return;
    form.reset();
    $("band-id").value = "";
    $("band-active").checked = true;
    $("band-submit-btn").textContent = "Add band";
    MC.clearMessage($("band-form-message"));
  }

  function renderBands() {
    var container = $("band-list");
    if (!container) return;

    if (!allBands.length) {
      container.innerHTML = '<div class="empty-state"><p class="empty-state-title">No bands yet</p><p class="empty-state-text">Add your first band with the form above.</p></div>';
      return;
    }

    var html = "";
    allBands.forEach(function (b) {
      var status = b.is_active
        ? '<span class="status-pill status-confirmed">Active</span>'
        : '<span class="status-pill status-declined">Inactive</span>';
      html +=
        '<article class="admin-band-row' + (b.is_active ? "" : " is-inactive") + '">' +
          '<div class="admin-band-art">' +
            (b.image_url
              ? '<img src="' + MC.escapeHTML(b.image_url) + '" alt="" loading="lazy">'
              : '<span aria-hidden="true">' + MC.escapeHTML((b.name || "?").charAt(0).toUpperCase()) + '</span>') +
          '</div>' +
          '<div class="admin-band-copy">' +
            '<div class="admin-band-heading"><h3>' + MC.escapeHTML(b.name) + '</h3>' + status + '</div>' +
            '<p class="admin-band-sub">' + escapeOrDash(b.genre) + ' · · <code>' + MC.escapeHTML(b.slug) + '</code></p>' +
            '<p class="admin-band-desc">' + escapeOrDash(b.short_description) + '</p>' +
            '<p class="admin-band-counts">' + Number(b.gig_count || 0) + ' gigs · ' + Number(b.photo_count || 0) + ' photos · ' + Number(b.booking_count || 0) + ' bookings</p>' +
          '</div>' +
          '<div class="admin-band-actions">' +
            '<button type="button" class="btn-action" data-band-edit="' + MC.escapeHTML(b.id) + '">Edit</button>' +
            '<button type="button" class="btn-action" data-band-toggle="' + MC.escapeHTML(b.id) + '" data-active="' + (b.is_active ? "1" : "0") + '">' + (b.is_active ? "Deactivate" : "Activate") + '</button>' +
            '<button type="button" class="btn-action btn-delete" data-band-delete="' + MC.escapeHTML(b.id) + '" data-name="' + MC.escapeHTML(b.name) + '">Delete</button>' +
          '</div>' +
        '</article>';
    });
    container.innerHTML = html;
  }

  async function loadBands(silent) {
    var container = $("band-list");
    if (!silent && container) {
      container.innerHTML = '<div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading bands&hellip;</p></div>';
    }
    try {
      var data = await window.MarsApi.bands.adminList();
      allBands = data.bands || [];
      renderBands();
      fillBandSelects();
    } catch (err) {
      console.error("Load bands error:", err);
      if (container) {
        container.innerHTML = '<div class="empty-state empty-state-error"><p class="empty-state-title">Couldn’t load bands</p><p class="empty-state-text">' + MC.escapeHTML(friendlyError(err)) + '</p></div>';
      }
    }
  }

  function editBand(id) {
    var band = null;
    allBands.forEach(function (b) { if (String(b.id) === String(id)) band = b; });
    if (!band) return;
    $("band-id").value = band.id;
    $("band-name").value = band.name || "";
    $("band-slug").value = band.slug || "";
    $("band-genre").value = band.genre || "";
    $("band-short").value = band.short_description || "";
    $("band-bio").value = band.bio || "";
    $("band-image").value = band.image_path || "";
    $("band-email").value = band.contact_email || "";
    $("band-phone").value = band.contact_phone || "";
    $("band-location").value = band.location || "";
    $("band-instagram").value = band.instagram_url || "";
    $("band-facebook").value = band.facebook_url || "";
    $("band-youtube").value = band.youtube_url || "";
    $("band-active").checked = !!band.is_active;
    $("band-submit-btn").textContent = "Save band";
    MC.clearMessage($("band-form-message"));
    $("band-name").focus();
    $("band-form").scrollIntoView({ block: "center", behavior: "smooth" });
  }

  async function handleBandSubmit(e) {
    e.preventDefault();
    MC.clearMessage($("band-form-message"));
    var id = MC.normalizeText($("band-id").value);
    var fields = {
      name: MC.normalizeText($("band-name").value),
      slug: MC.normalizeText($("band-slug").value),
      genre: MC.normalizeText($("band-genre").value),
      short_description: MC.normalizeText($("band-short").value),
      bio: String($("band-bio").value || "").trim(),
      image_path: MC.normalizeText($("band-image").value),
      contact_email: MC.normalizeText($("band-email").value).toLowerCase(),
      contact_phone: MC.normalizeText($("band-phone").value),
      location: MC.normalizeText($("band-location").value),
      instagram_url: MC.normalizeText($("band-instagram").value),
      facebook_url: MC.normalizeText($("band-facebook").value),
      youtube_url: MC.normalizeText($("band-youtube").value),
      is_active: $("band-active").checked
    };
    if (fields.name.length < 2) {
      MC.showMessage($("band-form-message"), "Please enter a band name.", "error");
      $("band-name").focus();
      return;
    }
    if (fields.contact_email && !MC.isValidEmail(fields.contact_email)) {
      MC.showMessage($("band-form-message"), "Please enter a valid band contact email.", "error");
      $("band-email").focus();
      return;
    }
    ["instagram_url", "facebook_url", "youtube_url"].forEach(function (key) {
      if (fields[key] && !isSafeHttpUrl(fields[key])) fields[key] = "";
    });

    var btn = $("band-submit-btn");
    MC.setButtonLoading(btn, true, "Saving...");
    try {
      var data = id
        ? await window.MarsApi.bands.update(Object.assign({ id: Number(id) }, fields))
        : await window.MarsApi.bands.create(fields);
      resetBandForm();
      MC.showMessage($("band-form-message"), data.message || "Band saved.", "success");
      await loadBands(true);
    } catch (err) {
      console.error("Band save error:", err);
      MC.showMessage($("band-form-message"), friendlyError(err), "error");
    } finally {
      MC.setButtonLoading(btn, false, id ? "Save band" : "Add band");
    }
  }

  async function handleBandToggle(id, active) {
    if (!window.confirm((active === "1" ? "Deactivate" : "Activate") + " this band?")) return;
    clearGlobalMessage();
    try {
      var data = await window.MarsApi.bands.setActive(Number(id), active !== "1");
      showGlobalMessage(data.message || "Band updated.", "success");
      await loadBands(true);
    } catch (err) {
      console.error("Band toggle error:", err);
      showGlobalMessage(friendlyError(err), "error");
    }
  }

  async function handleBandDelete(id, name) {
    var msg = "Delete " + name + '?\n\nIts gigs, photos and bookings will be moved to another active band so nothing breaks. This cannot be undone.';
    if (!window.confirm(msg)) return;
    clearGlobalMessage();
    try {
      var data = await window.MarsApi.bands.delete(Number(id));
      showGlobalMessage(data.message || "Band deleted.", "success");
      await loadBands(true);
    } catch (err) {
      console.error("Band delete error:", err);
      showGlobalMessage(friendlyError(err), "error");
    }
  }

  function handleBandListClick(e) {
    var edit = e.target.closest("[data-band-edit]");
    if (edit) { editBand(edit.getAttribute("data-band-edit")); return; }
    var toggle = e.target.closest("[data-band-toggle]");
    if (toggle) { handleBandToggle(toggle.getAttribute("data-band-toggle"), toggle.getAttribute("data-active")); return; }
    var del = e.target.closest("[data-band-delete]");
    if (del) handleBandDelete(del.getAttribute("data-band-delete"), del.getAttribute("data-name"));
  }

  // ---------- Bookings ----------
  function updateBookingStats() {
    var pending = 0, confirmed = 0, declined = 0;
    allBookings.forEach(function (b) {
      if (b.status === "pending") pending++;
      else if (b.status === "confirmed") confirmed++;
      else if (b.status === "declined") declined++;
    });
    $("stat-pending").textContent = String(pending);
    $("stat-confirmed").textContent = String(confirmed);
    $("stat-declined").textContent = String(declined);
    $("stat-total").textContent = String(allBookings.length);
  }

  function renderBookings() {
    var container = $("bookings-list");
    if (!container) return;

    var filtered = allBookings.filter(function (b) {
      if (bookingFilter === "all") return true;
      return b.status === bookingFilter;
    });
    updateBookingStats();

    if (!filtered.length) {
      var msg = bookingFilter === "all"
        ? "No booking requests yet. When someone submits the form, it will appear here."
        : "No " + bookingFilter + " bookings.";
      container.innerHTML = '<div class="empty-state"><p class="empty-state-title">Nothing here</p><p class="empty-state-text">' + MC.escapeHTML(msg) + '</p></div>';
      return;
    }

    var html = "";
    filtered.forEach(function (b) {
      var status = b.status || "pending";
      var statusClass = status === "confirmed" ? "status-confirmed" : status === "declined" ? "status-declined" : "status-pending";
      var statusLabel = status.charAt(0).toUpperCase() + status.slice(1);
      var email = MC.normalizeText(b.email);
      var phone = MC.normalizeText(b.phone);
      var emailHTML = email ? '<a href="mailto:' + MC.escapeHTML(email) + '">' + MC.escapeHTML(email) + '</a>' : '<span class="muted-dash">—</span>';
      var phoneHTML = phone ? '<a href="tel:' + MC.escapeHTML(phone.replace(/[^\d+]/g, "")) + '">' + MC.escapeHTML(phone) + '</a>' : '<span class="muted-dash">—</span>';
      var dateStr = b.event_date ? MC.escapeHTML(MC.formatDateLong(b.event_date)) : '<span class="muted-dash">—</span>';
      var created = b.created_at ? MC.escapeHTML(fmtDateTime(b.created_at)) : "—";
      var message = MC.normalizeText(b.message);
      var messageHTML = message ? MC.escapeHTML(message) : '<span class="muted-dash">No message</span>';
      var band = MC.escapeHTML(b.band_name || bandName(b.band_id));

      var actions = "";
      if (status === "pending") {
        actions = '<div class="booking-admin-actions">' +
          '<button type="button" class="btn-action btn-confirm" data-action="confirm" data-id="' + MC.escapeHTML(b.id) + '">Confirm</button>' +
          '<button type="button" class="btn-action btn-decline" data-action="decline" data-id="' + MC.escapeHTML(b.id) + '">Decline</button>' +
          '<button type="button" class="btn-action btn-delete" data-action="delete" data-id="' + MC.escapeHTML(b.id) + '" data-name="' + MC.escapeHTML(b.name || "this request") + '">Delete</button>' +
          '</div>';
      } else if (status === "confirmed") {
        actions = '<div class="booking-admin-actions">' +
          '<button type="button" class="btn-action btn-decline" data-action="decline" data-id="' + MC.escapeHTML(b.id) + '">Mark as declined</button>' +
          '<button type="button" class="btn-action btn-delete" data-action="delete" data-id="' + MC.escapeHTML(b.id) + '" data-name="' + MC.escapeHTML(b.name || "this request") + '">Delete</button>' +
          '</div>';
      } else {
        actions = '<div class="booking-admin-actions">' +
          '<button type="button" class="btn-action btn-confirm" data-action="confirm" data-id="' + MC.escapeHTML(b.id) + '">Confirm instead</button>' +
          '<button type="button" class="btn-action btn-delete" data-action="delete" data-id="' + MC.escapeHTML(b.id) + '" data-name="' + MC.escapeHTML(b.name || "this request") + '">Delete</button>' +
          '</div>';
      }

      html +=
        '<article class="booking-admin-card" data-booking-id="' + MC.escapeHTML(b.id) + '">' +
          '<div class="booking-admin-top">' +
            '<div style="min-width:0;">' +
              '<p class="booking-admin-name">' + escapeOrDash(b.name) + '</p>' +
              '<p class="booking-admin-sub">Requested ' + created + '</p>' +
            '</div>' +
            '<span class="status-pill ' + statusClass + '">' + MC.escapeHTML(statusLabel) + '</span>' +
          '</div>' +
          '<div class="booking-admin-grid">' +
            '<div><span class="booking-field-label">Band</span><p class="booking-field-value admin-band-pill">' + band + '</p></div>' +
            '<div><span class="booking-field-label">Event date</span><p class="booking-field-value">' + dateStr + '</p></div>' +
            '<div><span class="booking-field-label">Event type</span><p class="booking-field-value">' + escapeOrDash(b.event_type) + '</p></div>' +
            '<div><span class="booking-field-label">Email</span><p class="booking-field-value">' + emailHTML + '</p></div>' +
            '<div><span class="booking-field-label">Phone</span><p class="booking-field-value">' + phoneHTML + '</p></div>' +
            '<div style="grid-column:1/-1;"><span class="booking-field-label">Venue</span><p class="booking-field-value">' + escapeOrDash(b.venue) + '</p></div>' +
          '</div>' +
          '<div class="booking-message-block"><span class="booking-field-label">Message</span>' +
            '<p class="booking-field-value" style="white-space:pre-wrap;">' + messageHTML + '</p>' +
          '</div>' +
          actions +
        '</article>';
    });
    container.innerHTML = html;
  }

  async function loadBookings(silent, fromPolling) {
    if (isRefreshingBookings) return;
    isRefreshingBookings = true;
    var container = $("bookings-list");
    if (!silent && container) {
      container.innerHTML = '<div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading bookings&hellip;</p></div>';
    }
    try {
      var data = await window.MarsApi.bookings.list("");
      allBookings = data.bookings || [];
      renderBookings();
      if (fromPolling) setLiveStatus("live", "Live updates on (auto-refresh)");
    } catch (err) {
      console.error("Load bookings error:", err);
      if (err && err.isAuthError) {
        currentUser = null;
        setLoggedOutUI();
        MC.showMessage($("login-message"), "Your admin session has expired. Please sign in again.", "error");
      } else if (container) {
        container.innerHTML = '<div class="empty-state empty-state-error"><p class="empty-state-title">Couldn’t load bookings</p><p class="empty-state-text">' + MC.escapeHTML(friendlyError(err)) + '</p></div>';
      }
      if (fromPolling) setLiveStatus("error", "Live updates paused");
    } finally {
      isRefreshingBookings = false;
    }
  }

  async function updateBookingStatus(id, newStatus, btn) {
    if (!id || !newStatus) return;
    var confirmText = newStatus === "confirmed"
      ? "Confirm this booking? It will block this date for that band on the public booking form."
      : "Decline this booking request?";
    if (!window.confirm(confirmText)) return;

    var oldLabel = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Saving..."; }
    clearGlobalMessage();
    try {
      await window.MarsApi.bookings.updateStatus(Number(id), newStatus);
      showGlobalMessage("Booking " + (newStatus === "confirmed" ? "confirmed" : "declined") + " successfully.", "success");
      await loadBookings(true);
    } catch (err) {
      console.error("Update booking error:", err);
      showGlobalMessage(friendlyError(err), "error");
      if (btn) { btn.disabled = false; btn.textContent = oldLabel; }
    }
  }

  async function deleteBooking(id, btn) {
    if (!id) return;
    var name = btn ? (btn.getAttribute("data-name") || "this request") : "this request";
    if (!window.confirm('Delete the booking request from "' + name + '"?\n\nThis cannot be undone. If this booking was confirmed, its date becomes available again.')) return;
    var oldLabel = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Deleting..."; }
    clearGlobalMessage();
    try {
      await window.MarsApi.bookings.delete(Number(id));
      showGlobalMessage("Booking request deleted.", "success");
      await loadBookings(true);
    } catch (err) {
      console.error("Delete booking error:", err);
      showGlobalMessage(friendlyError(err), "error");
      if (btn) { btn.disabled = false; btn.textContent = oldLabel; }
    }
  }

  function handleBookingActionClick(e) {
    var btn = e.target.closest("[data-action]");
    if (!btn) return;
    var action = btn.getAttribute("data-action");
    var id = btn.getAttribute("data-id");
    if (action === "confirm") updateBookingStatus(id, "confirmed", btn);
    if (action === "decline") updateBookingStatus(id, "declined", btn);
    if (action === "delete") deleteBooking(id, btn);
  }

  // ---------- Gigs ----------
  function renderAdminGigs() {
    var container = $("admin-gigs-list");
    if (!container) return;
    if (!allGigs.length) {
      container.innerHTML = '<div class="empty-state"><p class="empty-state-title">No gigs yet</p><p class="empty-state-text">Add a show with the form above. It appears on the public Gigs page right away.</p></div>';
      return;
    }

    var today = MC.todayISO();
    var html = "";
    allGigs.forEach(function (g) {
      var isUpcoming = String(g.gig_date) >= today;
      var time = MC.formatTime(g.start_time);
      var loc = MC.escapeHTML(g.venue || "") + (g.city ? ", " + MC.escapeHTML(g.city) : "");
      var meta = MC.escapeHTML(MC.formatDateLong(g.gig_date)) + (time ? " · " + MC.escapeHTML(time) : "") + (loc ? " · " + loc : "");
      var badge = isUpcoming ? '<span style="color:#f0c230;">Upcoming</span>' : '<span style="color:#a9a099;">Past</span>';
      html +=
        '<div class="admin-gig-row">' +
          '<div class="admin-gig-info">' +
            '<p class="admin-gig-title">' + MC.escapeHTML(g.title || "Untitled show") + '</p>' +
            '<p class="admin-gig-meta"><span class="admin-band-pill">' + MC.escapeHTML(g.band_name || bandName(g.band_id)) + '</span> · ' + badge + ' · ' + meta + '</p>' +
          '</div>' +
          '<div class="admin-gig-actions"><button type="button" class="btn-danger" data-delete-gig="' + MC.escapeHTML(g.id) + '">Delete</button></div>' +
        '</div>';
    });
    container.innerHTML = html;
  }

  async function loadAdminGigs(silent) {
    var container = $("admin-gigs-list");
    if (!silent && container) {
      container.innerHTML = '<div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading gigs&hellip;</p></div>';
    }
    try {
      var data = await window.MarsApi.gigs.adminList("");
      allGigs = data.gigs || [];
      renderAdminGigs();
    } catch (err) {
      console.error("Load admin gigs error:", err);
      if (container) {
        container.innerHTML = '<div class="empty-state empty-state-error"><p class="empty-state-title">Couldn’t load gigs</p><p class="empty-state-text">' + MC.escapeHTML(friendlyError(err)) + '</p></div>';
      }
    }
  }

  async function handleAddGig(e) {
    e.preventDefault();
    MC.clearMessage($("gig-form-message"));
    var band = $("gig-band") ? $("gig-band").value : "";
    var title = MC.normalizeText($("gig-title").value);
    var date = MC.normalizeText($("gig-date").value);
    var time = MC.normalizeText($("gig-time").value);
    var venue = MC.normalizeText($("gig-venue").value);
    var city = MC.normalizeText($("gig-city").value);
    var mapUrl = MC.normalizeText($("gig-map-url").value);
    var ticketUrl = MC.normalizeText($("gig-ticket-url").value);
    var notes = String($("gig-notes").value || "").trim();

    if (!band) { MC.showMessage($("gig-form-message"), "Please choose a band.", "error"); $("gig-band").focus(); return; }
    if (title.length < 2) { MC.showMessage($("gig-form-message"), "Please enter a show title.", "error"); $("gig-title").focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { MC.showMessage($("gig-form-message"), "Please select a valid date.", "error"); $("gig-date").focus(); return; }
    if (venue.length < 2) { MC.showMessage($("gig-form-message"), "Please enter a venue name.", "error"); $("gig-venue").focus(); return; }
    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { MC.showMessage($("gig-form-message"), "Please enter a valid start time.", "error"); $("gig-time").focus(); return; }
    if (mapUrl && !isSafeHttpUrl(mapUrl)) { MC.showMessage($("gig-form-message"), "Map link must start with http:// or https://", "error"); $("gig-map-url").focus(); return; }
    if (ticketUrl && !isSafeHttpUrl(ticketUrl)) { MC.showMessage($("gig-form-message"), "Ticket/info link must start with http:// or https://", "error"); $("gig-ticket-url").focus(); return; }

    var btn = $("gig-submit-btn");
    MC.setButtonLoading(btn, true, "Adding...");
    try {
      await window.MarsApi.gigs.create({
        band_id: band,
        title: title,
        event_date: date,
        venue: venue,
        city: city,
        start_time: time,
        map_url: mapUrl,
        ticket_url: ticketUrl,
        notes: notes
      });
      $("gig-form").reset();
      fillBandSelects();
      MC.showMessage($("gig-form-message"), "Gig added successfully.", "success");
      await loadAdminGigs(true);
    } catch (err) {
      console.error("Add gig error:", err);
      MC.showMessage($("gig-form-message"), friendlyError(err), "error");
    } finally {
      MC.setButtonLoading(btn, false, "Add gig");
    }
  }

  async function handleDeleteGig(id, btn) {
    if (!id) return;
    if (!window.confirm("Delete this gig? It will be removed from the public Gigs page.")) return;
    if (btn) { btn.disabled = true; btn.textContent = "Deleting..."; }
    clearGlobalMessage();
    try {
      await window.MarsApi.gigs.delete(Number(id));
      showGlobalMessage("Gig deleted.", "success");
      await loadAdminGigs(true);
    } catch (err) {
      console.error("Delete gig error:", err);
      showGlobalMessage(friendlyError(err), "error");
      if (btn) { btn.disabled = false; btn.textContent = "Delete"; }
    }
  }

  function handleAdminGigClick(e) {
    var btn = e.target.closest("[data-delete-gig]");
    if (btn) handleDeleteGig(btn.getAttribute("data-delete-gig"), btn);
  }

  // ---------- Gallery ----------
  function renderAdminGallery() {
    var container = $("admin-gallery-list");
    if (!container) return;
    if (!allPhotos.length) {
      container.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><p class="empty-state-title">No photos yet</p><p class="empty-state-text">Upload a photo to show it on the public Gallery page.</p></div>';
      return;
    }

    var html = "";
    allPhotos.forEach(function (p) {
      var caption = MC.normalizeText(p.caption);
      var captionHTML = caption ? MC.escapeHTML(caption) : '<span class="muted-dash">—</span>';
      var date = p.created_at ? MC.escapeHTML(fmtDateTime(p.created_at)) : "";
      html +=
        '<article class="admin-photo-card">' +
          '<img class="admin-photo-thumb" src="' + MC.escapeHTML(p.url || "") + '" alt="' + (caption ? MC.escapeHTML(caption) : "Gallery photo") + '" loading="lazy" decoding="async">' +
          '<div class="admin-photo-body">' +
            '<p class="admin-band-pill">' + MC.escapeHTML(p.band_name || bandName(p.band_id)) + '</p>' +
            '<p class="admin-photo-caption">' + captionHTML + '</p>' +
            '<p class="admin-photo-meta">Uploaded ' + date + '</p>' +
            '<div class="admin-photo-actions"><button type="button" class="btn-danger" data-delete-photo="' + MC.escapeHTML(p.id) + '">Delete</button></div>' +
          '</div>' +
        '</article>';
    });
    container.innerHTML = html;
  }

  async function loadAdminGallery(silent) {
    var container = $("admin-gallery-list");
    if (!silent && container) {
      container.innerHTML = '<div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading photos&hellip;</p></div>';
    }
    try {
      var data = await window.MarsApi.gallery.adminList("");
      allPhotos = data.photos || [];
      renderAdminGallery();
    } catch (err) {
      console.error("Load admin gallery error:", err);
      if (container) {
        container.innerHTML = '<div class="empty-state empty-state-error" style="grid-column:1/-1;"><p class="empty-state-title">Couldn’t load gallery photos</p><p class="empty-state-text">' + MC.escapeHTML(friendlyError(err)) + '</p></div>';
      }
    }
  }

  function handleGalleryFileChange() {
    var input = $("gallery-image");
    var wrap = $("upload-preview-wrap");
    var img = $("upload-preview");
    if (!input || !wrap || !img) return;
    var file = input.files && input.files[0];
    if (!file || !file.type || file.type.indexOf("image/") !== 0) {
      wrap.style.display = "none";
      img.removeAttribute("src");
      return;
    }
    var reader = new FileReader();
    reader.onload = function (ev) {
      img.src = String(ev.target && ev.target.result ? ev.target.result : "");
      wrap.style.display = "";
    };
    reader.readAsDataURL(file);
  }

  async function handleGalleryUpload(e) {
    e.preventDefault();
    MC.clearMessage($("gallery-form-message"));
    var band = $("gallery-band") ? $("gallery-band").value : "";
    var input = $("gallery-image");
    var captionInput = $("gallery-caption");
    var file = input && input.files ? input.files[0] : null;
    var caption = MC.normalizeText(captionInput ? captionInput.value : "");

    if (!band) { MC.showMessage($("gallery-form-message"), "Please choose a band.", "error"); $("gallery-band").focus(); return; }
    if (!file) { MC.showMessage($("gallery-form-message"), "Please choose a photo to upload.", "error"); input.focus(); return; }
    var allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowed.indexOf(file.type) === -1) {
      MC.showMessage($("gallery-form-message"), "Please upload a JPG, PNG, WebP, or GIF image.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      MC.showMessage($("gallery-form-message"), "That file is too large. Please use an image under 5 MB.", "error");
      return;
    }
    if (caption.length > 150) {
      MC.showMessage($("gallery-form-message"), "Caption is too long (max 150 characters).", "error");
      return;
    }

    var btn = $("gallery-submit-btn");
    MC.setButtonLoading(btn, true, "Uploading...");
    try {
      var form = new FormData();
      form.append("action", "upload");
      form.append("band_id", band);
      form.append("image", file, file.name);
      form.append("caption", caption);
      await window.MarsApi.gallery.upload(form);
      $("gallery-form").reset();
      fillBandSelects();
      $("upload-preview-wrap").style.display = "none";
      $("upload-preview").removeAttribute("src");
      MC.showMessage($("gallery-form-message"), "Photo uploaded successfully.", "success");
      await loadAdminGallery(true);
    } catch (err) {
      console.error("Gallery upload error:", err);
      MC.showMessage($("gallery-form-message"), friendlyError(err), "error");
    } finally {
      MC.setButtonLoading(btn, false, "Upload photo");
    }
  }

  async function handleDeletePhoto(id, btn) {
    if (!id) return;
    if (!window.confirm("Delete this photo? It will be removed from the public gallery.")) return;
    if (btn) { btn.disabled = true; btn.textContent = "Deleting..."; }
    clearGlobalMessage();
    try {
      await window.MarsApi.gallery.delete(Number(id));
      showGlobalMessage("Photo deleted.", "success");
      await loadAdminGallery(true);
    } catch (err) {
      console.error("Delete photo error:", err);
      showGlobalMessage(friendlyError(err), "error");
      if (btn) { btn.disabled = false; btn.textContent = "Delete"; }
    }
  }

  function handleAdminGalleryClick(e) {
    var btn = e.target.closest("[data-delete-photo]");
    if (btn) handleDeletePhoto(btn.getAttribute("data-delete-photo"), btn);
  }

  // ---------- Wiring ----------
  async function refreshAll() {
    await Promise.all([
      loadBands(),
      loadBookings(),
      loadAdminGigs(),
      loadAdminGallery()
    ]);
  }

  function initFilters() {
    var tabs = document.querySelectorAll("[data-booking-filter]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        bookingFilter = tab.getAttribute("data-booking-filter") || "all";
        tabs.forEach(function (t) {
          var active = t.getAttribute("data-booking-filter") === bookingFilter;
          t.classList.toggle("active", active);
          t.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderBookings();
      });
    });
  }

  function bindEvents() {
    var loginForm = $("login-form");
    if (loginForm) loginForm.addEventListener("submit", handleLogin);
    var logoutBtn = $("logout-btn");
    if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);

    var bandForm = $("band-form");
    if (bandForm) bandForm.addEventListener("submit", handleBandSubmit);
    var resetBandBtn = $("band-reset-btn");
    if (resetBandBtn) resetBandBtn.addEventListener("click", resetBandForm);
    var refreshBandsBtn = $("refresh-bands-btn");
    if (refreshBandsBtn) refreshBandsBtn.addEventListener("click", function () { loadBands(); });
    var bandList = $("band-list");
    if (bandList) bandList.addEventListener("click", handleBandListClick);

    var refreshBookingsBtn = $("refresh-bookings-btn");
    if (refreshBookingsBtn) refreshBookingsBtn.addEventListener("click", function () { loadBookings(); });
    var bookingsList = $("bookings-list");
    if (bookingsList) bookingsList.addEventListener("click", handleBookingActionClick);

    var gigForm = $("gig-form");
    if (gigForm) gigForm.addEventListener("submit", handleAddGig);
    var refreshGigsBtn = $("refresh-gigs-admin-btn");
    if (refreshGigsBtn) refreshGigsBtn.addEventListener("click", function () { loadAdminGigs(); });
    var adminGigsList = $("admin-gigs-list");
    if (adminGigsList) adminGigsList.addEventListener("click", handleAdminGigClick);

    var galleryForm = $("gallery-form");
    if (galleryForm) galleryForm.addEventListener("submit", handleGalleryUpload);
    var galleryImage = $("gallery-image");
    if (galleryImage) galleryImage.addEventListener("change", handleGalleryFileChange);
    var refreshGalleryBtn = $("refresh-gallery-admin-btn");
    if (refreshGalleryBtn) refreshGalleryBtn.addEventListener("click", function () { loadAdminGallery(); });
    var adminGalleryList = $("admin-gallery-list");
    if (adminGalleryList) adminGalleryList.addEventListener("click", handleAdminGalleryClick);
  }

  async function init() {
    if (!$("admin-login-panel") || !$("admin-dashboard")) return;
    if (!window.MarsApi) {
      showConfigWarning("js/api.js failed to load.");
      bindEvents();
      initFilters();
      resetBandForm();
      setLoggedOutUI();
      return;
    }
    bindEvents();
    initFilters();
    resetBandForm();
    try {
      var loggedIn = await checkSession();
      if (loggedIn) await onLoggedIn();
      else setLoggedOutUI();
    } catch (err) {
      console.error("Session check error:", err);
      setLoggedOutUI();
      MC.showMessage($("login-message"), "Could not check your session. " + friendlyError(err), "error");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
````

## api\config.php

````php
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
````

## api\db.php

````php
<?php
// api/db.php - PDO connection helper

declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $config = require __DIR__ . '/config.php';

    $host = $config['db_host'];
    $name = $config['db_name'];
    $charset = $config['db_charset'] ?? 'utf8mb4';

    $dsn = "mysql:host={$host};dbname={$name};charset={$charset}";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    $pdo = new PDO($dsn, $config['db_user'], $config['db_pass'], $options);
    return $pdo;
}

function app_config(): array
{
    static $config = null;
    if (is_array($config)) {
        return $config;
    }
    $config = require __DIR__ . '/config.php';
    return $config;
}
````

## api\_helpers.php

````php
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
````

## api\auth.php

````php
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
````

## api\bands.php

````php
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
````

## api\bookings.php

````php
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
````

## api\gigs.php

````php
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
````

## api\gallery.php

````php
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
````

## favicon.svg

````xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <radialGradient id="g" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#1a3a24"/>
      <stop offset="100%" stop-color="#0b0b0b"/>
    </radialGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="#0b0b0b"/>
  <circle cx="32" cy="32" r="30" fill="url(#g)" stroke="#2a3a2a" stroke-width="1"/>
  <circle cx="32" cy="32" r="18" fill="none" stroke="#F2ECE8" stroke-width="2.2"/>
  <circle cx="32" cy="32" r="4.5" fill="#F2C230"/>
  <path d="M14 32h8M42 32h8M32 14v8M32 42v8" stroke="#F2ECE8" stroke-width="2" stroke-linecap="round"/>
  <path d="M19 22c5-2 9 2 13 2s8-4 13-2" fill="none" stroke="#F2C230" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M17 37c7 3 12-2 15-2s8 5 15 2" fill="none" stroke="#1F9D55" stroke-width="1.6" stroke-linecap="round"/>
</svg>
````

## uploads\gallery\.htaccess

````apache
# Gallery uploads are images only - never execute code from this folder.
Options -Indexes
<FilesMatch "\.(php|phtml|php3|php4|php5|php7|php8|phar|cgi|pl|py|sh)$">
    Require all denied
</FilesMatch>
````

## uploads\gallery\index.html

````html
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Not found</title></head><body></body></html>
````

