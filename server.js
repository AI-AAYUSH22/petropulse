require('dotenv').config();
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const mysql = require('mysql2/promise');

const PORT = Number(process.env.PORT || 3000);
<<<<<<< HEAD
=======
const POLL_MS = Math.max(500, Number(process.env.POLL_MS || 2000));
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
const DB_NAME = process.env.DB_NAME || 'petrol_pump_management';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: DB_NAME,
  waitForConnections: true,
<<<<<<< HEAD
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 3),
  queueLimit: 0,
  connectTimeout: 10000,
  enableKeepAlive: true,
  dateStrings: true,
  decimalNumbers: true,
  ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {})
=======
  connectionLimit: 8,
  dateStrings: true,      // keep DATE/TIME/DATETIME as plain strings (no timezone shifts)
  decimalNumbers: true    // DECIMAL columns come back as numbers
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
});

/* ------------------------------------------------------------------ *
 *  Table definitions: what the dashboard shows for each of the 15 tables.
 *  Foreign keys are joined so people see names instead of bare ids.
 *  Column spec: [key, label, type]
 * ------------------------------------------------------------------ */
const c = (key, label, type = 'text') => ({ key, label, type });

const TABLES = {
  branches: {
    label: 'Branches', group: 'Setup', pk: 'branch_id',
    sql: `SELECT branch_id, branch_name, address, city, state, contact_number
          FROM branches ORDER BY branch_id`,
    cols: [c('branch_id', 'ID', 'int'), c('branch_name', 'Branch'), c('address', 'Address'),
           c('city', 'City'), c('state', 'State'), c('contact_number', 'Contact')]
  },
  fuel_types: {
    label: 'Fuel types', group: 'Setup', pk: 'fuel_type_id',
    sql: `SELECT fuel_type_id, fuel_name, description FROM fuel_types ORDER BY fuel_type_id`,
    cols: [c('fuel_type_id', 'ID', 'int'), c('fuel_name', 'Fuel', 'fuel'), c('description', 'Description')]
  },
  fuel_sales: {
    label: 'Sales', group: 'Sales', pk: 'sale_id', order: 'desc',
    sql: `SELECT s.sale_id, s.branch_id, b.branch_name, c.customer_name, e.employee_name,
                 p.pump_number, s.shift_id, s.sale_date, s.total_amount
          FROM fuel_sales s
          JOIN branches b ON b.branch_id = s.branch_id
          JOIN fuel_pumps p ON p.pump_id = s.pump_id
          LEFT JOIN customers c ON c.customer_id = s.customer_id
          LEFT JOIN employees e ON e.employee_id = s.employee_id
          ORDER BY s.sale_id DESC`,
    cols: [c('sale_id', 'Sale', 'int'), c('branch_name', 'Branch'), c('sale_date', 'Date and time', 'datetime'),
           c('customer_name', 'Customer'), c('employee_name', 'Attendant'), c('pump_number', 'Pump'),
           c('shift_id', 'Shift', 'int'), c('total_amount', 'Amount', 'money')]
  },
  sale_details: {
    label: 'Sale items', group: 'Sales', pk: 'sale_detail_id', order: 'desc',
    sql: `SELECT sd.sale_detail_id, fs.branch_id, sd.sale_id, ft.fuel_name,
                 sd.quantity, sd.unit_price, sd.total_price
          FROM sale_details sd
          JOIN fuel_sales fs ON fs.sale_id = sd.sale_id
          JOIN fuel_types ft ON ft.fuel_type_id = sd.fuel_type_id
          ORDER BY sd.sale_detail_id DESC`,
    cols: [c('sale_detail_id', 'ID', 'int'), c('sale_id', 'Sale', 'int'), c('fuel_name', 'Fuel', 'fuel'),
           c('quantity', 'Quantity', 'qty'), c('unit_price', 'Unit price', 'money'), c('total_price', 'Total', 'money')]
  },
  payments: {
    label: 'Payments', group: 'Sales', pk: 'payment_id', order: 'desc',
    sql: `SELECT p.payment_id, fs.branch_id, p.sale_id, p.payment_method, p.amount,
                 p.payment_date, p.transaction_reference
          FROM payments p JOIN fuel_sales fs ON fs.sale_id = p.sale_id
          ORDER BY p.payment_id DESC`,
    cols: [c('payment_id', 'Payment', 'int'), c('sale_id', 'Sale', 'int'), c('payment_method', 'Method'),
           c('amount', 'Amount', 'money'), c('payment_date', 'Paid at', 'datetime'),
           c('transaction_reference', 'Reference')]
  },
  fuel_tanks: {
    label: 'Tanks', group: 'Stock', pk: 'tank_id',
    sql: `SELECT t.tank_id, t.branch_id, b.branch_name, t.tank_number, ft.fuel_name, t.capacity,
                 t.current_stock, ROUND(t.current_stock / NULLIF(t.capacity, 0) * 100, 1) AS fill_pct
          FROM fuel_tanks t
          JOIN branches b ON b.branch_id = t.branch_id
          JOIN fuel_types ft ON ft.fuel_type_id = t.fuel_type_id
          ORDER BY t.tank_id`,
    cols: [c('tank_id', 'ID', 'int'), c('branch_name', 'Branch'), c('tank_number', 'Tank'), c('fuel_name', 'Fuel', 'fuel'),
           c('capacity', 'Capacity', 'qty'), c('current_stock', 'In stock', 'qty'), c('fill_pct', 'Level', 'pct')]
  },
  fuel_pumps: {
    label: 'Pumps', group: 'Stock', pk: 'pump_id',
    sql: `SELECT p.pump_id, p.branch_id, b.branch_name, p.pump_number, t.tank_number, ft.fuel_name, p.pump_status
          FROM fuel_pumps p
          JOIN branches b ON b.branch_id = p.branch_id
          JOIN fuel_tanks t ON t.tank_id = p.tank_id
          JOIN fuel_types ft ON ft.fuel_type_id = t.fuel_type_id
          ORDER BY p.pump_id`,
    cols: [c('pump_id', 'ID', 'int'), c('branch_name', 'Branch'), c('pump_number', 'Pump'),
           c('tank_number', 'Tank'), c('fuel_name', 'Fuel', 'fuel'), c('pump_status', 'Status', 'badge')]
  },
  fuel_purchases: {
    label: 'Purchases', group: 'Stock', pk: 'purchase_id', order: 'desc',
    sql: `SELECT fp.purchase_id, fp.branch_id, b.branch_name, s.supplier_name, e.employee_name,
                 fp.purchase_date, fp.invoice_number, fp.total_amount
          FROM fuel_purchases fp
          JOIN branches b ON b.branch_id = fp.branch_id
          JOIN suppliers s ON s.supplier_id = fp.supplier_id
          LEFT JOIN employees e ON e.employee_id = fp.employee_id
          ORDER BY fp.purchase_id DESC`,
    cols: [c('purchase_id', 'Purchase', 'int'), c('branch_name', 'Branch'), c('supplier_name', 'Supplier'),
           c('employee_name', 'Received by'), c('purchase_date', 'Date', 'date'),
           c('invoice_number', 'Invoice'), c('total_amount', 'Amount', 'money')]
  },
  purchase_details: {
    label: 'Purchase items', group: 'Stock', pk: 'purchase_detail_id', order: 'desc',
    sql: `SELECT pd.purchase_detail_id, fp.branch_id, pd.purchase_id, fp.invoice_number, ft.fuel_name,
                 t.tank_number, pd.quantity, pd.unit_price, pd.total_price
          FROM purchase_details pd
          JOIN fuel_purchases fp ON fp.purchase_id = pd.purchase_id
          JOIN fuel_types ft ON ft.fuel_type_id = pd.fuel_type_id
          JOIN fuel_tanks t ON t.tank_id = pd.tank_id
          ORDER BY pd.purchase_detail_id DESC`,
    cols: [c('purchase_detail_id', 'ID', 'int'), c('invoice_number', 'Invoice'), c('fuel_name', 'Fuel', 'fuel'),
           c('tank_number', 'Tank'), c('quantity', 'Quantity', 'qty'), c('unit_price', 'Unit price', 'money'),
           c('total_price', 'Total', 'money')]
  },
  suppliers: {
    label: 'Suppliers', group: 'Stock', pk: 'supplier_id',
    sql: `SELECT supplier_id, supplier_name, contact_person, phone, email, address
          FROM suppliers ORDER BY supplier_id`,
    cols: [c('supplier_id', 'ID', 'int'), c('supplier_name', 'Supplier'), c('contact_person', 'Contact person'),
           c('phone', 'Phone'), c('email', 'Email'), c('address', 'Address')]
  },
  employees: {
    label: 'Employees', group: 'People', pk: 'employee_id',
    sql: `SELECT e.employee_id, e.branch_id, b.branch_name, e.employee_name, e.designation, e.phone,
                 e.email, e.salary, e.hire_date
          FROM employees e JOIN branches b ON b.branch_id = e.branch_id
          ORDER BY e.employee_id`,
    cols: [c('employee_id', 'ID', 'int'), c('employee_name', 'Name'), c('designation', 'Role'),
           c('branch_name', 'Branch'), c('phone', 'Phone'), c('email', 'Email'),
           c('salary', 'Salary', 'money'), c('hire_date', 'Hired', 'date')]
  },
  shifts: {
    label: 'Shifts', group: 'People', pk: 'shift_id', order: 'desc',
    sql: `SELECT s.shift_id, s.branch_id, b.branch_name, e.employee_name, e.designation,
                 s.shift_date, s.start_time, s.end_time
          FROM shifts s
          JOIN branches b ON b.branch_id = s.branch_id
          JOIN employees e ON e.employee_id = s.employee_id
          ORDER BY s.shift_id DESC`,
    cols: [c('shift_id', 'Shift', 'int'), c('branch_name', 'Branch'), c('employee_name', 'Employee'),
           c('designation', 'Role'), c('shift_date', 'Date', 'date'), c('start_time', 'Starts', 'time'),
           c('end_time', 'Ends', 'time')]
  },
  customers: {
    label: 'Customers', group: 'People', pk: 'customer_id',
    sql: `SELECT customer_id, customer_name, phone, email, address FROM customers ORDER BY customer_id`,
    cols: [c('customer_id', 'ID', 'int'), c('customer_name', 'Name'), c('phone', 'Phone'),
           c('email', 'Email'), c('address', 'Address')]
  },
  expenses: {
    label: 'Expenses', group: 'Money', pk: 'expense_id', order: 'desc',
    sql: `SELECT x.expense_id, x.branch_id, b.branch_name, e.employee_name, x.expense_category,
                 x.amount, x.expense_date, x.description
          FROM expenses x
          JOIN branches b ON b.branch_id = x.branch_id
          LEFT JOIN employees e ON e.employee_id = x.employee_id
          ORDER BY x.expense_id DESC`,
    cols: [c('expense_id', 'ID', 'int'), c('branch_name', 'Branch'), c('expense_category', 'Category'),
           c('amount', 'Amount', 'money'), c('expense_date', 'Date', 'date'),
           c('employee_name', 'Logged by'), c('description', 'Description')]
  },
  maintenance: {
    label: 'Maintenance', group: 'Money', pk: 'maintenance_id', order: 'desc',
    sql: `SELECT m.maintenance_id, m.branch_id, b.branch_name, p.pump_number, e.employee_name,
                 m.maintenance_date, m.maintenance_type, m.description, m.cost, m.maintenance_status
          FROM maintenance m
          JOIN branches b ON b.branch_id = m.branch_id
          LEFT JOIN fuel_pumps p ON p.pump_id = m.pump_id
          LEFT JOIN employees e ON e.employee_id = m.employee_id
          ORDER BY m.maintenance_id DESC`,
    cols: [c('maintenance_id', 'ID', 'int'), c('branch_name', 'Branch'), c('pump_number', 'Pump'),
           c('maintenance_type', 'Type'), c('description', 'Description'), c('maintenance_date', 'Date', 'date'),
           c('cost', 'Cost', 'money'), c('maintenance_status', 'Status', 'badge')]
  }
};
const TABLE_NAMES = Object.keys(TABLES);
const NUM = v => (v === null || v === undefined ? 0 : Number(v));

