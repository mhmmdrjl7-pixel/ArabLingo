const express = require('express');
const { getDb } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/me', requireAuth, async (req, res) => {
  const db = await getDb();
  const progress = await db.all(
    `SELECT p.*, l.title AS level_title
     FROM progress p
     JOIN levels l ON l.id = p.level_id
     WHERE p.user_id = ?
     ORDER BY p.level_id`,
    [req.user.id]
  );
  const leaderboardRank = await db.get(
    `SELECT COUNT(*) + 1 AS rank FROM users WHERE role = 'student' AND total_xp > (SELECT total_xp FROM users WHERE id = ?)`,
    [req.user.id]
  );
  res.json({ progress, rank: leaderboardRank.rank });
});

router.get('/leaderboard', async (req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM leaderboard LIMIT 50');
  res.json(rows);
});

module.exports = router;
