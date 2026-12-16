// Database Kurikulum 30 Hari - Metode Fonik Lengkap Bahasa Indonesia
// Mengikuti Urutan Perkembangan Konsonan:
//   Vokal (a,i,u,e,o) -> Tahap 1 (m,b,p,w,h) -> Tahap 2 (d,n,t,k,g,y,z)
//   -> Tahap 3 (f,v,j,c) -> Tahap 4 (s,l,r + digraf ng,ny,kh,sy)
// Serta 5 Jenjang Kata Blending–Segmenting:
//   1) Terbuka Berulang  2) Terbuka Konsonan Sama  3) Terbuka Campuran
//   4) Suku Tertutup Bertahap (1 suku -> 1 suku tertutup -> 2 suku tertutup)
//   5) Diftong (ai, au) & Digraf (ng, ny, kh, sy)
window.MISI_30_HARI = [
  // =========================================================================
  // MINGGU 1 (HARI 1–7): Vokal (a, i, u, e, o) & Konsonan Tahap 1 (m, b, p, w, h)
  // Jenjang Kata 1–2: Suku Kata Terbuka Berulang & Konsonan Sama
  // =========================================================================
  {
    hari: 1,
    judul: "Bunyi Vokal a, i, u",
    kategori: "Fonik Vokal",
    deskripsi: "Mengenal bunyi murni vokal a, i, u dengan gerakan mulut & cerita mini.",
    icon: "🍎",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "a",
        kapital: "A",
        bunyi: "aaa",
        gambar: "🍎",
        kata: "apel",
        gerakan: "Buka tangan & mulut lebar seperti menggigit apel sambil berbunyi 'aaa!'",
        tips: "Pada huruf vokal, nama huruf dan bunyinya sama. Ucapkan jelas dengan mulut terbuka lebar.",
        audioFile: "./audio/a.mp3",
        audioText: "Bunyi huruf ini adalah aaa. Aaa, apel!"
      },
      {
        tipe: "fonem",
        huruf: "i",
        kapital: "I",
        bunyi: "iii",
        gambar: "🐟",
        kata: "ikan",
        gerakan: "Tarik senyum lebar sambil menggerakkan tangan seperti ikan berenang: 'iii!'",
        tips: "Minta anak tersenyum lebar saat mengucapkan bunyi 'i'.",
        audioFile: "./audio/i.mp3",
        audioText: "Bunyi huruf ini adalah iii. Iii, ikan!"
      },
      {
        tipe: "fonem",
        huruf: "u",
        kapital: "U",
        bunyi: "uuu",
        gambar: "🐍",
        kata: "ular",
        gerakan: "Katupkan telapak tangan dan monyongkan ujung bibir kecil: 'uuu!'",
        tips: "Tunjukkan bentuk bibir membulat kecil saat berbunyi 'uuu'.",
        audioFile: "./audio/u.mp3",
        audioText: "Bunyi huruf ini adalah uuu. Uuu, ular!"
      },
      {
        tipe: "deteksi_bunyi",
        hurufTarget: "a",
        bunyiTarget: "aaa",
        kata: "hidung",
        gambar: "👃",
        adaBunyi: false,
        penjelasan: "Kata 'hidung' tidak mengandung bunyi 'a'."
      },
      {
        tipe: "cerita_mini",
        judul: "Cerita Bunyi 'a'",
        hurufFokus: "a",
        gambar: "🍎",
        kalimat: "{NAMA} makan apel.",
        pertanyaanOrtu: "Coba tunjuk huruf 'a' di kalimat ini! Kamu suka buah apa lagi selain apel?",
        tipsOrtu: "Tunjuk setiap kata perlahan dengan jari dan apresiasi setiap huruf yang dikenali anak."
      },
      { tipe: "tulis", huruf: "a", panduan: "Buat lingkaran kecil, lalu tarik garis tegak pendek di kanan." },
      { tipe: "tebak", soal: "Kata 🍎 'apel' diawali bunyi apa?", pilihan: ["aaa (a)", "iii (i)", "uuu (u)"], jawaban: 0 }
    ]
  },
  {
    hari: 2,
    judul: "Bunyi Vokal e, o & Tes Telinga",
    kategori: "Fonik Vokal",
    deskripsi: "Melengkapi bunyi vokal e dan o serta latihan deteksi bunyi vokal.",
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
        audioFile: "./audio/e.mp3",
        audioText: "Bunyi huruf ini adalah eee. Eee, ember!"
      },
      {
        tipe: "fonem",
        huruf: "o",
        kapital: "O",
        bunyi: "ooo",
        gambar: "🔥",
        kata: "obor",
        gerakan: "Bentuk lingkaran bulat dengan tangan dan mulut: 'ooo!'",
        tips: "Bibir membentuk lingkaran O saat berbunyi 'ooo'.",
        audioFile: "./audio/o.mp3",
        audioText: "Bunyi huruf ini adalah ooo. Ooo, obor!"
      },
      {
        tipe: "deteksi_bunyi",
        hurufTarget: "o",
        bunyiTarget: "ooo",
        kata: "obor",
        gambar: "🔥",
        adaBunyi: true,
        penjelasan: "Benar! Ada bunyi 'o' di awal dan tengah kata 'obor'."
      },
      { tipe: "tulis", huruf: "e", panduan: "Tarik garis datar ke kanan, lalu melingkar ke atas dan turun." },
      { tipe: "tulis", huruf: "o", panduan: "Buat lingkaran bulat sempurna seperti donat." },
      { tipe: "tebak", soal: "Mana benda yang diawali bunyi 'ooo'?", pilihan: ["🪣 ember", "🔥 obor", "🐟 ikan"], jawaban: 1 }
    ]
  },
  {
    hari: 3,
    judul: "Bunyi 'mmm' (m) & Kata Berulang",
    kategori: "Tahap 1 • Jenjang 1",
    deskripsi: "Mengenal konsonan bibir 'm' dan suku kata terbuka berulang (mama).",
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
        tips: "Ingatkan anak: namanya 'em', tetapi bunyinya cukup rapatkan bibir dan dengungkan 'mmm'.",
        audioFile: "./audio/m.mp3",
        audioText: "Bunyi huruf ini adalah mmm. Mmm, melon!"
      },
      {
        tipe: "blending",
        potongan: ["m", "a"],
        bunyiPotongan: ["mmm", "aaa"],
        hasil: "ma",
        gambar: "👩",
        kataContoh: "mama",
        audioHasil: "mmm, aaa, jadi ma!"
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
      {
        tipe: "segmenting",
        gambar: "👩",
        kata: "mama",
        sukuKata: ["ma", "ma"],
        hurufBunyi: ["m", "a", "m", "a"]
      },
      { tipe: "tulis", huruf: "m", panduan: "Garis pendek turun, lalu buat dua lengkungan bukit ke kanan." },
      { tipe: "tebak", soal: "Bunyi 'mmm' digabung 'aaa' menjadi...", pilihan: ["ma", "mi", "mu"], jawaban: 0 }
    ]
  },
  {
    hari: 4,
    judul: "Bunyi 'b' & Kata bobo, bibi, ibu",
    kategori: "Tahap 1 • Jenjang 1",
    deskripsi: "Mengenal konsonan bibir 'b' dan menyusun kartu suku kata berulang.",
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
        tips: "Ucapkan letupan bibir 'b' pendek tanpa tambahan 'be' panjang.",
        audioFile: "./audio/b.mp3",
        audioText: "Bunyi huruf ini adalah b pendek. Balon!"
      },
      {
        tipe: "blending",
        potongan: ["b", "o", "b", "o"],
        bunyiPotongan: ["b", "ooo", "b", "ooo"],
        hasil: "bobo",
        gambar: "😴",
        kataContoh: "adik bobo",
        audioHasil: "bo, bo, jadi bobo!"
      },
      {
        tipe: "blending",
        potongan: ["i", "b", "u"],
        bunyiPotongan: ["iii", "b", "uuu"],
        hasil: "ibu",
        gambar: "👩‍👦",
        kataContoh: "ibu baik",
        audioHasil: "i, bu, jadi ibu!"
      },
      {
        tipe: "susun_suku",
        gambar: "👩",
        kata: "bibi",
        target: ["bi", "bi"],
        pilihan: ["bi", "ma", "bi", "bu"]
      },
      { tipe: "tulis", huruf: "b", panduan: "Tarik garis lurus dari atas ke bawah, lalu beri perut bulat di kanan bawah." },
      { tipe: "tebak", soal: "Gabungan bunyi 'i' + 'bu' menjadi kata...", pilihan: ["ubi", "ibu", "abu"], jawaban: 1 }
    ]
  },
  {
    hari: 5,
    judul: "Bunyi 'p' & Kata pipi, pipa, api",
    kategori: "Tahap 1 • Jenjang 2",
    deskripsi: "Mengenal bunyi 'p' dan suku kata konsonan sama (pipi, pipa).",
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
        tips: "Bunyi 'p' hanya embusan udara lembut di bibir tanpa getaran tenggorokan.",
        audioFile: "./audio/p.mp3",
        audioText: "Bunyi huruf ini adalah p lembut. Pisang!"
      },
      {
        tipe: "blending",
        potongan: ["p", "i", "p", "i"],
        bunyiPotongan: ["p", "iii", "p", "iii"],
        hasil: "pipi",
        gambar: "😊",
        kataContoh: "pipi bulat",
        audioHasil: "pi, pi, jadi pipi!"
      },
      {
        tipe: "blending",
        potongan: ["p", "i", "p", "a"],
        bunyiPotongan: ["p", "iii", "p", "aaa"],
        hasil: "pipa",
        gambar: "🚰",
        kataContoh: "pipa air",
        audioHasil: "pi, pa, jadi pipa!"
      },
      {
        tipe: "segmenting",
        gambar: "🚰",
        kata: "pipa",
        sukuKata: ["pi", "pa"],
        hurufBunyi: ["p", "i", "p", "a"]
      },
      { tipe: "tulis", huruf: "p", panduan: "Garis lurus turun agak panjang, lalu beri kepala bulat di kanan atas." },
      { tipe: "tebak", soal: "Kata 🔥 'api' diakhiri suku kata...", pilihan: ["pa", "pi", "pu"], jawaban: 1 }
    ]
  },
  {
    hari: 6,
    judul: "Bunyi 'w' & 'h' (bawa, bahu)",
    kategori: "Tahap 1 • Jenjang 3",
    deskripsi: "Melengkapi konsonan Tahap 1 (w, h) dan merangkainya menjadi kata terbuka.",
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
        audioFile: "./audio/w.mp3",
        audioText: "Bunyi huruf ini adalah w lembut. Wortel!"
      },
      {
        tipe: "fonem",
        huruf: "h",
        kapital: "H",
        bunyi: "hhh",
        gambar: "🐅",
        kata: "harimau",
        gerakan: "Taro telapak tangan di depan mulut lalu embuskan napas hangat: 'hhh!'",
        tips: "Minta anak merasakan udara hangat di telapak tangan saat berbunyi 'hhh'.",
        audioFile: "./audio/h.mp3",
        audioText: "Bunyi huruf ini adalah hhh. Harimau!"
      },
      {
        tipe: "blending",
        potongan: ["b", "a", "w", "a"],
        bunyiPotongan: ["b", "aaa", "w", "aaa"],
        hasil: "bawa",
        gambar: "🎒",
        kataContoh: "bawa tas",
        audioHasil: "ba, wa, jadi bawa!"
      },
      {
        tipe: "blending",
        potongan: ["b", "a", "h", "u"],
        bunyiPotongan: ["b", "aaa", "hhh", "uuu"],
        hasil: "bahu",
        gambar: "🧍",
        kataContoh: "bahu kuat",
        audioHasil: "ba, hu, jadi bahu!"
      },
      {
        tipe: "deteksi_bunyi",
        hurufTarget: "h",
        bunyiTarget: "hhh",
        kata: "hiu",
        gambar: "🦈",
        adaBunyi: true,
        penjelasan: "Betul! Kata 'hiu' diawali bunyi napas hangat 'hhh'."
      },
      { tipe: "tulis", huruf: "w", panduan: "Tarik garis miring turun, naik, turun, lalu naik lagi." }
    ]
  },
  {
    hari: 7,
    judul: "Evaluasi Minggu 1 (Vokal + m,b,p,w,h)",
    kategori: "Review Minggu 1",
    deskripsi: "Merangkai semua bunyi Tahap 1 menjadi kata & kalimat pendek bersama Orang Tua.",
    icon: "🏆",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["u", "b", "i"],
        bunyiPotongan: ["uuu", "b", "iii"],
        hasil: "ubi",
        gambar: "🍠",
        kataContoh: "ubi manis",
        audioHasil: "u, bi, jadi ubi!"
      },
      {
        tipe: "susun_suku",
        gambar: "🎒",
        kata: "bawa",
        target: ["ba", "wa"],
        pilihan: ["wa", "pi", "ba", "ma"]
      },
      {
        tipe: "cerita_mini",
        judul: "Cerita Ibu & Ubi",
        hurufFokus: "b",
        gambar: "🍠",
        kalimat: "Ibu bawa ubi.",
        pertanyaanOrtu: "Siapa yang membawa ubi di cerita ini? Coba tunjuk kata 'ibu' dan 'ubi'!",
        tipsOrtu: "Tekankan bunyi 'b' pada kata ibu, bawa, dan ubi sambil menunjuk tiap kata."
      },
      { tipe: "tulis", huruf: "ibu", panduan: "Tulis kata 'ibu' (coba juga Tahap 2 Baki Pasir!)." },
      { tipe: "tebak", soal: "Mana kata yang cocok dengan gambar 🍠?", pilihan: ["api", "ubi", "ibu"], jawaban: 1 }
    ]
  },

  // =========================================================================
  // MINGGU 2 (HARI 8–14): Konsonan Tahap 2 (d, n, t, k, g, y, z)
  // Jenjang Kata 2–3: Suku Terbuka Konsonan Sama & Terbuka Campuran
  // =========================================================================
  {
    hari: 8,
    judul: "Bunyi 'd' & Kata dadu, budi",
    kategori: "Tahap 2 • Jenjang 2",
    deskripsi: "Mengenal bunyi 'd', membedakannya dari 'b', dan segmenting suku kata.",
    icon: "🎲",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "d",
        kapital: "D",
        bunyi: "d",
        gambar: "🎲",
        kata: "dadu",
        gerakan: "Ketuk meja pelan seperti drum: 'd, d, d!'",
        tips: "Bantu anak mengingat: huruf 'd' punya perut di kiri, berbeda dengan 'b'.",
        audioFile: "./audio/d.mp3",
        audioText: "Bunyi huruf ini adalah d pendek. Dadu!"
      },
      {
        tipe: "blending",
        potongan: ["d", "a", "d", "u"],
        bunyiPotongan: ["d", "aaa", "d", "uuu"],
        hasil: "dadu",
        gambar: "🎲",
        kataContoh: "main dadu",
        audioHasil: "da, du, jadi dadu!"
      },
      {
        tipe: "blending",
        potongan: ["b", "u", "d", "i"],
        bunyiPotongan: ["b", "uuu", "d", "iii"],
        hasil: "budi",
        gambar: "👦",
        kataContoh: "nama budi",
        audioHasil: "bu, di, jadi budi!"
      },
      {
        tipe: "segmenting",
        gambar: "🎲",
        kata: "dadu",
        sukuKata: ["da", "du"],
        hurufBunyi: ["d", "a", "d", "u"]
      },
      { tipe: "tulis", huruf: "d", panduan: "Buat lingkaran kecil dulu, lalu tarik garis tegak panjang di kanan." },
      { tipe: "tebak", soal: "Gambar 🎲 dibaca...", pilihan: ["dadu", "budi", "pipa"], jawaban: 0 }
    ]
  },
  {
    hari: 9,
    judul: "Bunyi 'nnn' (n) & Kata ini, mana",
    kategori: "Tahap 2 • Jenjang 3",
    deskripsi: "Mengenal bunyi dengung 'nnn', tes telinga, dan menyusun suku kata.",
    icon: "🍍",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "n",
        kapital: "N",
        bunyi: "nnn",
        gambar: "🍍",
        kata: "nanas",
        gerakan: "Rentangkan tangan seperti pesawat terbang sambil berbunyi 'nnnnn!'",
        tips: "Tempelkan ujung lidah di belakang gigi atas lalu dengungkan 'nnn', bukan 'en'.",
        audioFile: "./audio/n.mp3",
        audioText: "Bunyi huruf ini adalah nnn. Nnn, nanas!"
      },
      {
        tipe: "blending",
        potongan: ["i", "n", "i"],
        bunyiPotongan: ["iii", "nnn", "iii"],
        hasil: "ini",
        gambar: "👇",
        kataContoh: "ini dadu",
        audioHasil: "i, ni, jadi ini!"
      },
      {
        tipe: "deteksi_bunyi",
        hurufTarget: "n",
        bunyiTarget: "nnn",
        kata: "nanas",
        gambar: "🍍",
        adaBunyi: true,
        penjelasan: "Benar! Ada bunyi 'nnn' di awal dan tengah kata 'nanas'."
      },
      {
        tipe: "susun_suku",
        gambar: "🧭",
        kata: "mana",
        target: ["ma", "na"],
        pilihan: ["na", "du", "ma", "bi"]
      },
      { tipe: "tulis", huruf: "n", panduan: "Garis pendek turun, lalu buat satu lengkungan bukit ke kanan." },
      { tipe: "tebak", soal: "Kata 🍍 'nanas' diawali bunyi...", pilihan: ["mmm", "nnn", "hhh"], jawaban: 1 }
    ]
  },
  {
    hari: 10,
    judul: "Bunyi 't' & Kata mata, pita, topi",
    kategori: "Tahap 2 • Jenjang 3",
    deskripsi: "Mengenal bunyi ketukan lidah 't' dan memecah suku kata terbuka.",
    icon: "👁️",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "t",
        kapital: "T",
        bunyi: "t",
        gambar: "🤠",
        kata: "topi",
        gerakan: "Tengok kanan-kiri seperti jam berdetak: 't, t, t!'",
        tips: "Ucapkan bunyi 't' pendek di ujung lidah, bukan 'te' panjang.",
        audioFile: "./audio/t.mp3",
        audioText: "Bunyi huruf ini adalah t pendek. Topi!"
      },
      {
        tipe: "blending",
        potongan: ["m", "a", "t", "a"],
        bunyiPotongan: ["mmm", "aaa", "t", "aaa"],
        hasil: "mata",
        gambar: "👁️",
        kataContoh: "mata cerah",
        audioHasil: "ma, ta, jadi mata!"
      },
      {
        tipe: "blending",
        potongan: ["p", "i", "t", "a"],
        bunyiPotongan: ["p", "iii", "t", "aaa"],
        hasil: "pita",
        gambar: "🎀",
        kataContoh: "pita merah",
        audioHasil: "pi, ta, jadi pita!"
      },
      {
        tipe: "segmenting",
        gambar: "👁️",
        kata: "mata",
        sukuKata: ["ma", "ta"],
        hurufBunyi: ["m", "a", "t", "a"]
      },
      { tipe: "tulis", huruf: "t", panduan: "Tarik garis tegak ke bawah, lalu beri garis silang kecil di atas." },
      { tipe: "tebak", soal: "Bunyi awal dari gambar 🤠 'topi' adalah...", pilihan: ["t", "p", "d"], jawaban: 0 }
    ]
  },
  {
    hari: 11,
    judul: "Bunyi 'k' & Poster Cerita Koko Katak",
    kategori: "Tahap 2 • Jenjang 2–3",
    deskripsi: "Mengenal bunyi 'k' lewat kata kaki, koki, buku & cerita Koko Si Katak.",
    icon: "🐸",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "k",
        kapital: "K",
        bunyi: "k",
        gambar: "🐸",
        kata: "katak",
        gerakan: "Lompat kecil seperti katak sambil berbunyi 'k, k, k!'",
        tips: "Bunyikan 'k' singkat dari pangkal lidah, jangan disebut 'ka'.",
        audioFile: "./audio/k.mp3",
        audioText: "Bunyi huruf ini adalah k pendek. Katak!"
      },
      {
        tipe: "blending",
        potongan: ["k", "a", "k", "i"],
        bunyiPotongan: ["k", "aaa", "k", "iii"],
        hasil: "kaki",
        gambar: "👣",
        kataContoh: "kaki kuat",
        audioHasil: "ka, ki, jadi kaki!"
      },
      {
        tipe: "blending",
        potongan: ["k", "o", "k", "i"],
        bunyiPotongan: ["k", "ooo", "k", "iii"],
        hasil: "koki",
        gambar: "👨‍🍳",
        kataContoh: "koki hebat",
        audioHasil: "ko, ki, jadi koki!"
      },
      {
        tipe: "blending",
        potongan: ["b", "u", "k", "u"],
        bunyiPotongan: ["b", "uuu", "k", "uuu"],
        hasil: "buku",
        gambar: "📚",
        kataContoh: "buku cerita",
        audioHasil: "bu, ku, jadi buku!"
      },
      {
        tipe: "cerita_mini",
        judul: "Koko Si Katak & Kiki",
        hurufFokus: "k",
        gambar: "🐸",
        kalimat: "Koko dan Kiki suka kuda.",
        pertanyaanOrtu: "Hewan apa saja yang berbunyi awal 'k' di cerita tadi? (katak, kelinci, kuda!)",
        tipsOrtu: "Ajak anak menirukan lompatan Koko si katak atau Kiki si kelinci agar belajar makin seru."
      },
      { tipe: "tulis", huruf: "k", panduan: "Garis tegak panjang, lalu dua garis miring kecil di bawah kanan." }
    ]
  },
  {
    hari: 12,
    judul: "Bunyi 'g' & Kata gigi, tiga, pagi",
    kategori: "Tahap 2 • Jenjang 1–3",
    deskripsi: "Mengenal bunyi tenggorokan 'g' dan berburu kartu suku kata.",
    icon: "🦷",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "g",
        kapital: "G",
        bunyi: "g",
        gambar: "🐘",
        kata: "gajah",
        gerakan: "Pegang leher saat berbunyi 'g, g, g' untuk merasakan getarannya!",
        tips: "Ajak anak merasakan getaran lembut di leher saat berbunyi 'g'.",
        audioFile: "./audio/g.mp3",
        audioText: "Bunyi huruf ini adalah g pendek. Gajah!"
      },
      {
        tipe: "blending",
        potongan: ["g", "i", "g", "i"],
        bunyiPotongan: ["g", "iii", "g", "iii"],
        hasil: "gigi",
        gambar: "🦷",
        kataContoh: "sikat gigi",
        audioHasil: "gi, gi, jadi gigi!"
      },
      {
        tipe: "blending",
        potongan: ["t", "i", "g", "a"],
        bunyiPotongan: ["t", "iii", "g", "aaa"],
        hasil: "tiga",
        gambar: "3️⃣",
        kataContoh: "angka tiga",
        audioHasil: "ti, ga, jadi tiga!"
      },
      {
        tipe: "susun_suku",
        gambar: "🌅",
        kata: "pagi",
        target: ["pa", "gi"],
        pilihan: ["gi", "ku", "pa", "ma"]
      },
      { tipe: "tulis", huruf: "g", panduan: "Buat lingkaran kecil, lalu garis turun melengkung ke kiri di bawah." },
      { tipe: "tebak", soal: "Gambar 🦷 dibaca...", pilihan: ["pagi", "gigi", "tiga"], jawaban: 1 }
    ]
  },
  {
    hari: 13,
    judul: "Bunyi 'y' & 'z' (kayu, yoyo, zebra)",
    kategori: "Tahap 2 • Konsonan",
    deskripsi: "Melengkapi konsonan Tahap 2 (y dan z) beserta latihan deteksi bunyi.",
    icon: "🦓",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "y",
        kapital: "Y",
        bunyi: "y",
        gambar: "🪀",
        kata: "yoyo",
        gerakan: "Gerakkan tangan naik-turun seperti main yoyo: 'y, y, y!'",
        tips: "Ucapkan bunyi 'y' pendek tanpa 'ye' panjang.",
        audioFile: "./audio/y.mp3",
        audioText: "Bunyi huruf ini adalah y lembut. Yoyo!"
      },
      {
        tipe: "fonem",
        huruf: "z",
        kapital: "Z",
        bunyi: "zzz",
        gambar: "🦓",
        kata: "zebra",
        gerakan: "Kepakkan tangan seperti lebah terbang sambil berdengung 'zzzzz!'",
        tips: "Bantu anak merasakan getaran tenggorokan saat berbunyi 'zzz'.",
        audioFile: "./audio/z.mp3",
        audioText: "Bunyi huruf ini adalah zzz. Zebra!"
      },
      {
        tipe: "blending",
        potongan: ["k", "a", "y", "u"],
        bunyiPotongan: ["k", "aaa", "y", "uuu"],
        hasil: "kayu",
        gambar: "🪵",
        kataContoh: "meja kayu",
        audioHasil: "ka, yu, jadi kayu!"
      },
      {
        tipe: "blending",
        potongan: ["a", "y", "a", "h"],
        bunyiPotongan: ["aaa", "y", "aaa", "hhh"],
        hasil: "ayah",
        gambar: "👨",
        kataContoh: "ayah hebat",
        audioHasil: "a, yah, jadi ayah!"
      },
      {
        tipe: "deteksi_bunyi",
        hurufTarget: "z",
        bunyiTarget: "zzz",
        kata: "zebra",
        gambar: "🦓",
        adaBunyi: true,
        penjelasan: "Betul! Kata 'zebra' diawali bunyi dengung 'zzz'."
      },
      { tipe: "tulis", huruf: "y", panduan: "Buat lengkungan seperti u, lalu garis turun melengkung ke kiri." }
    ]
  },
  {
    hari: 14,
    judul: "Evaluasi Minggu 2 (d,n,t,k,g,y,z)",
    kategori: "Review Minggu 2",
    deskripsi: "Latihan blending, segmenting, susun suku kata, dan membaca cerita bersama.",
    icon: "🌟",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["k", "u", "d", "a"],
        bunyiPotongan: ["k", "uuu", "d", "aaa"],
        hasil: "kuda",
        gambar: "🐎",
        kataContoh: "kuda kuat",
        audioHasil: "ku, da, jadi kuda!"
      },
      {
        tipe: "segmenting",
        gambar: "📚",
        kata: "buku",
        sukuKata: ["bu", "ku"],
        hurufBunyi: ["b", "u", "k", "u"]
      },
      {
        tipe: "susun_suku",
        gambar: "🐎",
        kata: "kuda",
        target: ["ku", "da"],
        pilihan: ["da", "gi", "ku", "ta"]
      },
      {
        tipe: "cerita_mini",
        judul: "Buku Baru Budi",
        hurufFokus: "k",
        gambar: "📚",
        kalimat: "Budi bawa buku pagi ini.",
        pertanyaanOrtu: "Apa yang dibawa Budi? Buku kesukaanmu tentang apa?",
        tipsOrtu: "Biarkan anak mengetuk setiap kata untuk mendengar bunyinya satu per satu."
      },
      { tipe: "tulis", huruf: "buku", panduan: "Tulis kata 'buku' dengan huruf kecil." }
    ]
  },

  // =========================================================================
  // MINGGU 3 (HARI 15–21): Konsonan Tahap 3 (f, v, j, c) & Tahap 4 Awal (s, l, r)
  // Jenjang Kata 3 (Terbuka Campuran) & Transisi Jenjang 4a (1 Suku Tertutup)
  // =========================================================================
  {
    hari: 15,
    judul: "Bunyi 'f' & 'v' (foto, vas)",
    kategori: "Tahap 3 • Konsonan",
    deskripsi: "Mengenal bunyi hembusan bibir-gigi f dan v serta asesmen tes telinga.",
    icon: "📷",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "f",
        kapital: "F",
        bunyi: "fff",
        gambar: "📷",
        kata: "foto",
        gerakan: "Tempelkan gigi atas ke bibir bawah lalu tiup lembut: 'fffff!'",
        tips: "Bunyi 'f' berupa hembusan udara halus di antara gigi atas dan bibir bawah.",
        audioFile: "./audio/f.mp3",
        audioText: "Bunyi huruf ini adalah fff. Foto!"
      },
      {
        tipe: "fonem",
        huruf: "v",
        kapital: "V",
        bunyi: "vvv",
        gambar: "🏺",
        kata: "vas",
        gerakan: "Pegang setir mobil pura-pura sambil berbunyi 'vvvvv!'",
        tips: "Posisi bibir mirip 'f', dengan getaran lembut.",
        audioFile: "./audio/v.mp3",
        audioText: "Bunyi huruf ini adalah vvv. Vas!"
      },
      {
        tipe: "blending",
        potongan: ["f", "o", "t", "o"],
        bunyiPotongan: ["fff", "ooo", "t", "ooo"],
        hasil: "foto",
        gambar: "📷",
        kataContoh: "foto keluarga",
        audioHasil: "fo, to, jadi foto!"
      },
      {
        tipe: "deteksi_bunyi",
        hurufTarget: "f",
        bunyiTarget: "fff",
        kata: "foto",
        gambar: "📷",
        adaBunyi: true,
        penjelasan: "Benar! Kata 'foto' diawali bunyi 'fff'."
      },
      { tipe: "tulis", huruf: "f", panduan: "Buat lengkungan kail dari atas ke bawah, lalu garis datar kecil di tengah." },
      { tipe: "tebak", soal: "Benda 📷 'foto' diawali bunyi...", pilihan: ["fff", "mmm", "zzz"], jawaban: 0 }
    ]
  },
  {
    hari: 16,
    judul: "Bunyi 'j' & Kata meja, baju, jam",
    kategori: "Tahap 3 • Jenjang 3",
    deskripsi: "Mengenal bunyi 'j' dan menyusun suku kata benda di sekitar rumah.",
    icon: "🪑",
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
        audioFile: "./audio/j.mp3",
        audioText: "Bunyi huruf ini adalah j pendek. Jam!"
      },
      {
        tipe: "blending",
        potongan: ["m", "e", "j", "a"],
        bunyiPotongan: ["mmm", "eee", "j", "aaa"],
        hasil: "meja",
        gambar: "🪑",
        kataContoh: "meja belajar",
        audioHasil: "me, ja, jadi meja!"
      },
      {
        tipe: "blending",
        potongan: ["b", "a", "j", "u"],
        bunyiPotongan: ["b", "aaa", "j", "uuu"],
        hasil: "baju",
        gambar: "👕",
        kataContoh: "baju baru",
        audioHasil: "ba, ju, jadi baju!"
      },
      {
        tipe: "susun_suku",
        gambar: "🪑",
        kata: "meja",
        target: ["me", "ja"],
        pilihan: ["ja", "bu", "me", "ka"]
      },
      { tipe: "tulis", huruf: "j", panduan: "Garis turun melengkung ke kiri bawah seperti kail, lalu beri titik di atas." },
      { tipe: "tebak", soal: "Gambar 👕 dibaca...", pilihan: ["baju", "meja", "foto"], jawaban: 0 }
    ]
  },
  {
    hari: 17,
    judul: "Bunyi 'c' & Berburu Kata baca, cuci",
    kategori: "Tahap 3 • Jenjang 3",
    deskripsi: "Mengenal bunyi 'c', permainan mencari suku kata 'baca', dan segmenting.",
    icon: "📖",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "c",
        kapital: "C",
        bunyi: "c",
        gambar: "🌶️",
        kata: "cabe",
        gerakan: "Tekuk tubuh membentuk huruf 'c' (senam huruf) sambil berbunyi 'c, c, c!'",
        tips: "Bunyi 'c' lembut dan singkat, jangan dieja 'ce'.",
        audioFile: "./audio/c.mp3",
        audioText: "Bunyi huruf ini adalah c pendek. Cabe!"
      },
      {
        tipe: "blending",
        potongan: ["b", "a", "c", "a"],
        bunyiPotongan: ["b", "aaa", "c", "aaa"],
        hasil: "baca",
        gambar: "📖",
        kataContoh: "baca buku",
        audioHasil: "ba, ca, jadi baca!"
      },
      {
        tipe: "susun_suku",
        gambar: "📖",
        kata: "baca",
        target: ["ba", "ca"],
        pilihan: ["ca", "bi", "ba", "ku"]
      },
      {
        tipe: "segmenting",
        gambar: "🧼",
        kata: "cuci",
        sukuKata: ["cu", "ci"],
        hurufBunyi: ["c", "u", "c", "i"]
      },
      { tipe: "tulis", huruf: "c", panduan: "Buat lengkungan setengah lingkaran terbuka ke kanan." },
      { tipe: "tebak", soal: "Bunyi 'ba' digabung 'ca' menjadi...", pilihan: ["kaca", "baca", "cuci"], jawaban: 1 }
    ]
  },
  {
    hari: 18,
    judul: "Bunyi 'sss' (s) & Kata susu, dasi, sapi",
    kategori: "Tahap 4 • Jenjang 1–3",
    deskripsi: "Mengenal bunyi desis 'sss' yang panjang dan merangkainya dengan vokal.",
    icon: "🥛",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "s",
        kapital: "S",
        bunyi: "sss",
        gambar: "🐮",
        kata: "sapi",
        gerakan: "Gerakkan tangan meliuk seperti ular sambil mendesis 'sssss!'",
        tips: "Jangan dieja 'es'! Ucapkan bunyi desis 'sss' saja supaya mudah di-blending (sss+uuu = su).",
        audioFile: "./audio/s.mp3",
        audioText: "Bunyi huruf ini adalah sss. Sss, sapi!"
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
        potongan: ["d", "a", "s", "i"],
        bunyiPotongan: ["d", "aaa", "sss", "iii"],
        hasil: "dasi",
        gambar: "👔",
        kataContoh: "dasi sekolah",
        audioHasil: "da, si, jadi dasi!"
      },
      {
        tipe: "deteksi_bunyi",
        hurufTarget: "s",
        bunyiTarget: "sss",
        kata: "buku",
        gambar: "📚",
        adaBunyi: false,
        penjelasan: "Benar! Kata 'buku' tidak memiliki bunyi desis 'sss'."
      },
      { tipe: "tulis", huruf: "s", panduan: "Buat lekukan meliuk seperti badan ular dari atas ke bawah." },
      { tipe: "tebak", soal: "Bunyi awal dari kata 🥛 'susu' adalah...", pilihan: ["mmm", "sss", "fff"], jawaban: 1 }
    ]
  },
  {
    hari: 19,
    judul: "Bunyi 'lll' (l) & Kata lele, bola, lima",
    kategori: "Tahap 4 • Jenjang 1–3",
    deskripsi: "Mengenal bunyi 'lll', segmenting, dan menyusun suku kata.",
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
        audioFile: "./audio/l.mp3",
        audioText: "Bunyi huruf ini adalah lll. Lll, lemon!"
      },
      {
        tipe: "blending",
        potongan: ["l", "e", "l", "e"],
        bunyiPotongan: ["lll", "eee", "lll", "eee"],
        hasil: "lele",
        gambar: "🐟",
        kataContoh: "ikan lele",
        audioHasil: "le, le, jadi lele!"
      },
      {
        tipe: "blending",
        potongan: ["b", "o", "l", "a"],
        bunyiPotongan: ["b", "ooo", "lll", "aaa"],
        hasil: "bola",
        gambar: "⚽",
        kataContoh: "main bola",
        audioHasil: "bo, la, jadi bola!"
      },
      {
        tipe: "segmenting",
        gambar: "⚽",
        kata: "bola",
        sukuKata: ["bo", "la"],
        hurufBunyi: ["b", "o", "l", "a"]
      },
      {
        tipe: "susun_suku",
        gambar: "5️⃣",
        kata: "lima",
        target: ["li", "ma"],
        pilihan: ["ma", "bo", "li", "sa"]
      },
      { tipe: "tulis", huruf: "l", panduan: "Tarik satu garis lurus panjang dari atas ke bawah." }
    ]
  },
  {
    hari: 20,
    judul: "Bunyi 'rrr' (r) & Cerita Roti Susu",
    kategori: "Tahap 4 • Jenjang 3",
    deskripsi: "Mengenal bunyi getar 'rrr' dan membaca cerita pendek bergambar.",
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
        tips: "Ucapkan getaran 'rrr' tanpa awalan 'er'. Bila anak belum lancar getar, tetap beri pujian!",
        audioFile: "./audio/r.mp3",
        audioText: "Bunyi huruf ini adalah rrr. Rrr, rumah!"
      },
      {
        tipe: "blending",
        potongan: ["r", "o", "t", "i"],
        bunyiPotongan: ["rrr", "ooo", "t", "iii"],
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
        tipe: "cerita_mini",
        judul: "Sarapan Pagi",
        hurufFokus: "r",
        gambar: "🍞",
        kalimat: "{NAMA} suka roti dan susu.",
        pertanyaanOrtu: "Menu sarapan kesukaanmu apa? Coba tunjuk kata 'roti' dan 'susu'!",
        tipsOrtu: "Gunakan tombol 'Baca & Tunjuk Kata' lalu ajak anak menirukan sambil menunjuk layar."
      },
      { tipe: "tulis", huruf: "r", panduan: "Garis pendek turun, lalu beri lengkungan kecil ke kanan atas." },
      { tipe: "tebak", soal: "Kata 🍞 'roti' diawali bunyi...", pilihan: ["lll", "rrr", "sss"], jawaban: 1 }
    ]
  },
  {
    hari: 21,
    judul: "Suku Tertutup 1 Suku (gas, ban, bom, teh)",
    kategori: "Jenjang 4a • KVK",
    deskripsi: "Evaluasi Minggu 3 & mulai Jenjang 4a: kata tertutup 1 suku kata.",
    icon: "🛞",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["g", "a", "s"],
        bunyiPotongan: ["g", "aaa", "sss"],
        hasil: "gas",
        gambar: "🔥",
        kataContoh: "kompor gas",
        audioHasil: "g, a, sss, jadi gas!"
      },
      {
        tipe: "blending",
        potongan: ["b", "a", "n"],
        bunyiPotongan: ["b", "aaa", "nnn"],
        hasil: "ban",
        gambar: "🛞",
        kataContoh: "ban sepeda",
        audioHasil: "b, a, nnn, jadi ban!"
      },
      {
        tipe: "blending",
        potongan: ["t", "e", "h"],
        bunyiPotongan: ["t", "eee", "hhh"],
        hasil: "teh",
        gambar: "🍵",
        kataContoh: "teh hangat",
        audioHasil: "t, e, hhh, jadi teh!"
      },
      {
        tipe: "segmenting",
        gambar: "🍵",
        kata: "teh",
        sukuKata: ["teh"],
        hurufBunyi: ["t", "e", "h"]
      },
      {
        tipe: "susun_suku",
        gambar: "🍞",
        kata: "roti",
        target: ["ro", "ti"],
        pilihan: ["ti", "la", "ro", "su"]
      },
      { tipe: "tulis", huruf: "ban", panduan: "Tulis kata 1 suku tertutup 'ban' dengan rapi." }
    ]
  },

  // =========================================================================
  // MINGGU 4 (HARI 22–30): Jenjang 4b–4c (Suku Tertutup), Jenjang 5 (Digraf
  // ng, ny, kh, sy & Diftong ai, au), Cerita Pembaca Dini & Wisuda 30 Hari
  // =========================================================================
  {
    hari: 22,
    judul: "1 Suku Tertutup (kursi, kasur, bebek)",
    kategori: "Jenjang 4b • Tertutup",
    deskripsi: "Membaca & menyusun kata yang memiliki 1 suku kata tertutup.",
    icon: "🪑",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["k", "u", "r", "s", "i"],
        bunyiPotongan: ["k", "uuu", "rrr", "sss", "iii"],
        hasil: "kursi",
        gambar: "🪑",
        kataContoh: "kursi kayu",
        audioHasil: "kur, si, jadi kursi!"
      },
      {
        tipe: "blending",
        potongan: ["k", "a", "s", "u", "r"],
        bunyiPotongan: ["k", "aaa", "sss", "uuu", "rrr"],
        hasil: "kasur",
        gambar: "🛏️",
        kataContoh: "kasur empuk",
        audioHasil: "ka, sur, jadi kasur!"
      },
      {
        tipe: "blending",
        potongan: ["m", "a", "n", "d", "i"],
        bunyiPotongan: ["mmm", "aaa", "nnn", "d", "iii"],
        hasil: "mandi",
        gambar: "🚿",
        kataContoh: "mandi pagi",
        audioHasil: "man, di, jadi mandi!"
      },
      {
        tipe: "segmenting",
        gambar: "🪑",
        kata: "kursi",
        sukuKata: ["kur", "si"],
        hurufBunyi: ["k", "u", "r", "s", "i"]
      },
      {
        tipe: "susun_suku",
        gambar: "🦆",
        kata: "bebek",
        target: ["be", "bek"],
        pilihan: ["bek", "dut", "be", "ka"]
      },
      { tipe: "tulis", huruf: "bebek", panduan: "Tulis kata 'bebek' dengan rapi." }
    ]
  },
  {
    hari: 23,
    judul: "2 Suku Tertutup (kertas, pensil, bantal)",
    kategori: "Jenjang 4c • Tertutup",
    deskripsi: "Tantangan kata yang memiliki dua suku kata tertutup sekaligus.",
    icon: "✏️",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["ker", "tas"],
        bunyiPotongan: ["ker", "tas"],
        hasil: "kertas",
        gambar: "📄",
        kataContoh: "kertas putih",
        audioHasil: "ker, tas, jadi kertas!"
      },
      {
        tipe: "blending",
        potongan: ["pen", "sil"],
        bunyiPotongan: ["pen", "sil"],
        hasil: "pensil",
        gambar: "✏️",
        kataContoh: "pensil warna",
        audioHasil: "pen, sil, jadi pensil!"
      },
      {
        tipe: "blending",
        potongan: ["sam", "pah"],
        bunyiPotongan: ["sam", "pah"],
        hasil: "sampah",
        gambar: "🗑️",
        kataContoh: "buang sampah",
        audioHasil: "sam, pah, jadi sampah!"
      },
      {
        tipe: "segmenting",
        gambar: "✏️",
        kata: "pensil",
        sukuKata: ["pen", "sil"],
        hurufBunyi: ["p", "e", "n", "s", "i", "l"]
      },
      {
        tipe: "susun_suku",
        gambar: "🛋️",
        kata: "bantal",
        target: ["ban", "tal"],
        pilihan: ["tal", "ker", "ban", "sil"]
      },
      { tipe: "tulis", huruf: "pensil", panduan: "Tulis kata 'pensil' (coba Tahap 3 Mandiri!)." }
    ]
  },
  {
    hari: 24,
    judul: "Digraf 'ng' (gunung, kijang, bunga)",
    kategori: "Jenjang 5 • Digraf",
    deskripsi: "Mengenal satu bunyi sengau dari gabungan dua huruf 'n' dan 'g'.",
    icon: "🏔️",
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
        audioFile: "./audio/ng.mp3",
        audioText: "Dua huruf ini punya satu bunyi, yaitu ng. Seperti pada kata bunga!"
      },
      {
        tipe: "blending",
        potongan: ["gu", "nu", "ng"],
        bunyiPotongan: ["gu", "nu", "nggg"],
        hasil: "gunung",
        gambar: "🏔️",
        kataContoh: "gunung tinggi",
        audioHasil: "gu, nung, jadi gunung!"
      },
      {
        tipe: "blending",
        potongan: ["ki", "ja", "ng"],
        bunyiPotongan: ["ki", "ja", "nggg"],
        hasil: "kijang",
        gambar: "🦌",
        kataContoh: "kijang lari",
        audioHasil: "ki, jang, jadi kijang!"
      },
      {
        tipe: "deteksi_bunyi",
        hurufTarget: "ng",
        bunyiTarget: "nggg",
        kata: "pisang",
        gambar: "🍌",
        adaBunyi: true,
        penjelasan: "Benar! Kata 'pisang' diakhiri bunyi sengau 'ng'."
      },
      { tipe: "tulis", huruf: "bunga", panduan: "Tulis kata 'bunga' dengan rapi." },
      { tipe: "tebak", soal: "Hewan 🦌 di hutan bernama kija...", pilihan: ["ng", "ny", "kh"], jawaban: 0 }
    ]
  },
  {
    hari: 25,
    judul: "Digraf 'ny' (penyu, nyanyi, nyamuk)",
    kategori: "Jenjang 5 • Digraf",
    deskripsi: "Mengenal satu bunyi dari gabungan huruf 'n' dan 'y' beserta segmenting.",
    icon: "🐢",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "ny",
        kapital: "NY",
        bunyi: "ny",
        gambar: "🐢",
        kata: "penyu",
        gerakan: "Pegang mikrofon pura-pura sambil bernyanyi 'nya-nyi!'",
        tips: "Jelaskan bahwa 'n' dan 'y' bergabung menjadi satu bunyi 'ny'.",
        audioFile: "./audio/ny.mp3",
        audioText: "Dua huruf ini punya satu bunyi, yaitu ny. Seperti pada kata penyu!"
      },
      {
        tipe: "blending",
        potongan: ["pe", "ny", "u"],
        bunyiPotongan: ["pe", "ny", "uuu"],
        hasil: "penyu",
        gambar: "🐢",
        kataContoh: "penyu laut",
        audioHasil: "pe, nyu, jadi penyu!"
      },
      {
        tipe: "blending",
        potongan: ["ny", "a", "ny", "i"],
        bunyiPotongan: ["ny", "aaa", "ny", "iii"],
        hasil: "nyanyi",
        gambar: "🎵",
        kataContoh: "nyanyi lagu",
        audioHasil: "nya, nyi, jadi nyanyi!"
      },
      {
        tipe: "segmenting",
        gambar: "🎵",
        kata: "nyanyi",
        sukuKata: ["nya", "nyi"],
        hurufBunyi: ["ny", "a", "ny", "i"]
      },
      { tipe: "tulis", huruf: "penyu", panduan: "Tulis kata 'penyu'." },
      { tipe: "tebak", soal: "Serangga 🦟 yang berdengung di malam hari adalah...", pilihan: ["nyamuk", "kijang", "penyu"], jawaban: 0 }
    ]
  },
  {
    hari: 26,
    judul: "Digraf 'kh' (khas, akhir, khusus)",
    kategori: "Jenjang 5 • Digraf",
    deskripsi: "Mengenal bunyi konsonan ganda 'kh' dari pangkal tenggorokan.",
    icon: "🏁",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "kh",
        kapital: "KH",
        bunyi: "khhh",
        gambar: "🏁",
        kata: "akhir",
        gerakan: "Usap pelan leher sambil mengembuskan bunyi halus 'khhh!'",
        tips: "Jelaskan bahwa 'k' dan 'h' bergandengan menjadi 1 bunyi geseran halus 'kh'.",
        audioFile: "./audio/kh.mp3",
        audioText: "Dua huruf k dan h bergabung menjadi satu bunyi khhh, seperti pada kata akhir!"
      },
      {
        tipe: "blending",
        potongan: ["kh", "a", "s"],
        bunyiPotongan: ["khhh", "aaa", "sss"],
        hasil: "khas",
        gambar: "🍛",
        kataContoh: "makanan khas",
        audioHasil: "khhh, a, sss, jadi khas!"
      },
      {
        tipe: "blending",
        potongan: ["a", "kh", "i", "r"],
        bunyiPotongan: ["aaa", "khhh", "iii", "rrr"],
        hasil: "akhir",
        gambar: "🏁",
        kataContoh: "garis akhir",
        audioHasil: "a, khir, jadi akhir!"
      },
      {
        tipe: "blending",
        potongan: ["kh", "u", "su", "s"],
        bunyiPotongan: ["khhh", "uuu", "su", "sss"],
        hasil: "khusus",
        gambar: "🎁",
        kataContoh: "hadiah khusus",
        audioHasil: "khu, sus, jadi khusus!"
      },
      {
        tipe: "deteksi_bunyi",
        hurufTarget: "kh",
        bunyiTarget: "khhh",
        kata: "akhir",
        gambar: "🏁",
        adaBunyi: true,
        penjelasan: "Betul! Di tengah kata 'akhir' terdapat bunyi digraf 'kh'."
      },
      { tipe: "tulis", huruf: "akhir", panduan: "Tulis kata 'akhir' dengan rapi." }
    ]
  },
  {
    hari: 27,
    judul: "Digraf 'sy' (syal, syukur, asyik)",
    kategori: "Jenjang 5 • Digraf",
    deskripsi: "Mengenal bunyi lembut 'sy' (seperti meminta tenang 'sssy!') dan susun suku kata.",
    icon: "🧣",
    aktivitas: [
      {
        tipe: "fonem",
        huruf: "sy",
        kapital: "SY",
        bunyi: "syyy",
        gambar: "🧣",
        kata: "syal",
        gerakan: "Tempelkan jari telunjuk di bibir sambil berbunyi lembut 'sssy!'",
        tips: "Jelaskan bahwa 's' dan 'y' bergabung menjadi satu bunyi 'sy' yang lembut.",
        audioFile: "./audio/sy.mp3",
        audioText: "Dua huruf s dan y bergabung menjadi satu bunyi syyy, seperti pada kata syal!"
      },
      {
        tipe: "blending",
        potongan: ["sy", "a", "l"],
        bunyiPotongan: ["syyy", "aaa", "lll"],
        hasil: "syal",
        gambar: "🧣",
        kataContoh: "syal hangat",
        audioHasil: "syyy, a, lll, jadi syal!"
      },
      {
        tipe: "blending",
        potongan: ["a", "sy", "i", "k"],
        bunyiPotongan: ["aaa", "syyy", "iii", "k"],
        hasil: "asyik",
        gambar: "🥳",
        kataContoh: "main asyik",
        audioHasil: "a, syik, jadi asyik!"
      },
      {
        tipe: "susun_suku",
        gambar: "🙏",
        kata: "syukur",
        target: ["syu", "kur"],
        pilihan: ["kur", "khas", "syu", "nya"]
      },
      { tipe: "tulis", huruf: "syal", panduan: "Tulis kata 'syal'." },
      { tipe: "tebak", soal: "Kain hangat di leher 🧣 disebut...", pilihan: ["syal", "khas", "penyu"], jawaban: 0 }
    ]
  },
  {
    hari: 28,
    judul: "Diftong ai & au (pantai, gulai, kerbau)",
    kategori: "Jenjang 5 • Diftong",
    deskripsi: "Mengenal bunyi luncur vokal ganda ai & au beserta cerita mini pantai.",
    icon: "🏝️",
    aktivitas: [
      {
        tipe: "blending",
        potongan: ["pa", "n", "t", "ai"],
        bunyiPotongan: ["pa", "nnn", "t", "ai"],
        hasil: "pantai",
        gambar: "🏖️",
        kataContoh: "main di pantai",
        audioHasil: "pan, tai, jadi pantai!"
      },
      {
        tipe: "blending",
        potongan: ["gu", "l", "ai"],
        bunyiPotongan: ["gu", "lll", "ai"],
        hasil: "gulai",
        gambar: "🍲",
        kataContoh: "gulai enak",
        audioHasil: "gu, lai, jadi gulai!"
      },
      {
        tipe: "blending",
        potongan: ["ker", "b", "au"],
        bunyiPotongan: ["ker", "b", "au"],
        hasil: "kerbau",
        gambar: "🐃",
        kataContoh: "kerbau di sawah",
        audioHasil: "ker, bau, jadi kerbau!"
      },
      {
        tipe: "segmenting",
        gambar: "🏖️",
        kata: "pantai",
        sukuKata: ["pan", "tai"],
        hurufBunyi: ["p", "a", "n", "t", "ai"]
      },
      {
        tipe: "cerita_mini",
        judul: "Liburan ke Pantai",
        hurufFokus: "ai",
        gambar: "🏖️",
        kalimat: "{NAMA} main di pantai biru.",
        pertanyaanOrtu: "Kalau main di pantai, kamu suka bikin istana pasir atau main air?",
        tipsOrtu: "Tunjukkan bunyi 'ai' yang meluncur halus di akhir kata 'pantai'."
      },
      { tipe: "tulis", huruf: "pantai", panduan: "Tulis kata 'pantai'." }
    ]
  },
  {
    hari: 29,
    judul: "Buku Cerita: Aku Sudah Besar",
    kategori: "Pembaca Dini",
    deskripsi: "Membaca buku cerita pendek bersama Orang Tua dengan penunjuk kata.",
    icon: "📖",
    aktivitas: [
      {
        tipe: "cerita_mini",
        judul: "Aku Sudah Besar • Hal. 1",
        hurufFokus: "s",
        gambar: "🧒",
        kalimat: "Aku sudah besar dan pintar.",
        pertanyaanOrtu: "Apa hal keren yang sekarang sudah bisa kamu lakukan sendiri di rumah?",
        tipsOrtu: "Ajak anak menunjuk tiap kata saat membaca, bukan sekadar menghafal gambar."
      },
      {
        tipe: "cerita_mini",
        judul: "Aku Sudah Besar • Hal. 2",
        hurufFokus: "k",
        gambar: "🐱",
        kalimat: "Kucing Budi lucu sekali.",
        pertanyaanOrtu: "Kalau kamu punya hewan peliharaan, mau diberi nama siapa?",
        tipsOrtu: "Tanyakan huruf kapital 'B' pada nama 'Budi' sebagai pengingat aturan nama orang."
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
      {
        tipe: "susun_suku",
        gambar: "🏫",
        kata: "sekolah",
        target: ["se", "ko", "lah"],
        pilihan: ["lah", "se", "ku", "ko"]
      },
      { tipe: "tulis", huruf: "aku besar", panduan: "Tulis 'aku besar' di papan tulis." }
    ]
  },
  {
    hari: 30,
    judul: "Wisuda Fonik 30 Hari!",
    kategori: "Tantangan Terakhir",
    deskripsi: "Selamat! Kamu sudah menguasai 28 bunyi huruf, blending, segmenting, dan membaca sendiri.",
    icon: "🎓",
    aktivitas: [
      {
        tipe: "cerita_mini",
        judul: "Juara Membaca!",
        hurufFokus: "b",
        gambar: "🎓",
        kalimat: "{NAMA} sudah bisa baca buku!",
        pertanyaanOrtu: "Wah selamat! Buku cerita apa yang ingin kamu baca bersama Ayah/Ibu setelah ini?",
        tipsOrtu: "Beri pelukan & apresiasi besar atas konsistensi belajar selama 30 hari!"
      },
      {
        tipe: "blending",
        potongan: ["a", "ku", "bi", "sa", "ba", "ca"],
        bunyiPotongan: ["a", "ku", "bi", "sa", "ba", "ca"],
        hasil: "aku bisa baca",
        gambar: "📖",
        kataContoh: "selamat wisuda!",
        audioHasil: "aku bisa baca!"
      },
      {
        tipe: "segmenting",
        gambar: "🏆",
        kata: "juara",
        sukuKata: ["ju", "a", "ra"],
        hurufBunyi: ["j", "u", "a", "r", "a"]
      },
      { tipe: "tulis", huruf: "aku bisa baca", panduan: "Tulis kalimat 'aku bisa baca' dengan bangga!" },
      { tipe: "tebak", soal: "Selamat! Sekarang kamu sudah bisa...", pilihan: ["membaca & menulis", "tidur saja", "diam saja"], jawaban: 0 }
    ]
  }
];