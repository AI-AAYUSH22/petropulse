# Petrol Pump Management System: Live Dashboard

A simple web frontend for your `petrol_pump_management` MySQL database.

- **Landing page** (public): a 3D view of every tank filling to its live level, live fuel stock rings for Petrol, Diesel and CNG, a branch list with phone numbers and running pumps, and a section for pump workers and admins. Click anywhere in the top section to open the dashboard.
- **Admin login**: the dashboard and all its data are protected. Without signing in, the dashboard page sends you to the login page and the data URLs answer "401 Please sign in".
- **Dashboard**: Overview (totals, tank levels, sales by fuel, branches, payments, latest sales) plus one page for each of the 15 tables.
- **Real time**: any insert, update or delete in MySQL shows up in the browser within about 2 seconds, on the landing page and on the dashboard. Changed rows flash and a small message appears at the bottom right. No page refresh needed.
- **Fuel colours**: Petrol is orange, Diesel is blue and CNG is green, used on the 3D tanks, rings, bars and tags everywhere.
- Branch filter, search box and click-to-sort column headings on every table page.

## What you need
- Node.js 18 or newer (https://nodejs.org)
- MySQL 8 with your database imported

## Setup (about 5 minutes)

1. **Import the database** (skip if you already did):

   ```
   mysql -u root -p < db/petrol_pump_management.sql
   ```

2. **Install the packages**. In this folder run:

   ```
   npm install
   ```

3. **Tell the app how to reach MySQL**. Copy `.env.example` to `.env` (it must sit next to `server.js`) and fill in your details:

   ```
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=petrol_pump_management

   ADMIN_USER=admin
   ADMIN_PASSWORD=choose_a_password
   ```

   `DB_PASSWORD` is the password of the MySQL on your own computer. `ADMIN_USER` and `ADMIN_PASSWORD` are what you type on the website's login page. They are separate from MySQL. If you leave `ADMIN_PASSWORD` out, the password is `admin123` (the server prints a warning).

4. **Start it**:

   ```
   npm start
   ```

5. Open **http://localhost:3000** in your browser. Use the **Admin login** button to reach the dashboard.

## See the real-time updates

Keep the dashboard open. In the MySQL command line client, run the statements in `db/live-demo.sql` one at a time. After each one, the dashboard updates by itself.

## How the real-time part works

Browsers can't talk to MySQL directly, so `server.js` sits in between:

1. Every 2 seconds the server runs `CHECKSUM TABLE` on all 15 tables. This notices any change, whoever made it (your app, the MySQL command line, Workbench, another program).
2. When a table's checksum changes, the server sends a message to every open browser using Server-Sent Events (`/api/events`).
3. The browser reloads only the data it is showing and highlights what changed.

Change the check interval with `POLL_MS` in `.env`. The top-right dot shows the connection: green means live, red means the database or server can't be reached (it reconnects by itself).

## Project layout

```
server.js              Express server, MySQL queries, live-change detection
public/index.html      Landing page
public/login.html      Admin login page
public/dashboard.html  Dashboard shell (needs login)
public/js/             landing.js, scene3d.js (3D tanks), login.js, dashboard.js
public/js/vendor/      three.min.js (3D library, bundled so it works offline)
public/css/            app.css (dashboard and colours), site.css (landing and login)
db/                    Your SQL file, schema notes, live-demo.sql
.env.example           Copy to .env and edit
```

## Troubleshooting

- **"Can't reach the database"**: check that MySQL is running and that `.env` has the right user and password.
- **`ER_NOT_SUPPORTED_AUTH_MODE` or "caching_sha2_password" errors**: use a MySQL user that works with `mysql2` (the default MySQL 8 setup works). If not, create one with `ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'your_password';`.
- **3D tanks don't show**: your browser or computer has WebGL turned off. The landing page then shows flat bars instead, and everything else works.
- **"Too many attempts"** on the login page: 5 wrong passwords lock login for 1 minute.
- **Port 3000 busy**: change `PORT` in `.env`.
- The dashboard fonts load from Google Fonts. Offline, the app falls back to your system fonts and works the same.

## Security notes

This is a college-project login, good enough to keep casual visitors out of the dashboard. It uses one admin account from `.env`, keeps sessions in memory (restarting the server signs everyone out) and has no HTTPS. Before putting it on the internet, use a strong password, add HTTPS, and keep `.env` private.
