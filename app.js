/* ArabLingo Frontend SPA
   Dibuat dengan vanilla JavaScript agar mudah dipahami pemula.
*/
const API_BASE = localStorage.getItem('ARABLINGO_API') || window.location.origin;
const app = document.querySelector('#app');
const toastEl = document.querySelector('#toast');

let state = {
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  levels: [],
  currentQuiz: null,
  quizIndex: 0,
  selectedAnswer: null,
  answers: [],
  lives: 3,
  quizStart: null,
};

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 2800);
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) throw new Error(data.message || 'Terjadi kesalahan server.');
  return data;
}

function setAuth(token, user) {
  state.token = token;
  state.user = user;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  document.body.classList.add('authenticated');
}

function clearAuth() {
  state.token = null;
  state.user = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  document.body.classList.remove('authenticated');
}

function cloneTemplate(id) {
  const template = document.querySelector(`#${id}`);
  app.innerHTML = '';
  app.append(template.content.cloneNode(true));
}

function go(route) {
  window.location.hash = `#/${route.replace(/^#?\/?/, '')}`;
}

function currentRoute() {
  return window.location.hash.replace('#/', '') || '';
}

function updateAuthUi() {
  document.body.classList.toggle('authenticated', Boolean(state.token));
  document.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => go(btn.dataset.route));
  });
  document.querySelectorAll('.footer-nav button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.route === currentRoute());
  });
}

async function renderLanding() {
  cloneTemplate('landingTemplate');
  updateAuthUi();
}

async function renderAuth(mode = 'login') {
  document.body.classList.toggle('register-page', mode === 'register');
  cloneTemplate('authTemplate');
  document.querySelector('#authTitle').textContent = mode === 'login' ? 'Masuk' : 'Daftar Akun';
  document.querySelector('#authSubtitle').textContent = mode === 'login' ? 'Lanjutkan perjalanan belajar Bahasa Arab.' : 'Buat akun siswa baru dan mulai dari Level 1.';
  document.querySelector('#authSubmit').textContent = mode === 'login' ? 'Masuk' : 'Daftar';
  document.querySelector('#authSwitch').innerHTML = mode === 'login'
    ? 'Belum punya akun? <button type="button" class="link-btn" data-route="register">Daftar sekarang</button>'
    : 'Sudah punya akun? <button type="button" class="link-btn" data-route="login">Masuk</button>';

  document.querySelector('#authForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = {
      email: document.querySelector('#emailInput').value,
      password: document.querySelector('#passwordInput').value,
    };
    if (mode === 'register') payload.name = document.querySelector('#nameInput').value;
    try {
      const result = await api(`/api/auth/${mode}`, { method: 'POST', body: JSON.stringify(payload) });
      setAuth(result.token, result.user);
      showToast(mode === 'login' ? 'Berhasil masuk.' : 'Akun berhasil dibuat.');
      go('dashboard');
    } catch (error) {
      showToast(error.message);
    }
  });
  updateAuthUi();
}

async function loadMe() {
  const me = await api('/api/auth/me');
  state.user = me.user;
  localStorage.setItem('user', JSON.stringify(me.user));
  return me;
}

async function renderDashboard() {
  if (!state.token) return go('login');
  document.body.classList.remove('register-page');
  cloneTemplate('dashboardTemplate');
  try {
    const [me, progressData] = await Promise.all([loadMe(), api('/api/progress/me')]);
    document.querySelector('#profilePhoto').src = me.user.photo_url || '/assets/logo.svg';
    document.querySelector('#studentName').textContent = me.user.name;
    document.querySelector('#studentEmail').textContent = `${me.user.email} · Level ${me.user.current_level}`;
    document.querySelector('#totalXp').textContent = me.user.total_xp;
    document.querySelector('#totalCoins').textContent = me.user.coins;
    document.querySelector('#streakCount').textContent = `${me.streak?.current_streak || 0} hari`;

    const chart = document.querySelector('#progressChart');
    chart.innerHTML = progressData.progress.length ? '' : '<p class="muted">Belum ada progress. Mulai Level 1.</p>';
    progressData.progress.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'chart-row';
      row.innerHTML = `<strong>L${item.level_id}</strong><div class="chart-track"><span style="width:${item.score_percent}%"></span></div><span>${item.score_percent}%</span>`;
      chart.appendChild(row);
    });

    const badgeList = document.querySelector('#badgeList');
    badgeList.innerHTML = me.badges.length ? '' : '<p class="muted">Badge akan muncul setelah menyelesaikan misi.</p>';
    me.badges.forEach((badge) => {
      const el = document.createElement('div');
      el.className = 'badge-item';
      el.innerHTML = `<span>${badge.icon}</span><strong>${badge.title}</strong>`;
      badgeList.appendChild(el);
    });
  } catch (error) {
    showToast(error.message);
  }

  document.querySelector('#askAiBtn').addEventListener('click', askAiTutor);
  updateAuthUi();
}

