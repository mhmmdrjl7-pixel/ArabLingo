# ArabLingo

ArabLingo adalah aplikasi web pembelajaran Bahasa Arab modern yang terinspirasi dari gamifikasi Duolingo, tetapi dirancang untuk pelajar Indonesia. Project ini memakai frontend HTML, CSS, JavaScript, backend Node.js + Express, dan database SQLite. Struktur dibuat modular agar mudah dikembangkan ke MySQL, Firebase, PWA, Google Login, AI Tutor asli, OCR, dan notifikasi WhatsApp.

## Akun Demo

- Siswa: `siswa@arablingo.local` / `siswa12345`
- Admin/Guru: `admin@arablingo.local` / `admin12345`

## 1. Analisis Kebutuhan Sistem

### Aktor

1. **Siswa**
   - Mendaftar dan login.
   - Mengakses level yang sudah terbuka.
   - Membaca materi.
   - Mengerjakan kuis interaktif.
   - Melihat XP, koin, streak, badge, leaderboard, dan progress.
   - Menggunakan AI Tutor, speech recognition, OCR, dan mode offline PWA.

2. **Guru/Admin**
   - Login sebagai guru/admin.
   - Menambah, mengedit, dan menghapus materi.
   - Menambah, mengedit, dan menghapus soal.
   - Melihat statistik siswa.
   - Mengekspor nilai ke PDF dan Excel.
   - Mengirim ringkasan progress melalui tautan WhatsApp.

### Kebutuhan Fungsional

- Sistem autentikasi lokal berbasis email dan password.
- Sistem level 1 sampai 10.
- Level berikutnya terkunci sampai level sebelumnya selesai.
- Skor benar = +10 XP, salah = -2 XP.
- Bintang: 3 bintang untuk 90–100, 2 bintang untuk 70–89, 1 bintang untuk 50–69.
- Badge otomatis berdasarkan XP, level, dan streak.
- Leaderboard berdasarkan XP.
- Dashboard siswa dan guru.
- Export nilai PDF dan Excel.
- PWA untuk offline mode dasar.

### Kebutuhan Non-Fungsional

- Responsif untuk desktop dan mobile.
- UI bersih, modern, warna dominan hijau-putih.
- Kode mudah dipahami pemula.
- Backend modular.
- Database relasional siap migrasi dari SQLite ke MySQL.
- Aman secara dasar: password di-hash, JWT, middleware admin, helmet, dan CORS.

## 2. User Flow

```text
Siswa membuka ArabLingo
  ↓
Landing Page
  ↓
Register/Login
  ↓
Dashboard Siswa
  ↓
Daftar Level
  ↓
Materi Level
  ↓
Kuis Interaktif
  ↓
Submit Jawaban
  ↓
XP, Koin, Bintang, Badge, Streak diperbarui
  ↓
Level berikutnya terbuka jika skor minimal 70%
  ↓
Leaderboard & Profil
```

```text
Guru/Admin membuka ArabLingo
  ↓
Login Admin
  ↓
Dashboard Admin
  ↓
Melihat statistik siswa
  ↓
Tambah/Edit/Hapus materi dan soal
  ↓
Export PDF/Excel
  ↓
Bagikan ringkasan via WhatsApp
```

## 3. ERD Database

```text
users (1) ────< progress >──── (1) levels
  │                               │
  │                               └──< lessons
  │                               └──< questions ────< answers
  │
  ├────< streaks
  │
  └────< user_badges >──── badges

leaderboard = VIEW dari users + streaks + user_badges
```

### Entitas Utama

- `users`: data siswa, guru, dan admin.
- `levels`: daftar level pembelajaran.
- `lessons`: materi pembelajaran per level.
- `questions`: soal latihan.
- `answers`: pilihan jawaban, pasangan mencocokkan, atau token susun kata.
- `progress`: hasil belajar per siswa per level.
- `badges`: daftar penghargaan.
- `user_badges`: badge yang diperoleh siswa.
- `streaks`: data kebiasaan belajar harian.
- `leaderboard`: view peringkat siswa.