/* ------------------------------------------------------------------ */

<<<<<<< HEAD
/* Serverless-compatible authentication using an HMAC-signed cookie. */
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_SECRET = process.env.SESSION_SECRET || '';
const SESSION_MS = 8 * 60 * 60 * 1000;
const failures = new Map(); // Best-effort per-instance throttling.

=======
/* ------------------------------------------------------------------ *
 *  Admin login. One admin account, set in .env (ADMIN_USER / ADMIN_PASSWORD).
 *  Sessions live in memory (restarting the server signs everyone out).
 *  Public: landing page, login page, live tank levels, change events.
 *  Protected: all dashboard data.
 * ------------------------------------------------------------------ */
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
if (!process.env.ADMIN_PASSWORD) {
  console.warn('WARNING: ADMIN_PASSWORD is not set in .env, using the default "admin123". Change it before sharing this project.');
}
const SESSION_MS = 8 * 60 * 60 * 1000;
const sessions = new Map();          // token -> { user, exp }
const failures = new Map();          // ip -> { n, until }
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
const sameText = (a, b) => {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};
<<<<<<< HEAD

function signSession(payload) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
}

function createSession(user) {
  const payload = Buffer.from(JSON.stringify({
    user, exp: Date.now() + SESSION_MS, nonce: crypto.randomBytes(16).toString('hex')
  })).toString('base64url');
  return `${payload}.${signSession(payload)}`;
}

