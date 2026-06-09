const express = require('express');
const { getDb } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const db = await getDb();
  const levels = await db.all(
    `SELECT l.*, COALESCE(p.completed, 0) AS completed, COALESCE(p.score_percent, 0) AS score_percent,
            COALESCE(p.stars, 0) AS stars, COALESCE(p.xp, 0) AS earned_xp
     FROM levels l
     LEFT JOIN progress p ON p.level_id = l.id AND p.user_id = ?
     ORDER BY l.order_no`,
    [req.user.id]
  );

  const mapped = levels.map((level) => ({
    ...level,
    locked: level.required_level ? !levels.find((x) => x.id === level.required_level)?.completed : false,
  }));
  res.json(mapped);
});

router.get('/:id/lessons', requireAuth, async (req, res) => {
  const db = await getDb();
  const lessons = await db.all('SELECT * FROM lessons WHERE level_id = ? ORDER BY order_no', [req.params.id]);
  res.json(lessons);
});

router.get('/:id/questions', requireAuth, async (req, res) => {
  const db = await getDb();
  const levelId = Number(req.params.id);

  const level = await db.get('SELECT * FROM levels WHERE id = ?', [levelId]);
  if (!level) return res.status(404).json({ message: 'Level tidak ditemukan.' });

  if (level.required_level) {
    const required = await db.get(
      'SELECT completed FROM progress WHERE user_id = ? AND level_id = ? AND completed = 1',
      [req.user.id, level.required_level]
    );
    if (!required) return res.status(403).json({ message: 'Level sebelumnya harus diselesaikan lebih dahulu.' });
  }

  const questions = await db.all('SELECT * FROM questions WHERE level_id = ? ORDER BY order_no', [levelId]);
  for (const question of questions) {
    question.answers = await db.all(
      'SELECT id, answer_text, is_correct, match_left, match_right, position_no FROM answers WHERE question_id = ? ORDER BY position_no, id',
      [question.id]
    );
    // Jangan kirim is_correct untuk soal pilihan biasa agar siswa tidak melihat kunci.
    if (!['match', 'arrange'].includes(question.type)) {
      question.answers = question.answers.map(({ is_correct, ...safe }) => safe);
    }
  }

  res.json({ level, questions });
});

module.exports = router;