## 4. Wireframe Halaman

### Landing Page

```text
+------------------------------------------------+
| Logo ArabLingo              Masuk | Daftar     |
+------------------------------------------------+
| Hero: Belajar Arab Seru       Mascot + Progress|
| Tombol Mulai Gratis                           |
+------------------------------------------------+
| Fitur: XP | Streak | Speech | AI Tutor         |
+------------------------------------------------+
```

### Dashboard Siswa

```text
+------------------------------------------------+
| Profil Siswa | XP | Koin | Streak             |
+------------------------------------------------+
| Grafik Progress          | Badge Saya          |
+------------------------------------------------+
| AI Tutor                                      |
+------------------------------------------------+
| Bottom Nav: Dashboard | Level | Ranking | Profil|
+------------------------------------------------+
```

### Daftar Level

```text
+------------------------------------------------+
| Level 1 | Level 2 | Level 3 | ... | Level 10   |
| Terbuka/Terkunci + Progress + Bintang          |
+------------------------------------------------+
```

### Halaman Kuis

```text
+------------------------------------------------+
| Keluar | Progress Bar | Nyawa                  |
+------------------------------------------------+
| Pertanyaan                                     |
| Teks Arab / Audio                              |
| Pilihan / Input / Matching / Susun Kata        |
| Tombol Periksa                                 |
+------------------------------------------------+
```

### Dashboard Admin

```text
+------------------------------------------------+
| Statistik Siswa + Export PDF/Excel             |
+------------------------------------------------+
| Form Tambah Materi | Form Tambah Soal          |
+------------------------------------------------+
```

## 5. Struktur Folder Project

```text
arab-lingo/
├── package.json
├── .env.example
├── .gitignore
├── README.md
├── database/
│   ├── schema.sql
│   └── seed.sql
├── docs/
│   └── API_ENDPOINTS.md
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── firebase-config.js
│   ├── firebase-sync.js
│   ├── manifest.json
│   ├── service-worker.js
│   └── assets/
│       └── logo.svg
└── src/
    ├── server.js
    ├── db.js
    ├── seed.js
    ├── seed-data.js
    ├── middleware/
    │   └── auth.js
    └── routes/
        ├── auth.js
        ├── levels.js
        ├── quiz.js
        ├── progress.js
        ├── admin.js
        └── ai.js
```

## 6. Source Code Frontend

Source code frontend berada pada folder `public/`:

- `index.html`: semua template halaman SPA.
- `styles.css`: UI modern, responsif, light/dark mode.
- `app.js`: routing frontend, login, dashboard, level, materi, kuis, leaderboard, profil, speech recognition, OCR, AI Tutor, dan admin.
- `firebase-config.js`: konfigurasi Firebase opsional.
- `firebase-sync.js`: sinkronisasi hasil kuis ke Firestore.
- `manifest.json` dan `service-worker.js`: PWA offline mode dasar.

## 7. Source Code Backend

Source code backend berada pada folder `src/`:

- `server.js`: entry point Express.
- `db.js`: koneksi dan setup SQLite.
- `seed.js`: mengisi database dengan data dummy.
- `seed-data.js`: data level, materi, soal, dan badge.
- `middleware/auth.js`: JWT auth dan admin guard.
- `routes/auth.js`: register, login, profil.
- `routes/levels.js`: level, materi, dan soal.
- `routes/quiz.js`: submit kuis, skor, XP, koin, streak, badge.
- `routes/progress.js`: progress dan leaderboard.
- `routes/admin.js`: CRUD materi/soal dan export PDF/Excel.
- `routes/ai.js`: AI Tutor demo rule-based.

## 8. API Endpoint

Ringkasan endpoint utama tersedia di `docs/API_ENDPOINTS.md`.

## 9. Desain Database SQL

Desain database lengkap tersedia di:

```text
/database/schema.sql
```

Ringkasan tabel:

