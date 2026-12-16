// Database Kurikulum 30 Hari - Metode Suku Kata (SAS) Ringan & Menyenangkan
// Kompatibel penuh dengan app.js & voice-manager.js
window.MISI_30_HARI = [
  // ==========================================================
  // MINGGU 1: Huruf Vokal & Suku Kata Awal (B, C, D, G)
  // ==========================================================
  {
    hari: 1,
    judul: "Mengenal Huruf Vokal A, I, U",
    kategori: "Vokal Dasar",
    deskripsi: "Belajar bentuk, bunyi, dan menulis huruf A, I, dan U.",
    icon: "🍎",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "A",
        kapital: "a",
        bunyi: "A",
        gambar: "🍎",
        kata: "Apel",
        tips: "Ajak anak mengucapkan A sambil membuka mulut lebar seperti menggigit apel.",
        audioText: "Ini huruf A. A untuk Apel."
      },
      {
        tipe: "suara-gambar",
        huruf: "I",
        kapital: "i",
        bunyi: "I",
        gambar: "🐟",
        kata: "Ikan",
        tips: "Ajak anak tersenyum lebar saat mengucapkan huruf I.",
        audioText: "Ini huruf I. I untuk Ikan."
      },
      {
        tipe: "suara-gambar",
        huruf: "U",
        kapital: "u",
        bunyi: "U",
        gambar: "🍠",
        kata: "Ubi",
        tips: "Ajak anak memonyongkan bibir ke depan saat mengucapkan huruf U.",
        audioText: "Ini huruf U. U untuk Ubi."
      },
      { tipe: "tulis", huruf: "A", panduan: "Tarik garis miring kiri, miring kanan, lalu garis datar di tengah." },
      { tipe: "tulis", huruf: "I", panduan: "Tarik garis lurus dari atas ke bawah." },
      { tipe: "tebak", soal: "Mana gambar yang berawalan huruf A?", pilihan: ["🍎 Apel", "🐟 Ikan", "🍠 Ubi"], jawaban: 0 }
    ]
  },
  {
    hari: 2,
    judul: "Mengenal Huruf Vokal E dan O",
    kategori: "Vokal Dasar",
    deskripsi: "Melengkapi huruf vokal dengan E dan O.",
    icon: "🔥",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "E",
        kapital: "e",
        bunyi: "E",
        gambar: "🪣",
        kata: "Ember",
        tips: "Ucapkan E dengan jelas seperti pada kata Ember.",
        audioText: "Ini huruf E. E untuk Ember."
      },
      {
        tipe: "suara-gambar",
        huruf: "O",
        kapital: "o",
        bunyi: "O",
        gambar: "🔥",
        kata: "Obor",
        tips: "Bentuk mulut bulat seperti huruf O saat mengucapkannya.",
        audioText: "Ini huruf O. O untuk Obor."
      },
      { tipe: "tulis", huruf: "E", panduan: "Buat garis lurus ke bawah, lalu beri 3 garis pendek ke kanan." },
      { tipe: "tulis", huruf: "O", panduan: "Buat lingkaran bulat seperti telur atau donat." },
      { tipe: "tebak", soal: "Gambar manakah yang berawalan huruf O?", pilihan: ["🪣 Ember", "🔥 Obor", "🍎 Apel"], jawaban: 1 }
    ]
  },
  {
    hari: 3,
    judul: "Huruf B & Suku Kata BA, BI, BU",
    kategori: "Suku Kata",
    deskripsi: "Mengenal huruf B dan menggabungkannya menjadi BA, BI, BU.",
    icon: "🎈",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "B",
        kapital: "b",
        bunyi: "B",
        gambar: "🎈",
        kata: "Balon",
        tips: "Tunjukkan dua perut bulat pada huruf B besar.",
        audioText: "Ini huruf B. B untuk Balon."
      },
      {
        tipe: "blending",
        potongan: ["B", "A"],
        bunyiPotongan: ["B", "A"],
        hasil: "BA",
        gambar: "🧱",
        kataContoh: "BATA",
        audioHasil: "B, A, dibaca BA! Contohnya BATA."
      },
      {
        tipe: "blending",
        potongan: ["B", "I"],
        bunyiPotongan: ["B", "I"],
        hasil: "BI",
        gambar: "🟦",
        kataContoh: "BIRU",
        audioHasil: "B, I, dibaca BI! Contohnya BIRU."
      },
      {
        tipe: "blending",
        potongan: ["B", "U"],
        bunyiPotongan: ["B", "U"],
        hasil: "BU",
        gambar: "📚",
        kataContoh: "BUKU",
        audioHasil: "B, U, dibaca BU! Contohnya BUKU."
      },
      { tipe: "tulis", huruf: "B", panduan: "Garis tegak ke bawah, lalu beri dua perut melengkung ke kanan." },
      { tipe: "tebak", soal: "Huruf B bertemu U dibaca apa?", pilihan: ["BA", "BI", "BU"], jawaban: 2 }
    ]
  },
  {
    hari: 4,
    judul: "Huruf C & Suku Kata CA, CI, CU",
    kategori: "Suku Kata",
    deskripsi: "Mengenal huruf C dan suku kata CA, CI, CU.",
    icon: "🌶️",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "C",
        kapital: "c",
        bunyi: "C",
        gambar: "🌶️",
        kata: "Cabe",
        tips: "Huruf C bentuknya seperti bulan sabit yang terbuka ke kanan.",
        audioText: "Ini huruf C. C untuk Cabe."
      },
      {
        tipe: "blending",
        potongan: ["C", "A"],
        bunyiPotongan: ["C", "A"],
        hasil: "CA",
        gambar: "🌶️",
        kataContoh: "CABE",
        audioHasil: "C, A, dibaca CA! Contohnya CABE."
      },
      {
        tipe: "blending",
        potongan: ["C", "I"],
        bunyiPotongan: ["C", "I"],
        hasil: "CI",
        gambar: "💍",
        kataContoh: "CINCIN",
        audioHasil: "C, I, dibaca CI! Contohnya CINCIN."
      },
      {
        tipe: "blending",
        potongan: ["C", "U"],
        bunyiPotongan: ["C", "U"],
        hasil: "CU",
        gambar: "🧼",
        kataContoh: "CUCI",
        audioHasil: "C, U, dibaca CU! Contohnya CUCI."
      },
      { tipe: "tulis", huruf: "C", panduan: "Buat lengkungan setengah lingkaran terbuka ke arah kanan." },
      { tipe: "tebak", soal: "Suku kata pertama dari kata 🌶️ CABE adalah...", pilihan: ["CI", "CA", "CU"], jawaban: 1 }
    ]
  },
  {
    hari: 5,
    judul: "Huruf D & Suku Kata DA, DI, DU",
    kategori: "Suku Kata",
    deskripsi: "Mengenal huruf D dan suku kata DA, DI, DU.",
    icon: "🎲",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "D",
        kapital: "d",
        bunyi: "D",
        gambar: "🎲",
        kata: "Dadu",
        tips: "Huruf D punya satu perut besar melengkung ke kanan.",
        audioText: "Ini huruf D. D untuk Dadu."
      },
      {
        tipe: "blending",
        potongan: ["D", "A"],
        bunyiPotongan: ["D", "A"],
        hasil: "DA",
        gambar: "🎲",
        kataContoh: "DADU",
        audioHasil: "D, A, dibaca DA! Contohnya DADU."
      },
      {
        tipe: "blending",
        potongan: ["D", "I"],
        bunyiPotongan: ["D", "I"],
        hasil: "DI",
        gambar: "🦕",
        kataContoh: "DINO",
        audioHasil: "D, I, dibaca DI! Contohnya DINO."
      },
      {
        tipe: "blending",
        potongan: ["D", "U"],
        bunyiPotongan: ["D", "U"],
        hasil: "DU",
        gambar: "🌵",
        kataContoh: "DURI",
        audioHasil: "D, U, dibaca DU! Contohnya DURI."
      },
      { tipe: "tulis", huruf: "D", panduan: "Garis lurus ke bawah, lalu beri satu perut besar ke kanan." },
      { tipe: "tebak", soal: "D bertemu I dibaca...", pilihan: ["DA", "DI", "DU"], jawaban: 1 }
    ]
  },
  {
    hari: 6,
    judul: "Huruf G & Suku Kata GA, GI, GU",
    kategori: "Suku Kata",
    deskripsi: "Mengenal huruf G dan suku kata GA, GI, GU.",
    icon: "🐘",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "G",
        kapital: "g",
        bunyi: "G",
        gambar: "🐘",
        kata: "Gajah",
        tips: "Huruf G mirip huruf C yang diberi garis kecil masuk di tengah.",
        audioText: "Ini huruf G. G untuk Gajah."
      },
      {
        tipe: "blending",
        potongan: ["G", "A"],
        bunyiPotongan: ["G", "A"],
        hasil: "GA",
        gambar: "🐘",
        kataContoh: "GAJAH",
        audioHasil: "G, A, dibaca GA! Contohnya GAJAH."
      },
      {
        tipe: "blending",
        potongan: ["G", "I"],
        bunyiPotongan: ["G", "I"],
        hasil: "GI",
        gambar: "🦷",
        kataContoh: "GIGI",
        audioHasil: "G, I, dibaca GI! Contohnya GIGI."
      },
      {
        tipe: "blending",
        potongan: ["G", "U"],
        bunyiPotongan: ["G", "U"],
        hasil: "GU",
        gambar: "🍬",
        kataContoh: "GULA",
        audioHasil: "G, U, dibaca GU! Contohnya GULA."
      },
      { tipe: "tulis", huruf: "G", panduan: "Buat lengkung seperti C, lalu beri garis kecil masuk ke dalam." },
      { tipe: "tebak", soal: "Kata 🦷 GIGI diawali suku kata...", pilihan: ["GA", "GI", "GU"], jawaban: 1 }
    ]
  },
  {
    hari: 7,
    judul: "Evaluasi Minggu 1: Rangkai Kata Dasar",
    kategori: "Review & Tantangan",
    deskripsi: "Merangkai suku kata menjadi kata: BA-CA, DA-DU, BU-DI.",
    icon: "🏆",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["BA", "CA"],
        bunyiPotongan: ["BA", "CA"],
        hasil: "BACA",
        gambar: "📖",
        kataContoh: "BACA BUKU",
        audioHasil: "BA, CA, dibaca BACA! Contohnya BACA BUKU."
      },
      {
        tipe: "blending",
        potongan: ["DA", "DU"],
        bunyiPotongan: ["DA", "DU"],
        hasil: "DADU",
        gambar: "🎲",
        kataContoh: "MAIN DADU",
        audioHasil: "DA, DU, dibaca DADU! Contohnya MAIN DADU."
      },
      {
        tipe: "blending",
        potongan: ["BU", "DI"],
        bunyiPotongan: ["BU", "DI"],
        hasil: "BUDI",
        gambar: "👦",
        kataContoh: "NAMA BUDI",
        audioHasil: "BU, DI, dibaca BUDI! Contohnya NAMA BUDI."
      },
      { tipe: "tulis", huruf: "BACA", panduan: "Tulis kata BACA dengan rapi di papan." },
      { tipe: "tebak", soal: "BA ditambah CA dibaca apa?", pilihan: ["BAJU", "BACA", "BATU"], jawaban: 1 }
    ]
  },

  // ==========================================================
  // MINGGU 2: Konsonan Tengah (H, J, K, L, M, N)
  // ==========================================================
  {
    hari: 8,
    judul: "Huruf H & Suku Kata HA, HI, HU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf H dan suku kata HA, HI, HU.",
    icon: "🐅",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "H",
        kapital: "h",
        bunyi: "H",
        gambar: "🐅",
        kata: "Harimau",
        tips: "Huruf H berbentuk seperti tangga dengan dua tiang dan satu jembatan.",
        audioText: "Ini huruf H. H untuk Harimau."
      },
      {
        tipe: "blending",
        potongan: ["H", "A"],
        bunyiPotongan: ["H", "A"],
        hasil: "HA",
        gambar: "☀️",
        kataContoh: "HARI",
        audioHasil: "H, A, dibaca HA! Contohnya HARI."
      },
      {
        tipe: "blending",
        potongan: ["H", "I"],
        bunyiPotongan: ["H", "I"],
        hasil: "HI",
        gambar: "🦈",
        kataContoh: "HIU",
        audioHasil: "H, I, dibaca HI! Contohnya HIU."
      },
      {
        tipe: "blending",
        potongan: ["H", "U"],
        bunyiPotongan: ["H", "U"],
        hasil: "HU",
        gambar: "🌧️",
        kataContoh: "HUJAN",
        audioHasil: "H, U, dibaca HU! Contohnya HUJAN."
      },
      { tipe: "tulis", huruf: "H", panduan: "Buat dua garis tegak, lalu hubungkan di tengah." },
      { tipe: "tebak", soal: "Hewan 🦈 HIU diawali suku kata...", pilihan: ["HA", "HI", "HU"], jawaban: 1 }
    ]
  },
  {
    hari: 9,
    judul: "Huruf J & Suku Kata JA, JI, JU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf J dan suku kata JA, JI, JU.",
    icon: "⏰",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "J",
        kapital: "j",
        bunyi: "J",
        gambar: "⏰",
        kata: "Jam",
        tips: "Huruf J bentuknya seperti gagang payung terbalik.",
        audioText: "Ini huruf J. J untuk Jam."
      },
      {
        tipe: "blending",
        potongan: ["J", "A"],
        bunyiPotongan: ["J", "A"],
        hasil: "JA",
        gambar: "🖐️",
        kataContoh: "JARI",
        audioHasil: "J, A, dibaca JA! Contohnya JARI."
      },
      {
        tipe: "blending",
        potongan: ["J", "I"],
        bunyiPotongan: ["J", "I"],
        hasil: "JI",
        gambar: "🦒",
        kataContoh: "JERAPAH",
        audioHasil: "J, I, dibaca JI!"
      },
      {
        tipe: "blending",
        potongan: ["J", "U"],
        bunyiPotongan: ["J", "U"],
        hasil: "JU",
        gambar: "🏆",
        kataContoh: "JUARA",
        audioHasil: "J, U, dibaca JU! Contohnya JUARA."
      },
      { tipe: "tulis", huruf: "J", panduan: "Garis lurus ke bawah lalu lengkungkan ke kiri bawah." },
      { tipe: "tebak", soal: "JA ditambah RI dibaca...", pilihan: ["🖐️ JARI", "⏰ JAM", "🏆 JUARA"], jawaban: 0 }
    ]
  },
  {
    hari: 10,
    judul: "Huruf K & Suku Kata KA, KI, KU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf K dan suku kata KA, KI, KU.",
    icon: "🐈",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "K",
        kapital: "k",
        bunyi: "K",
        gambar: "🐈",
        kata: "Kucing",
        tips: "Satu tiang tegak ditambah dua garis miring ke kanan.",
        audioText: "Ini huruf K. K untuk Kucing."
      },
      {
        tipe: "blending",
        potongan: ["K", "A"],
        bunyiPotongan: ["K", "A"],
        hasil: "KA",
        gambar: "👣",
        kataContoh: "KAKI",
        audioHasil: "K, A, dibaca KA! Contohnya KAKI."
      },
      {
        tipe: "blending",
        potongan: ["K", "I"],
        bunyiPotongan: ["K", "I"],
        hasil: "KI",
        gambar: "🥝",
        kataContoh: "KIWI",
        audioHasil: "K, I, dibaca KI! Contohnya KIWI."
      },
      {
        tipe: "blending",
        potongan: ["K", "U"],
        bunyiPotongan: ["K", "U"],
        hasil: "KU",
        gambar: "🐎",
        kataContoh: "KUDA",
        audioHasil: "K, U, dibaca KU! Contohnya KUDA."
      },
      { tipe: "tulis", huruf: "K", panduan: "Garis tegak, lalu tarik dua garis miring dari kanan atas dan bawah." },
      { tipe: "tebak", soal: "Huruf K bertemu U dibaca...", pilihan: ["KA", "KI", "KU"], jawaban: 2 }
    ]
  },
  {
    hari: 11,
    judul: "Huruf L & Suku Kata LA, LI, LU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf L dan suku kata LA, LI, LU.",
    icon: "🍋",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "L",
        kapital: "l",
        bunyi: "L",
        gambar: "🍋",
        kata: "Lemon",
        tips: "Huruf L sangat mudah: garis turun lalu belok ke kanan.",
        audioText: "Ini huruf L. L untuk Lemon."
      },
      {
        tipe: "blending",
        potongan: ["L", "A"],
        bunyiPotongan: ["L", "A"],
        hasil: "LA",
        gambar: "🎃",
        kataContoh: "LABU",
        audioHasil: "L, A, dibaca LA! Contohnya LABU."
      },
      {
        tipe: "blending",
        potongan: ["L", "I"],
        bunyiPotongan: ["L", "I"],
        hasil: "LI",
        gambar: "🕯️",
        kataContoh: "LILIN",
        audioHasil: "L, I, dibaca LI! Contohnya LILIN."
      },
      {
        tipe: "blending",
        potongan: ["L", "U"],
        bunyiPotongan: ["L", "U"],
        hasil: "LU",
        gambar: "😄",
        kataContoh: "LUCU",
        audioHasil: "L, U, dibaca LU! Contohnya LUCU."
      },
      { tipe: "tulis", huruf: "L", panduan: "Tarik garis tegak ke bawah, lalu belok lurus ke kanan." },
      { tipe: "tebak", soal: "Kata 🕯️ LILIN dimulai dengan suku kata...", pilihan: ["LA", "LI", "LU"], jawaban: 1 }
    ]
  },
  {
    hari: 12,
    judul: "Huruf M & Suku Kata MA, MI, MU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf M dan suku kata MA, MI, MU.",
    icon: "👁️",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "M",
        kapital: "m",
        bunyi: "M",
        gambar: "👁️",
        kata: "Mata",
        tips: "Huruf M punya dua puncak seperti dua gunung.",
        audioText: "Ini huruf M. M untuk Mata."
      },
      {
        tipe: "blending",
        potongan: ["M", "A"],
        bunyiPotongan: ["M", "A"],
        hasil: "MA",
        gambar: "👁️",
        kataContoh: "MATA",
        audioHasil: "M, A, dibaca MA! Contohnya MATA."
      },
      {
        tipe: "blending",
        potongan: ["M", "I"],
        bunyiPotongan: ["M", "I"],
        hasil: "MI",
        gambar: "🥛",
        kataContoh: "MINUM",
        audioHasil: "M, I, dibaca MI! Contohnya MINUM."
      },
      {
        tipe: "blending",
        potongan: ["M", "U"],
        bunyiPotongan: ["M", "U"],
        hasil: "MU",
        gambar: "👄",
        kataContoh: "MULUT",
        audioHasil: "M, U, dibaca MU! Contohnya MULUT."
      },
      { tipe: "tulis", huruf: "M", panduan: "Tarik garis naik, miring turun, miring naik, lalu turun lagi." },
      { tipe: "tebak", soal: "MA bertemu TA dibaca...", pilihan: ["👩 MAMA", "👁️ MATA", "🍯 MADU"], jawaban: 1 }
    ]
  },
  {
    hari: 13,
    judul: "Huruf N & Suku Kata NA, NI, NU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf N dan suku kata NA, NI, NU.",
    icon: "🍍",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "N",
        kapital: "n",
        bunyi: "N",
        gambar: "🍍",
        kata: "Nanas",
        tips: "Huruf N punya dua tiang yang dihubungkan garis miring.",
        audioText: "Ini huruf N. N untuk Nanas."
      },
      {
        tipe: "blending",
        potongan: ["N", "A"],
        bunyiPotongan: ["N", "A"],
        hasil: "NA",
        gambar: "🍚",
        kataContoh: "NASI",
        audioHasil: "N, A, dibaca NA! Contohnya NASI."
      },
      {
        tipe: "blending",
        potongan: ["N", "I"],
        bunyiPotongan: ["N", "I"],
        hasil: "NI",
        gambar: "🐟",
        kataContoh: "NILA",
        audioHasil: "N, I, dibaca NI! Contohnya NILA."
      },
      {
        tipe: "blending",
        potongan: ["N", "U"],
        bunyiPotongan: ["N", "U"],
        hasil: "NU",
        gambar: "🏝️",
        kataContoh: "NUSA",
        audioHasil: "N, U, dibaca NU! Contohnya NUSA."
      },
      { tipe: "tulis", huruf: "N", panduan: "Tarik garis naik, miring turun ke kanan, lalu naik lagi ke atas." },
      { tipe: "tebak", soal: "NA bertemu SI dibaca...", pilihan: ["🍚 NASI", "👧 NANI", "🐉 NAGA"], jawaban: 0 }
    ]
  },
  {
    hari: 14,
    judul: "Evaluasi Minggu 2: Kata 2 Suku Kata",
    kategori: "Review & Tantangan",
    deskripsi: "Merangkai kata-kata dari Minggu 2: KA-KI, MA-TA, NA-SI.",
    icon: "🌟",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["KA", "KI"],
        bunyiPotongan: ["KA", "KI"],
        hasil: "KAKI",
        gambar: "👣",
        kataContoh: "KAKI SAYA",
        audioHasil: "KA, KI, dibaca KAKI! Contohnya KAKI SAYA."
      },
      {
        tipe: "blending",
        potongan: ["MA", "TA"],
        bunyiPotongan: ["MA", "TA"],
        hasil: "MATA",
        gambar: "👁️",
        kataContoh: "MATA SAYA",
        audioHasil: "MA, TA, dibaca MATA! Contohnya MATA SAYA."
      },
      {
        tipe: "blending",
        potongan: ["NA", "SI"],
        bunyiPotongan: ["NA", "SI"],
        hasil: "NASI",
        gambar: "🍚",
        kataContoh: "MAKAN NASI",
        audioHasil: "NA, SI, dibaca NASI! Contohnya MAKAN NASI."
      },
      { tipe: "tulis", huruf: "MATA", panduan: "Tulis kata MATA dengan rapi." },
      { tipe: "tebak", soal: "Manakah tulisan kata 🍚 NASI yang benar?", pilihan: ["NASI", "NISA", "SANI"], jawaban: 0 }
    ]
  },

  // ==========================================================
  // MINGGU 3: Konsonan Akhir (P, R, S, T, W, Y) & Kalimat Pendek
  // ==========================================================
  {
    hari: 15,
    judul: "Huruf P & Suku Kata PA, PI, PU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf P dan suku kata PA, PI, PU.",
    icon: "🍌",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "P",
        kapital: "p",
        bunyi: "P",
        gambar: "🍌",
        kata: "Pisang",
        tips: "Huruf P seperti bendera dengan satu perut bulat di atas.",
        audioText: "Ini huruf P. P untuk Pisang."
      },
      {
        tipe: "blending",
        potongan: ["P", "A"],
        bunyiPotongan: ["P", "A"],
        hasil: "PA",
        gambar: "🌾",
        kataContoh: "PADI",
        audioHasil: "P, A, dibaca PA! Contohnya PADI."
      },
      {
        tipe: "blending",
        potongan: ["P", "I"],
        bunyiPotongan: ["P", "I"],
        hasil: "PI",
        gambar: "🎀",
        kataContoh: "PITA",
        audioHasil: "P, I, dibaca PI! Contohnya PITA."
      },
      {
        tipe: "blending",
        potongan: ["P", "U"],
        bunyiPotongan: ["P", "U"],
        hasil: "PU",
        gambar: "🏝️",
        kataContoh: "PULAU",
        audioHasil: "P, U, dibaca PU! Contohnya PULAU."
      },
      { tipe: "tulis", huruf: "P", panduan: "Garis tegak, lalu beri kepala melengkung di bagian atas kanan." },
      { tipe: "tebak", soal: "Benda 🎀 PITA diawali suku kata...", pilihan: ["PA", "PI", "PU"], jawaban: 1 }
    ]
  },
  {
    hari: 16,
    judul: "Huruf R & Suku Kata RA, RI, RU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf R dan suku kata RA, RI, RU.",
    icon: "🏠",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "R",
        kapital: "r",
        bunyi: "R",
        gambar: "🏠",
        kata: "Rumah",
        tips: "Huruf R mirip huruf P yang diberi satu kaki miring ke kanan bawah.",
        audioText: "Ini huruf R. R untuk Rumah."
      },
      {
        tipe: "blending",
        potongan: ["R", "A"],
        bunyiPotongan: ["R", "A"],
        hasil: "RA",
        gambar: "👑",
        kataContoh: "RAJA",
        audioHasil: "R, A, dibaca RA! Contohnya RAJA."
      },
      {
        tipe: "blending",
        potongan: ["R", "O"],
        bunyiPotongan: ["R", "O"],
        hasil: "RO",
        gambar: "🍞",
        kataContoh: "ROTI",
        audioHasil: "R, O, dibaca RO! Contohnya ROTI."
      },
      {
        tipe: "blending",
        potongan: ["R", "U"],
        bunyiPotongan: ["R", "U"],
        hasil: "RU",
        gambar: "🦌",
        kataContoh: "RUSA",
        audioHasil: "R, U, dibaca RU! Contohnya RUSA."
      },
      { tipe: "tulis", huruf: "R", panduan: "Buat huruf P, lalu beri kaki miring ke kanan bawah." },
      { tipe: "tebak", soal: "RO ditambah TI dibaca...", pilihan: ["🦌 RUSA", "🍞 ROTI", "🏠 RUMAH"], jawaban: 1 }
    ]
  },
  {
    hari: 17,
    judul: "Huruf S & Suku Kata SA, SI, SU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf S dan suku kata SA, SI, SU.",
    icon: "🐮",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "S",
        kapital: "s",
        bunyi: "S",
        gambar: "🐮",
        kata: "Sapi",
        tips: "Huruf S meliuk seperti jalan berkelok atau ular.",
        audioText: "Ini huruf S. S untuk Sapi."
      },
      {
        tipe: "blending",
        potongan: ["S", "A"],
        bunyiPotongan: ["S", "A"],
        hasil: "SA",
        gambar: "🐮",
        kataContoh: "SAPI",
        audioHasil: "S, A, dibaca SA! Contohnya SAPI."
      },
      {
        tipe: "blending",
        potongan: ["S", "I"],
        bunyiPotongan: ["S", "I"],
        hasil: "SI",
        gambar: "🦁",
        kataContoh: "SINGA",
        audioHasil: "S, I, dibaca SI! Contohnya SINGA."
      },
      {
        tipe: "blending",
        potongan: ["S", "U"],
        bunyiPotongan: ["S", "U"],
        hasil: "SU",
        gambar: "🥛",
        kataContoh: "SUSU",
        audioHasil: "S, U, dibaca SU! Contohnya SUSU."
      },
      { tipe: "tulis", huruf: "S", panduan: "Buat lekukan meliuk seperti ular dari atas ke bawah." },
      { tipe: "tebak", soal: "SU ditambah SU dibaca...", pilihan: ["🐮 SAPI", "🥛 SUSU", "🍲 SOTO"], jawaban: 1 }
    ]
  },
  {
    hari: 18,
    judul: "Huruf T & Suku Kata TA, TI, TO",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf T dan suku kata TA, TI, TO.",
    icon: "🥚",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "T",
        kapital: "t",
        bunyi: "T",
        gambar: "🥚",
        kata: "Telur",
        tips: "Huruf T seperti payung datar di atas satu tiang lurus.",
        audioText: "Ini huruf T. T untuk Telur."
      },
      {
        tipe: "blending",
        potongan: ["T", "A"],
        bunyiPotongan: ["T", "A"],
        hasil: "TA",
        gambar: "🪢",
        kataContoh: "TALI",
        audioHasil: "T, A, dibaca TA! Contohnya TALI."
      },
      {
        tipe: "blending",
        potongan: ["T", "I"],
        bunyiPotongan: ["T", "I"],
        hasil: "TI",
        gambar: "3️⃣",
        kataContoh: "TIGA",
        audioHasil: "T, I, dibaca TI! Contohnya TIGA."
      },
      {
        tipe: "blending",
        potongan: ["T", "O"],
        bunyiPotongan: ["T", "O"],
        hasil: "TO",
        gambar: "🤠",
        kataContoh: "TOPI",
        audioHasil: "T, O, dibaca TO! Contohnya TOPI."
      },
      { tipe: "tulis", huruf: "T", panduan: "Garis mendatar di atas, lalu garis tegak ke bawah dari tengahnya." },
      { tipe: "tebak", soal: "TO ditambah PI dibaca...", pilihan: ["🤠 TOPI", "🪢 TALI", "3️⃣ TIGA"], jawaban: 0 }
    ]
  },
  {
    hari: 19,
    judul: "Huruf W & Suku Kata WA, WI, WU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf W dan suku kata WA, WI, WU.",
    icon: "🥕",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "W",
        kapital: "w",
        bunyi: "W",
        gambar: "🥕",
        kata: "Wortel",
        tips: "Huruf W bentuknya seperti huruf M yang dibalik.",
        audioText: "Ini huruf W. W untuk Wortel."
      },
      {
        tipe: "blending",
        potongan: ["W", "A"],
        bunyiPotongan: ["W", "A"],
        hasil: "WA",
        gambar: "👩",
        kataContoh: "WANITA",
        audioHasil: "W, A, dibaca WA! Contohnya WANITA."
      },
      {
        tipe: "blending",
        potongan: ["W", "I"],
        bunyiPotongan: ["W", "I"],
        hasil: "WI",
        gambar: "👧",
        kataContoh: "WIDYA",
        audioHasil: "W, I, dibaca WI! Contohnya WIDYA."
      },
      {
        tipe: "blending",
        potongan: ["W", "O"],
        bunyiPotongan: ["W", "O"],
        hasil: "WO",
        gambar: "🥕",
        kataContoh: "WORTEL",
        audioHasil: "W, O, dibaca WO! Contohnya WORTEL."
      },
      { tipe: "tulis", huruf: "W", panduan: "Tarik garis turun, naik, turun, lalu naik seperti M terbalik." },
      { tipe: "tebak", soal: "Sayuran berwarna oranye adalah...", pilihan: ["🥕 WORTEL", "🍉 SEMANGKA", "🍍 NANAS"], jawaban: 0 }
    ]
  },
  {
    hari: 20,
    judul: "Huruf Y & Suku Kata YA, YI, YU",
    kategori: "Suku Kata",
    deskripsi: "Belajar huruf Y dan suku kata YA, YI, YU.",
    icon: "🍦",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "Y",
        kapital: "y",
        bunyi: "Y",
        gambar: "🍦",
        kata: "Yoghurt",
        tips: "Huruf Y seperti ketapel atau ranting pohon bercabang dua.",
        audioText: "Ini huruf Y. Y untuk Yoghurt."
      },
      {
        tipe: "blending",
        potongan: ["Y", "A"],
        bunyiPotongan: ["Y", "A"],
        hasil: "YA",
        gambar: "🙋",
        kataContoh: "SAYA",
        audioHasil: "Y, A, dibaca YA! Contohnya SAYA."
      },
      {
        tipe: "blending",
        potongan: ["Y", "O"],
        bunyiPotongan: ["Y", "O"],
        hasil: "YO",
        gambar: "🪀",
        kataContoh: "YOYO",
        audioHasil: "Y, O, dibaca YO! Contohnya YOYO."
      },
      {
        tipe: "blending",
        potongan: ["Y", "U"],
        bunyiPotongan: ["Y", "U"],
        hasil: "YU",
        gambar: "🪵",
        kataContoh: "KAYU",
        audioHasil: "Y, U, dibaca YU! Contohnya KAYU."
      },
      { tipe: "tulis", huruf: "Y", panduan: "Dua garis miring bertemu di tengah, lalu tarik garis tegak ke bawah." },
      { tipe: "tebak", soal: "SA ditambah YA dibaca...", pilihan: ["🙋 SAYA", "🪀 YOYO", "🪵 KAYU"], jawaban: 0 }
    ]
  },
  {
    hari: 21,
    judul: "Evaluasi Minggu 3: Kalimat Pendek",
    kategori: "Review & Tantangan",
    deskripsi: "Membaca dan menulis kalimat sederhana: INI SAPI, SAPI MAKAN.",
    icon: "📖",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["INI", "SAPI"],
        bunyiPotongan: ["INI", "SAPI"],
        hasil: "INI SAPI",
        gambar: "🐮",
        kataContoh: "INI SAPI",
        audioHasil: "INI SAPI."
      },
      {
        tipe: "blending",
        potongan: ["SAPI", "MAKAN"],
        bunyiPotongan: ["SAPI", "MAKAN"],
        hasil: "SAPI MAKAN",
        gambar: "🌾",
        kataContoh: "SAPI MAKAN RUMPUT",
        audioHasil: "SAPI MAKAN."
      },
      {
        tipe: "blending",
        potongan: ["MINUM", "SUSU"],
        bunyiPotongan: ["MINUM", "SUSU"],
        hasil: "MINUM SUSU",
        gambar: "🥛",
        kataContoh: "SUSU SEHAT",
        audioHasil: "MINUM SUSU."
      },
      { tipe: "tulis", huruf: "INI SAPI", panduan: "Tulis kalimat INI SAPI dengan rapi." },
      { tipe: "tebak", soal: "Kalimat 'INI BUKU BUDI' menceritakan tentang apa?", pilihan: ["📚 BUKU", "🐮 SAPI", "🎲 DADU"], jawaban: 0 }
    ]
  },

  // ==========================================================
  // MINGGU 4: Kata Tertutup, NG/NY, Kalimat Lancar & Wisuda
  // ==========================================================
  {
    hari: 22,
    judul: "Kata Berakhiran M, N, R",
    kategori: "Kata Tertutup",
    deskripsi: "Membaca kata berakhiran konsonan: MAKAN, MINUM, TIDUR.",
    icon: "🍚",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["MA", "KAN"],
        bunyiPotongan: ["MA", "KAN"],
        hasil: "MAKAN",
        gambar: "🍚",
        kataContoh: "MAKAN NASI",
        audioHasil: "MA, KAN, dibaca MAKAN! Makan nasi."
      },
      {
        tipe: "blending",
        potongan: ["MI", "NUM"],
        bunyiPotongan: ["MI", "NUM"],
        hasil: "MINUM",
        gambar: "🥛",
        kataContoh: "MINUM AIR",
        audioHasil: "MI, NUM, dibaca MINUM! Minum air."
      },
      {
        tipe: "blending",
        potongan: ["TI", "DUR"],
        bunyiPotongan: ["TI", "DUR"],
        hasil: "TIDUR",
        gambar: "🛌",
        kataContoh: "TIDUR LELAP",
        audioHasil: "TI, DUR, dibaca TIDUR! Tidur lelap."
      },
      { tipe: "tulis", huruf: "MAKAN", panduan: "Tulis kata MAKAN." },
      { tipe: "tebak", soal: "Kata yang berakhiran huruf R adalah...", pilihan: ["🍚 MAKAN", "🛌 TIDUR", "🥛 MINUM"], jawaban: 1 }
    ]
  },
  {
    hari: 23,
    judul: "Kata Berakhiran S, T, K",
    kategori: "Kata Tertutup",
    deskripsi: "Membaca kata berakhiran S, T, K: BUS, BEBEK, KULIT.",
    icon: "🚌",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "BUS",
        bunyi: "Bus",
        gambar: "🚌",
        kata: "Bus Sekolah",
        tips: "Ajak anak membaca satu tarikan napas: BUS.",
        audioText: "Ini kata BUS. Bus Sekolah."
      },
      {
        tipe: "blending",
        potongan: ["BE", "BEK"],
        bunyiPotongan: ["BE", "BEK"],
        hasil: "BEBEK",
        gambar: "🦆",
        kataContoh: "BEBEK BERENANG",
        audioHasil: "BE, BEK, dibaca BEBEK! Bebek berenang."
      },
      {
        tipe: "blending",
        potongan: ["KU", "LIT"],
        bunyiPotongan: ["KU", "LIT"],
        hasil: "KULIT",
        gambar: "🖐️",
        kataContoh: "KULIT TANGAN",
        audioHasil: "KU, LIT, dibaca KULIT! Kulit tangan."
      },
      { tipe: "tulis", huruf: "BEBEK", panduan: "Tulis kata BEBEK." },
      { tipe: "tebak", soal: "Hewan yang bersuara kwek-kwek adalah...", pilihan: ["🐔 AYAM", "🦆 BEBEK", "🐦 BURUNG"], jawaban: 1 }
    ]
  },
  {
    hari: 24,
    judul: "Mengenal Bunyi NG (Bunga, Burung)",
    kategori: "Suku Kata NG",
    deskripsi: "Membaca kata dengan bunyi NG: BUNGA, BURUNG, PISANG.",
    icon: "🌸",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "NG",
        kapital: "ng",
        bunyi: "NG",
        gambar: "🌸",
        kata: "Bunga",
        tips: "Huruf N dan G yang bergandengan dibaca sengau NG.",
        audioText: "Huruf N dan G dibaca sengau NG, seperti pada kata Bunga."
      },
      {
        tipe: "blending",
        potongan: ["BU", "NGA"],
        bunyiPotongan: ["BU", "NGA"],
        hasil: "BUNGA",
        gambar: "🌹",
        kataContoh: "BUNGA MAWAR",
        audioHasil: "BU, NGA, dibaca BUNGA! Bunga mawar."
      },
      {
        tipe: "blending",
        potongan: ["BU", "RUNG"],
        bunyiPotongan: ["BU", "RUNG"],
        hasil: "BURUNG",
        gambar: "🐦",
        kataContoh: "BURUNG TERBANG",
        audioHasil: "BU, RUNG, dibaca BURUNG! Burung terbang."
      },
      {
        tipe: "blending",
        potongan: ["PI", "SANG"],
        bunyiPotongan: ["PI", "SANG"],
        hasil: "PISANG",
        gambar: "🍌",
        kataContoh: "PISANG MANIS",
        audioHasil: "PI, SANG, dibaca PISANG! Pisang manis."
      },
      { tipe: "tulis", huruf: "BUNGA", panduan: "Tulis kata BUNGA." },
      { tipe: "tebak", soal: "Buah kuning yang manis adalah PISA...", pilihan: ["NG", "NY", "NA"], jawaban: 0 }
    ]
  },
  {
    hari: 25,
    judul: "Mengenal Bunyi NY (Nyanyi, Nyamuk)",
    kategori: "Suku Kata NY",
    deskripsi: "Membaca kata dengan bunyi NY: NYANYI, NYAMUK.",
    icon: "🎵",
    aktivitas: [
      {
        tipe: "suara-gambar",
        huruf: "NY",
        kapital: "ny",
        bunyi: "NY",
        gambar: "🦟",
        kata: "Nyamuk",
        tips: "Huruf N dan Y yang bergandengan dibaca NY seperti pada Nyanyi.",
        audioText: "Huruf N dan Y dibaca NY, seperti pada kata Nyamuk."
      },
      {
        tipe: "blending",
        potongan: ["NYA", "NYI"],
        bunyiPotongan: ["NYA", "NYI"],
        hasil: "NYANYI",
        gambar: "🎵",
        kataContoh: "NYANYI LAGU",
        audioHasil: "NYA, NYI, dibaca NYANYI! Nyanyi lagu."
      },
      {
        tipe: "blending",
        potongan: ["NYA", "MUK"],
        bunyiPotongan: ["NYA", "MUK"],
        hasil: "NYAMUK",
        gambar: "🦟",
        kataContoh: "NYAMUK KECIL",
        audioHasil: "NYA, MUK, dibaca NYAMUK! Nyamuk kecil."
      },
      {
        tipe: "blending",
        potongan: ["PU", "NYA"],
        bunyiPotongan: ["PU", "NYA"],
        hasil: "PUNYA",
        gambar: "🎁",
        kataContoh: "SAYA PUNYA BUKU",
        audioHasil: "PU, NYA, dibaca PUNYA! Saya punya buku."
      },
      { tipe: "tulis", huruf: "NYANYI", panduan: "Tulis kata NYANYI." },
      { tipe: "tebak", soal: "Serangga 🦟 yang berbunyi ngung adalah...", pilihan: ["🦟 NYAMUK", "🪰 LALAT", "🐜 SEMUT"], jawaban: 0 }
    ]
  },
  {
    hari: 26,
    judul: "Membaca Kalimat 3 Kata",
    kategori: "Kalimat Lancar",
    deskripsi: "Membaca kalimat: IBU MASAK NASI, BUDI BACA BUKU.",
    icon: "🍳",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["IBU", "MASAK", "NASI"],
        bunyiPotongan: ["IBU", "MASAK", "NASI"],
        hasil: "IBU MASAK NASI",
        gambar: "🍳",
        kataContoh: "IBU MASAK DI DAPUR",
        audioHasil: "IBU MASAK NASI!"
      },
      {
        tipe: "blending",
        potongan: ["BUDI", "BACA", "BUKU"],
        bunyiPotongan: ["BUDI", "BACA", "BUKU"],
        hasil: "BUDI BACA BUKU",
        gambar: "📚",
        kataContoh: "BUDI BACA BUKU CERITA",
        audioHasil: "BUDI BACA BUKU!"
      },
      { tipe: "tulis", huruf: "BACA BUKU", panduan: "Tulis kalimat BACA BUKU." },
      { tipe: "tebak", soal: "Apa yang sedang dibaca Budi?", pilihan: ["📚 BUKU", "📰 KORAN", "🎨 KOMIK"], jawaban: 0 }
    ]
  },
  {
    hari: 27,
    judul: "Mengenal & Menulis Benda Sekitar",
    kategori: "Menulis Kreatif",
    deskripsi: "Belajar membaca dan menulis kata benda di ruang belajar.",
    icon: "✏️",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["PEN", "SIL"],
        bunyiPotongan: ["PEN", "SIL"],
        hasil: "PENSIL",
        gambar: "✏️",
        kataContoh: "PENSIL WARNA",
        audioHasil: "PEN, SIL, dibaca PENSIL! Pensil warna."
      },
      {
        tipe: "blending",
        potongan: ["ME", "JA"],
        bunyiPotongan: ["ME", "JA"],
        hasil: "MEJA",
        gambar: "🪑",
        kataContoh: "MEJA BELAJAR",
        audioHasil: "ME, JA, dibaca MEJA! Meja belajar."
      },
      { tipe: "tulis", huruf: "PENSIL", panduan: "Tulis kata PENSIL." },
      { tipe: "tulis", huruf: "MEJA", panduan: "Tulis kata MEJA." },
      { tipe: "tebak", soal: "Alat untuk menulis di buku adalah...", pilihan: ["✏️ PENSIL", "🪑 MEJA", "🎒 TAS"], jawaban: 0 }
    ]
  },
  {
    hari: 28,
    judul: "Membaca Cerita Pendek (Bagian 1)",
    kategori: "Cerita Pendek",
    deskripsi: "Membaca cerita 2 kalimat: INI KUCING BUDI. KUCING BUDI LUCU.",
    icon: "🐱",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["INI", "KUCING", "BUDI"],
        bunyiPotongan: ["INI", "KUCING", "BUDI"],
        hasil: "INI KUCING BUDI",
        gambar: "🐱",
        kataContoh: "KUCING KESAYANGAN BUDI",
        audioHasil: "INI KUCING BUDI."
      },
      {
        tipe: "blending",
        potongan: ["KUCING", "BUDI", "LUCU"],
        bunyiPotongan: ["KUCING", "BUDI", "LUCU"],
        hasil: "KUCING BUDI LUCU",
        gambar: "🐾",
        kataContoh: "BULUNYA LEMBUT SEKALI",
        audioHasil: "KUCING BUDI LUCU."
      },
      { tipe: "tulis", huruf: "KUCING LUCU", panduan: "Tulis kata KUCING LUCU." },
      { tipe: "tebak", soal: "Siapa pemilik kucing lucu itu?", pilihan: ["👦 BUDI", "👧 ANI", "👧 SITI"], jawaban: 0 }
    ]
  },
  {
    hari: 29,
    judul: "Membaca Cerita Pendek (Bagian 2)",
    kategori: "Cerita Pendek",
    deskripsi: "Membaca cerita: SAYA SUKA BACA. BACA BUKU SERU.",
    icon: "🚀",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["SAYA", "SUKA", "BACA"],
        bunyiPotongan: ["SAYA", "SUKA", "BACA"],
        hasil: "SAYA SUKA BACA",
        gambar: "📖",
        kataContoh: "MEMBACA SETIAP HARI",
        audioHasil: "SAYA SUKA BACA."
      },
      {
        tipe: "blending",
        potongan: ["BACA", "BUKU", "SERU"],
        bunyiPotongan: ["BACA", "BUKU", "SERU"],
        hasil: "BACA BUKU SERU",
        gambar: "🧠",
        kataContoh: "SAYA ANAK PINTAR",
        audioHasil: "BACA BUKU SERU."
      },
      { tipe: "tulis", huruf: "SAYA PINTAR", panduan: "Tulis kalimat SAYA PINTAR." },
      { tipe: "tebak", soal: "Membaca buku itu rasanya...", pilihan: ["😄 SERU", "😓 SUSAH", "😢 SEDIH"], jawaban: 0 }
    ]
  },
  {
    hari: 30,
    judul: "Wisuda Sinau Moco Tulis!",
    kategori: "Tantangan Terakhir",
    deskripsi: "Tantangan terakhir. Selamat, sekarang kamu sudah bisa membaca dan menulis!",
    icon: "🎓",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["AKU", "BISA", "BACA"],
        bunyiPotongan: ["AKU", "BISA", "BACA"],
        hasil: "AKU BISA BACA",
        gambar: "🎓",
        kataContoh: "SELAMAT WISUDA!",
        audioHasil: "AKU BISA BACA!"
      },
      {
        tipe: "blending",
        potongan: ["AKU", "BISA", "TULIS"],
        bunyiPotongan: ["AKU", "BISA", "TULIS"],
        hasil: "AKU BISA TULIS",
        gambar: "✍️",
        kataContoh: "KAMU HEBAT SEKALI!",
        audioHasil: "AKU BISA TULIS!"
      },
      { tipe: "tulis", huruf: "AKU BISA BACA", panduan: "Tulis kalimat AKU BISA BACA." },
      { tipe: "tebak", soal: "Selamat! Sekarang kamu sudah bisa...", pilihan: ["🎓 MEMBACA & MENULIS", "😴 TIDUR SAJA", "🤫 DIAM SAJA"], jawaban: 0 }
    ]
  }
];