function getSession(req) {
  if (!SESSION_SECRET) return null;
  const match = /(?:^|;\\s*)pp_session=([^;]+)/.exec(req.headers.cookie || '');
  if (!match) return null;
  const [payload, signature] = match[1].split('.');
  if (!payload || !signature) return null;

  const expected = Buffer.from(signSession(payload));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!session.user || !Number.isFinite(session.exp) || session.exp < Date.now()) return null;
    return { user: session.user };
  } catch {
    return null;
  }
}

=======
function getSession(req) {
  const m = /(?:^|;\s*)pp_session=([a-f0-9]+)/.exec(req.headers.cookie || '');
  const s = m && sessions.get(m[1]);
  if (!s) return null;
  if (s.exp < Date.now()) { sessions.delete(m[1]); return null; }
  return { token: m[1], user: s.user };
}
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
const requireAuth = (req, res, next) =>
  getSession(req) ? next() : res.status(401).json({ error: 'Please sign in' });

const app = express();
<<<<<<< HEAD
app.set('trust proxy', 1);
app.use(express.json({ limit: '32kb' }));
// Vercel serves public/ assets through its CDN; this is for local development.
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

const wrap = fn => (req, res) => fn(req, res).catch(err => {
  console.error('API request failed:', err);
  if (!res.headersSent) res.status(500).json({ error: 'Internal server error' });
=======
app.use(express.json());

// Keep the dashboard page itself behind the login
app.get(['/dashboard', '/dashboard.html'], (req, res, next) =>
  getSession(req) ? next() : res.redirect('/login.html?next=dashboard.html'));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

const wrap = fn => (req, res) => fn(req, res).catch(err => {
  console.error(err.message);
  res.status(500).json({ error: err.message });
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
});


app.post('/api/login', (req, res) => {
<<<<<<< HEAD
  if (!ADMIN_PASSWORD || !SESSION_SECRET) {
    return res.status(503).json({
      error: 'Authentication is not configured. Set ADMIN_PASSWORD and SESSION_SECRET in the deployment environment.'
    });
  }

  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const failure = failures.get(ip) || { count: 0, blockedUntil: 0 };
  if (failure.blockedUntil > Date.now()) {
    return res.status(429).json({
      error: `Too many attempts. Try again in ${Math.ceil((failure.blockedUntil - Date.now()) / 1000)} seconds.`
    });
  }

  const { username = '', password = '' } = req.body || {};
  const valid = sameText(username, ADMIN_USER) && sameText(password, ADMIN_PASSWORD);
  if (!valid) {
    failure.count += 1;
    if (failure.count >= 5) {
      failure.blockedUntil = Date.now() + 60 * 1000;
      failure.count = 0;
    }
    failures.set(ip, failure);
    return res.status(401).json({ error: 'Wrong username or password.' });
  }

  failures.delete(ip);
  const token = createSession(ADMIN_USER);
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL ? '; Secure' : '';
  res.setHeader('Set-Cookie',
    `pp_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MS / 1000}${secure}`);
  res.json({ ok: true, user: ADMIN_USER });
});

app.post('/api/logout', (req, res) => {
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL ? '; Secure' : '';
  res.setHeader('Set-Cookie',
    `pp_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`);
  res.json({ ok: true });
});

app.get('/api/me', (req, res) => {
  const session = getSession(req);
  session ? res.json({ user: session.user }) : res.status(401).json({ error: 'Please sign in' });
=======
  const f = failures.get(req.ip) || { n: 0, until: 0 };
  if (f.until > Date.now()) {
    return res.status(429).json({ error: `Too many attempts. Try again in ${Math.ceil((f.until - Date.now()) / 1000)} seconds.` });
  }
  const { username = '', password = '' } = req.body || {};
  const ok = Boolean(sameText(username, ADMIN_USER) & sameText(password, ADMIN_PASSWORD));
  if (!ok) {
    f.n += 1;
    if (f.n >= 5) { f.until = Date.now() + 60 * 1000; f.n = 0; }
    failures.set(req.ip, f);
    return res.status(401).json({ error: 'Wrong username or password.' });
  }
  failures.delete(req.ip);
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, { user: ADMIN_USER, exp: Date.now() + SESSION_MS });
  res.setHeader('Set-Cookie', `pp_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MS / 1000}`);
  res.json({ ok: true, user: ADMIN_USER });
});
app.post('/api/logout', (req, res) => {
  const s = getSession(req);
  if (s) sessions.delete(s.token);
  res.setHeader('Set-Cookie', 'pp_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
  res.json({ ok: true });
});
app.get('/api/me', (req, res) => {
  const s = getSession(req);
  s ? res.json({ user: s.user }) : res.status(401).json({ error: 'Please sign in' });
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
});

// Public, safe-to-show data for the landing page (stock, pumps, branch contact details)
app.get('/api/public/overview', wrap(async (req, res) => {
  const q = async sql => (await pool.query(sql))[0];
  const [fuels, branches, tanks] = await Promise.all([
    q(`SELECT ft.fuel_type_id, ft.fuel_name, ft.description, COUNT(t.tank_id) AS tanks,
              COALESCE(SUM(t.current_stock),0) AS stock, COALESCE(SUM(t.capacity),0) AS capacity
       FROM fuel_types ft LEFT JOIN fuel_tanks t ON t.fuel_type_id = ft.fuel_type_id
       GROUP BY ft.fuel_type_id, ft.fuel_name, ft.description ORDER BY ft.fuel_type_id`),
    q(`SELECT b.branch_id, b.branch_name, b.address, b.city, b.state, b.contact_number,
         (SELECT COUNT(*) FROM fuel_pumps p WHERE p.branch_id = b.branch_id) AS pumps,
         (SELECT COUNT(*) FROM fuel_pumps p WHERE p.branch_id = b.branch_id AND p.pump_status = 'Active') AS active_pumps
       FROM branches b ORDER BY b.branch_id`),
    q(`SELECT t.tank_id, t.branch_id, b.branch_name, t.tank_number, ft.fuel_name, t.capacity, t.current_stock
       FROM fuel_tanks t JOIN branches b ON b.branch_id = t.branch_id
       JOIN fuel_types ft ON ft.fuel_type_id = t.fuel_type_id ORDER BY t.branch_id, t.tank_id`)
  ]);
  const sum = (arr, k) => arr.reduce((a, r) => a + NUM(r[k]), 0);
  res.json({
    totals: {
      branches: branches.length, pumps: sum(branches, 'pumps'), activePumps: sum(branches, 'active_pumps'),
      tanks: tanks.length, stock: sum(tanks, 'current_stock'), capacity: sum(tanks, 'capacity')
    },
    fuels: fuels.map(f => ({ ...f, tanks: NUM(f.tanks), stock: NUM(f.stock), capacity: NUM(f.capacity) })),
    branches, tanks
  });
}));

// Everything below needs an admin session
app.use(['/api/tables', '/api/table', '/api/summary'], requireAuth);

app.get('/api/health', wrap(async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true, database: DB_NAME });
}));

