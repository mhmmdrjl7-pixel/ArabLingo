const express = require('express');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const miniKnowledge = [
  { keywords: ['كتاب', 'buku'], answer: 'كِتَابٌ berarti buku. Contoh kalimat: هَذَا كِتَابٌ, artinya: ini sebuah buku.' },
  { keywords: ['بيت', 'rumah'], answer: 'بَيْتٌ berarti rumah. Contoh: الْبَيْتُ كَبِيرٌ, artinya rumah itu besar.' },
  { keywords: ['jumlah ismiyah', 'ismiyah', 'mubtada', 'khabar'], answer: 'Jumlah ismiyah adalah kalimat nominal yang biasanya diawali isim. Pola sederhana: mubtada + khabar. Contoh: الطَّالِبُ مُجْتَهِدٌ, artinya siswa itu rajin.' },
  { keywords: ['jumlah fi', 'fi’liyah', 'filiyah', 'fiil'], answer: 'Jumlah fi’liyah adalah kalimat verbal yang biasanya diawali kata kerja. Pola sederhana: fi’il + fa’il. Contoh: يَكْتُبُ الطَّالِبُ, artinya siswa menulis.' },
  { keywords: ['harakat', 'fathah', 'kasrah', 'dhammah'], answer: 'Harakat membantu membaca huruf Arab. Fathah berbunyi a, kasrah berbunyi i, dan dhammah berbunyi u. Contoh: بَ بِ بُ dibaca ba, bi, bu.' },
  { keywords: ['sharaf', 'tasrif'], answer: 'Sharaf mempelajari perubahan bentuk kata dalam Bahasa Arab. Contoh sederhana: كَتَبَ berarti telah menulis, يَكْتُبُ berarti sedang/akan menulis.' },
  { keywords: ['nahwu'], answer: 'Nahwu mempelajari susunan kalimat dan kedudukan kata. Misalnya dalam الطَّالِبُ مُجْتَهِدٌ, الطَّالِبُ menjadi mubtada dan مُجْتَهِدٌ menjadi khabar.' },
];

router.post('/ask', requireAuth, async (req, res) => {
  const question = String(req.body.question || '').toLowerCase();
  if (!question.trim()) return res.status(400).json({ message: 'Pertanyaan masih kosong.' });

  const found = miniKnowledge.find((item) => item.keywords.some((keyword) => question.includes(keyword.toLowerCase())));
  const answer = found
    ? found.answer
    : 'Saya dapat membantu menjelaskan kosakata, nahwu, sharaf, dan contoh kalimat. Coba tulis pertanyaan lebih spesifik, misalnya: “Apa itu jumlah ismiyah?” atau “Apa arti كتاب?”.';

  res.json({ answer, mode: process.env.OPENAI_API_KEY ? 'ready-for-real-ai' : 'rule-based-demo' });
});

module.exports = router;
