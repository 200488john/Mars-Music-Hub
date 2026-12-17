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