// List of tables with live row counts (used for the sidebar)
app.get('/api/tables', wrap(async (req, res) => {
  const counts = await Promise.all(TABLE_NAMES.map(async n => {
    const [[r]] = await pool.query(`SELECT COUNT(*) AS n FROM \`${n}\``);
    return [n, NUM(r.n)];
  }));
  const byName = Object.fromEntries(counts);
  res.json(TABLE_NAMES.map(n => ({
    name: n, label: TABLES[n].label, group: TABLES[n].group, count: byName[n]
  })));
}));

// Rows for one table
app.get('/api/table/:name', wrap(async (req, res) => {
  const def = TABLES[req.params.name];
  if (!def) return res.status(404).json({ error: 'Unknown table' });
  const [rows] = await pool.query(def.sql);
  res.json({ name: req.params.name, label: def.label, pk: def.pk, columns: def.cols, rows });
}));

// Overview numbers (optionally for one branch: /api/summary?branch=2)
app.get('/api/summary', wrap(async (req, res) => {
  const b = req.query.branch ? Number(req.query.branch) : null;
  const p = [b, b];
  const q = async (sql, params = p) => (await pool.query(sql, params))[0];

  const [[sales], [litres], [stock], [purch], [exp], [maint]] = await Promise.all([
    q(`SELECT COALESCE(SUM(total_amount),0) AS v, COUNT(*) AS n FROM fuel_sales WHERE (? IS NULL OR branch_id = ?)`),
    q(`SELECT COALESCE(SUM(sd.quantity),0) AS v FROM sale_details sd
       JOIN fuel_sales s ON s.sale_id = sd.sale_id WHERE (? IS NULL OR s.branch_id = ?)`),
    q(`SELECT COALESCE(SUM(current_stock),0) AS stock, COALESCE(SUM(capacity),0) AS cap
       FROM fuel_tanks WHERE (? IS NULL OR branch_id = ?)`),
    q(`SELECT COALESCE(SUM(total_amount),0) AS v FROM fuel_purchases WHERE (? IS NULL OR branch_id = ?)`),
    q(`SELECT COALESCE(SUM(amount),0) AS v FROM expenses WHERE (? IS NULL OR branch_id = ?)`),
    q(`SELECT SUM(maintenance_status = 'Pending') AS open_jobs, COALESCE(SUM(cost),0) AS cost
       FROM maintenance WHERE (? IS NULL OR branch_id = ?)`)
  ]);

  const [tanks, methods, branches, recent, byFuel] = await Promise.all([
    q(`SELECT t.tank_id, t.branch_id, b.branch_name, t.tank_number, ft.fuel_name, t.capacity, t.current_stock
       FROM fuel_tanks t JOIN branches b ON b.branch_id = t.branch_id
       JOIN fuel_types ft ON ft.fuel_type_id = t.fuel_type_id
       WHERE (? IS NULL OR t.branch_id = ?) ORDER BY t.branch_id, t.tank_id`),
    q(`SELECT p.payment_method AS method, SUM(p.amount) AS amount, COUNT(*) AS n
       FROM payments p JOIN fuel_sales s ON s.sale_id = p.sale_id
       WHERE (? IS NULL OR s.branch_id = ?) GROUP BY p.payment_method ORDER BY amount DESC`),
    q(`SELECT b.branch_id, b.branch_name,
         (SELECT COALESCE(SUM(total_amount),0) FROM fuel_sales s WHERE s.branch_id = b.branch_id) AS revenue,
         (SELECT COALESCE(SUM(sd.quantity),0) FROM sale_details sd JOIN fuel_sales s ON s.sale_id = sd.sale_id
            WHERE s.branch_id = b.branch_id) AS litres,
         (SELECT COALESCE(SUM(amount),0) FROM expenses x WHERE x.branch_id = b.branch_id) AS expenses,
         (SELECT COUNT(*) FROM employees e WHERE e.branch_id = b.branch_id) AS staff
       FROM branches b WHERE (? IS NULL OR b.branch_id = ?) ORDER BY b.branch_id`),
    q(`SELECT s.sale_id, b.branch_name, s.sale_date, s.total_amount, p.pump_number,
         c.customer_name, (SELECT pay.payment_method FROM payments pay WHERE pay.sale_id = s.sale_id
                           ORDER BY pay.payment_id LIMIT 1) AS method
       FROM fuel_sales s JOIN branches b ON b.branch_id = s.branch_id
       JOIN fuel_pumps p ON p.pump_id = s.pump_id
       LEFT JOIN customers c ON c.customer_id = s.customer_id
       WHERE (? IS NULL OR s.branch_id = ?) ORDER BY s.sale_date DESC, s.sale_id DESC LIMIT 6`),
    q(`SELECT ft.fuel_name, COALESCE(SUM(sd.quantity),0) AS litres, COALESCE(SUM(sd.total_price),0) AS revenue
       FROM fuel_types ft
       LEFT JOIN (sale_details sd JOIN fuel_sales s ON s.sale_id = sd.sale_id AND (? IS NULL OR s.branch_id = ?))
         ON sd.fuel_type_id = ft.fuel_type_id
       GROUP BY ft.fuel_type_id, ft.fuel_name ORDER BY ft.fuel_type_id`)
  ]);

  res.json({
    kpis: {
      revenue: NUM(sales.v), saleCount: NUM(sales.n), litres: NUM(litres.v),
      stock: NUM(stock.stock), capacity: NUM(stock.cap),
      purchases: NUM(purch.v), expenses: NUM(exp.v),
      openJobs: NUM(maint.open_jobs), maintenanceCost: NUM(maint.cost)
    },
    tanks, methods, branches, recent, byFuel
  });
}));