async function askAiTutor() {
  const question = document.querySelector('#aiQuestion').value;
  const box = document.querySelector('#aiAnswer');
  box.textContent = 'Sedang menjawab...';
  try {
    const result = await api('/api/ai/ask', { method: 'POST', body: JSON.stringify({ question }) });
    box.textContent = result.answer;
  } catch (error) {
    box.textContent = error.message;
  }
}

async function renderLevels() {
  if (!state.token) return go('login');
  cloneTemplate('levelsTemplate');
  try {
    state.levels = await api('/api/levels');
    const grid = document.querySelector('#levelGrid');
    grid.innerHTML = '';
    state.levels.forEach((level) => {
      const card = document.createElement('article');
      card.className = `card level-card ${level.locked ? 'locked' : ''}`;
      card.innerHTML = `
        <div class="level-number">${level.id}</div>
        <div>
          <h2>${level.title}</h2>
          <p class="muted">${level.description}</p>
          <div class="stars">${'⭐'.repeat(level.stars || 0)}${'☆'.repeat(3 - (level.stars || 0))}</div>
          <div class="progress-line"><span style="width:${level.score_percent || 0}%"></span></div>
        </div>
        <button class="${level.locked ? 'ghost-btn' : 'primary-btn'}" ${level.locked ? 'disabled' : ''}>${level.locked ? 'Terkunci 🔒' : 'Belajar'}</button>`;
      card.querySelector('button').addEventListener('click', () => !level.locked && renderLesson(level.id));
      grid.appendChild(card);
    });
  } catch (error) {
    showToast(error.message);
  }
  updateAuthUi();
}

async function renderLesson(levelId) {
  cloneTemplate('lessonTemplate');
  try {
    const lessons = await api(`/api/levels/${levelId}/lessons`);
    document.querySelector('#lessonTitle').textContent = `Level ${levelId}: ${state.levels.find((l) => l.id === Number(levelId))?.title || 'Materi'}`;
    document.querySelector('#lessonDesc').textContent = 'Baca materi singkat, lalu lanjutkan ke kuis.';
    const container = document.querySelector('#lessonContent');
    container.innerHTML = '';
    lessons.forEach((lesson) => {
      const item = document.createElement('article');
      item.className = 'lesson-item';
      item.innerHTML = `<h2>${lesson.title}</h2><p>${lesson.content}</p><div class="arabic">${lesson.example_ar || ''}</div><p class="muted">${lesson.example_id || ''}</p>`;
      container.appendChild(item);
    });
    document.querySelector('#startQuizBtn').addEventListener('click', () => startQuiz(levelId));
  } catch (error) {
    showToast(error.message);
  }
  updateAuthUi();
}

async function startQuiz(levelId) {
  try {
    const quiz = await api(`/api/levels/${levelId}/questions`);
    state.currentQuiz = quiz;
    state.quizIndex = 0;
    state.answers = [];
    state.lives = 3;
    state.quizStart = Date.now();
    cloneTemplate('quizTemplate');
    renderQuestion();
  } catch (error) {
    showToast(error.message);
  }
}

