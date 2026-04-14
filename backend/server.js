// server.js
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./notes.db');

const SECRET = "mysecretkey";

/* ================= DATABASE ================= */

// NOTES TABLE
db.run(`CREATE TABLE IF NOT EXISTS notes (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 title TEXT NOT NULL,
 content TEXT NOT NULL,
 tag TEXT,
 created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// USERS TABLE
db.run(`CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 username TEXT UNIQUE,
 password TEXT
)`);

/* ================= AUTH ================= */

// REGISTER
app.post('/register', async (req, res) => {
  const { username, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  db.run(
    'INSERT INTO users (username, password) VALUES (?, ?)',
    [username, hashed],
    function (err) {
      if (err) return res.status(400).json({ error: "User already exists" });
      res.json({ message: "User created successfully" });
    }
  );
});

// LOGIN
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  db.get('SELECT * FROM users WHERE username=?', [username], async (err, user) => {
    if (!user) return res.status(400).json({ error: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: "Wrong password" });

    const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '1h' });

    res.json({ token });
  });
});

/* ================= MIDDLEWARE ================= */

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) return res.status(403).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
};

/* ================= NOTES APIs ================= */

// GET NOTES
app.get('/notes', verifyToken, (req, res) => {
  db.all('SELECT * FROM notes ORDER BY updated_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// CREATE NOTE
app.post('/notes', verifyToken, (req, res) => {
  const { title, content, tag } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title & content required' });
  }

  db.run(
    'INSERT INTO notes (title, content, tag) VALUES (?, ?, ?)',
    [title, content, tag || null],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    }
  );
});

// UPDATE NOTE
app.put('/notes/:id', verifyToken, (req, res) => {
  const { title, content, tag } = req.body;

  db.run(
    `UPDATE notes 
     SET title=?, content=?, tag=?, updated_at=CURRENT_TIMESTAMP 
     WHERE id=?`,
    [title, content, tag || null, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// DELETE NOTE
app.delete('/notes/:id', verifyToken, (req, res) => {
  db.run('DELETE FROM notes WHERE id=?', req.params.id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

/* ================= START ================= */

app.listen(5000, () => console.log('Server running on port 5000'));