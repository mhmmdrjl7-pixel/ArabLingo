require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { setupDatabase } = require('./db');

const authRoutes = require('./routes/auth');
const levelRoutes = require('./routes/levels');
const quizRoutes = require('./routes/quiz');
const progressRoutes = require('./routes/progress');
const adminRoutes = require('./routes/admin');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(process.cwd(), 'public')));

app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'ArabLingo' }));
app.use('/api/auth', authRoutes);
app.use('/api/levels', levelRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

app.get('*', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
});

setupDatabase()
  .then(async () => {
    // Seed otomatis ringan saat database kosong agar pemula langsung bisa mencoba.
    const seed = require('./seed');
    await seed();
  })
  .catch((error) => {
    console.error('Gagal setup database:', error);
  });

app.listen(PORT, () => {
  console.log(`✅ ArabLingo berjalan di http://localhost:${PORT}`);
});
