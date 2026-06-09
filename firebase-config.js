/*
  Konfigurasi Firebase opsional.
  Default: nonaktif, karena ArabLingo sudah berjalan dengan Node.js + SQLite.
  Aktifkan jika ingin menyimpan salinan hasil siswa ke Firestore.
*/
window.ARABLINGO_FIREBASE = {
  enabled: false,
  config: {
    apiKey: "ISI_API_KEY",
    authDomain: "ISI_PROJECT.firebaseapp.com",
    projectId: "ISI_PROJECT_ID",
    storageBucket: "ISI_PROJECT.appspot.com",
    messagingSenderId: "ISI_SENDER_ID",
    appId: "ISI_APP_ID"
  },
  collections: {
    quizResults: "quizResults"
  }
};
