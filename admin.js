const express = require('express');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const { getDb } = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/students', async (req, res) => {
  const db = await getDb();
  const students = await db.all(
    `SELECT u.id, u.name, u.email, u.total_xp, u.coins, u.current_level,
            COALESCE(s.current_streak, 0) AS streak,
            COALESCE(SUM(p.correct_count), 0) AS total_correct,
            COALESCE(SUM(p.wrong_count), 0) AS total_wrong,
            COALESCE(SUM(p.time_spent_sec), 0) AS total_time_sec,
            COUNT(CASE WHEN p.completed = 1 THEN 1 END) AS completed_levels
     FROM users u
     LEFT JOIN streaks s ON s.user_id = u.id
     LEFT JOIN progress p ON p.user_id = u.id
     WHERE u.role = 'student'
     GROUP BY u.id
     ORDER BY u.total_xp DESC`
  );
  res.json(students);
});

router.post('/lessons', async (req, res) => {
  const { level_id, title, content, example_ar, example_id, order_no = 1 } = req.body;
  if (!level_id || !title || !content) return res.status(400).json({ message: 'level_id, title, dan content wajib diisi.' });
  const db = await getDb();
  const result = await db.run(
    'INSERT INTO lessons (level_id, title, content, example_ar, example_id, order_no) VALUES (?, ?, ?, ?, ?, ?)',
    [level_id, title, content, example_ar || null, example_id || null, order_no]
  );
  res.status(201).json({ id: result.lastID, message: 'Materi berhasil ditambahkan.' });
});

router.put('/lessons/:id', async (req, res) => {
  const { title, content, example_ar, example_id, order_no = 1 } = req.body;
  const db = await getDb();
  await db.run(
    `UPDATE lessons SET title = ?, content = ?, example_ar = ?, example_id = ?, order_no = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [title, content, example_ar || null, example_id || null, order_no, req.params.id]
  );
  res.json({ message: 'Materi berhasil diperbarui.' });
});

router.delete('/lessons/:id', async (req, res) => {
  const db = await getDb();
  await db.run('DELETE FROM lessons WHERE id = ?', [req.params.id]);
  res.json({ message: 'Materi berhasil dihapus.' });
});

router.post('/questions', async (req, res) => {
  const { level_id, lesson_id, type, prompt, prompt_ar, correct_text, audio_text, answers = [] } = req.body;
  if (!level_id || !type || !prompt || !correct_text) return res.status(400).json({ message: 'level_id, type, prompt, dan correct_text wajib diisi.' });
  const db = await getDb();
  const result = await db.run(
    `INSERT INTO questions (level_id, lesson_id, type, prompt, prompt_ar, correct_text, audio_text)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [level_id, lesson_id || null, type, prompt, prompt_ar || null, correct_text, audio_text || null]
  );

  for (const [index, answer] of answers.entries()) {
    if (type === 'match' && answer.left && answer.right) {
      await db.run(
        'INSERT INTO answers (question_id, answer_text, is_correct, match_left, match_right, position_no) VALUES (?, ?, 1, ?, ?, ?)',
        [result.lastID, `${answer.left}=${answer.right}`, answer.left, answer.right, index + 1]
      );
    } else if (typeof answer === 'string') {
      await db.run(
        'INSERT INTO answers (question_id, answer_text, is_correct, position_no) VALUES (?, ?, ?, ?)',
        [result.lastID, answer, answer === correct_text ? 1 : 0, index + 1]
      );
    }
  }

  res.status(201).json({ id: result.lastID, message: 'Soal berhasil ditambahkan.' });
});

router.put('/questions/:id', async (req, res) => {
  const { type, prompt, prompt_ar, correct_text, audio_text } = req.body;
  const db = await getDb();
  await db.run(
    `UPDATE questions SET type = ?, prompt = ?, prompt_ar = ?, correct_text = ?, audio_text = ? WHERE id = ?`,
    [type, prompt, prompt_ar || null, correct_text, audio_text || null, req.params.id]
  );
  res.json({ message: 'Soal berhasil diperbarui.' });
});

router.delete('/questions/:id', async (req, res) => {
  const db = await getDb();
  await db.run('DELETE FROM questions WHERE id = ?', [req.params.id]);
  res.json({ message: 'Soal berhasil dihapus.' });
});

router.get('/export/excel', async (req, res) => {
  const db = await getDb();
  const students = await db.all(
    `SELECT u.name, u.email, u.total_xp, u.coins, u.current_level,
            COALESCE(s.current_streak, 0) AS streak,
            COALESCE(SUM(p.correct_count), 0) AS benar,
            COALESCE(SUM(p.wrong_count), 0) AS salah,
            COALESCE(SUM(p.time_spent_sec), 0) AS waktu_detik
     FROM users u
     LEFT JOIN streaks s ON s.user_id = u.id
     LEFT JOIN progress p ON p.user_id = u.id
     WHERE u.role = 'student'
     GROUP BY u.id`
  );

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Nilai ArabLingo');
  worksheet.columns = [
    { header: 'Nama', key: 'name', width: 24 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Total XP', key: 'total_xp', width: 12 },
    { header: 'Koin', key: 'coins', width: 10 },
    { header: 'Level Saat Ini', key: 'current_level', width: 14 },
    { header: 'Streak', key: 'streak', width: 10 },
    { header: 'Benar', key: 'benar', width: 10 },
    { header: 'Salah', key: 'salah', width: 10 },
    { header: 'Waktu Detik', key: 'waktu_detik', width: 14 },
  ];
  worksheet.addRows(students);
  worksheet.getRow(1).font = { bold: true };

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="nilai-arablingo.xlsx"');
  await workbook.xlsx.write(res);
  res.end();
});

router.get('/export/pdf', async (req, res) => {
  const db = await getDb();
  const students = await db.all(
    `SELECT u.name, u.email, u.total_xp, u.coins, u.current_level,
            COALESCE(s.current_streak, 0) AS streak
     FROM users u
     LEFT JOIN streaks s ON s.user_id = u.id
     WHERE u.role = 'student'
     ORDER BY u.total_xp DESC`
  );

  const doc = new PDFDocument({ margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="nilai-arablingo.pdf"');
  doc.pipe(res);
  doc.fontSize(18).text('Laporan Nilai ArabLingo', { align: 'center' });
  doc.moveDown();
  students.forEach((student, index) => {
    doc.fontSize(11).text(`${index + 1}. ${student.name} | ${student.email} | XP: ${student.total_xp} | Koin: ${student.coins} | Level: ${student.current_level} | Streak: ${student.streak}`);
  });
  doc.end();
});

module.exports = router;