function speakArabic(text) {
  if (!('speechSynthesis' in window)) return showToast('Browser belum mendukung audio otomatis.');
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ar-SA';
  utterance.rate = 0.82;
  speechSynthesis.speak(utterance);
}

function renderQuestion() {
  const quiz = state.currentQuiz;
  const q = quiz.questions[state.quizIndex];
  state.selectedAnswer = null;
  document.querySelector('#questionCounter').textContent = `Soal ${state.quizIndex + 1} dari ${quiz.questions.length}`;
  document.querySelector('#questionPrompt').textContent = q.prompt;
  document.querySelector('#arabicPrompt').textContent = q.prompt_ar || q.audio_text || '';
  document.querySelector('#quizProgressBar').style.width = `${(state.quizIndex / quiz.questions.length) * 100}%`;
  document.querySelector('#livesBox').textContent = '❤️'.repeat(state.lives) + '🖤'.repeat(3 - state.lives);
  document.querySelector('#quizHint').textContent = q.type === 'audio' ? 'Klik tombol audio, dengarkan, lalu pilih jawaban.' : '';
  const area = document.querySelector('#questionArea');
  area.innerHTML = '';

  if (q.type === 'audio') {
    const audioBtn = document.createElement('button');
    audioBtn.className = 'secondary-btn large';
    audioBtn.textContent = '🔊 Putar Audio Arab';
    audioBtn.addEventListener('click', () => speakArabic(q.audio_text));
    area.appendChild(audioBtn);
    area.appendChild(createOptionGrid(q.answers.map((a) => a.answer_text)));
  } else if (['choice', 'drag'].includes(q.type)) {
    area.appendChild(createOptionGrid(q.answers.map((a) => a.answer_text)));
  } else if (q.type === 'text') {
    const input = document.createElement('input');
    input.id = 'textAnswer';
    input.placeholder = 'Ketik jawaban di sini...';
    input.dir = 'auto';
    input.addEventListener('input', () => state.selectedAnswer = input.value);
    area.appendChild(input);
  } else if (q.type === 'arrange') {
    area.innerHTML = '<p class="muted">Klik kata sesuai urutan yang benar.</p><div class="token-bank" id="tokenBank"></div><div class="answer-bank" id="answerBank"></div>';
    q.answers.forEach((a) => addToken(a.answer_text, document.querySelector('#tokenBank')));
  } else if (q.type === 'match') {
    area.innerHTML = '<p class="muted">Pasangkan kolom kiri dan kanan. Untuk demo, klik pasangan kiri lalu kanan.</p><div class="match-grid"><div id="leftPairs" class="token-bank"></div><div id="rightPairs" class="token-bank"></div></div>';
    const shuffledRight = [...q.answers].sort(() => Math.random() - .5);
    q.answers.forEach((a) => addMatchToken(a.match_left, 'left'));
    shuffledRight.forEach((a) => addMatchToken(a.match_right, 'right'));
    state.selectedAnswer = [];
  }

  document.querySelector('#checkAnswerBtn').onclick = checkCurrentAnswer;
  document.querySelector('#pronounceBtn').onclick = () => pronunciationPractice(q.prompt_ar || q.correct_text);
  updateAuthUi();
}

function createOptionGrid(options) {
  const grid = document.createElement('div');
  grid.className = 'option-grid';
  options.forEach((option) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = option;
    btn.addEventListener('click', () => {
      document.querySelectorAll('.option-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.selectedAnswer = option;
    });
    grid.appendChild(btn);
  });
  return grid;
}

function addToken(text, parent) {
  const token = document.createElement('button');
  token.className = 'token';
  token.textContent = text;
  token.addEventListener('click', () => {
    const answerBank = document.querySelector('#answerBank');
    if (token.parentElement.id === 'tokenBank') answerBank.appendChild(token);
    else document.querySelector('#tokenBank').appendChild(token);
    state.selectedAnswer = [...answerBank.querySelectorAll('.token')].map((x) => x.textContent);
  });
  parent.appendChild(token);
}

