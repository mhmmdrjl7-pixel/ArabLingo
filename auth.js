const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb } = require('../db');
const { createToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
}

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password minimal 6 karakter.' });
  }

  const db = await getDb();
  const existing = await db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
  if (existing) return res.status(409).json({ message: 'Email sudah digunakan.' });

  const passwordHash = await bcrypt.hash(password, 10);
  const photoUrl = `https://api.dicebear.com/8.x/adventurer/svg?seed=${encodeURIComponent(name)}`;
  const result = await db.run(
    `INSERT INTO users (name, email, password_hash, role, photo_url) VALUES (?, ?, ?, 'student', ?)`,
    [name, email.toLowerCase(), passwordHash, photoUrl]
  );
  await db.run('INSERT OR IGNORE INTO streaks (user_id, current_streak, longest_streak) VALUES (?, 0, 0)', [result.lastID]);

  const user = await db.get('SELECT * FROM users WHERE id = ?', [result.lastID]);
  res.status(201).json({ user: sanitizeUser(user), token: createToken(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email dan password wajib diisi.' });

  const db = await getDb();
  const user = await db.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
  if (!user) return res.status(401).json({ message: 'Email atau password salah.' });

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ message: 'Email atau password salah.' });

  await db.run('INSERT OR IGNORE INTO streaks (user_id, current_streak, longest_streak) VALUES (?, 0, 0)', [user.id]);
  res.json({ user: sanitizeUser(user), token: createToken(user) });
});

router.get('/me', requireAuth, async (req, res) => {
  const db = await getDb();
  const user = await db.get('SELECT * FROM users WHERE id = ?', [req.user.id]);
  const streak = await db.get('SELECT * FROM streaks WHERE user_id = ?', [req.user.id]);
  const badges = await db.all(
    `SELECT b.* FROM badges b JOIN user_badges ub ON ub.badge_id = b.id WHERE ub.user_id = ? ORDER BY ub.earned_at DESC`,
    [req.user.id]
  );
  res.json({ user: sanitizeUser(user), streak, badges });
});

module.exports = router;
