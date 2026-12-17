# ⛽ PetroPulse — Petrol Pump Management System
<<<<<<< HEAD

<p align="center">
  <strong>A centralized dashboard for monitoring and managing petrol pump operations.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-20%2B-green?logo=node.js" alt="Node.js 20+" />
  <img src="https://img.shields.io/badge/Express.js-4.x-black?logo=express" alt="Express.js" />
  <img src="https://img.shields.io/badge/MySQL-8.0-blue?logo=mysql" alt="MySQL" />
  <img src="https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel" alt="Vercel" />
</p>

## Overview

PetroPulse is a web-based Petrol Pump Management System. It provides a public landing page and a protected admin dashboard connected to a MySQL relational database.

The dashboard presents branch information, fuel inventory, pumps, sales, purchases, customers, employees, suppliers, payments, expenses, shifts, and maintenance records. The landing page includes interactive 3D fuel-tank visualisation.

## Features

- Admin login with signed, HTTP-only session cookies.
- Dashboard protected by authenticated API endpoints.
- 15 relational MySQL tables.
- Branch-wise operational summaries.
- Fuel tank capacity and stock monitoring.
- Sales, purchases, payments, staff, supplier, expense, and maintenance views.
- Search, sorting, and branch filtering.
- Three.js fuel tank visualisation.
- Automatic data refresh (dashboard every 5 seconds; landing page every 10 seconds).

> **Deployment note:** Vercel Functions are serverless. The previous always-running checksum watcher and persistent Server-Sent Events connection have been replaced with short API polling requests. This keeps the dashboard refreshed without relying on a permanently running Node.js process.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5, CSS3, JavaScript | Frontend |
| Three.js | 3D tank visualisation |
| Node.js 20+ | Backend runtime |
| Express.js | API and application server |
| MySQL 8 | Relational database |
| mysql2 | MySQL driver |
| dotenv | Local environment configuration |
| Vercel Functions | Serverless Express hosting |

## Database

Database name: `petrol_pump_management`

The supplied SQL schema contains 15 tables:

`branches`, `customers`, `employees`, `expenses`, `fuel_pumps`, `fuel_purchases`, `fuel_sales`, `fuel_tanks`, `fuel_types`, `maintenance`, `payments`, `purchase_details`, `sale_details`, `shifts`, and `suppliers`.

Import `db/petrol_pump_management.sql` into your MySQL database before starting the application.

## Project Structure

