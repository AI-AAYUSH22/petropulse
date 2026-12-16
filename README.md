# ⛽ PetroPulse — Petrol Pump Management System

\<p align="center">   \<strong>A centralized, real-time dashboard for monitoring and managing petrol pump operations.\</strong> \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Node.js-18%2B-green?logo=node.js](https://img.shields.io/badge/Node.js-18%2B-green?logo=node.js)" alt="Node.js" />   \<img src="[https://img.shields.io/badge/Express.js-4.x-black?logo=express](https://img.shields.io/badge/Express.js-4.x-black?logo=express)" alt="Express.js" />   \<img src="[https://img.shields.io/badge/MySQL-8.0-blue?logo=mysql](https://img.shields.io/badge/MySQL-8.0-blue?logo=mysql)" alt="MySQL" />   \<img src="[https://img.shields.io/badge/JavaScript-Vanilla-yellow?logo=javascript](https://img.shields.io/badge/JavaScript-Vanilla-yellow?logo=javascript)" alt="JavaScript" />   \<img src="[https://img.shields.io/badge/Status-College%20Project-orange](https://img.shields.io/badge/Status-College%20Project-orange)" alt="Project Status" /> \</p>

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
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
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

GitHub: [@AI-AAYUSH22](https://github.com/AI-AAYUSH22)

---

## 📄 License

This project is developed for educational and academic purposes.

If you intend to distribute or reuse it, consider adding an appropriate open-source license.

---

\<p align="center">
&#x20; \<strong>PetroPulse — Bringing Petrol Pump Operations into One Dashboard.\</strong>
\</p>

