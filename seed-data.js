const levels = [
  { id: 1, title: 'Huruf Hijaiyah', slug: 'huruf-hijaiyah', description: 'Mengenal bentuk dan bunyi huruf Arab dasar.', required_level: null, xp_target: 100, order_no: 1 },
  { id: 2, title: 'Harakat', slug: 'harakat', description: 'Mengenal fathah, kasrah, dhammah, sukun, dan tanwin.', required_level: 1, xp_target: 120, order_no: 2 },
  { id: 3, title: 'Kosakata Dasar', slug: 'kosakata-dasar', description: 'Kata benda sederhana yang sering digunakan sehari-hari.', required_level: 2, xp_target: 140, order_no: 3 },
  { id: 4, title: 'Angka Bahasa Arab', slug: 'angka-arab', description: 'Belajar angka 1 sampai 20 dalam Bahasa Arab.', required_level: 3, xp_target: 160, order_no: 4 },
  { id: 5, title: 'Warna', slug: 'warna', description: 'Mengenal nama-nama warna dalam Bahasa Arab.', required_level: 4, xp_target: 180, order_no: 5 },
  { id: 6, title: 'Benda di Kelas', slug: 'benda-kelas', description: 'Kosakata benda-benda di kelas dan sekolah.', required_level: 5, xp_target: 200, order_no: 6 },
  { id: 7, title: 'Keluarga', slug: 'keluarga', description: 'Kosakata anggota keluarga.', required_level: 6, xp_target: 220, order_no: 7 },
  { id: 8, title: 'Profesi', slug: 'profesi', description: 'Nama-nama pekerjaan dalam Bahasa Arab.', required_level: 7, xp_target: 240, order_no: 8 },
  { id: 9, title: 'Jumlah Ismiyah', slug: 'jumlah-ismiyah', description: 'Kalimat nominal sederhana: mubtada dan khabar.', required_level: 8, xp_target: 260, order_no: 9 },
  { id: 10, title: "Jumlah Fi'liyah", slug: 'jumlah-filiyah', description: 'Kalimat verbal sederhana: fi’il, fa’il, dan maf’ul.', required_level: 9, xp_target: 280, order_no: 10 },
];

const lessons = [
  { level_id: 1, title: 'Mengenal Huruf Awal', content: 'Huruf hijaiyah merupakan huruf yang digunakan dalam Bahasa Arab. Contoh awal yang mudah adalah ا, ب, ت, ث, ج.', example_ar: 'ا، ب، ت، ث، ج', example_id: 'alif, ba, ta, tsa, jim' },
  { level_id: 2, title: 'Harakat Pendek', content: 'Fathah berbunyi a, kasrah berbunyi i, dan dhammah berbunyi u. Harakat membantu kita membaca huruf Arab.', example_ar: 'بَ بِ بُ', example_id: 'ba, bi, bu' },
  { level_id: 3, title: 'Kosakata Harian', content: 'Kosakata dasar membantu siswa mengenali benda sehari-hari, misalnya buku, rumah, pintu, dan pena.', example_ar: 'كِتَابٌ، بَيْتٌ، قَلَمٌ', example_id: 'buku, rumah, pena' },
  { level_id: 4, title: 'Angka 1–10', content: 'Angka Arab digunakan untuk menyebut jumlah benda dan urutan sederhana.', example_ar: 'وَاحِدٌ، اِثْنَانِ، ثَلَاثَةٌ', example_id: 'satu, dua, tiga' },
  { level_id: 5, title: 'Warna Dasar', content: 'Warna dalam Bahasa Arab dapat digunakan untuk menjelaskan benda.', example_ar: 'أَحْمَرُ، أَزْرَقُ، أَخْضَرُ', example_id: 'merah, biru, hijau' },
  { level_id: 6, title: 'Benda di Kelas', content: 'Kelas memiliki banyak benda yang dapat disebut dalam Bahasa Arab.', example_ar: 'سَبُّورَةٌ، كُرْسِيٌّ، مَكْتَبٌ', example_id: 'papan tulis, kursi, meja' },
  { level_id: 7, title: 'Anggota Keluarga', content: 'Kosakata keluarga digunakan untuk memperkenalkan orang terdekat.', example_ar: 'أَبٌ، أُمٌّ، أَخٌ، أُخْتٌ', example_id: 'ayah, ibu, saudara laki-laki, saudara perempuan' },
  { level_id: 8, title: 'Nama Profesi', content: 'Profesi menunjukkan pekerjaan seseorang.', example_ar: 'مُعَلِّمٌ، طَبِيبٌ، فَلَّاحٌ', example_id: 'guru, dokter, petani' },
  { level_id: 9, title: 'Kalimat Nominal', content: 'Jumlah ismiyah adalah kalimat yang diawali isim. Susunan sederhana: mubtada + khabar.', example_ar: 'الْبَيْتُ كَبِيرٌ', example_id: 'Rumah itu besar.' },
  { level_id: 10, title: 'Kalimat Verbal', content: 'Jumlah fi’liyah adalah kalimat yang diawali kata kerja. Susunan sederhana: fi’il + fa’il + objek/keterangan.', example_ar: 'يَقْرَأُ أَحْمَدُ كِتَابًا', example_id: 'Ahmad membaca buku.' },
];