```sql
users(id, name, email, password_hash, role, photo_url, total_xp, coins, current_level)
levels(id, title, slug, description, required_level, xp_target, order_no)
lessons(id, level_id, title, content, example_ar, example_id)
questions(id, level_id, lesson_id, type, prompt, prompt_ar, correct_text, audio_text)
answers(id, question_id, answer_text, is_correct, match_left, match_right, position_no)
progress(id, user_id, level_id, completed, xp, coins, correct_count, wrong_count, score_percent, stars, time_spent_sec)
badges(id, code, title, description, icon, rule_type, rule_value)
user_badges(user_id, badge_id, earned_at)
streaks(id, user_id, current_streak, longest_streak, last_activity_date)
leaderboard(view)
```

## 10. Panduan Instalasi Lokal

### Syarat

- Node.js versi modern.
- NPM.
- Browser Chrome/Edge/Firefox.

### Langkah

```bash
cd arab-lingo
npm install
cp .env.example .env
npm run seed
npm start
```

Buka browser:

```text
http://localhost:3000
```

### Login Demo

Siswa:

```text
Email: siswa@arablingo.local
Password: siswa12345
```

Admin:

```text
Email: admin@arablingo.local
Password: admin12345
```

## 11. Panduan Deployment

### Opsi A: Full App Node.js + SQLite di Render/Railway/VPS

Gunakan opsi ini jika ingin backend, login, database, admin, export PDF/Excel, dan API berjalan penuh.

1. Upload project ke GitHub.
2. Buat service Node.js di Render/Railway/VPS.
3. Set build command:

```bash
npm install
```

4. Set start command:

```bash
npm start
```

5. Tambahkan environment variable:

```text
PORT=3000
JWT_SECRET=isi_secret_panjang
DB_FILE=./database/arablingo.sqlite
ADMIN_EMAIL=admin@arablingo.local
ADMIN_PASSWORD=password_baru
```

6. Setelah deploy, buka URL dari hosting.

### Opsi B: GitHub Pages untuk Frontend Saja

GitHub Pages hanya cocok untuk file statis seperti HTML, CSS, dan JavaScript. Backend Node.js tidak berjalan di GitHub Pages. Untuk memakai GitHub Pages, frontend harus diarahkan ke API backend yang sudah di-deploy.

Langkah:

1. Deploy backend ke Render/Railway/VPS.
2. Upload folder `public/` ke repository GitHub Pages.
3. Tambahkan di browser console atau script:

```js
localStorage.setItem('ARABLINGO_API', 'https://alamat-backend-anda.com');
```

4. Refresh halaman.

## 12. Cara Upload ke GitHub

```bash
git init
git add .
git commit -m "Initial ArabLingo app"
git branch -M main
git remote add origin https://github.com/username/arab-lingo.git
git push -u origin main
```

Untuk GitHub Pages:

1. Masuk ke repository.
2. Buka **Settings**.
3. Pilih **Pages**.
4. Pilih branch `main` dan folder `/root` atau `/docs` sesuai lokasi frontend.
5. Simpan.
6. Salin link yang muncul.

## 13. Cara Menghubungkan ke Firebase

Firebase di project ini bersifat opsional. Fungsi utama tetap memakai Express + SQLite. Firebase dapat dipakai untuk menyimpan salinan hasil kuis online ke Firestore dan untuk pengembangan Google Login.

Langkah:

1. Buka Firebase Console.
2. Buat project baru.
3. Tambahkan aplikasi Web.
4. Salin konfigurasi Firebase.
5. Buka `public/firebase-config.js`.
6. Ubah:

```js
window.ARABLINGO_FIREBASE = {
  enabled: false,
```

menjadi:

```js
window.ARABLINGO_FIREBASE = {
  enabled: true,
```

7. Isi bagian `config` sesuai data Firebase:

```js
config: {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
}
```

8. Aktifkan Cloud Firestore.
9. Buat collection bernama `quizResults`, atau biarkan aplikasi membuat dokumen pertama otomatis saat siswa selesai kuis.

### Catatan Google Login

Untuk integrasi Google Login penuh:

1. Aktifkan Authentication di Firebase.
2. Pilih provider Google.
3. Tambahkan authorized domain.
4. Buat tombol login Google di frontend.
5. Kirim token Firebase ke backend untuk diverifikasi.