let pendingLeft = null;
function addMatchToken(text, side) {
  const token = document.createElement('button');
  token.className = 'token';
  token.textContent = text;
  token.addEventListener('click', () => {
    token.classList.toggle('selected');
    if (side === 'left') pendingLeft = text;
    if (side === 'right' && pendingLeft) {
      state.selectedAnswer.push(`${pendingLeft}=${text}`);
      showToast(`Dipilih: ${pendingLeft} = ${text}`);
      pendingLeft = null;
    }
  });
  document.querySelector(side === 'left' ? '#leftPairs' : '#rightPairs').appendChild(token);
}

async function checkCurrentAnswer() {
  const quiz = state.currentQuiz;
  const q = quiz.questions[state.quizIndex];
  let answer = state.selectedAnswer;
  if (q.type === 'text') answer = document.querySelector('#textAnswer')?.value || '';
  if (!answer || (Array.isArray(answer) && !answer.length)) return showToast('Pilih atau isi jawaban lebih dahulu.');

  const localCorrect = normalize(answer) === normalize(q.correct_text) ||
    (q.type === 'match' && Array.isArray(answer) && answer.length === q.answers.length) ||
    (q.type === 'arrange' && normalize(answer.join(' ')) === normalize(q.correct_text));

  state.answers.push({ questionId: q.id, answer });
  if (!localCorrect) {
    state.lives -= 1;
    showToast(`Kurang tepat. Jawaban benar: ${q.correct_text}`);
    if (state.lives <= 0) {
      showToast('Nyawa habis. Ulangi level dari awal.');
      return startQuiz(quiz.level.id);
    }
  } else {
    showToast('Benar! +10 XP');
  }

  state.quizIndex += 1;
  if (state.quizIndex >= quiz.questions.length) return finishQuiz();
  renderQuestion();
}

function normalize(value) {
  return String(Array.isArray(value) ? value.join(' ') : value)
    .trim()
    .replace(/[ًٌٍَُِّْـ]/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

async function finishQuiz() {
  const timeSpentSec = Math.round((Date.now() - state.quizStart) / 1000);
  try {
    const result = await api('/api/quiz/submit', {
      method: 'POST',
      body: JSON.stringify({ levelId: state.currentQuiz.level.id, answers: state.answers, timeSpentSec }),
    });
    await window.syncArabLingoToFirebase?.({ user: state.user, level: state.currentQuiz.level, result });
    app.innerHTML = `
      <section class="card quiz-card center">
        <div class="mascot">${result.completed ? '🏆' : '🌱'}</div>
        <h1>${result.completed ? 'Level Selesai!' : 'Coba Lagi'}</h1>
        <p>${result.message}</p>
        <h2>${'⭐'.repeat(result.stars)}${'☆'.repeat(3 - result.stars)}</h2>
        <p>Benar: ${result.correct} · Salah: ${result.wrong} · XP: ${result.xp} · Koin: ${result.coins}</p>
        <button class="primary-btn large" data-route="levels">Kembali ke Level</button>
      </section>`;
    updateAuthUi();
  } catch (error) {
    showToast(error.message);
  }
}

function pronunciationPractice(target) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return showToast('Speech recognition belum tersedia di browser ini. Coba Chrome desktop/mobile.');
  const recognition = new SpeechRecognition();
  recognition.lang = 'ar-SA';
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript;
    const score = similarity(normalize(target), normalize(spoken));
    showToast(`Terdengar: ${spoken}. Skor pelafalan: ${score}%`);
  };
  recognition.start();
}

function similarity(a, b) {
  if (!a || !b) return 0;
  let same = 0;
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i++) if (a[i] === b[i]) same++;
  return Math.round((same / max) * 100);
}

async function renderLeaderboard() {
  if (!state.token) return go('login');
  cloneTemplate('leaderboardTemplate');
  try {
    const rows = await api('/api/progress/leaderboard');
    document.querySelector('#leaderboardRows').innerHTML = rows.map((row, i) => `<tr><td>${i + 1}</td><td>${row.name}</td><td>${row.total_xp}</td><td>${row.coins}</td><td>${row.current_streak}</td><td>${row.badge_count}</td></tr>`).join('');
  } catch (error) { showToast(error.message); }
  updateAuthUi();
}

