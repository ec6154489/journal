import express from 'express';
import db from './database';

const router = express.Router();

// Middleware to check for authenticated user
const isAuthenticated = (req, res, next) => {
  if (req.session.userId) {
    next();
  } else {
    res.status(401).json({ message: 'Not authenticated.' });
  }
};

// Get all entries for the logged-in user
router.get('/api/entries', isAuthenticated, (req, res) => {
  const stmt = db.prepare('SELECT * FROM entries WHERE userId = ? ORDER BY date DESC');
  const entries = stmt.all(req.session.userId);
  res.json(entries);
});

// Create a new entry
router.post('/api/entries', isAuthenticated, (req, res) => {
  const { date, content } = req.body;
  if (!date || !content) {
    return res.status(400).json({ message: 'Date and content are required.' });
  }
  const stmt = db.prepare('INSERT INTO entries (userId, date, content) VALUES (?, ?, ?)');
  const info = stmt.run(req.session.userId, date, content);
  res.status(201).json({ id: info.lastInsertRowid, date, content });
});

// Update an entry
router.put('/api/entries/:id', isAuthenticated, (req, res) => {
  const { id } = req.params;
  const { date, content } = req.body;
  const stmt = db.prepare('UPDATE entries SET date = ?, content = ? WHERE id = ? AND userId = ?');
  const info = stmt.run(date, content, id, req.session.userId);
  if (info.changes > 0) {
    res.json({ id, date, content });
  } else {
    res.status(404).json({ message: 'Entry not found or not owned by user.' });
  }
});

// Delete an entry
router.delete('/api/entries/:id', isAuthenticated, (req, res) => {
  const { id } = req.params;
  const stmt = db.prepare('DELETE FROM entries WHERE id = ? AND userId = ?');
  const info = stmt.run(id, req.session.userId);
  if (info.changes > 0) {
    res.status(204).send();
  } else {
    res.status(404).json({ message: 'Entry not found or not owned by user.' });
  }
});

export default router;