Starter kit ini menyiapkan jalur Firebase, tetapi login utama masih memakai email-password lokal agar mudah dipelajari.

## 14. Cara Membagikan Link kepada Siswa

Jika menggunakan deployment full app:

1. Salin link hosting backend, misalnya Render/Railway/VPS.
2. Bagikan ke siswa melalui WhatsApp, Google Classroom, LMS, atau grup kelas.
3. Siswa register/login.
4. Siswa mulai Level 1 dan lanjut bertahap.

Jika menggunakan GitHub Pages:

1. Pastikan backend sudah online.
2. Pastikan frontend GitHub Pages mengarah ke backend API.
3. Bagikan link GitHub Pages kepada siswa.

## 15. Cara Mengganti Materi

Melalui dashboard admin:

1. Login sebagai admin.
2. Buka menu **Guru**.
3. Isi form **Tambah Materi**.
4. Tentukan `Level ID` 1–10.
5. Klik **Simpan Materi**.

Melalui kode:

1. Buka `src/seed-data.js`.
2. Edit array `lessons`.
3. Hapus database SQLite lama jika ingin seed ulang.
4. Jalankan:

```bash
npm run seed
```

## 16. Cara Mengganti Soal

Melalui dashboard admin:

1. Login admin.
2. Buka menu **Guru**.
3. Isi form **Tambah Soal**.
4. Pilih jenis soal.
5. Masukkan pilihan jawaban dipisahkan koma.
6. Klik **Simpan Soal**.

Melalui kode:

1. Buka `src/seed-data.js`.
2. Edit array `questions`.
3. Gunakan format:

```js
{
  level_id: 3,
  type: 'choice',
  prompt: 'Apa arti كِتَابٌ?',
  prompt_ar: 'كِتَابٌ',
  correct_text: 'Buku',
  answers: ['Meja', 'Buku', 'Rumah', 'Kursi']
}
```

Jenis soal yang didukung:

- `choice`: pilihan ganda.
- `match`: mencocokkan kata.
- `arrange`: menyusun kalimat.
- `audio`: mendengarkan audio via speech synthesis.
- `text`: mengetik jawaban.
- `drag`: memilih/drag sederhana.

## 17. Fitur Premium Tambahan dalam Starter Kit

- **Speech Recognition**: tersedia di halaman Profil dan tombol latihan ucapan pada kuis.
- **OCR tulisan Arab**: tersedia di halaman Profil memakai Tesseract.js CDN.
- **AI Pronunciation Checker**: versi awal memakai similarity score dari hasil speech recognition.
- **Misi harian**: dasar misi diwakili streak; dapat dikembangkan menjadi tabel `missions`.
- **Offline PWA**: `manifest.json` dan `service-worker.js` sudah tersedia.
- **Sertifikat otomatis**: belum dibuat sebagai PDF sertifikat, tetapi dapat dikembangkan dari endpoint PDFKit.
- **Mini game Bahasa Arab**: model soal drag, arrange, dan match dapat dijadikan mini game.
- **Ranking kelas**: leaderboard sudah tersedia.
- **Google Login**: jalur Firebase disiapkan.
- **WhatsApp notifikasi**: dashboard admin menyediakan tautan pesan WhatsApp.

## 18. Catatan Pengembangan Lanjutan

Untuk menjadi produk startup edtech yang lebih matang, lanjutkan pengembangan berikut:

1. Pisahkan frontend menjadi React/Vite.
2. Migrasi SQLite ke PostgreSQL/MySQL untuk produksi besar.
3. Tambahkan tabel `classes`, `class_members`, `missions`, `certificates`, dan `subscriptions`.
4. Gunakan Firebase Authentication atau OAuth 2.0 untuk Google Login.
5. Gunakan object storage untuk foto profil dan audio.
6. Gunakan AI API asli untuk tutor dan pronunciation feedback.
7. Tambahkan role sekolah, guru kelas, dan wali murid.
8. Tambahkan analitik pembelajaran per kompetensi.
