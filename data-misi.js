// Database Kurikulum 30 Hari - Metode Fonik (Phonics) Bahasa Indonesia
// Fokus: Bunyi Huruf (Fonem), Huruf Kecil, Multisensori, Blending & Segmenting
window.MISI_30_HARI = [
  // MINGGU 1: Vokal & Bunyi Awal Mudah (a, i, u, e, o, m, s, b, p)
  {
    hari: 1,
    judul: "Bunyi Vokal a, i, u",
    kategori: "Fonik Vokal",
    deskripsi: "Mengenal bunyi murni vokal a, i, u dengan gerakan.",
    icon: "🍎",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "a",
        kapital: "A",
        bunyi: "aaa",
        gambar: "🍎",
        kata: "apel",
        gerakan: "Buka mulut lebar seperti menggigit apel sambil berbunyi 'aaa!'",
        tips: "Ucapkan bunyi 'a' dengan mulut terbuka lebar dan jelas.",
        audioText: "Bunyi huruf ini adalah aaa. Aaa, apel!"
      },
      {
        tipe: "fonem",
        huruf: "i",
        kapital: "I",
        bunyi: "iii",
        gambar: "🐟",
        kata: "ikan",
        gerakan: "Tarik senyum lebar sambil menggerakkan tangan seperti ikan: 'iii!'",
        tips: "Minta anak tersenyum lebar saat mengucapkan bunyi 'i'.",
        audioText: "Bunyi huruf ini adalah iii. Iii, ikan!"
      },
      {
        tipe: "fonem",
        huruf: "u",
        kapital: "U",
        bunyi: "uuu",
        gambar: "🐍",
        kata: "ular",
        gerakan: "Monyongkan bibir ke depan seperti meniup lilin: 'uuu!'",
        tips: "Bentuk bibir bulat kecil saat mengucapkan bunyi 'u'.",
        audioText: "Bunyi huruf ini adalah uuu. Uuu, ular!"
      },
      { tipe: "tulis", huruf: "a", panduan: "Buat lingkaran kecil, lalu tarik garis tegak pendek di sebelah kanan." },
      { tipe: "tulis", huruf: "i", panduan: "Tarik garis pendek ke bawah, lalu beri titik di atasnya." },
      { tipe: "tebak", soal: "Kata 🍎 'apel' diawali bunyi apa?", pilihan: ["aaa (a)", "iii (i)", "uuu (u)"], jawaban: 0 }
    ]
  },
  {
    hari: 2,
    judul: "Bunyi Vokal e, o & Review",
    kategori: "Fonik Vokal",
    deskripsi: "Melengkapi bunyi vokal e dan o serta melatih kepekaan bunyi.",
    icon: "🔥",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "e",
        kapital: "E",
        bunyi: "eee",
        gambar: "🪣",
        kata: "ember",
        gerakan: "Pegang gagang ember pura-pura sambil berbunyi 'eee!'",
        tips: "Kenalkan bunyi 'e' taling (seperti ember/ekor) terlebih dahulu.",
        audioText: "Bunyi huruf ini adalah eee. Eee, ember!"
      },
      {
        tipe: "fonem",
        huruf: "o",
        kapital: "O",
        bunyi: "ooo",
        gambar: "🔥",
        kata: "obor",
        gerakan: "Bentuk lingkaran dengan kedua tangan dan mulut bulat: 'ooo!'",
        tips: "Bibir membentuk huruf O bulat saat berbunyi 'ooo'.",
        audioText: "Bunyi huruf ini adalah ooo. Ooo, obor!"
      },
      { tipe: "tulis", huruf: "e", panduan: "Tarik garis datar ke kanan, lalu melingkar ke atas dan turun." },
      { tipe: "tulis", huruf: "o", panduan: "Buat lingkaran bulat sempurna seperti donat." },
      { tipe: "tebak", soal: "Mana benda yang diawali bunyi 'ooo'?", pilihan: ["🪣 ember", "🔥 obor", "🐟 ikan"], jawaban: 1 }
    ]
  },
  {
    hari: 3,
    judul: "Bunyi 'mmm' (m) & Gabung Kata",
    kategori: "Blending Dasar",
    deskripsi: "Mengenal bunyi mmm yang panjang dan menggabungkannya dengan vokal.",
    icon: "🍉",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "m",
        kapital: "M",
        bunyi: "mmm",
        gambar: "🍉",
        kata: "melon",
        gerakan: "Elus perut seperti makan makanan enak sambil bergumam 'mmmm!'",
        tips: "Jangan dieja 'em'! Cukup rapatkan bibir dan dengungkan 'mmm'.",
        audioText: "Bunyi huruf ini adalah mmm. Mmm, melon!"
      },
      {
        tipe: "blending",
        potongan: ["m", "a"],
        bunyiPotongan: ["mmm", "aaa"],
        hasil: "ma",
        gambar: "👩",
        kataContoh: "mama",
        audioHasil: "mmm, aaa, jadi ma! Contohnya mama."
      },
      {
        tipe: "blending",
        potongan: ["m", "i"],
        bunyiPotongan: ["mmm", "iii"],
        hasil: "mi",
        gambar: "🍜",
        kataContoh: "mi ayam",
        audioHasil: "mmm, iii, jadi mi! Contohnya mi ayam."
      },
      {
        tipe: "blending",
        potongan: ["m", "a", "m", "a"],
        bunyiPotongan: ["mmm", "aaa", "mmm", "aaa"],
        hasil: "mama",
        gambar: "👩",
        kataContoh: "mama tersayang",
        audioHasil: "ma, ma, jadi mama!"
      },
      { tipe: "tulis", huruf: "m", panduan: "Garis pendek turun, lalu buat dua lengkungan bukit ke kanan." },
      { tipe: "tebak", soal: "Bunyi 'mmm' digabung 'aaa' menjadi...", pilihan: ["ma", "mi", "mu"], jawaban: 0 }
    ]
  },
  {
    hari: 4,
    judul: "Bunyi 'sss' (s) & Gabung Kata",
    kategori: "Blending Dasar",
    deskripsi: "Mengenal bunyi desis ular 'sss' dan merangkai kata.",
    icon: "🐍",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "s",
        kapital: "S",
        bunyi: "sss",
        gambar: "🐮",
        kata: "sapi",
        gerakan: "Gerakkan tangan meliuk seperti ular sambil mendesis 'sssss!'",
        tips: "Jangan dieja 'es'! Ucapkan bunyi desis 'sss' saja.",
        audioText: "Bunyi huruf ini adalah sss. Sss, sapi!"
      },
      {
        tipe: "blending",
        potongan: ["s", "a"],
        bunyiPotongan: ["sss", "aaa"],
        hasil: "sa",
        gambar: "🍢",
        kataContoh: "sate",
        audioHasil: "sss, aaa, jadi sa!"
      },
      {
        tipe: "blending",
        potongan: ["s", "u", "s", "u"],
        bunyiPotongan: ["sss", "uuu", "sss", "uuu"],
        hasil: "susu",
        gambar: "🥛",
        kataContoh: "susu segar",
        audioHasil: "su, su, jadi susu!"
      },
      {
        tipe: "blending",
        potongan: ["s", "a", "m", "a"],
        bunyiPotongan: ["sss", "aaa", "mmm", "aaa"],
        hasil: "sama",
        gambar: "🤝",
        kataContoh: "sama-sama",
        audioHasil: "sa, ma, jadi sama!"
      },
      { tipe: "tulis", huruf: "s", panduan: "Buat lekukan meliuk seperti badan ular dari atas ke bawah." },
      { tipe: "tebak", soal: "Bunyi awal dari kata 🥛 'susu' adalah...", pilihan: ["mmm", "sss", "aaa"], jawaban: 1 }
    ]
  },
  {
    hari: 5,
    judul: "Bunyi 'b' & Kata ibu, ubi",
    kategori: "Blending Dasar",
    deskripsi: "Mengenal bunyi letupan bibir 'b' dan membaca kata pertama.",
    icon: "🎈",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "b",
        kapital: "B",
        bunyi: "b",
        gambar: "🎈",
        kata: "balon",
        gerakan: "Letupkan bibir lembut seperti balon meletus kecil: 'b, b, b!'",
        tips: "Ucapkan letupan bibir 'b' pendek, hindari menyebut 'be' panjang.",
        audioText: "Bunyi huruf ini adalah beh pendek. Balon!"
      },
      {
        tipe: "blending",
        potongan: ["i", "b", "u"],
        bunyiPotongan: ["iii", "beh", "uuu"],
        hasil: "ibu",
        gambar: "👩‍👦",
        kataContoh: "ibu baik",
        audioHasil: "i, bu, jadi ibu!"
      },
      {
        tipe: "blending",
        potongan: ["u", "b", "i"],
        bunyiPotongan: ["uuu", "beh", "iii"],
        hasil: "ubi",
        gambar: "🍠",
        kataContoh: "ubi manis",
        audioHasil: "u, bi, jadi ubi!"
      },
      {
        tipe: "blending",
        potongan: ["b", "i", "s", "a"],
        bunyiPotongan: ["beh", "iii", "sss", "aaa"],
        hasil: "bisa",
        gambar: "👍",
        kataContoh: "aku bisa",
        audioHasil: "bi, sa, jadi bisa!"
      },
      { tipe: "tulis", huruf: "b", panduan: "Tarik garis lurus dari atas ke bawah, lalu beri perut bulat di kanan bawah." },
      { tipe: "tebak", soal: "Gabungan bunyi 'i' + 'bu' menjadi kata...", pilihan: ["ubi", "ibu", "abu"], jawaban: 1 }
    ]
  },
  {
    hari: 6,
    judul: "Bunyi 'p' & Kata api, sapi",
    kategori: "Blending Dasar",
    deskripsi: "Mengenal bunyi embusan bibir 'p' dan merangkai kata nyata.",
    icon: "🍌",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "p",
        kapital: "P",
        bunyi: "p",
        gambar: "🍌",
        kata: "pisang",
        gerakan: "Taro jari di depan mulut dan embuskan bunyi 'p, p, p' seperti meniup lilin!",
        tips: "Bunyi 'p' tanpa getaran tenggorokan, cukup letupan udara lembut di bibir.",
        audioText: "Bunyi huruf ini adalah peh lembut. Pisang!"
      },
      {
        tipe: "blending",
        potongan: ["a", "p", "i"],
        bunyiPotongan: ["aaa", "peh", "iii"],
        hasil: "api",
        gambar: "🔥",
        kataContoh: "api unggun",
        audioHasil: "a, pi, jadi api!"
      },
      {
        tipe: "blending",
        potongan: ["p", "i", "p", "i"],
        bunyiPotongan: ["peh", "iii", "peh", "iii"],
        hasil: "pipi",
        gambar: "😊",
        kataContoh: "pipi bulat",
        audioHasil: "pi, pi, jadi pipi!"
      },
      {
        tipe: "blending",
        potongan: ["s", "a", "p", "i"],
        bunyiPotongan: ["sss", "aaa", "peh", "iii"],
        hasil: "sapi",
        gambar: "🐮",
        kataContoh: "sapi perah",
        audioHasil: "sa, pi, jadi sapi!"
      },
      { tipe: "tulis", huruf: "p", panduan: "Garis lurus turun agak panjang, lalu beri kepala bulat di kanan atas." },
      { tipe: "tebak", soal: "Kata 🐮 'sapi' diakhiri suku kata bunyi...", pilihan: ["pa", "pi", "pu"], jawaban: 1 }
    ]
  },
  {
    hari: 7,
    judul: "Evaluasi Fonik Minggu 1",
    kategori: "Review & Blending",
    deskripsi: "Merangkai semua bunyi Minggu 1: a, i, u, e, o, m, s, b, p.",
    icon: "🏆",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["s", "a", "p", "u"],
        bunyiPotongan: ["sss", "aaa", "peh", "uuu"],
        hasil: "sapu",
        gambar: "🧹",
        kataContoh: "sapu lantai",
        audioHasil: "sa, pu, jadi sapu!"
      },
      {
        tipe: "blending",
        potongan: ["b", "i", "b", "i"],
        bunyiPotongan: ["beh", "iii", "beh", "iii"],
        hasil: "bibi",
        gambar: "👩",
        kataContoh: "bibi ramah",
        audioHasil: "bi, bi, jadi bibi!"
      },
      {
        tipe: "blending",
        potongan: ["s", "u", "p"],
        bunyiPotongan: ["sss", "uuu", "peh"],
        hasil: "sup",
        gambar: "🍲",
        kataContoh: "sup hangat",
        audioHasil: "sss, uuu, peh, jadi sup!"
      },
      { tipe: "tulis", huruf: "ibu", panduan: "Tulis kata 'ibu' dengan huruf kecil." },
      { tipe: "tebak", soal: "Mana kata yang cocok dengan gambar 🧹?", pilihan: ["sapi", "sapu", "susu"], jawaban: 1 }
    ]
  },

  // MINGGU 2: Konsonan Frekuensi Tinggi (t, k, n, l, d, r)
  {
    hari: 8,
    judul: "Bunyi 't' & Kata mata, satu",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi ketukan lidah 't' dan merangkainya menjadi kata.",
    icon: "👁️",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "t",
        kapital: "T",
        bunyi: "t",
        gambar: "🤠",
        kata: "topi",
        gerakan: "Tengok kanan-kiri seperti jam dinding berdetak: 't, t, t!'",
        tips: "Ucapkan bunyi 't' pendek di ujung lidah, bukan 'te' panjang.",
        audioText: "Bunyi huruf ini adalah teh pendek. Topi!"
      },
      {
        tipe: "blending",
        potongan: ["m", "a", "t", "a"],
        bunyiPotongan: ["mmm", "aaa", "teh", "aaa"],
        hasil: "mata",
        gambar: "👁️",
        kataContoh: "mata cerah",
        audioHasil: "ma, ta, jadi mata!"
      },
      {
        tipe: "blending",
        potongan: ["s", "a", "t", "u"],
        bunyiPotongan: ["sss", "aaa", "teh", "uuu"],
        hasil: "satu",
        gambar: "1️⃣",
        kataContoh: "angka satu",
        audioHasil: "sa, tu, jadi satu!"
      },
      {
        tipe: "blending",
        potongan: ["p", "i", "t", "a"],
        bunyiPotongan: ["peh", "iii", "teh", "aaa"],
        hasil: "pita",
        gambar: "🎀",
        kataContoh: "pita merah",
        audioHasil: "pi, ta, jadi pita!"
      },
      { tipe: "tulis", huruf: "t", panduan: "Tarik garis tegak ke bawah, lalu beri garis silang kecil di atas." },
      { tipe: "tebak", soal: "Bunyi awal dari gambar 🤠 'topi' adalah...", pilihan: ["t", "p", "s"], jawaban: 0 }
    ]
  },
  {
    hari: 9,
    judul: "Bunyi 'k' & Kata kaki, buku",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi 'k' dan merangkai kata sehari-hari.",
    icon: "📚",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "k",
        kapital: "K",
        bunyi: "k",
        gambar: "🐈",
        kata: "kucing",
        gerakan: "Jepretkan jari di udara seperti bunyi kamera: 'k, k, k!'",
        tips: "Bunyikan 'k' singkat dari pangkal lidah, bukan 'ka'.",
        audioText: "Bunyi huruf ini adalah keh pendek. Kucing!"
      },
      {
        tipe: "blending",
        potongan: ["k", "a", "k", "i"],
        bunyiPotongan: ["keh", "aaa", "keh", "iii"],
        hasil: "kaki",
        gambar: "👣",
        kataContoh: "kaki kuat",
        audioHasil: "ka, ki, jadi kaki!"
      },
      {
        tipe: "blending",
        potongan: ["b", "u", "k", "u"],
        bunyiPotongan: ["beh", "uuu", "keh", "uuu"],
        hasil: "buku",
        gambar: "📚",
        kataContoh: "buku cerita",
        audioHasil: "bu, ku, jadi buku!"
      },
      {
        tipe: "blending",
        potongan: ["s", "u", "k", "a"],
        bunyiPotongan: ["sss", "uuu", "keh", "aaa"],
        hasil: "suka",
        gambar: "❤️",
        kataContoh: "aku suka",
        audioHasil: "su, ka, jadi suka!"
      },
      { tipe: "tulis", huruf: "k", panduan: "Garis tegak panjang, lalu dua garis miring kecil di bagian bawah kanan." },
      { tipe: "tebak", soal: "Kata 📚 'buku' terdiri dari bunyi suku kata...", pilihan: ["ba - ku", "bu - ku", "bi - ku"], jawaban: 1 }
    ]
  },
  {
    hari: 10,
    judul: "Bunyi 'nnn' (n) & Kata nasi, ini",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi dengung pesawat 'nnn' dan merangkai kata.",
    icon: "🍚",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "n",
        kapital: "N",
        bunyi: "nnn",
        gambar: "🍍",
        kata: "nanas",
        gerakan: "Rentangkan tangan seperti pesawat terbang sambil berbunyi 'nnnnn!'",
        tips: "Tempelkan ujung lidah di langit-langit lalu dengungkan 'nnn', bukan 'en'.",
        audioText: "Bunyi huruf ini adalah nnn. Nnn, nanas!"
      },
      {
        tipe: "blending",
        potongan: ["i", "n", "i"],
        bunyiPotongan: ["iii", "nnn", "iii"],
        hasil: "ini",
        gambar: "👇",
        kataContoh: "ini buku",
        audioHasil: "i, ni, jadi ini!"
      },
      {
        tipe: "blending",
        potongan: ["n", "a", "s", "i"],
        bunyiPotongan: ["nnn", "aaa", "sss", "iii"],
        hasil: "nasi",
        gambar: "🍚",
        kataContoh: "nasi putih",
        audioHasil: "na, si, jadi nasi!"
      },
      {
        tipe: "blending",
        potongan: ["i", "k", "a", "n"],
        bunyiPotongan: ["iii", "keh", "aaa", "nnn"],
        hasil: "ikan",
        gambar: "🐟",
        kataContoh: "ikan berenang",
        audioHasil: "i, kan, jadi ikan!"
      },
      { tipe: "tulis", huruf: "n", panduan: "Garis pendek turun, lalu buat satu lengkungan bukit ke kanan." },
      { tipe: "tebak", soal: "Bunyi akhir dari kata 🐟 'ikan' adalah...", pilihan: ["mmm", "nnn", "sss"], jawaban: 1 }
    ]
  },
  {
    hari: 11,
    judul: "Bunyi 'lll' (l) & Kata bola, lima",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi 'lll' dan merangkainya menjadi kata.",
    icon: "⚽",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "l",
        kapital: "L",
        bunyi: "lll",
        gambar: "🍋",
        kata: "lemon",
        gerakan: "Gaya menjilat es krim sambil melafalkan 'lllll!'",
        tips: "Angkat ujung lidah ke belakang gigi atas dan panjangkan 'lll', bukan 'el'.",
        audioText: "Bunyi huruf ini adalah lll. Lll, lemon!"
      },
      {
        tipe: "blending",
        potongan: ["b", "o", "l", "a"],
        bunyiPotongan: ["beh", "ooo", "lll", "aaa"],
        hasil: "bola",
        gambar: "⚽",
        kataContoh: "main bola",
        audioHasil: "bo, la, jadi bola!"
      },
      {
        tipe: "blending",
        potongan: ["l", "i", "m", "a"],
        bunyiPotongan: ["lll", "iii", "mmm", "aaa"],
        hasil: "lima",
        gambar: "5️⃣",
        kataContoh: "lima jari",
        audioHasil: "li, ma, jadi lima!"
      },
      {
        tipe: "blending",
        potongan: ["t", "a", "l", "i"],
        bunyiPotongan: ["teh", "aaa", "lll", "iii"],
        hasil: "tali",
        gambar: "🪢",
        kataContoh: "tali sepatu",
        audioHasil: "ta, li, jadi tali!"
      },
      { tipe: "tulis", huruf: "l", panduan: "Tarik satu garis lurus panjang dari atas ke bawah." },
      { tipe: "tebak", soal: "Mana gambar yang diawali bunyi 'lll'?", pilihan: ["🍋 lemon", "⚽ bola", "🍚 nasi"], jawaban: 0 }
    ]
  },
  {
    hari: 12,
    judul: "Bunyi 'd' & Kata dadu, kuda",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi ketukan 'd' dan membedakannya dengan 'b'.",
    icon: "🐎",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "d",
        kapital: "D",
        bunyi: "d",
        gambar: "🎲",
        kata: "dadu",
        gerakan: "Ketuk meja pelan seperti drum: 'd, d, d!'",
        tips: "Bantu anak mengingat: huruf 'd' punya perut di kiri (menghadap ke belakang).",
        audioText: "Bunyi huruf ini adalah deh pendek. Dadu!"
      },
      {
        tipe: "blending",
        potongan: ["d", "a", "d", "u"],
        bunyiPotongan: ["deh", "aaa", "deh", "uuu"],
        hasil: "dadu",
        gambar: "🎲",
        kataContoh: "main dadu",
        audioHasil: "da, du, jadi dadu!"
      },
      {
        tipe: "blending",
        potongan: ["k", "u", "d", "a"],
        bunyiPotongan: ["keh", "uuu", "deh", "aaa"],
        hasil: "kuda",
        gambar: "🐎",
        kataContoh: "kuda lari",
        audioHasil: "ku, da, jadi kuda!"
      },
      {
        tipe: "blending",
        potongan: ["b", "u", "d", "i"],
        bunyiPotongan: ["beh", "uuu", "deh", "iii"],
        hasil: "budi",
        gambar: "👦",
        kataContoh: "nama budi",
        audioHasil: "bu, di, jadi budi!"
      },
      { tipe: "tulis", huruf: "d", panduan: "Buat lingkaran kecil dulu, lalu tarik garis tegak panjang di kanan." },
      { tipe: "tebak", soal: "Gambar 🐎 dibaca...", pilihan: ["dadu", "kuda", "budi"], jawaban: 1 }
    ]
  },
  {
    hari: 13,
    judul: "Bunyi 'rrr' (r) & Kata roti, lari",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi getar 'rrr' dan merangkai kata.",
    icon: "🍞",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "r",
        kapital: "R",
        bunyi: "rrr",
        gambar: "🏠",
        kata: "rumah",
        gerakan: "Pegang setang motor pura-pura sambil menggetarkan lidah 'rrrrr!'",
        tips: "Ucapkan getaran 'rrr' tanpa awalan 'er'.",
        audioText: "Bunyi huruf ini adalah rrr. Rrr, rumah!"
      },
      {
        tipe: "blending",
        potongan: ["r", "o", "t", "i"],
        bunyiPotongan: ["rrr", "ooo", "teh", "iii"],
        hasil: "roti",
        gambar: "🍞",
        kataContoh: "roti tawar",
        audioHasil: "ro, ti, jadi roti!"
      },
      {
        tipe: "blending",
        potongan: ["l", "a", "r", "i"],
        bunyiPotongan: ["lll", "aaa", "rrr", "iii"],
        hasil: "lari",
        gambar: "🏃",
        kataContoh: "lari pagi",
        audioHasil: "la, ri, jadi lari!"
      },
      {
        tipe: "blending",
        potongan: ["b", "i", "r", "u"],
        bunyiPotongan: ["beh", "iii", "rrr", "uuu"],
        hasil: "biru",
        gambar: "🟦",
        kataContoh: "warna biru",
        audioHasil: "bi, ru, jadi biru!"
      },
      { tipe: "tulis", huruf: "r", panduan: "Garis pendek turun, lalu beri lengkungan kecil ke kanan atas." },
      { tipe: "tebak", soal: "Kata 🍞 'roti' diawali bunyi...", pilihan: ["lll", "rrr", "nnn"], jawaban: 1 }
    ]
  },
  {
    hari: 14,
    judul: "Evaluasi Fonik Minggu 2",
    kategori: "Review & Blending",
    deskripsi: "Latihan blending cepat kata dan frasa dari bunyi Minggu 1–2.",
    icon: "🌟",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["ku", "da", "la", "ri"],
        bunyiPotongan: ["ku", "da", "la", "ri"],
        hasil: "kuda lari",
        gambar: "🐎",
        kataContoh: "kuda lari cepat",
        audioHasil: "kuda lari!"
      },
      {
        tipe: "blending",
        potongan: ["i", "bu", "be", "li", "ro", "ti"],
        bunyiPotongan: ["i", "bu", "be", "li", "ro", "ti"],
        hasil: "ibu beli roti",
        gambar: "🍞",
        kataContoh: "ibu beli roti enak",
        audioHasil: "ibu beli roti!"
      },
      { tipe: "tulis", huruf: "roti", panduan: "Tulis kata 'roti' dengan huruf kecil." },
      { tipe: "tebak", soal: "Manakah tulisan yang benar untuk gambar 👣?", pilihan: ["kaku", "kaki", "kiki"], jawaban: 1 }
    ]
  },

  // MINGGU 3: Konsonan Lanjutan (c, g, h, j, w, y)
  {
    hari: 15,
    judul: "Bunyi 'c' & Kata baca, cuci",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi 'c' dan merangkai kata kerja sederhana.",
    icon: "📖",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "c",
        kapital: "C",
        bunyi: "c",
        gambar: "🌶️",
        kata: "cabe",
        gerakan: "Tepuk tangan kecil sambil berbunyi 'c, c, c!' seperti kereta api.",
        tips: "Bunyi 'c' lembut dan singkat, jangan dieja 'ce'.",
        audioText: "Bunyi huruf ini adalah ceh pendek. Cabe!"
      },
      {
        tipe: "blending",
        potongan: ["b", "a", "c", "a"],
        bunyiPotongan: ["beh", "aaa", "ceh", "aaa"],
        hasil: "baca",
        gambar: "📖",
        kataContoh: "baca buku",
        audioHasil: "ba, ca, jadi baca!"
      },
      {
        tipe: "blending",
        potongan: ["c", "u", "c", "i"],
        bunyiPotongan: ["ceh", "uuu", "ceh", "iii"],
        hasil: "cuci",
        gambar: "🧼",
        kataContoh: "cuci tangan",
        audioHasil: "cu, ci, jadi cuci!"
      },
      {
        tipe: "blending",
        potongan: ["k", "a", "c", "a"],
        bunyiPotongan: ["keh", "aaa", "ceh", "aaa"],
        hasil: "kaca",
        gambar: "🪞",
        kataContoh: "kaca mata",
        audioHasil: "ka, ca, jadi kaca!"
      },
      { tipe: "tulis", huruf: "c", panduan: "Buat lengkungan setengah lingkaran terbuka ke kanan." },
      { tipe: "tebak", soal: "Bunyi 'ba' digabung 'ca' menjadi...", pilihan: ["kaca", "baca", "cuci"], jawaban: 1 }
    ]
  },
  {
    hari: 16,
    judul: "Bunyi 'g' & Kata gigi, gula",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi tenggorokan 'g' dan merangkai kata.",
    icon: "🦷",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "g",
        kapital: "G",
        bunyi: "g",
        gambar: "🐘",
        kata: "gajah",
        gerakan: "Pegang leher saat berbunyi 'g, g, g' seperti air mengalir di pipa!",
        tips: "Ajak anak merasakan getaran lembut di tenggorokan saat berbunyi 'g'.",
        audioText: "Bunyi huruf ini adalah geh pendek. Gajah!"
      },
      {
        tipe: "blending",
        potongan: ["g", "i", "g", "i"],
        bunyiPotongan: ["geh", "iii", "geh", "iii"],
        hasil: "gigi",
        gambar: "🦷",
        kataContoh: "sikat gigi",
        audioHasil: "gi, gi, jadi gigi!"
      },
      {
        tipe: "blending",
        potongan: ["g", "u", "l", "a"],
        bunyiPotongan: ["geh", "uuu", "lll", "aaa"],
        hasil: "gula",
        gambar: "🍬",
        kataContoh: "gula manis",
        audioHasil: "gu, la, jadi gula!"
      },
      {
        tipe: "blending",
        potongan: ["t", "i", "g", "a"],
        bunyiPotongan: ["teh", "iii", "geh", "aaa"],
        hasil: "tiga",
        gambar: "3️⃣",
        kataContoh: "angka tiga",
        audioHasil: "ti, ga, jadi tiga!"
      },
      { tipe: "tulis", huruf: "g", panduan: "Buat lingkaran kecil, lalu garis turun melengkung ke kiri di bawah." },
      { tipe: "tebak", soal: "Gambar 🦷 dibaca...", pilihan: ["gula", "gigi", "tiga"], jawaban: 1 }
    ]
  },
  {
    hari: 17,
    judul: "Bunyi 'hhh' (h) & Kata hari, hiu",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi napas hangat 'hhh' dan merangkai kata.",
    icon: "☀️",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "h",
        kapital: "H",
        bunyi: "hhh",
        gambar: "🐅",
        kata: "harimau",
        gerakan: "Taro telapak tangan di depan mulut lalu embuskan napas hangat: 'hhh!'",
        tips: "Minta anak merasakan udara hangat di telapak tangan saat berbunyi 'hhh'.",
        audioText: "Bunyi huruf ini adalah hhh. Harimau!"
      },
      {
        tipe: "blending",
        potongan: ["h", "a", "r", "i"],
        bunyiPotongan: ["hhh", "aaa", "rrr", "iii"],
        hasil: "hari",
        gambar: "☀️",
        kataContoh: "hari cerah",
        audioHasil: "ha, ri, jadi hari!"
      },
      {
        tipe: "blending",
        potongan: ["h", "i", "u"],
        bunyiPotongan: ["hhh", "iii", "uuu"],
        hasil: "hiu",
        gambar: "🦈",
        kataContoh: "ikan hiu",
        audioHasil: "hi, u, jadi hiu!"
      },
      {
        tipe: "blending",
        potongan: ["t", "a", "h", "u"],
        bunyiPotongan: ["teh", "aaa", "hhh", "uuu"],
        hasil: "tahu",
        gambar: "🧈",
        kataContoh: "tahu goreng",
        audioHasil: "ta, hu, jadi tahu!"
      },
      { tipe: "tulis", huruf: "h", panduan: "Tarik garis lurus panjang ke bawah, lalu beri satu lengkungan bukit." },
      { tipe: "tebak", soal: "Hewan 🦈 'hiu' diawali bunyi...", pilihan: ["hhh", "sss", "mmm"], jawaban: 0 }
    ]
  },
  {
    hari: 18,
    judul: "Bunyi 'j' & Kata jari, baju",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi 'j' dan merangkai kata benda sekitar.",
    icon: "🖐️",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "j",
        kapital: "J",
        bunyi: "j",
        gambar: "⏰",
        kata: "jam",
        gerakan: "Goyangkan tubuh seperti agar-agar (jeli) sambil berbunyi 'j, j, j!'",
        tips: "Ucapkan bunyi 'j' singkat dan tegas, bukan 'je'.",
        audioText: "Bunyi huruf ini adalah jeh pendek. Jam!"
      },
      {
        tipe: "blending",
        potongan: ["j", "a", "r", "i"],
        bunyiPotongan: ["jeh", "aaa", "rrr", "iii"],
        hasil: "jari",
        gambar: "🖐️",
        kataContoh: "lima jari",
        audioHasil: "ja, ri, jadi jari!"
      },
      {
        tipe: "blending",
        potongan: ["b", "a", "j", "u"],
        bunyiPotongan: ["beh", "aaa", "jeh", "uuu"],
        hasil: "baju",
        gambar: "👕",
        kataContoh: "baju baru",
        audioHasil: "ba, ju, jadi baju!"
      },
      {
        tipe: "blending",
        potongan: ["m", "e", "j", "a"],
        bunyiPotongan: ["mmm", "eee", "jeh", "aaa"],
        hasil: "meja",
        gambar: "🪑",
        kataContoh: "meja belajar",
        audioHasil: "me, ja, jadi meja!"
      },
      { tipe: "tulis", huruf: "j", panduan: "Garis turun melengkung ke kiri bawah seperti kail, lalu beri titik di atas." },
      { tipe: "tebak", soal: "Gambar 👕 dibaca...", pilihan: ["baju", "jari", "meja"], jawaban: 0 }
    ]
  },
  {
    hari: 19,
    judul: "Bunyi 'w' & Kata sawi, bawa",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi angin 'w' dan merangkai kata.",
    icon: "🥕",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "w",
        kapital: "W",
        bunyi: "w",
        gambar: "🥕",
        kata: "wortel",
        gerakan: "Tiup lembut ke telapak tangan seperti angin: 'w, w, w!'",
        tips: "Bentuk bibir membulat kecil seperti 'u' lalu buka cepat menjadi 'w'.",
        audioText: "Bunyi huruf ini adalah weh lembut. Wortel!"
      },
      {
        tipe: "blending",
        potongan: ["s", "a", "w", "i"],
        bunyiPotongan: ["sss", "aaa", "weh", "iii"],
        hasil: "sawi",
        gambar: "🥬",
        kataContoh: "sayur sawi",
        audioHasil: "sa, wi, jadi sawi!"
      },
      {
        tipe: "blending",
        potongan: ["b", "a", "w", "a"],
        bunyiPotongan: ["beh", "aaa", "weh", "aaa"],
        hasil: "bawa",
        gambar: "🎒",
        kataContoh: "bawa tas",
        audioHasil: "ba, wa, jadi bawa!"
      },
      {
        tipe: "blending",
        potongan: ["a", "w", "a", "n"],
        bunyiPotongan: ["aaa", "weh", "aaa", "nnn"],
        hasil: "awan",
        gambar: "☁️",
        kataContoh: "awan putih",
        audioHasil: "a, wan, jadi awan!"
      },
      { tipe: "tulis", huruf: "w", panduan: "Tarik garis miring turun, naik, turun, lalu naik lagi." },
      { tipe: "tebak", soal: "Kata ☁️ 'awan' memiliki bunyi tengah...", pilihan: ["w", "m", "r"], jawaban: 0 }
    ]
  },
  {
    hari: 20,
    judul: "Bunyi 'y' & Kata saya, kayu",
    kategori: "Fonik Konsonan",
    deskripsi: "Mengenal bunyi 'y' dan membaca kata umum.",
    icon: "🪵",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "y",
        kapital: "Y",
        bunyi: "y",
        gambar: "🍦",
        kata: "yoghurt",
        gerakan: "Gerakkan tangan naik-turun seperti main yoyo: 'y, y, y!'",
        tips: "Ucapkan bunyi 'y' pendek tanpa 'ye' panjang.",
        audioText: "Bunyi huruf ini adalah yeh lembut. Yoghurt!"
      },
      {
        tipe: "blending",
        potongan: ["s", "a", "y", "a"],
        bunyiPotongan: ["sss", "aaa", "yeh", "aaa"],
        hasil: "saya",
        gambar: "🙋",
        kataContoh: "saya pintar",
        audioHasil: "sa, ya, jadi saya!"
      },
      {
        tipe: "blending",
        potongan: ["k", "a", "y", "u"],
        bunyiPotongan: ["keh", "aaa", "yeh", "uuu"],
        hasil: "kayu",
        gambar: "🪵",
        kataContoh: "meja kayu",
        audioHasil: "ka, yu, jadi kayu!"
      },
      {
        tipe: "blending",
        potongan: ["a", "y", "a", "h"],
        bunyiPotongan: ["aaa", "yeh", "aaa", "hhh"],
        hasil: "ayah",
        gambar: "👨",
        kataContoh: "ayah hebat",
        audioHasil: "a, yah, jadi ayah!"
      },
      { tipe: "tulis", huruf: "y", panduan: "Buat lengkungan seperti huruf u, lalu garis turun melengkung ke kiri." },
      { tipe: "tebak", soal: "Gabungan bunyi 'sa' + 'ya' dibaca...", pilihan: ["kayu", "saya", "ayah"], jawaban: 1 }
    ]
  },
  {
    hari: 21,
    judul: "Evaluasi Fonik Minggu 3",
    kategori: "Kalimat Pendek",
    deskripsi: "Membaca kalimat pendek dengan teknik blending lancar.",
    icon: "📖",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["i", "ni", "bu", "ku", "bu", "di"],
        bunyiPotongan: ["i", "ni", "bu", "ku", "bu", "di"],
        hasil: "ini buku budi",
        gambar: "📚",
        kataContoh: "budi suka baca",
        audioHasil: "ini buku budi!"
      },
      {
        tipe: "blending",
        potongan: ["a", "yah", "ba", "wa", "bo", "la"],
        bunyiPotongan: ["a", "yah", "ba", "wa", "bo", "la"],
        hasil: "ayah bawa bola",
        gambar: "⚽",
        kataContoh: "main bola bersama",
        audioHasil: "ayah bawa bola!"
      },
      { tipe: "tulis", huruf: "baca buku", panduan: "Tulis kata 'baca buku' dengan rapi." },
      { tipe: "tebak", soal: "Kalimat 'ayah bawa bola' menceritakan tentang apa?", pilihan: ["bola", "sapi", "roti"], jawaban: 0 }
    ]
  },

  // MINGGU 4: Konsonan Khusus, Akhiran Tertutup (KVK), Digraf (ng, ny), Diftong & Kelancaran
  {
    hari: 22,
    judul: "Bunyi Khusus f, v, z",
    kategori: "Fonik Lanjutan",
    deskripsi: "Mengenal bunyi huruf f, v, dan z yang jarang namun penting.",
    icon: "🦓",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "f",
        kapital: "F",
        bunyi: "fff",
        gambar: "📷",
        kata: "foto",
        gerakan: "Tempelkan gigi atas ke bibir bawah dan tiup lembut: 'fffff!'",
        tips: "Bunyi 'f' dan 'v' hampir sama, latih hembusan lembutnya.",
        audioText: "Bunyi huruf ini adalah fff. Foto!"
      },
      {
        tipe: "fonem",
        huruf: "z",
        kapital: "Z",
        bunyi: "zzz",
        gambar: "🦓",
        kata: "zebra",
        gerakan: "Kepakkan tangan seperti lebah terbang sambil berdengung 'zzzzz!'",
        tips: "Seperti bunyi 's', tetapi tenggorokan ikut bergetar: 'zzz'.",
        audioText: "Bunyi huruf ini adalah zzz. Zebra!"
      },
      {
        tipe: "blending",
        potongan: ["f", "o", "t", "o"],
        bunyiPotongan: ["fff", "ooo", "teh", "ooo"],
        hasil: "foto",
        gambar: "📷",
        kataContoh: "foto keluarga",
        audioHasil: "fo, to, jadi foto!"
      },
      {
        tipe: "blending",
        potongan: ["v", "a", "s"],
        bunyiPotongan: ["fff", "aaa", "sss"],
        hasil: "vas",
        gambar: "🏺",
        kataContoh: "vas bunga",
        audioHasil: "vas!"
      },
      { tipe: "tulis", huruf: "z", panduan: "Garis datar ke kanan, miring ke kiri bawah, lalu datar ke kanan lagi." },
      { tipe: "tebak", soal: "Hewan 🦓 'zebra' diawali bunyi...", pilihan: ["fff", "zzz", "mmm"], jawaban: 1 }
    ]
  },
  {
    hari: 23,
    judul: "Bunyi Akhiran Tertutup -n, -m, -l",
    kategori: "Pola KVK",
    deskripsi: "Melatih blending suku kata tertutup di akhir kata.",
    icon: "🍚",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["ma", "ka", "n"],
        bunyiPotongan: ["ma", "ka", "nnn"],
        hasil: "makan",
        gambar: "🍚",
        kataContoh: "makan nasi",
        audioHasil: "ma, kan, jadi makan!"
      },
      {
        tipe: "blending",
        potongan: ["mi", "nu", "m"],
        bunyiPotongan: ["mi", "nu", "mmm"],
        hasil: "minum",
        gambar: "🥛",
        kataContoh: "minum susu",
        audioHasil: "mi, num, jadi minum!"
      },
      {
        tipe: "blending",
        potongan: ["a", "pe", "l"],
        bunyiPotongan: ["a", "pe", "lll"],
        hasil: "apel",
        gambar: "🍎",
        kataContoh: "apel merah",
        audioHasil: "a, pel, jadi apel!"
      },
      { tipe: "tulis", huruf: "makan", panduan: "Tulis kata 'makan' dengan rapi." },
      { tipe: "tebak", soal: "Kata 'minum' diakhiri bunyi...", pilihan: ["nnn", "mmm", "lll"], jawaban: 1 }
    ]
  },
  {
    hari: 24,
    judul: "Bunyi Akhiran Tertutup -s, -r, -k",
    kategori: "Pola KVK",
    deskripsi: "Membaca kata berakhiran bunyi s, r, dan k.",
    icon: "🦆",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["t", "a", "s"],
        bunyiPotongan: ["teh", "aaa", "sss"],
        hasil: "tas",
        gambar: "🎒",
        kataContoh: "tas sekolah",
        audioHasil: "t, a, s, jadi tas!"
      },
      {
        tipe: "blending",
        potongan: ["ti", "du", "r"],
        bunyiPotongan: ["ti", "du", "rrr"],
        hasil: "tidur",
        gambar: "🛌",
        kataContoh: "tidur lelap",
        audioHasil: "ti, dur, jadi tidur!"
      },
      {
        tipe: "blending",
        potongan: ["be", "be", "k"],
        bunyiPotongan: ["be", "be", "keh"],
        hasil: "bebek",
        gambar: "🦆",
        kataContoh: "bebek berenang",
        audioHasil: "be, bek, jadi bebek!"
      },
      { tipe: "tulis", huruf: "bebek", panduan: "Tulis kata 'bebek'." },
      { tipe: "tebak", soal: "Kata yang diakhiri bunyi 'rrr' adalah...", pilihan: ["tas", "tidur", "bebek"], jawaban: 1 }
    ]
  },
  {
    hari: 25,
    judul: "Bunyi Digraf 'ng' (bunga, burung)",
    kategori: "Digraf Fonik",
    deskripsi: "Mengenal satu bunyi sengau dari dua huruf 'n' dan 'g'.",
    icon: "🌸",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "ng",
        kapital: "NG",
        bunyi: "nggg",
        gambar: "🌸",
        kata: "bunga",
        gerakan: "Angkat tangan seperti memukul lonceng 'ting-tong, nggg!'",
        tips: "Jelaskan bahwa 'n' dan 'g' bergandengan menjadi 1 bunyi sengau 'ng'.",
        audioText: "Dua huruf ini punya satu bunyi, yaitu ng. Seperti pada kata bunga!"
      },
      {
        tipe: "blending",
        potongan: ["bu", "ng", "a"],
        bunyiPotongan: ["bu", "nggg", "aaa"],
        hasil: "bunga",
        gambar: "🌹",
        kataContoh: "bunga mawar",
        audioHasil: "bu, nga, jadi bunga!"
      },
      {
        tipe: "blending",
        potongan: ["bu", "ru", "ng"],
        bunyiPotongan: ["bu", "ru", "nggg"],
        hasil: "burung",
        gambar: "🐦",
        kataContoh: "burung terbang",
        audioHasil: "bu, rung, jadi burung!"
      },
      {
        tipe: "blending",
        potongan: ["pi", "sa", "ng"],
        bunyiPotongan: ["pi", "sa", "nggg"],
        hasil: "pisang",
        gambar: "🍌",
        kataContoh: "pisang kuning",
        audioHasil: "pi, sang, jadi pisang!"
      },
      { tipe: "tulis", huruf: "bunga", panduan: "Tulis kata 'bunga'." },
      { tipe: "tebak", soal: "Buah kuning manis adalah pisa...", pilihan: ["ng", "ny", "na"], jawaban: 0 }
    ]
  },
  {
    hari: 26,
    judul: "Bunyi Digraf 'ny' (nyanyi, nyamuk)",
    kategori: "Digraf Fonik",
    deskripsi: "Mengenal satu bunyi sengau dari huruf 'n' dan 'y'.",
    icon: "🎵",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "ny",
        kapital: "NY",
        bunyi: "ny",
        gambar: "🦟",
        kata: "nyamuk",
        gerakan: "Pegang mikrofon pura-pura sambil menyanyi 'nya-nyi!'",
        tips: "Jelaskan bahwa 'n' dan 'y' bergabung menjadi satu bunyi 'ny'.",
        audioText: "Dua huruf ini punya satu bunyi, yaitu nyeh. Seperti pada kata nyamuk!"
      },
      {
        tipe: "blending",
        potongan: ["ny", "a", "ny", "i"],
        bunyiPotongan: ["nyeh", "aaa", "nyeh", "iii"],
        hasil: "nyanyi",
        gambar: "🎵",
        kataContoh: "nyanyi lagu",
        audioHasil: "nya, nyi, jadi nyanyi!"
      },
      {
        tipe: "blending",
        potongan: ["ny", "a", "mu", "k"],
        bunyiPotongan: ["nyeh", "aaa", "mu", "keh"],
        hasil: "nyamuk",
        gambar: "🦟",
        kataContoh: "nyamuk kecil",
        audioHasil: "nya, muk, jadi nyamuk!"
      },
      {
        tipe: "blending",
        potongan: ["pu", "ny", "a"],
        bunyiPotongan: ["pu", "nyeh", "aaa"],
        hasil: "punya",
        gambar: "🎁",
        kataContoh: "saya punya buku",
        audioHasil: "pu, nya, jadi punya!"
      },
      { tipe: "tulis", huruf: "nyanyi", panduan: "Tulis kata 'nyanyi'." },
      { tipe: "tebak", soal: "Serangga 🦟 yang berbunyi ngung adalah...", pilihan: ["nyamuk", "semut", "lalat"], jawaban: 0 }
    ]
  },
  {
    hari: 27,
    judul: "Bunyi Diftong ai & au",
    kategori: "Diftong Fonik",
    deskripsi: "Mengenal bunyi luncur vokal ganda ai (pantai) dan au (pulau).",
    icon: "🏝️",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["pa", "n", "t", "ai"],
        bunyiPotongan: ["pa", "nnn", "teh", "ai"],
        hasil: "pantai",
        gambar: "🏖️",
        kataContoh: "main di pantai",
        audioHasil: "pan, tai, jadi pantai!"
      },
      {
        tipe: "blending",
        potongan: ["pu", "l", "au"],
        bunyiPotongan: ["pu", "lll", "au"],
        hasil: "pulau",
        gambar: "🏝️",
        kataContoh: "pulau indah",
        audioHasil: "pu, lau, jadi pulau!"
      },
      {
        tipe: "blending",
        potongan: ["hi", "j", "au"],
        bunyiPotongan: ["hi", "jeh", "au"],
        hasil: "hijau",
        gambar: "🌿",
        kataContoh: "daun hijau",
        audioHasil: "hi, jau, jadi hijau!"
      },
      { tipe: "tulis", huruf: "pantai", panduan: "Tulis kata 'pantai'." },
      { tipe: "tebak", soal: "Warna daun 🌿 adalah...", pilihan: ["hijau", "pantai", "pulau"], jawaban: 0 }
    ]
  },
  {
    hari: 28,
    judul: "Membaca Kalimat Lancar (Bagian 1)",
    kategori: "Cerita Pendek",
    deskripsi: "Membaca kalimat utuh tanpa mengeja nama huruf.",
    icon: "🐱",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["ku", "cing", "bu", "di", "lu", "cu"],
        bunyiPotongan: ["ku", "cing", "bu", "di", "lu", "cu"],
        hasil: "kucing budi lucu",
        gambar: "🐱",
        kataContoh: "kucing suka ikan",
        audioHasil: "kucing budi lucu!"
      },
      {
        tipe: "blending",
        potongan: ["i", "bu", "ma", "sak", "na", "si"],
        bunyiPotongan: ["i", "bu", "ma", "sak", "na", "si"],
        hasil: "ibu masak nasi",
        gambar: "🍳",
        kataContoh: "ibu masak di dapur",
        audioHasil: "ibu masak nasi!"
      },
      { tipe: "tulis", huruf: "kucing lucu", panduan: "Tulis 'kucing lucu'." },
      { tipe: "tebak", soal: "Siapa pemilik kucing lucu itu?", pilihan: ["budi", "siti", "ani"], jawaban: 0 }
    ]
  },
  {
    hari: 29,
    judul: "Membaca Kalimat Lancar (Bagian 2)",
    kategori: "Cerita Pendek",
    deskripsi: "Membaca cerita pendek 2 kalimat dengan percaya diri.",
    icon: "🚀",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["sa", "ya", "su", "ka", "ba", "ca"],
        bunyiPotongan: ["sa", "ya", "su", "ka", "ba", "ca"],
        hasil: "saya suka baca",
        gambar: "📖",
        kataContoh: "membaca setiap hari",
        audioHasil: "saya suka baca!"
      },
      {
        tipe: "blending",
        potongan: ["ba", "ca", "bu", "ku", "se", "ru"],
        bunyiPotongan: ["ba", "ca", "bu", "ku", "se", "ru"],
        hasil: "baca buku seru",
        gambar: "🧠",
        kataContoh: "saya anak pintar",
        audioHasil: "baca buku seru!"
      },
      { tipe: "tulis", huruf: "saya pintar", panduan: "Tulis 'saya pintar'." },
      { tipe: "tebak", soal: "Membaca buku itu rasanya...", pilihan: ["seru", "susah", "sedih"], jawaban: 0 }
    ]
  },
  {
    hari: 30,
    judul: "Wisuda Fonik 30 Hari!",
    kategori: "Tantangan Terakhir",
    deskripsi: "Selamat! Kamu sudah menguasai bunyi huruf dan bisa membaca sendiri.",
    icon: "🎓",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["a", "ku", "bi", "sa", "ba", "ca"],
        bunyiPotongan: ["a", "ku", "bi", "sa", "ba", "ca"],
        hasil: "aku bisa baca",
        gambar: "🎓",
        kataContoh: "selamat wisuda!",
        audioHasil: "aku bisa baca!"
      },
      {
        tipe: "blending",
        potongan: ["a", "ku", "bi", "sa", "tu", "lis"],
        bunyiPotongan: ["a", "ku", "bi", "sa", "tu", "lis"],
        hasil: "aku bisa tulis",
        gambar: "✍️",
        kataContoh: "hebat sekali!",
        audioHasil: "aku bisa tulis!"
      },
      { tipe: "tulis", huruf: "aku bisa baca", panduan: "Tulis kalimat 'aku bisa baca'." },
      { tipe: "tebak", soal: "Selamat! Sekarang kamu sudah bisa...", pilihan: ["membaca & menulis", "tidur saja", "diam saja"], jawaban: 0 }
    ]
  }
];