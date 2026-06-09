const express = require('express');
const { getDb } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function normalizeText(value = '') {
  return String(value)
    .trim()
    .replace(/[ًٌٍَُِّْـ]/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function starsFromPercent(percent) {
  if (percent >= 90) return 3;
  if (percent >= 70) return 2;
  if (percent >= 50) return 1;
  return 0;
}

async function updateStreak(db, userId) {
  const today = new Date().toISOString().slice(0, 10);
  const streak = await db.get('SELECT * FROM streaks WHERE user_id = ?', [userId]);
  if (!streak) {
    await db.run('INSERT INTO streaks (user_id, current_streak, longest_streak, last_activity_date) VALUES (?, 1, 1, ?)', [userId, today]);
    return { current_streak: 1, longest_streak: 1 };
  }
  if (streak.last_activity_date === today) return streak;

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const nextStreak = streak.last_activity_date === yesterday ? streak.current_streak + 1 : 1;
  const longest = Math.max(nextStreak, streak.longest_streak || 0);
  await db.run(
    'UPDATE streaks SET current_streak = ?, longest_streak = ?, last_activity_date = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
    [nextStreak, longest, today, userId]
  );
  return { current_streak: nextStreak, longest_streak: longest };
}

async function awardBadges(db, userId) {
  const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
  const completed = await db.get('SELECT MAX(level_id) AS max_level FROM progress WHERE user_id = ? AND completed = 1', [userId]);
  const streak = await db.get('SELECT * FROM streaks WHERE user_id = ?', [userId]);
  const badges = await db.all('SELECT * FROM badges');
  const awarded = [];

  for (const badge of badges) {
    let eligible = false;
    if (badge.rule_type === 'xp') eligible = user.total_xp >= badge.rule_value;
    if (badge.rule_type === 'level') eligible = (completed.max_level || 0) >= badge.rule_value;
    if (badge.rule_type === 'streak') eligible = (streak?.current_streak || 0) >= badge.rule_value;
    if (eligible) {
      const result = await db.run('INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)', [userId, badge.id]);
      if (result.changes) awarded.push(badge);
    }
  }
  return awarded;
}

router.post('/submit', requireAuth, async (req, res) => {
  const { levelId, answers = [], timeSpentSec = 0 } = req.body;
  const db = await getDb();

  const questions = await db.all('SELECT * FROM questions WHERE level_id = ? ORDER BY order_no', [levelId]);
  if (!questions.length) return res.status(404).json({ message: 'Soal level tidak ditemukan.' });

  let correct = 0;
  let wrong = 0;
  const detail = [];

  for (const question of questions) {
    const submitted = answers.find((item) => Number(item.questionId) === question.id);
    const value = submitted?.answer ?? '';
    let isCorrect = false;

    if (['choice', 'audio', 'drag'].includes(question.type)) {
      isCorrect = normalizeText(value) === normalizeText(question.correct_text);
    } else if (question.type === 'text') {
      const validAnswers = await db.all('SELECT answer_text FROM answers WHERE question_id = ?', [question.id]);
      isCorrect = validAnswers.some((a) => normalizeText(a.answer_text) === normalizeText(value)) || normalizeText(value) === normalizeText(question.correct_text);
    } else if (question.type === 'arrange') {
      isCorrect = normalizeText(Array.isArray(value) ? value.join(' ') : value) === normalizeText(question.correct_text);
    } else if (question.type === 'match') {
      const pairs = await db.all('SELECT match_left, match_right FROM answers WHERE question_id = ?', [question.id]);
      const expected = pairs.map((p) => `${p.match_left}=${p.match_right}`).sort().join('|');
      const given = Array.isArray(value) ? value.sort().join('|') : String(value);
      isCorrect = normalizeText(given) === normalizeText(expected);
    }

    if (isCorrect) correct += 1;
    else wrong += 1;
    detail.push({ questionId: question.id, isCorrect, correctText: question.correct_text });
  }

  const xp = Math.max(0, correct * 10 - wrong * 2);
  const coins = Math.max(0, correct * 2 - wrong);
  const scorePercent = Math.round((correct / questions.length) * 100);
  const stars = starsFromPercent(scorePercent);
  const completed = scorePercent >= 70 ? 1 : 0;

  await db.run(
    `INSERT INTO progress (user_id, level_id, completed, xp, coins, correct_count, wrong_count, score_percent, stars, time_spent_sec, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(user_id, level_id) DO UPDATE SET
       completed = excluded.completed,
       xp = MAX(progress.xp, excluded.xp),
       coins = MAX(progress.coins, excluded.coins),
       correct_count = excluded.correct_count,
       wrong_count = excluded.wrong_count,
       score_percent = MAX(progress.score_percent, excluded.score_percent),
       stars = MAX(progress.stars, excluded.stars),
       time_spent_sec = excluded.time_spent_sec,
       updated_at = CURRENT_TIMESTAMP`,
    [req.user.id, levelId, completed, xp, coins, correct, wrong, scorePercent, stars, timeSpentSec]
  );

  if (completed) {
    const nextLevel = Math.min(10, Number(levelId) + 1);
    await db.run(
      'UPDATE users SET total_xp = total_xp + ?, coins = coins + ?, current_level = MAX(current_level, ?), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [xp, coins, nextLevel, req.user.id]
    );
  } else {
    await db.run(
      'UPDATE users SET total_xp = MAX(total_xp + ?, 0), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [xp, req.user.id]
    );
  }

  const streak = await updateStreak(db, req.user.id);
  const newBadges = await awardBadges(db, req.user.id);

  res.json({
    completed: Boolean(completed),
    correct,
    wrong,
    totalQuestions: questions.length,
    xp,
    coins,
    scorePercent,
    stars,
    detail,
    streak,
    newBadges,
    message: completed ? 'Level selesai. Level berikutnya terbuka!' : 'Nilai belum cukup. Ulangi level agar minimal 70%.',
  });
});

module.exports = router;
