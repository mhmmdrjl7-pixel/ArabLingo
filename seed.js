require('dotenv').config();
const bcrypt = require('bcryptjs');
const { getDb, setupDatabase } = require('./db');
const { levels, lessons, questions, badges } = require('./seed-data');

async function seed() {
  await setupDatabase();
  const db = await getDb();

  for (const level of levels) {
    await db.run(
      `INSERT OR IGNORE INTO levels (id, title, slug, description, required_level, xp_target, order_no)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [level.id, level.title, level.slug, level.description, level.required_level, level.xp_target, level.order_no]
    );
  }

  const lessonCount = await db.get('SELECT COUNT(*) AS total FROM lessons');
  if (lessonCount.total === 0) {
    for (const [index, lesson] of lessons.entries()) {
      await db.run(
        `INSERT INTO lessons (level_id, title, content, example_ar, example_id, order_no)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [lesson.level_id, lesson.title, lesson.content, lesson.example_ar, lesson.example_id, index + 1]
      );
    }
  }

  const questionCount = await db.get('SELECT COUNT(*) AS total FROM questions');
  if (questionCount.total === 0) {
    for (const [index, question] of questions.entries()) {
      const lesson = await db.get('SELECT id FROM lessons WHERE level_id = ? ORDER BY order_no LIMIT 1', [question.level_id]);
      const result = await db.run(
        `INSERT INTO questions (level_id, lesson_id, type, prompt, prompt_ar, correct_text, audio_text, order_no)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [question.level_id, lesson?.id || null, question.type, question.prompt, question.prompt_ar || null, question.correct_text, question.audio_text || null, index + 1]
      );

      const questionId = result.lastID;
      if (question.pairs) {
        for (const [left, right] of question.pairs) {
          await db.run(
            `INSERT INTO answers (question_id, answer_text, is_correct, match_left, match_right)
             VALUES (?, ?, 1, ?, ?)`,
            [questionId, `${left}=${right}`, left, right]
          );
        }
      } else {
        for (const [optionIndex, option] of question.answers.entries()) {
          const isCorrect = option === question.correct_text || (Array.isArray(question.answers) && question.answers.length === 1);
          await db.run(
            `INSERT INTO answers (question_id, answer_text, is_correct, position_no)
             VALUES (?, ?, ?, ?)`,
            [questionId, option, isCorrect ? 1 : 0, optionIndex + 1]
          );
        }
      }
    }
  }

  for (const badge of badges) {
    await db.run(
      `INSERT OR IGNORE INTO badges (code, title, description, icon, rule_type, rule_value)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [badge.code, badge.title, badge.description, badge.icon, badge.rule_type, badge.rule_value]
    );
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@arablingo.local';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin12345';
  const existingAdmin = await db.get('SELECT id FROM users WHERE email = ?', [adminEmail]);
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash(adminPassword, 10);
    await db.run(
      `INSERT INTO users (name, email, password_hash, role, photo_url, total_xp, coins, current_level)
       VALUES (?, ?, ?, 'admin', ?, 0, 0, 1)`,
      ['Admin ArabLingo', adminEmail, adminHash, 'https://api.dicebear.com/8.x/bottts/svg?seed=admin']
    );
  }

  const sampleEmail = 'siswa@arablingo.local';
  const existingStudent = await db.get('SELECT id FROM users WHERE email = ?', [sampleEmail]);
  if (!existingStudent) {
    const studentHash = await bcrypt.hash('siswa12345', 10);
    await db.run(
      `INSERT INTO users (name, email, password_hash, role, photo_url, total_xp, coins, current_level)
       VALUES (?, ?, ?, 'student', ?, 0, 0, 1)`,
      ['Siswa Demo', sampleEmail, studentHash, 'https://api.dicebear.com/8.x/adventurer/svg?seed=siswa']
    );
  }

  console.log('✅ Database ArabLingo berhasil disiapkan dan diisi data dummy.');
}

if (require.main === module) {
  seed().catch((error) => {
    console.error('❌ Gagal melakukan seed database:', error);
    process.exit(1);
  });
}

module.exports = seed;
