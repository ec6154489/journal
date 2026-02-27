import express from 'express';
import bcrypt from 'bcrypt';
import db from './database';

const router = express.Router();

// User signup
router.post('/api/signup', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const saltRounds = 10;
  bcrypt.hash(password, saltRounds, (err, hash) => {
    if (err) {
      return res.status(500).json({ message: 'Error hashing password.' });
    }
    const stmt = db.prepare('INSERT INTO users (email, password) VALUES (?, ?)');
    try {
      const info = stmt.run(email, hash);
      req.session.userId = info.lastInsertRowid;
      res.status(201).json({ id: info.lastInsertRowid, email });
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(409).json({ message: 'Email already in use.' });
      }
      return res.status(500).json({ message: 'Error creating user.' });
    }
  });
});

// User login
router.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  const user = stmt.get(email);

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials.' });
  }

  bcrypt.compare(password, user.password, (err, result) => {
    if (result) {
      req.session.userId = user.id;
      res.json({ id: user.id, email: user.email });
    } else {
      res.status(401).json({ message: 'Invalid credentials.' });
    }
  });
});

// User logout
router.post('/api/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: 'Error logging out.' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully.' });
  });
});

// Check user session
router.get('/api/user', (req, res) => {
  if (req.session.userId) {
    const stmt = db.prepare('SELECT id, email FROM users WHERE id = ?');
    const user = stmt.get(req.session.userId);
    if (user) {
      return res.json(user);
    }
  }
  res.status(401).json({ message: 'Not authenticated.' });
});

export default router;
