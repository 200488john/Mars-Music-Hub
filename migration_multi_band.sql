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