```text
PetroPulse/
├── db/
│   ├── DATABASE_SCHEMA.md
│   ├── live-demo.sql
│   └── petrol_pump_management.sql
├── public/
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── login.html
│   └── dashboard.html
=======
---

## 📌 Overview

**PetroPulse** is a web-based Petrol Pump Management System designed to simplify the monitoring and management of petrol pump operations through a centralized dashboard.

The system connects to a MySQL database and provides an interactive interface for viewing fuel inventory, monitoring pump activity, tracking sales, managing branches, and accessing operational records.

It combines a visual landing page, an authenticated admin dashboard, and real-time database change detection to provide a more transparent view of petrol pump operations.

## ✨ Key Features

### 🖥️ Interactive Dashboard

- Centralized dashboard for monitoring petrol pump operations.
- Overview of total records, fuel inventory, sales, payments, and branches.
- Dedicated management views for all 15 database tables.
- Search, branch filtering, and sortable table columns.

### ⛽ Fuel Inventory Monitoring

- Visual representation of fuel tank levels.
- Separate fuel indicators for Petrol, Diesel, and CNG.
- Displays tank capacity and current stock.
- 3D fuel tank visualisation on the landing page.

### 📊 Operational Management

- Branch information and pump monitoring.
- Customer and employee records.
- Fuel purchase and sales records.
- Supplier and payment information.
- Expense and maintenance tracking.
- Employee shift records.

### ⚡ Real-Time Database Updates

- Automatically detects changes in the MySQL database.
- Updates the browser without requiring a manual page refresh.
- Uses Server-Sent Events (SSE) to notify connected browsers.
- Highlights updated data and displays live connection status.

### 🔐 Admin Authentication

- Protected dashboard access.
- Login-based access to dashboard data.
- Session-based authentication.
- Login attempt protection.

---

## 🛠️ Technology Stack

| Technology         | Purpose                                   |
| ------------------ | ----------------------------------------- |
| HTML5              | Application structure                     |
| CSS3               | Styling and responsive interface          |
| JavaScript         | Frontend interactions and dashboard logic |
| Three.js           | 3D fuel tank visualisation                |
| Node.js            | Backend runtime                           |
| Express.js         | Backend server and API routes             |
| MySQL 8            | Relational database                       |
| mysql2             | MySQL connectivity                        |
| dotenv             | Environment configuration                 |
| Server-Sent Events | Real-time browser updates                 |

---

## 🗄️ Database Design

The project uses a MySQL relational database named `petrol_pump_management`.

It contains **15 interconnected tables**:

| Category        | Tables                                            |
| --------------- | ------------------------------------------------- |
| Organization    | `branches`, `employees`                           |
| Fuel Management | `fuel_types`, `fuel_tanks`, `fuel_pumps`          |
| Sales           | `fuel_sales`, `sale_details`, `payments`          |
| Purchases       | `fuel_purchases`, `purchase_details`, `suppliers` |
| Operations      | `shifts`, `expenses`, `maintenance`               |
| Customers       | `customers`                                       |

The database uses primary keys and foreign keys to maintain relationships and referential integrity between records.

---

## ⚙️ How It Works

PetroPulse uses a Node.js and Express backend to communicate with the MySQL database.

```text
              ┌──────────────────────┐
              │      Web Browser     │
              │  Landing / Dashboard │
              └──────────┬───────────┘
                         │
                         │ HTTP Requests
                         ▼
              ┌──────────────────────┐
              │    Express Server    │
              │      server.js       │
              └──────────┬───────────┘
                         │
                         │ MySQL Queries
                         ▼
              ┌──────────────────────┐
              │     MySQL Database   │
              │  15 Relational Tables│
              └──────────────────────┘

              Real-Time Update Flow
              
              MySQL Changes
                    │
                    ▼
              Checksum Monitoring
                    │
                    ▼
              Server-Sent Events
                    │
                    ▼
              Browser Data Refresh
