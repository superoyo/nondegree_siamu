const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin1234';

const db = new Database(path.join(__dirname, 'registrations.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );
`);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

function basicAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="Admin"');
    return res.status(401).send('Authentication required');
  }
  const [user, pass] = Buffer.from(auth.slice(6), 'base64').toString().split(':');
  if (user === ADMIN_USER && pass === ADMIN_PASS) return next();
  res.set('WWW-Authenticate', 'Basic realm="Admin"');
  return res.status(401).send('Invalid credentials');
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9\-\s\+\(\)]{9,15}$/;

app.post('/api/register', (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const phone = (req.body.phone || '').trim();

  if (!name || !email || !phone) {
    return res.status(400).json({ ok: false, error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: 'รูปแบบอีเมลไม่ถูกต้อง' });
  }
  if (!PHONE_RE.test(phone)) {
    return res.status(400).json({ ok: false, error: 'รูปแบบเบอร์โทรไม่ถูกต้อง' });
  }

  const stmt = db.prepare('INSERT INTO registrations (name, email, phone) VALUES (?, ?, ?)');
  const info = stmt.run(name, email, phone);
  res.json({ ok: true, id: info.lastInsertRowid });
});

app.get('/admin', basicAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/api/admin/registrations', basicAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM registrations ORDER BY id DESC').all();
  res.json({ ok: true, data: rows, total: rows.length });
});

app.delete('/api/admin/registrations/:id', basicAuth, (req, res) => {
  const info = db.prepare('DELETE FROM registrations WHERE id = ?').run(req.params.id);
  res.json({ ok: true, deleted: info.changes });
});

app.get('/api/admin/export.csv', basicAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM registrations ORDER BY id DESC').all();
  const escape = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const header = 'id,name,email,phone,created_at\n';
  const body = rows.map(r => [r.id, r.name, r.email, r.phone, r.created_at].map(escape).join(',')).join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="registrations.csv"');
  res.send('﻿' + header + body);
});

app.listen(PORT, () => {
  console.log(`\n  🚀 Server running at http://localhost:${PORT}`);
  console.log(`  📝 Form:    http://localhost:${PORT}/form.html`);
  console.log(`  🔐 Admin:   http://localhost:${PORT}/admin  (user: ${ADMIN_USER} / pass: ${ADMIN_PASS})\n`);
});