<<<<<<< HEAD
/* Vercel runs this Express app as a Function. No permanent poll/SSE loop. */
module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`PetroPulse running at http://localhost:${PORT}`);
    console.log(`Connected database: ${DB_NAME}`);
    if (!ADMIN_PASSWORD || !SESSION_SECRET) {
      console.warn('Set ADMIN_PASSWORD and SESSION_SECRET before using admin authentication.');
    }
  });
}
=======
/* ------------------------------------------------------------------ *
 *  Real time: the server checks every table with CHECKSUM TABLE every
 *  POLL_MS. When a checksum changes (insert, update or delete, from any
 *  program or from the MySQL command line) it pushes an event to every
 *  open browser over Server-Sent Events.
 * ------------------------------------------------------------------ */
const clients = new Set();
const lastSum = {};
let dbOnline = null;

function send(event, data) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(msg);
}

app.get('/api/events', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  res.flushHeaders();
  res.write('retry: 2000\n\n');
  res.write(`event: tick\ndata: ${JSON.stringify({ db: dbOnline !== false, at: Date.now() })}\n\n`);
  clients.add(res);
  req.on('close', () => clients.delete(res));
});

async function poll() {
  try {
    const [rows] = await pool.query('CHECKSUM TABLE ' + TABLE_NAMES.map(n => `\`${n}\``).join(', '));
    const changed = [];
    for (const r of rows) {
      const name = String(r.Table).split('.').pop();
      const sum = String(r.Checksum);
      if (lastSum[name] !== undefined && lastSum[name] !== sum) changed.push(name);
      lastSum[name] = sum;
    }
    if (dbOnline === false) console.log('Database reachable again');
    dbOnline = true;
    if (changed.length) {
      console.log('Changed:', changed.join(', '));
      send('change', { tables: changed, at: Date.now() });
    }
    send('tick', { db: true, at: Date.now() });
  } catch (err) {
    if (dbOnline !== false) console.error('Database error:', err.message);
    dbOnline = false;
    send('tick', { db: false, at: Date.now() });
  } finally {
    setTimeout(poll, POLL_MS);
  }
}

app.listen(PORT, () => {
  console.log(`Petrol Pump dashboard running at http://localhost:${PORT}`);
  console.log(`Watching database "${DB_NAME}" every ${POLL_MS} ms`);
  poll();
});
>>>>>>> af7d0a8d2e19d2d42d3469324e7149973f71d315
