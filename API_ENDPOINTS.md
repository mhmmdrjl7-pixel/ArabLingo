# API Endpoints ArabLingo

Base URL lokal:

```text
http://localhost:3000
```

Gunakan header berikut untuk endpoint yang membutuhkan login:

```text
Authorization: Bearer <token>
```

## Auth

### POST /api/auth/register

Body:

```json
{
  "name": "Ahmad",
  "email": "ahmad@email.com",
  "password": "password123"
}
```

### POST /api/auth/login

Body:

```json
{
  "email": "siswa@arablingo.local",
  "password": "siswa12345"
}
```

### GET /api/auth/me

Mengambil profil user, streak, dan badge.

## Level & Materi

### GET /api/levels

Mengambil semua level dan status terkunci/terbuka untuk siswa.

### GET /api/levels/:id/lessons

Mengambil materi pada level tertentu.

### GET /api/levels/:id/questions

Mengambil soal pada level tertentu. Endpoint ini menolak akses jika level sebelumnya belum selesai.

## Kuis

### POST /api/quiz/submit

Body:

```json
{
  "levelId": 1,
  "answers": [
    { "questionId": 1, "answer": "Alif" }
  ],
  "timeSpentSec": 120
}
```

Respons:

```json
{
  "completed": true,
  "correct": 5,
  "wrong": 0,
  "xp": 50,
  "coins": 10,
  "scorePercent": 100,
  "stars": 3
}
```

## Progress & Leaderboard

### GET /api/progress/me

Mengambil progress user login.

### GET /api/progress/leaderboard

Mengambil ranking siswa berdasarkan XP.

## Admin/Guru

Endpoint berikut butuh role `admin` atau `teacher`.

### GET /api/admin/students

Mengambil statistik siswa.

### POST /api/admin/lessons

Menambah materi.

### PUT /api/admin/lessons/:id

Mengedit materi.

### DELETE /api/admin/lessons/:id

Menghapus materi.

### POST /api/admin/questions

Menambah soal.

### PUT /api/admin/questions/:id

Mengedit soal.

### DELETE /api/admin/questions/:id

Menghapus soal.

### GET /api/admin/export/excel

Mengunduh nilai dalam Excel.

### GET /api/admin/export/pdf

Mengunduh nilai dalam PDF.

## AI Tutor

### POST /api/ai/ask

Body:

```json
{
  "question": "Apa itu jumlah ismiyah?"
}
```

Respons:

```json
{
  "answer": "Jumlah ismiyah adalah kalimat nominal...",
  "mode": "rule-based-demo"
}
```
