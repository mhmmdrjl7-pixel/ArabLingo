/* Firebase sync opsional.
   File ini tidak wajib diubah untuk demo lokal. Cukup isi firebase-config.js dan ubah enabled menjadi true.
*/
window.syncArabLingoToFirebase = async function syncArabLingoToFirebase(payload) {
  const settings = window.ARABLINGO_FIREBASE;
  if (!settings || !settings.enabled) return { skipped: true };

  const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js');
  const { getFirestore, collection, addDoc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js');

  if (!window.__arabLingoFirebaseApp) {
    window.__arabLingoFirebaseApp = initializeApp(settings.config);
  }
  const db = getFirestore(window.__arabLingoFirebaseApp);
  await addDoc(collection(db, settings.collections.quizResults), {
    ...payload,
    createdAt: serverTimestamp()
  });
  return { saved: true };
};
