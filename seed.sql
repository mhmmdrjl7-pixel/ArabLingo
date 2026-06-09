-- Data dummy ringkas. Seed lengkap dipasang otomatis oleh src/seed.js.
INSERT OR IGNORE INTO levels (id, title, slug, description, required_level, xp_target, order_no) VALUES
(1, 'Huruf Hijaiyah', 'huruf-hijaiyah', 'Mengenal bentuk dan bunyi huruf Arab dasar.', NULL, 100, 1),
(2, 'Harakat', 'harakat', 'Mengenal fathah, kasrah, dhammah, sukun, dan tanwin.', 1, 120, 2),
(3, 'Kosakata Dasar', 'kosakata-dasar', 'Kosakata harian sederhana.', 2, 140, 3),
(4, 'Angka Bahasa Arab', 'angka-arab', 'Angka 1 sampai 20.', 3, 160, 4),
(5, 'Warna', 'warna', 'Warna dasar.', 4, 180, 5),
(6, 'Benda di Kelas', 'benda-kelas', 'Kosakata ruang kelas.', 5, 200, 6),
(7, 'Keluarga', 'keluarga', 'Anggota keluarga.', 6, 220, 7),
(8, 'Profesi', 'profesi', 'Nama pekerjaan.', 7, 240, 8),
(9, 'Jumlah Ismiyah', 'jumlah-ismiyah', 'Kalimat nominal sederhana.', 8, 260, 9),
(10, 'Jumlah Fi''liyah', 'jumlah-filiyah', 'Kalimat verbal sederhana.', 9, 280, 10);

INSERT OR IGNORE INTO badges (code, title, description, icon, rule_type, rule_value) VALUES
('first-step', 'Langkah Pertama', 'Menyelesaikan level pertama.', '🌱', 'level', 1),
('xp-100', 'Pemburu XP', 'Mengumpulkan 100 XP.', '⚡', 'xp', 100),
('streak-3', 'Rajin 3 Hari', 'Belajar 3 hari berturut-turut.', '🔥', 'streak', 3),
('all-level', 'ArabLingo Champion', 'Menyelesaikan semua level.', '🏆', 'level', 10);