async function renderProfile() {
  if (!state.token) return go('login');
  cloneTemplate('profileTemplate');
  document.querySelector('#speechBtn').addEventListener('click', () => {
    const target = document.querySelector('#speechTarget').value;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return document.querySelector('#speechResult').textContent = 'Browser belum mendukung fitur ini.';
    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-SA';
    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      document.querySelector('#speechResult').textContent = `Target: ${target}\nTerdengar: ${spoken}\nSkor: ${similarity(normalize(target), normalize(spoken))}%`;
    };
    recognition.start();
  });
  document.querySelector('#ocrBtn').addEventListener('click', async () => {
    const file = document.querySelector('#ocrInput').files[0];
    if (!file) return showToast('Pilih gambar lebih dahulu.');
    const resultBox = document.querySelector('#ocrResult');
    resultBox.textContent = 'Membaca gambar...';
    if (!window.Tesseract) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      document.body.appendChild(script);
      await new Promise((resolve) => script.onload = resolve);
    }
    const result = await Tesseract.recognize(file, 'ara+ind');
    resultBox.textContent = result.data.text || 'Teks belum terbaca jelas.';
  });
  updateAuthUi();
}

async function renderAdmin() {
  if (!state.token) return go('login');
  cloneTemplate('adminTemplate');
  const loadStudents = async () => {
    try {
      const students = await api('/api/admin/students');
      document.querySelector('#studentRows').innerHTML = students.map((s) => {
        const msg = encodeURIComponent(`Assalamu'alaikum ${s.name}, progres ArabLingo kamu: XP ${s.total_xp}, benar ${s.total_correct}, salah ${s.total_wrong}. Semangat belajar!`);
        return `<tr><td>${s.name}</td><td>${s.total_xp}</td><td>${s.total_correct}</td><td>${s.total_wrong}</td><td>${s.total_time_sec}s</td><td><a target="_blank" href="https://wa.me/?text=${msg}">Kirim</a></td></tr>`;
      }).join('');
    } catch (error) { showToast(error.message); }
  };
  document.querySelector('#loadStudentsBtn').addEventListener('click', loadStudents);
  document.querySelector('#exportExcelBtn').addEventListener('click', () => window.open(`${API_BASE}/api/admin/export/excel?token=${state.token}`, '_blank'));
  document.querySelector('#exportPdfBtn').addEventListener('click', () => window.open(`${API_BASE}/api/admin/export/pdf?token=${state.token}`, '_blank'));
  document.querySelector('#lessonForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    try { await api('/api/admin/lessons', { method: 'POST', body: JSON.stringify(data) }); showToast('Materi tersimpan.'); event.target.reset(); } catch (e) { showToast(e.message); }
  });
  document.querySelector('#questionForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    data.answers = data.answers.split(',').map((x) => x.trim()).filter(Boolean);
    try { await api('/api/admin/questions', { method: 'POST', body: JSON.stringify(data) }); showToast('Soal tersimpan.'); event.target.reset(); } catch (e) { showToast(e.message); }
  });
  await loadStudents();
  updateAuthUi();
}

async function router() {
  const route = currentRoute();
  try {
    if (!route) return renderLanding();
    if (route === 'login') return renderAuth('login');
    if (route === 'register') return renderAuth('register');
    if (route === 'dashboard') return renderDashboard();
    if (route === 'levels') return renderLevels();
    if (route === 'leaderboard') return renderLeaderboard();
    if (route === 'profile') return renderProfile();
    if (route === 'admin') return renderAdmin();
    return renderLanding();
  } catch (error) {
    showToast(error.message);
  }
}

document.querySelector('#themeToggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
});

document.querySelector('#logoutBtn').addEventListener('click', () => {
  clearAuth();
  showToast('Berhasil keluar.');
  go('');
});

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
  document.documentElement.dataset.theme = localStorage.getItem('theme') || 'light';
  updateAuthUi();
  router();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/service-worker.js').catch(() => null);
});