```

### Real-Time Update Mechanism

1. The backend periodically checks the checksums of the 15 database tables.
2. When a change is detected, the server sends an event through Server-Sent Events.
3. Connected browsers receive the notification.
4. The dashboard refreshes the relevant displayed data without a full-page reload.

The default polling interval is approximately 2 seconds and can be configured using `POLL_MS`.

---

## 📂 Project Structure

```text
PetroPulse/
│
├── db/
│   ├── petrol_pump_management.sql
│   ├── live-demo.sql
│   └── ...
│
├── public/
│   ├── index.html
│   ├── login.html
│   ├── dashboard.html
│   │
│   ├── css/
│   │   ├── app.css
│   │   └── site.css
│   │
│   └── js/
│       ├── landing.js
│       ├── scene3d.js
│       ├── login.js
│       ├── dashboard.js
│       └── vendor/
│
├── server.js
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
<<<<<<< HEAD
├── README.md
└── server.js
```

## Run Locally

### Prerequisites

- Node.js 20 or newer
- MySQL 8 or a compatible hosted MySQL service
- Git (optional)

### 1. Clone the repository

```bash
git clone https://github.com/AI-AAYUSH22/PetroPulse.git
cd PetroPulse
```

### 2. Import the database

Create/import the database using the provided SQL file:

```bash
mysql -u YOUR_MYSQL_USER -p < db/petrol_pump_management.sql
```

### 3. Install packages

```bash
npm install
```

### 4. Configure environment variables

Copy `.env.example` to `.env` and fill in your own database and admin credentials.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Set the generated value as `SESSION_SECRET` in `.env`.

### 5. Start the application

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

The repository is configured for Vercel's Express support. Vercel detects `server.js` as the Express entry point and runs the app as a Function. Files inside `public/` are served as static assets through Vercel's CDN.

### Important: use a hosted MySQL database

A Vercel deployment cannot connect to MySQL running on your personal computer at `localhost` or `127.0.0.1`.

1. Create a MySQL database with a provider that permits connections from your Vercel deployment.
2. Import `db/petrol_pump_management.sql` into that hosted database.
3. In Vercel, choose **Add New → Project** and import this GitHub repository.
4. Keep the project root directory as the repository root.
5. Vercel should detect the Express application automatically. No frontend build command or output directory is required.
6. Open **Project → Settings → Environment Variables**.
7. Add the following variables to the **Production** environment (and Preview if needed):

| Variable | Value |
|---|---|
| `DB_HOST` | Hostname supplied by your MySQL provider |
| `DB_PORT` | Usually `3306` |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `DB_NAME` | `petrol_pump_management` |
| `DB_CONNECTION_LIMIT` | `3` |
| `DB_SSL` | `true` if required by your provider |
| `ADMIN_USER` | Your chosen admin username |
| `ADMIN_PASSWORD` | A strong, unique admin password |
| `SESSION_SECRET` | A long random secret generated with the command below |

Generate `SESSION_SECRET` locally:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

8. Save the variables and deploy (or redeploy) the project.
9. Test the public landing page, admin login, dashboard, and database connection.

### Vercel deployment checks

- `DB_HOST` must be the hosted database hostname, not `localhost`.
- Ensure your database provider allows inbound connections from Vercel. If it requires static outbound IP allowlisting, check whether your Vercel plan supports the required networking feature.
- Set `DB_SSL=true` when your provider requires TLS and supports standard certificate verification.
- Do not prefix secrets with `NEXT_PUBLIC_` or expose them in frontend JavaScript.
- Vercel environment-variable changes apply to new deployments; redeploy after changing them.
- The database must remain online independently of the Vercel deployment.

## Authentication and Security

- Admin credentials are read from server-side environment variables.
- Sessions use HMAC-signed cookies with an eight-hour expiry.
- Cookies are `HttpOnly`, `SameSite=Lax`, and marked `Secure` in production.
- Dashboard data endpoints require a valid session.
- Login throttling is best-effort per running function instance. For a public production service, use a shared rate limiter (for example, Redis/Upstash) and consider a dedicated identity provider.
- Rotating `SESSION_SECRET` invalidates existing sessions.

**Never commit `.env` or publish real database credentials.** If credentials have ever been pushed to a public repository, rotate them immediately; deleting the file in a later commit does not remove secrets from Git history.

## Testing Real-Time Refresh

1. Open the deployed dashboard and sign in.
2. Change a record in the hosted MySQL database.
3. The dashboard will request updated data automatically within approximately five seconds.
4. The public landing page refreshes its overview approximately every ten seconds.

The `db/live-demo.sql` file contains example SQL statements for testing database changes.

## Author

**Aayush Dhanje**  
B.E. Computer Science Engineering — Artificial Intelligence & Machine Learning  
=======
└── README.md
```

---



## 🧪 Testing Real-Time Updates

PetroPulse includes a SQL demonstration script:

```text
db/live-demo.sql
```

To test real-time updates:

1. Start the application.
2. Open the dashboard in your browser.
3. Execute the SQL statements from `db/live-demo.sql` in MySQL.
4. Observe the dashboard detecting and displaying the database changes.

---

## 🔒 Security Considerations

This project is designed as an academic demonstration.

Before using it in a production environment, consider implementing:

- Stronger authentication and password hashing.
- Persistent and secure session storage.
- HTTPS encryption.
- Role-based access control.
- Input validation and protection against SQL injection.
- Secure environment-variable management.
- Production-grade login rate limiting.

Do not expose database credentials or administrator passwords in public repositories.

---

## 🎯 Project Objectives

- Develop a centralized petrol pump management platform.
- Understand relational database design and implementation.
- Integrate a MySQL database with a Node.js backend.
- Build an interactive dashboard for operational monitoring.
- Implement real-time updates using Server-Sent Events.
- Visualize fuel inventory through interactive 3D elements.

---

## 👨‍💻 Author

**Aayush Dhanje**

B.E. Computer Science Engineering — Artificial Intelligence & Machine Learning

>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
GitHub: [@AI-AAYUSH22](https://github.com/AI-AAYUSH22)

---

<<<<<<< HEAD
<p align="center"><strong>PetroPulse — Bringing Petrol Pump Operations into One Dashboard.</strong></p>
=======
## 📄 License

This project is developed for educational and academic purposes.

If you intend to distribute or reuse it, consider adding an appropriate open-source license.

---

\<p align="center">
&#x20; \<strong>PetroPulse — Bringing Petrol Pump Operations into One Dashboard.\</strong>
\</p>

>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