const questions = [
  // Level 1
  { level_id: 1, type: 'choice', prompt: 'Huruf apakah ini?', prompt_ar: 'ا', correct_text: 'Alif', answers: ['Alif', 'Ba', 'Ta', 'Jim'] },
  { level_id: 1, type: 'choice', prompt: 'Huruf ب dibaca...', prompt_ar: 'ب', correct_text: 'Ba', answers: ['Ta', 'Ba', 'Tsa', 'Dal'] },
  { level_id: 1, type: 'match', prompt: 'Cocokkan huruf dengan cara bacanya.', correct_text: 'ا=Alif|ب=Ba|ت=Ta', pairs: [['ا','Alif'], ['ب','Ba'], ['ت','Ta']] },
  { level_id: 1, type: 'audio', prompt: 'Dengarkan bunyi huruf, lalu pilih jawabannya.', audio_text: 'ج', correct_text: 'Jim', answers: ['Ha', 'Kha', 'Jim', 'Dal'] },
  { level_id: 1, type: 'text', prompt: 'Ketik cara baca huruf ث.', prompt_ar: 'ث', correct_text: 'Tsa', answers: ['Tsa'] },

  // Level 2
  { level_id: 2, type: 'choice', prompt: 'بَ dibaca...', prompt_ar: 'بَ', correct_text: 'Ba', answers: ['Ba', 'Bi', 'Bu', 'Ban'] },
  { level_id: 2, type: 'choice', prompt: 'بِ dibaca...', prompt_ar: 'بِ', correct_text: 'Bi', answers: ['Ba', 'Bi', 'Bu', 'Bun'] },
  { level_id: 2, type: 'choice', prompt: 'Harakat fathah menghasilkan bunyi...', correct_text: 'a', answers: ['a', 'i', 'u', 'n'] },
  { level_id: 2, type: 'match', prompt: 'Cocokkan harakat dengan bunyinya.', correct_text: 'فَ=fa|فِ=fi|فُ=fu', pairs: [['فَ','fa'], ['فِ','fi'], ['فُ','fu']] },
  { level_id: 2, type: 'text', prompt: 'Tulis cara baca كُ.', prompt_ar: 'كُ', correct_text: 'ku', answers: ['ku'] },

  // Level 3
  { level_id: 3, type: 'choice', prompt: 'Apa arti kata كِتَابٌ?', prompt_ar: 'كِتَابٌ', correct_text: 'Buku', answers: ['Meja', 'Buku', 'Pintu', 'Kursi'] },
  { level_id: 3, type: 'choice', prompt: 'Apa arti kata بَيْتٌ?', prompt_ar: 'بَيْتٌ', correct_text: 'Rumah', answers: ['Rumah', 'Sekolah', 'Masjid', 'Jalan'] },
  { level_id: 3, type: 'match', prompt: 'Cocokkan kosakata berikut.', correct_text: 'قَلَمٌ=Pena|بَابٌ=Pintu|مَاءٌ=Air', pairs: [['قَلَمٌ','Pena'], ['بَابٌ','Pintu'], ['مَاءٌ','Air']] },
  { level_id: 3, type: 'text', prompt: 'Terjemahkan ke Arab: Buku', correct_text: 'كِتَابٌ', answers: ['كِتَابٌ','كتاب'] },
  { level_id: 3, type: 'audio', prompt: 'Dengarkan kata Arab, lalu pilih artinya.', audio_text: 'قَلَمٌ', correct_text: 'Pena', answers: ['Pena', 'Buku', 'Rumah', 'Kelas'] },

  // Level 4
  { level_id: 4, type: 'choice', prompt: 'Apa arti وَاحِدٌ?', prompt_ar: 'وَاحِدٌ', correct_text: 'Satu', answers: ['Satu', 'Dua', 'Tiga', 'Empat'] },
  { level_id: 4, type: 'choice', prompt: 'اِثْنَانِ artinya...', prompt_ar: 'اِثْنَانِ', correct_text: 'Dua', answers: ['Dua', 'Lima', 'Tujuh', 'Sepuluh'] },
  { level_id: 4, type: 'match', prompt: 'Cocokkan angka Arab.', correct_text: 'ثَلَاثَةٌ=Tiga|أَرْبَعَةٌ=Empat|خَمْسَةٌ=Lima', pairs: [['ثَلَاثَةٌ','Tiga'], ['أَرْبَعَةٌ','Empat'], ['خَمْسَةٌ','Lima']] },
  { level_id: 4, type: 'text', prompt: 'Terjemahkan ke Arab: tiga', correct_text: 'ثَلَاثَةٌ', answers: ['ثَلَاثَةٌ','ثلاثة'] },
  { level_id: 4, type: 'audio', prompt: 'Dengarkan angka, lalu pilih artinya.', audio_text: 'سَبْعَةٌ', correct_text: 'Tujuh', answers: ['Enam', 'Tujuh', 'Delapan', 'Sembilan'] },

  // Level 5
  { level_id: 5, type: 'choice', prompt: 'أَحْمَرُ artinya...', prompt_ar: 'أَحْمَرُ', correct_text: 'Merah', answers: ['Putih', 'Merah', 'Hitam', 'Hijau'] },
  { level_id: 5, type: 'choice', prompt: 'أَزْرَقُ artinya...', prompt_ar: 'أَزْرَقُ', correct_text: 'Biru', answers: ['Kuning', 'Biru', 'Cokelat', 'Ungu'] },
  { level_id: 5, type: 'match', prompt: 'Cocokkan warna berikut.', correct_text: 'أَخْضَرُ=Hijau|أَصْفَرُ=Kuning|أَبْيَضُ=Putih', pairs: [['أَخْضَرُ','Hijau'], ['أَصْفَرُ','Kuning'], ['أَبْيَضُ','Putih']] },
  { level_id: 5, type: 'text', prompt: 'Terjemahkan ke Arab: hitam', correct_text: 'أَسْوَدُ', answers: ['أَسْوَدُ','اسود','أسود'] },
  { level_id: 5, type: 'drag', prompt: 'Pilih arti yang tepat untuk أَبْيَضُ.', correct_text: 'Putih', answers: ['Merah', 'Putih', 'Hijau', 'Biru'] },

  // Level 6
  { level_id: 6, type: 'choice', prompt: 'سَبُّورَةٌ artinya...', prompt_ar: 'سَبُّورَةٌ', correct_text: 'Papan tulis', answers: ['Papan tulis', 'Tas', 'Buku', 'Lemari'] },
  { level_id: 6, type: 'choice', prompt: 'كُرْسِيٌّ artinya...', prompt_ar: 'كُرْسِيٌّ', correct_text: 'Kursi', answers: ['Meja', 'Kursi', 'Pintu', 'Jendela'] },
  { level_id: 6, type: 'match', prompt: 'Cocokkan benda kelas.', correct_text: 'مَكْتَبٌ=Meja|حَقِيبَةٌ=Tas|نَافِذَةٌ=Jendela', pairs: [['مَكْتَبٌ','Meja'], ['حَقِيبَةٌ','Tas'], ['نَافِذَةٌ','Jendela']] },
  { level_id: 6, type: 'text', prompt: 'Terjemahkan ke Arab: meja', correct_text: 'مَكْتَبٌ', answers: ['مَكْتَبٌ','مكتب'] },
  { level_id: 6, type: 'audio', prompt: 'Dengarkan kata, lalu pilih artinya.', audio_text: 'حَقِيبَةٌ', correct_text: 'Tas', answers: ['Tas', 'Buku', 'Pensil', 'Papan'] },

  // Level 7
  { level_id: 7, type: 'choice', prompt: 'أَبٌ artinya...', prompt_ar: 'أَبٌ', correct_text: 'Ayah', answers: ['Ibu', 'Ayah', 'Kakak', 'Adik'] },
  { level_id: 7, type: 'choice', prompt: 'أُمٌّ artinya...', prompt_ar: 'أُمٌّ', correct_text: 'Ibu', answers: ['Ayah', 'Ibu', 'Paman', 'Bibi'] },
  { level_id: 7, type: 'match', prompt: 'Cocokkan keluarga.', correct_text: 'أَخٌ=Saudara laki-laki|أُخْتٌ=Saudara perempuan|جَدٌّ=Kakek', pairs: [['أَخٌ','Saudara laki-laki'], ['أُخْتٌ','Saudara perempuan'], ['جَدٌّ','Kakek']] },
  { level_id: 7, type: 'text', prompt: 'Terjemahkan ke Arab: ibu', correct_text: 'أُمٌّ', answers: ['أُمٌّ','ام','أم'] },
  { level_id: 7, type: 'arrange', prompt: 'Susun kalimat: Ini ayahku.', correct_text: 'هَذَا أَبِي', answers: ['هَذَا', 'أَبِي'] },

  // Level 8
  { level_id: 8, type: 'choice', prompt: 'مُعَلِّمٌ artinya...', prompt_ar: 'مُعَلِّمٌ', correct_text: 'Guru', answers: ['Dokter', 'Guru', 'Petani', 'Pedagang'] },
  { level_id: 8, type: 'choice', prompt: 'طَبِيبٌ artinya...', prompt_ar: 'طَبِيبٌ', correct_text: 'Dokter', answers: ['Dokter', 'Sopir', 'Tentara', 'Nelayan'] },
  { level_id: 8, type: 'match', prompt: 'Cocokkan profesi.', correct_text: 'فَلَّاحٌ=Petani|تَاجِرٌ=Pedagang|طَبَّاخٌ=Koki', pairs: [['فَلَّاحٌ','Petani'], ['تَاجِرٌ','Pedagang'], ['طَبَّاخٌ','Koki']] },
  { level_id: 8, type: 'text', prompt: 'Terjemahkan ke Arab: guru', correct_text: 'مُعَلِّمٌ', answers: ['مُعَلِّمٌ','معلم'] },
  { level_id: 8, type: 'audio', prompt: 'Dengarkan profesi, lalu pilih artinya.', audio_text: 'طَبِيبٌ', correct_text: 'Dokter', answers: ['Guru', 'Dokter', 'Petani', 'Penulis'] },

  // Level 9
  { level_id: 9, type: 'choice', prompt: 'Jumlah ismiyah biasanya diawali dengan...', correct_text: 'Isim', answers: ['Fi’il', 'Huruf jar', 'Isim', 'Kata tanya'] },
  { level_id: 9, type: 'choice', prompt: 'الْبَيْتُ كَبِيرٌ artinya...', prompt_ar: 'الْبَيْتُ كَبِيرٌ', correct_text: 'Rumah itu besar', answers: ['Rumah itu besar', 'Buku itu baru', 'Siswa itu rajin', 'Kelas itu bersih'] },
  { level_id: 9, type: 'arrange', prompt: 'Susun kalimat: Siswa itu rajin.', correct_text: 'الطَّالِبُ مُجْتَهِدٌ', answers: ['الطَّالِبُ', 'مُجْتَهِدٌ'] },
  { level_id: 9, type: 'text', prompt: 'Terjemahkan: Rumah itu besar', correct_text: 'الْبَيْتُ كَبِيرٌ', answers: ['الْبَيْتُ كَبِيرٌ','البيت كبير'] },
  { level_id: 9, type: 'drag', prompt: 'Pilih khabar yang tepat: الطَّالِبُ ...', correct_text: 'مُجْتَهِدٌ', answers: ['مُجْتَهِدٌ', 'يَكْتُبُ', 'فِي', 'إِلَى'] },

  // Level 10
  { level_id: 10, type: 'choice', prompt: "Jumlah fi'liyah biasanya diawali dengan...", correct_text: 'Fi’il', answers: ['Isim', 'Fi’il', 'Khabar', 'Sifat'] },
  { level_id: 10, type: 'choice', prompt: 'يَقْرَأُ أَحْمَدُ كِتَابًا artinya...', prompt_ar: 'يَقْرَأُ أَحْمَدُ كِتَابًا', correct_text: 'Ahmad membaca buku', answers: ['Ahmad membaca buku', 'Ahmad menulis surat', 'Fatimah membaca buku', 'Siswa makan roti'] },
  { level_id: 10, type: 'arrange', prompt: 'Susun kalimat: Fatimah menulis pelajaran.', correct_text: 'تَكْتُبُ فَاطِمَةُ الدَّرْسَ', answers: ['تَكْتُبُ', 'فَاطِمَةُ', 'الدَّرْسَ'] },
  { level_id: 10, type: 'text', prompt: 'Terjemahkan: Muhammad pergi ke sekolah', correct_text: 'يَذْهَبُ مُحَمَّدٌ إِلَى الْمَدْرَسَةِ', answers: ['يَذْهَبُ مُحَمَّدٌ إِلَى الْمَدْرَسَةِ','يذهب محمد إلى المدرسة'] },
  { level_id: 10, type: 'audio', prompt: 'Dengarkan kalimat, lalu pilih artinya.', audio_text: 'يَكْتُبُ الطَّالِبُ', correct_text: 'Siswa menulis', answers: ['Siswa membaca', 'Siswa menulis', 'Guru mengajar', 'Ayah bekerja'] },
];

const badges = [
  { code: 'first-step', title: 'Langkah Pertama', description: 'Menyelesaikan level pertama.', icon: '🌱', rule_type: 'level', rule_value: 1 },
  { code: 'xp-100', title: 'Pemburu XP', description: 'Mengumpulkan 100 XP.', icon: '⚡', rule_type: 'xp', rule_value: 100 },
  { code: 'streak-3', title: 'Rajin 3 Hari', description: 'Belajar 3 hari berturut-turut.', icon: '🔥', rule_type: 'streak', rule_value: 3 },
  { code: 'all-level', title: 'ArabLingo Champion', description: 'Menyelesaikan semua level.', icon: '🏆', rule_type: 'level', rule_value: 10 },
];

module.exports = { levels, lessons, questions, badges };
