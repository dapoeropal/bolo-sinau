// ============================================================
// BOLO Voice Manager - 3 Mode Suara (Mobile Responsive Fixed)
// 1. Suara AI (Pre-Download Offline via IndexedDB)
// 2. Suara Sendiri (Rekam Langsung via Mikrofon HP)
// 3. Suara HP (Bawaan Browser Gratis)
// ============================================================

(function () {
  "use strict";

  const DB_NAME = "BoloVoiceOfflineDB";
  const DB_VERSION = 1;
  const STORE_NAME = "audio_clips";
  const STRICT_AI_KEY = "bolo_strict_ai_voice";
  const GEMINI_KEY_STORAGE = "gemini_api_key";

  const AI_VOICES = [
    { id: "Kore", name: "👧 Kakak Ceria (AI)" },
    { id: "Puck", name: "🤖 Robot Pintar (AI)" },
    { id: "Leda", name: "📖 Bunda Pendongeng (AI)" },
    { id: "Orus", name: "🤠 Kakak Petualang (AI)" },
    { id: "Zephyr", name: "🧙‍♂️ Kakek Bijak (AI)" },
    { id: "Aoede", name: "🧚‍♀️ Ibu Peri (AI)" },
    { id: "Fenrir", name: "🐻 Paman Beruang (AI)" },
    { id: "Charon", name: "🦸‍♂️ Ksatria (AI)" }
  ];

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const objectUrlCache = {};
  const previewPlayer = new Audio();

  let dbPromise = null;
  let modalOpen = false;
  let activeTab = "ai"; // "ai" | "custom" | "local"
  let activeVoiceId = "local";
  let selectedAiVoice = "Kore";
  let selectedRecordDay = 1;

  let isDownloading = false;
  let cancelRequested = false;
  let downloadingDay = null;
  let statusText = "";
  let progressPct = 0;

  // State Rekam Suara Sendiri
  let mediaRecorder = null;
  let recordingStream = null;
  let recordingChunks = [];
  let recordingTextKey = null;

  let onVoiceSelectCallback = null;
  let staticManifestCache = null;
  let staticManifestPromise = null;

  function loadStaticManifest() {
    if (staticManifestPromise) return staticManifestPromise;
    staticManifestPromise = fetch("./audio/manifest.json", { cache: "no-cache" })
      .then((res) => (res.ok ? res.json() : { voices: [], clips: {} }))
      .then((data) => {
        staticManifestCache = {
          voices: Array.isArray(data?.voices) ? data.voices : [],
          clips: data?.clips && typeof data.clips === "object" ? data.clips : {}
        };
        return staticManifestCache;
      })
      .catch(() => {
        staticManifestCache = { voices: [], clips: {} };
        return staticManifestCache;
      });
    return staticManifestPromise;
  }

  function hasStaticVoice(voiceId) {
    return Boolean(staticManifestCache && staticManifestCache.voices.includes(voiceId));
  }

  // Mulai muat manifest folder audio/ di latar
  loadStaticManifest();

  // ============================================================
  // INDEXEDDB HELPER (PENYIMPANAN PERMANEN DI HP)
  // ============================================================
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("Browser tidak mendukung IndexedDB."));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: "key" });
          store.createIndex("voiceId", "voiceId", { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function saveBlob(voiceId, text, blob) {
    const key = `${voiceId}::${text}`;
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put({
        key,
        voiceId,
        text,
        blob,
        savedAt: Date.now()
      });
      tx.oncomplete = () => {
        if (objectUrlCache[key]) {
          URL.revokeObjectURL(objectUrlCache[key]);
        }
        objectUrlCache[key] = URL.createObjectURL(blob);
        resolve(objectUrlCache[key]);
      };
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getAudioUrl(voiceId, text) {
    const key = `${voiceId}::${text}`;
    if (objectUrlCache[key]) return objectUrlCache[key];

    // 1. Cek paket audio statis yang ditanam di folder audio/ GitHub
    const manifest = await loadStaticManifest();
    if (manifest.clips && manifest.clips[key]) {
      const staticPath = manifest.clips[key].startsWith("./")
        ? manifest.clips[key]
        : `./${manifest.clips[key]}`;
      objectUrlCache[key] = staticPath;
      return staticPath;
    }

    // 2. Cek IndexedDB lokal di HP
    try {
      const db = await openDB();
      return await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => {
          if (req.result && req.result.blob) {
            objectUrlCache[key] = URL.createObjectURL(req.result.blob);
            resolve(objectUrlCache[key]);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }

  async function deleteSingleClip(voiceId, text) {
    const key = `${voiceId}::${text}`;
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => {
        if (objectUrlCache[key]) {
          URL.revokeObjectURL(objectUrlCache[key]);
          delete objectUrlCache[key];
        }
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getSavedKeysForVoice(voiceId) {
    const resultSet = new Set();

    // Masukkan semua key yang sudah tertanam di folder audio/ GitHub
    const manifest = await loadStaticManifest();
    const prefix = `${voiceId}::`;
    Object.keys(manifest.clips || {}).forEach((k) => {
      if (k.startsWith(prefix)) resultSet.add(k);
    });

    try {
      const db = await openDB();
      const idbKeys = await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const idx = tx.objectStore(STORE_NAME).index("voiceId");
        const req = idx.getAllKeys(IDBKeyRange.only(voiceId));
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
      idbKeys.forEach((k) => resultSet.add(k));
    } catch {}

    return resultSet;
  }

  async function deleteVoiceCache(voiceId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const idx = store.index("voiceId");
      const req = idx.openCursor(IDBKeyRange.only(voiceId));
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          const k = cursor.primaryKey;
          if (objectUrlCache[k]) {
            URL.revokeObjectURL(objectUrlCache[k]);
            delete objectUrlCache[k];
          }
          cursor.delete();
          cursor.continue();
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // ============================================================
  // EKSTRAK DAFTAR TEKS FULL (BELAJAR + LATIHAN + UJIAN + SAPAAN)
  // ============================================================
  const BALLOON_TARGETS = [
    "A", "I", "U", "E", "O",
    "BA", "BI", "BU", "CA", "CI", "CU", "DA", "DI", "DU", "GA", "GI", "GU",
    "KA", "KI", "KU", "LA", "LI", "LU", "MA", "MI", "MU", "NA", "NI", "NU",
    "PA", "PI", "PU", "RA", "RO", "RU", "SA", "SI", "SU", "TA", "TI", "TO",
    "BACA", "BUKU", "MATA", "KAKI", "NASI", "SUSU", "SAPI", "ROTI",
    "TOPI", "DADU", "KUDA", "BOLA", "GIGI", "GULA", "PITA", "JARI",
    "RUSA", "TALI", "MEJA", "LABU"
  ];

  const STUDIO_READ_TEXTS = [
    "BACA BUKU", "MATA KAKI", "SAPI SUSU", "ROTI MADU",
    "BOLA BIRU", "KUDA LARI", "TOPI BARU", "NASI TAHU",
    "MAKAN NASI", "MINUM SUSU", "BUNGA MAWAR", "BURUNG TERBANG",
    "NYANYI LAGU", "BEBEK BERENANG", "PISANG KUNING", "PENSIL WARNA",
    "Ini buku Budi. Budi suka baca buku.",
    "Ibu masak nasi di dapur. Nasi ibu enak sekali.",
    "Kucing Budi lucu. Kucing suka makan ikan.",
    "Pagi ini hari cerah. Ayah dan Budi main bola.",
    "Saya pintar membaca. Membaca buku itu sangat seru."
  ];

  function getActivitySpeechText(activity) {
    if (!activity) return "";
    if (activity.tipe === "fonem" || activity.tipe === "suara-gambar") {
      return activity.audioText || `Ini huruf ${activity.huruf}. ${activity.kata}.`;
    }
    if (activity.tipe === "blending") {
      return activity.audioHasil || `Ayo baca bersama: ${activity.hasil}.`;
    }
    if (activity.tipe === "tulis") {
      return `Ayo menulis ${activity.huruf}. Ikuti angka dan lampu yang bergerak ya!`;
    }
    if (activity.tipe === "tebak") {
      return activity.soal;
    }
    return "";
  }

  function getDayTexts(day) {
    const set = new Set();
    (day?.aktivitas || []).forEach((act) => {
      const t = getActivitySpeechText(act);
      if (t) set.add(t);
    });
    return Array.from(set);
  }

  function getExtraPacks() {
    const missions = window.MISI_30_HARI || [];

    // 1. Paket Latihan Game Balon
    const balloonTexts = BALLOON_TARGETS.map((t) => `Pecahkan balon ${t}!`);

    // 2. Paket Latihan Studio Baca & Contoh Pelafalan Misi
    const readingSet = new Set(STUDIO_READ_TEXTS);
    missions.forEach((day) => {
      (day.aktivitas || []).forEach((act) => {
        if ((act.tipe === "fonem" || act.tipe === "suara-gambar") && (act.kata || act.huruf)) {
          readingSet.add(act.kata || act.huruf);
        } else if (act.tipe === "blending" && act.hasil) {
          readingSet.add(act.hasil);
        }
      });
    });

    // 3. Paket Mode Ujian Bintang (instruksi + soal dengar)
    const examSet = new Set([
      "Manakah tulisan yang cocok dengan gambar ini?",
      "Sekarang giliran kamu! Bacalah tulisan di layar dengan suara lantang!"
    ]);
    missions.forEach((day) => {
      (day.aktivitas || []).forEach((act) => {
        if (act.tipe === "blending" && act.hasil) {
          examSet.add(`Pilih tulisan yang berbunyi: ${String(act.hasil).toUpperCase()}`);
        } else if ((act.tipe === "fonem" || act.tipe === "suara-gambar") && act.huruf) {
          examSet.add(`Pilih tulisan yang berbunyi: ${String(act.huruf).toUpperCase()}`);
        }
      });
    });

    // 4. Paket Sapaan Profil Anak & Pujian Kuis
    const greetSet = new Set(["Ayo coba lagi, pasti bisa!"]);
    try {
      const savedProfiles = JSON.parse(localStorage.getItem("bolo_profiles_v1") || "[]");
      savedProfiles.forEach((p) => {
        if (p && p.isFilled && p.name) {
          const nama = String(p.name).trim();
          greetSet.add(`Halo ${nama}! Selamat datang di Bolo Sinau! Ayo kita belajar membaca bersama!`);
          greetSet.add(`Halo ${nama}! Selamat datang di Bolo Sinau!`);
          greetSet.add(`Hore! Jawabanmu benar ${nama}! Hebat!`);
        }
      });
    } catch {}

    return [
      { id: "latihan_balon", badge: "LATIHAN", title: "🎈 Game Balon Suku Kata", texts: balloonTexts },
      { id: "latihan_baca", badge: "LATIHAN", title: "🎤 Studio & Contoh Baca AI", texts: Array.from(readingSet) },
      { id: "ujian", badge: "UJIAN", title: "🏆 Mode Ujian Bintang (Semua Soal)", texts: Array.from(examSet) },
      { id: "sapaan", badge: "SAPAAN", title: "👋 Sapaan Profil Anak & Kuis", texts: Array.from(greetSet) }
    ];
  }

  // ============================================================
  // GEMINI TTS FETCHER
  // ============================================================
  function base64ToArrayBuffer(base64) {
    const bin = window.atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function pcmToWav(pcmData, sampleRate) {
    const dataSize = pcmData.byteLength;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);
    const write = (off, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };
    write(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    write(8, "WAVE");
    write(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    write(36, "data");
    view.setUint32(40, dataSize, true);
    new Uint8Array(buffer, 44).set(new Uint8Array(pcmData));
    return buffer;
  }

  function getVoicePrefix(voiceId) {
    const map = {
      Fenrir: "Bacakan dengan suara paman beruang yang ramah, hangat, dan lucu untuk anak: ",
      Puck: "Bacakan dengan suara robot pintar yang ceria dan seru untuk anak: ",
      Kore: "Bacakan dengan suara kakak perempuan yang ceria, lembut, dan semangat untuk anak: ",
      Aoede: "Bacakan dengan suara ibu peri yang lembut dan ajaib untuk anak: ",
      Leda: "Bacakan dengan intonasi bunda pendongeng yang ramah dan menyenangkan: ",
      Orus: "Bacakan dengan suara kakak petualang yang enerjik dan ramah anak: ",
      Zephyr: "Bacakan dengan suara kakek bijak yang sabar dan hangat: ",
      Charon: "Bacakan dengan suara ksatria yang gagah namun ramah untuk anak: "
    };
    return map[voiceId] || "Bacakan dengan suara ramah dan jelas untuk anak belajar membaca: ";
  }

  async function fetchGeminiBlob(text, voiceId) {
    const key = (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim();
    if (!key) throw new Error("NO_KEY");

    const payload = {
      contents: [{ parts: [{ text: `${getVoicePrefix(voiceId)}${text}` }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } }
        }
      },
      model: "gemini-2.5-flash-preview-tts"
    };

    let url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${key}`;
    let res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      if (res.status === 429) throw new Error("429");
      url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(res.status === 429 ? "429" : `HTTP_${res.status}`);
    }

    const data = await res.json();
    const audioData = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!audioData || !audioData.data) throw new Error("EMPTY_AUDIO");

    const srMatch = audioData.mimeType?.match(/rate=(\d+)/);
    const sr = srMatch ? parseInt(srMatch[1], 10) : 24000;
    const wav = pcmToWav(base64ToArrayBuffer(audioData.data), sr);
    return new Blob([wav], { type: "audio/wav" });
  }

  // ============================================================
  // DOWNLOAD SUARA AI PER HARI (DENGAN JEDA AMAN)
  // ============================================================
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function downloadQueue(rawItems) {
    const key = (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim();
    if (!key) {
      statusText = "🔑 Isi API Key Gemini dulu lalu klik Simpan sebelum mengunduh Suara AI.";
      renderModal();
      return;
    }

    isDownloading = true;
    cancelRequested = false;
    progressPct = 0;

    const savedKeys = await getSavedKeysForVoice(selectedAiVoice);
    const seen = new Set();
    const queue = [];

    rawItems.forEach((item) => {
      if (!item.text || seen.has(item.text)) return;
      seen.add(item.text);
      const k = `${selectedAiVoice}::${item.text}`;
      if (!savedKeys.has(k)) {
        queue.push(item);
      }
    });

    if (queue.length === 0) {
      isDownloading = false;
      statusText = "✅ Semua suara pada paket tersebut sudah tersimpan lengkap di HP!";
      renderModal();
      return;
    }

    let done = 0;
    for (let i = 0; i < queue.length; i++) {
      if (cancelRequested) {
        statusText = `⏹️ Download dihentikan (${done}/${queue.length} suara tersimpan).`;
        break;
      }

      const item = queue[i];
      downloadingDay = item.tag;
      statusText = `⬇️ Mengunduh ${item.label} (${i + 1}/${queue.length})...`;
      progressPct = Math.round((i / queue.length) * 100);
      renderModal();

      try {
        const blob = await fetchGeminiBlob(item.text, selectedAiVoice);
        await saveBlob(selectedAiVoice, item.text, blob);
        done++;
        progressPct = Math.round(((i + 1) / queue.length) * 100);
        renderModal();

        if (i < queue.length - 1 && !cancelRequested) {
          await sleep(2200);
        }
      } catch (err) {
        if (err.message === "429") {
          statusText = `⚠️ Kuota per menit Gemini penuh. Tunggu 1 menit lalu klik Unduh lagi (${done} suara baru sudah aman tersimpan dan otomatis dilanjutkan!).`;
        } else {
          statusText = `⚠️ Gagal mengunduh (${err.message}). Cek koneksi internet atau API Key.`;
        }
        break;
      }
    }

    if (!cancelRequested && done === queue.length) {
      statusText = `🎉 Selesai! ${done} suara AI berhasil disimpan offline di HP.`;
      progressPct = 100;
    }

    isDownloading = false;
    downloadingDay = null;
    renderModal();
  }

  function downloadDays(dayList) {
    const items = [];
    dayList.forEach((day) => {
      getDayTexts(day).forEach((text) => {
        items.push({ tag: `day-${day.hari}`, label: `Hari ke-${day.hari}`, text });
      });
    });
    return downloadQueue(items);
  }

  function downloadExtraPack(packId) {
    const pack = getExtraPacks().find((p) => p.id === packId);
    if (!pack) return;
    const items = pack.texts.map((text) => ({
      tag: `pack-${pack.id}`,
      label: pack.title,
      text
    }));
    return downloadQueue(items);
  }

  function downloadFullAllInOne() {
    const missions = window.MISI_30_HARI || [];
    const items = [];
    // Urutan prioritas: Sapaan -> 30 Hari Belajar -> Latihan -> Ujian
    const extras = getExtraPacks();
    const sapaan = extras.find((p) => p.id === "sapaan");
    if (sapaan) {
      sapaan.texts.forEach((text) => items.push({ tag: `pack-${sapaan.id}`, label: sapaan.title, text }));
    }
    missions.forEach((day) => {
      getDayTexts(day).forEach((text) => {
        items.push({ tag: `day-${day.hari}`, label: `Hari ke-${day.hari}`, text });
      });
    });
    extras
      .filter((p) => p.id !== "sapaan")
      .forEach((pack) => {
        pack.texts.forEach((text) => items.push({ tag: `pack-${pack.id}`, label: pack.title, text }));
      });
    return downloadQueue(items);
  }

  // ============================================================
  // REKAM SUARA SENDIRI (MEDIARECORDER -> INDEXEDDB)
  // ============================================================
  function releaseMic() {
    if (recordingStream) {
      recordingStream.getTracks().forEach((t) => t.stop());
      recordingStream = null;
    }
    mediaRecorder = null;
    recordingTextKey = null;
  }

  async function startRecordingClip(text) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      statusText = "⚠️ Browser tidak mendukung rekam suara. Pastikan membuka lewat link HTTPS (GitHub Pages) di Chrome.";
      renderModal();
      return;
    }

    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      return;
    }

    try {
      previewPlayer.pause();
      recordingStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeCandidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
      const supportedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m));

      mediaRecorder = supportedMime
        ? new MediaRecorder(recordingStream, { mimeType: supportedMime })
        : new MediaRecorder(recordingStream);

      recordingChunks = [];
      recordingTextKey = text;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordingChunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const mime = mediaRecorder?.mimeType || "audio/webm";
        const recordedText = recordingTextKey;
        const blob = new Blob(recordingChunks, { type: mime });
        releaseMic();

        if (blob.size > 0 && recordedText) {
          await saveBlob("custom", recordedText, blob);
          statusText = `✅ Rekaman tersimpan! ("${recordedText.slice(0, 32)}...")`;
        }
        renderModal();
      };

      mediaRecorder.start();
      statusText = "🔴 Sedang merekam... Bacakan kalimatnya lalu tekan tombol STOP!";
      renderModal();
    } catch {
      releaseMic();
      statusText = "⚠️ Izin mikrofon ditolak atau tidak tersedia. Izinkan mikrofon di pengaturan Chrome HP ya Bolo!";
      renderModal();
    }
  }

  function stopRecordingClip() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
    } else {
      releaseMic();
      renderModal();
    }
  }

  async function playPreviewClip(voiceId, text) {
    const url = await getAudioUrl(voiceId, text);
    if (!url) return;
    previewPlayer.pause();
    previewPlayer.src = url;
    previewPlayer.play().catch(() => {});
  }

  // ============================================================
  // MODE ANTI SAHUT-SAHUTAN SUARA HP (DEFAULT: AKTIF)
  // ============================================================
  function isStrictAiMode() {
    const val = localStorage.getItem(STRICT_AI_KEY);
    return val === null ? true : val === "true";
  }

  function setStrictAiMode(val) {
    localStorage.setItem(STRICT_AI_KEY, val ? "true" : "false");
  }

  // ============================================================
  // UI MODAL PENGATURAN SUARA (RAPI & ANTI-NABRAK DI LAYAR HP)
  // ============================================================
  function ensureContainer() {
    let el = document.getElementById("bolo-voice-manager-root");
    if (!el) {
      el = document.createElement("div");
      el.id = "bolo-voice-manager-root";
      document.body.appendChild(el);
    }
    return el;
  }

  function selectAndApplyVoice(voiceId) {
    activeVoiceId = voiceId;
    if (typeof onVoiceSelectCallback === "function") {
      onVoiceSelectCallback(voiceId);
    }
    const labelMap = {
      local: "📱 Suara HP (Gratis)",
      custom: "🎤 Suara Sendiri (Rekamanmu)"
    };
    const aiObj = AI_VOICES.find((v) => v.id === voiceId);
    statusText = `✅ Suara aktif sekarang: ${aiObj ? aiObj.name : labelMap[voiceId] || voiceId}`;
    renderModal();
  }

  async function renderModal() {
    const container = ensureContainer();
    if (!modalOpen) {
      container.innerHTML = "";
      return;
    }

    // Simpan posisi scroll agar tidak lompat ke atas saat update status
    const prevScrollEl = document.getElementById("vm-scroll-body");
    const savedScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;

    const missions = window.MISI_30_HARI || [];
    const strictOn = isStrictAiMode();
    const savedKey = (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim();

    let tabContentHtml = "";

    // ---------------- TAB 1: SUARA AI (DOWNLOAD DULU) ----------------
    if (activeTab === "ai") {
      const savedKeys = await getSavedKeysForVoice(selectedAiVoice);
      const extraPacks = getExtraPacks();

      // Hitung total unik gabungan (Belajar + Latihan + Ujian + Sapaan)
      const allUniqueTexts = new Set();
      missions.forEach((d) => getDayTexts(d).forEach((t) => allUniqueTexts.add(t)));
      extraPacks.forEach((p) => p.texts.forEach((t) => allUniqueTexts.add(t)));

      const totalAllClips = allUniqueTexts.size;
      let totalSavedClips = 0;
      allUniqueTexts.forEach((t) => {
        if (savedKeys.has(`${selectedAiVoice}::${t}`)) totalSavedClips++;
      });

      let totalCompleteDays = 0;

      const extraRowsHtml = extraPacks
        .map((pack) => {
          const savedCount = pack.texts.filter((t) => savedKeys.has(`${selectedAiVoice}::${t}`)).length;
          const isFull = pack.texts.length > 0 && savedCount === pack.texts.length;
          const isActiveDl = isDownloading && downloadingDay === `pack-${pack.id}`;

          return `
            <div class="flex items-center justify-between gap-2.5 p-3 rounded-2xl border-2 ${
              isFull
                ? "bg-emerald-50 border-emerald-200"
                : isActiveDl
                  ? "bg-sky-50 border-sky-300"
                  : "bg-violet-50/60 border-violet-200"
            }">
              <div class="min-w-0 flex-1 space-y-1">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="whitespace-nowrap shrink-0 text-[10px] font-black px-2 py-0.5 rounded-full ${
                    isFull ? "bg-emerald-500 text-white" : "bg-violet-200 text-violet-800"
                  }">${pack.badge}</span>
                  <span class="text-xs font-extrabold text-slate-700 truncate">${escapeHtml(pack.title)}</span>
                </div>
                <div class="text-[11px] font-bold ${isFull ? "text-emerald-600" : "text-slate-500"}">
                  ${isFull ? "✅ Siap Offline" : `${savedCount}/${pack.texts.length} audio tersimpan`}
                </div>
              </div>
              ${
                isFull
                  ? `<span class="whitespace-nowrap shrink-0 text-xs font-black text-emerald-600 px-2">✓ Siap</span>`
                  : `<button type="button" data-vm-dl-pack="${pack.id}" ${isDownloading ? "disabled" : ""} class="btn-3d btn-3d-violet whitespace-nowrap shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold disabled:opacity-40 cursor-pointer">
                      ${isActiveDl ? "⏳..." : "⬇️ Unduh"}
                    </button>`
              }
            </div>
          `;
        })
        .join("");

      const dayRowsHtml = missions
        .map((day) => {
          const texts = getDayTexts(day);
          const savedCount = texts.filter((t) => savedKeys.has(`${selectedAiVoice}::${t}`)).length;
          const isFull = texts.length > 0 && savedCount === texts.length;
          if (isFull) totalCompleteDays++;

          const isActiveDl = isDownloading && downloadingDay === `day-${day.hari}`;

          return `
            <div class="flex items-center justify-between gap-2.5 p-3 rounded-2xl border-2 ${
              isFull
                ? "bg-emerald-50 border-emerald-200"
                : isActiveDl
                  ? "bg-sky-50 border-sky-300"
                  : "bg-slate-50 border-slate-200"
            }">
              <div class="min-w-0 flex-1 space-y-1">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="whitespace-nowrap shrink-0 text-[10px] font-black px-2 py-0.5 rounded-full ${
                    isFull ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-700"
                  }">HARI ${day.hari}</span>
                  <span class="text-xs font-extrabold text-slate-700 truncate">${escapeHtml(day.judul)}</span>
                </div>
                <div class="text-[11px] font-bold ${isFull ? "text-emerald-600" : "text-slate-400"}">
                  ${isFull ? "✅ Siap Offline" : `${savedCount}/${texts.length} audio tersimpan`}
                </div>
              </div>
              ${
                isFull
                  ? `<span class="whitespace-nowrap shrink-0 text-xs font-black text-emerald-600 px-2">✓ Siap</span>`
                  : `<button type="button" data-vm-dl-day="${day.hari}" ${isDownloading ? "disabled" : ""} class="btn-3d btn-3d-sky whitespace-nowrap shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold disabled:opacity-40 cursor-pointer">
                      ${isActiveDl ? "⏳..." : "⬇️ Unduh"}
                    </button>`
              }
            </div>
          `;
        })
        .join("");

      const voiceOptionsHtml = AI_VOICES.map(
        (v) => `<option value="${v.id}" ${selectedAiVoice === v.id ? "selected" : ""}>${escapeHtml(v.name)}</option>`
      ).join("");

      tabContentHtml = `
        <div class="space-y-3">
          <!-- Pilih Karakter AI & API Key -->
          <div class="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-3.5 space-y-3">
            <div class="space-y-2">
              <label for="vm-voice-select" class="block text-[11px] font-black text-emerald-800 uppercase tracking-wider">
                Pilih Karakter Suara AI:
              </label>
              <select
                id="vm-voice-select"
                ${isDownloading ? "disabled" : ""}
                class="w-full min-w-0 bg-white border-2 border-emerald-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:border-emerald-400"
              >
                ${voiceOptionsHtml}
              </select>
              <button id="vm-btn-use-ai" type="button" ${isDownloading ? "disabled" : ""} class="btn-3d btn-3d-emerald w-full py-2.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer">
                ${activeVoiceId === selectedAiVoice ? "✅ Sedang Dipakai" : "✓ Pakai Suara AI Ini"}
              </button>
            </div>

            <!-- Input API Key -->
            <div class="flex items-center gap-2 min-w-0">
              <input
                id="vm-inline-apikey"
                type="password"
                placeholder="Tempel API Key Gemini (AIzaSy...)"
                value="${escapeHtml(savedKey)}"
                class="flex-1 min-w-0 w-full bg-white border-2 border-emerald-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 focus:outline-none focus:border-emerald-400"
              />
              <button id="vm-btn-save-apikey" type="button" class="btn-3d bg-slate-800 text-white whitespace-nowrap shrink-0 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer">
                🔑 Simpan
              </button>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-emerald-900 pt-0.5">
              <span>📊 Total Paket: <strong>${totalSavedClips}/${totalAllClips} audio</strong> (${totalCompleteDays}/30 Hari)</span>
              <button id="vm-btn-clear-ai" type="button" ${isDownloading || totalSavedClips === 0 ? "disabled" : ""} class="text-rose-500 hover:underline disabled:opacity-40 cursor-pointer">
                🗑️ Hapus Cache
              </button>
            </div>
          </div>

          <!-- Tombol Unduh 1 Paket Full -->
          <div class="space-y-2">
            ${
              isDownloading
                ? `<button id="vm-btn-stop" type="button" class="btn-3d bg-rose-500 text-white w-full px-4 py-3 rounded-2xl text-xs sm:text-sm font-extrabold cursor-pointer">⏹️ Hentikan Download</button>`
                : `<button id="vm-btn-dl-all" type="button" class="btn-3d btn-3d-sky w-full px-4 py-3 rounded-2xl text-xs sm:text-sm font-fredoka font-bold cursor-pointer">
                    📦 Unduh 1 Paket Full (Belajar + Latihan + Ujian)
                  </button>
                  <button id="vm-btn-dl-next3" type="button" class="btn-3d btn-3d-amber w-full px-3 py-2 rounded-2xl text-xs font-extrabold cursor-pointer">
                    ⚡ Cicil 3 Hari Belajar Berikutnya
                  </button>`
            }
          </div>

          <!-- Paket Latihan, Ujian & Sapaan -->
          <div class="space-y-2 pt-1">
            <div class="text-[11px] font-black text-violet-700 uppercase tracking-wider px-1">
              Paket Latihan, Ujian &amp; Sapaan:
            </div>
            ${extraRowsHtml}
          </div>

          <!-- Daftar Riwayat 30 Hari Belajar -->
          <div class="space-y-2 pt-1">
            <div class="text-[11px] font-black text-slate-500 uppercase tracking-wider px-1">
              Paket Belajar (Misi 30 Hari):
            </div>
            ${dayRowsHtml}
          </div>
        </div>
      `;
    }

    // ---------------- TAB 2: SUARA SENDIRI (REKAM LANGSUNG) ----------------
    if (activeTab === "custom") {
      const savedCustom = await getSavedKeysForVoice("custom");
      const currentDayObj = missions.find((d) => d.hari === selectedRecordDay) || missions[0];
      const dayTexts = currentDayObj ? getDayTexts(currentDayObj) : [];

      const dayOptionsHtml = missions
        .map((d) => {
          const texts = getDayTexts(d);
          const count = texts.filter((t) => savedCustom.has(`custom::${t}`)).length;
          const badge = count === texts.length && texts.length > 0 ? "✅ " : count > 0 ? `(${count}/${texts.length}) ` : "";
          return `<option value="${d.hari}" ${selectedRecordDay === d.hari ? "selected" : ""}>${badge}Hari ${d.hari}: ${escapeHtml(d.judul)}</option>`;
        })
        .join("");

      const clipsHtml = dayTexts
        .map((text, idx) => {
          const isSaved = savedCustom.has(`custom::${text}`);
          const isRecThis = recordingTextKey === text;
          return `
            <div class="p-3 rounded-2xl border-2 space-y-2.5 ${
              isRecThis
                ? "bg-rose-50 border-rose-400"
                : isSaved
                  ? "bg-emerald-50 border-emerald-200"
                  : "bg-slate-50 border-slate-200"
            }">
              <div class="space-y-1">
                <span class="inline-block text-[10px] font-black px-2 py-0.5 rounded-full ${
                  isSaved ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-600"
                }">${isSaved ? "✅ Terekam" : `Audio #${idx + 1}`}</span>
                <p class="text-xs sm:text-sm font-extrabold text-slate-700 leading-snug break-words">
                  "${escapeHtml(text)}"
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                ${
                  isRecThis
                    ? `<button type="button" id="vm-btn-stop-rec" class="btn-3d bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-extrabold animate-pulse cursor-pointer">⏹️ Stop Rekam</button>`
                    : `<button type="button" data-rec-idx="${idx}" ${recordingTextKey ? "disabled" : ""} class="btn-3d bg-rose-500 hover:bg-rose-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold disabled:opacity-40 cursor-pointer">🔴 ${isSaved ? "Rekam Ulang" : "Rekam"}</button>`
                }
                ${
                  isSaved && !isRecThis
                    ? `<button type="button" data-play-idx="${idx}" class="btn-3d btn-3d-emerald px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer" title="Tes Putar">▶️ Putar</button>
                       <button type="button" data-del-idx="${idx}" class="btn-3d bg-white border border-rose-200 text-rose-500 px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer" title="Hapus Rekaman">🗑️</button>`
                    : ""
                }
              </div>
            </div>
          `;
        })
        .join("");

      tabContentHtml = `
        <div class="space-y-3">
          <div class="bg-rose-50/80 border-2 border-rose-200 rounded-2xl p-3.5 space-y-3">
            <div class="space-y-1">
              <div class="text-xs sm:text-sm font-extrabold text-rose-900">🎤 Rekam Suara Ayah / Bunda Sendiri</div>
              <div class="text-[11px] font-semibold text-rose-700 leading-snug">
                Tersimpan permanen di HP &amp; 100% gratis tanpa kuota AI!
              </div>
            </div>

            <button id="vm-btn-use-custom" type="button" class="btn-3d btn-3d-emerald w-full py-2.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer">
              ${activeVoiceId === "custom" ? "✅ Sedang Dipakai" : "✓ Pakai Suara Sendiri"}
            </button>

            <!-- Dropdown Pilih Hari (Full Width, Anti Jebol!) -->
            <div class="space-y-1">
              <label for="vm-rec-day-select" class="block text-[11px] font-black text-rose-900 uppercase tracking-wider">
                Pilih Hari untuk Direkam:
              </label>
              <select
                id="vm-rec-day-select"
                ${recordingTextKey ? "disabled" : ""}
                class="w-full min-w-0 max-w-full bg-white border-2 border-rose-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-rose-400"
              >
                ${dayOptionsHtml}
              </select>
            </div>
          </div>

          <div class="space-y-2.5 pt-1">
            ${clipsHtml}
          </div>
        </div>
      `;
    }

    // ---------------- TAB 3: SUARA HP (GRATIS) ----------------
    if (activeTab === "local") {
      tabContentHtml = `
        <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-5 text-center space-y-4">
          <div class="text-5xl">📱</div>
          <div class="space-y-1">
            <h4 class="font-fredoka text-lg font-bold text-slate-800">Suara Bawaan HP (Gratis)</h4>
            <p class="text-xs sm:text-sm font-semibold text-slate-600 max-w-md mx-auto">
              Menggunakan mesin suara bawaan HP/browser tanpa perlu API Key, tanpa unduh, dan langsung siap dipakai untuk semua 30 hari.
            </p>
          </div>
          <button id="vm-btn-use-local" type="button" class="btn-3d btn-3d-sky px-6 py-3 rounded-2xl font-fredoka font-bold text-sm cursor-pointer">
            ${activeVoiceId === "local" ? "✅ Sedang Dipakai" : "✓ Pakai Suara HP"}
          </button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden card-enter border-emerald-300">
          <!-- Header Modal (Tetap di Atas) -->
          <div class="p-4 sm:p-5 pb-3 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0 bg-white">
            <div class="min-w-0">
              <span class="inline-block text-[10px] font-black text-emerald-700 bg-emerald-100 px-3 py-0.5 rounded-full uppercase">
                Pengaturan Suara Bolo
              </span>
              <h3 class="font-fredoka text-lg sm:text-2xl font-bold text-slate-800 mt-0.5 truncate">
                🎙️ Pilih, Rekam &amp; Unduh Suara
              </h3>
            </div>
            <button id="vm-btn-close" type="button" class="w-9 h-9 shrink-0 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center cursor-pointer">
              ✕
            </button>
          </div>

          <!-- Area Konten Scrollable (Semua Rapi Dalam 1 Scroll) -->
          <div id="vm-scroll-body" class="p-4 sm:p-5 pt-3.5 overflow-y-auto flex-1 space-y-3.5">
            <!-- 3 Tab Pilihan Sumber Suara (Sejajar & Tinggi Sama) -->
            <div class="grid grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
              <button type="button" data-vm-tab="ai" class="py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
                activeTab === "ai" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }">
                <span class="text-base leading-none">🤖</span>
                <span>Suara AI</span>
              </button>
              <button type="button" data-vm-tab="custom" class="py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
                activeTab === "custom" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }">
                <span class="text-base leading-none">🎤</span>
                <span>Suara Sendiri</span>
              </button>
              <button type="button" data-vm-tab="local" class="py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
                activeTab === "local" ? "bg-white text-sky-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }">
                <span class="text-base leading-none">📱</span>
                <span>Suara HP</span>
              </button>
            </div>

            <!-- Toggle Anti Sahut-sahutan -->
            ${
              activeTab !== "local"
                ? `
              <label class="flex items-center justify-between gap-3 bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 cursor-pointer">
                <div class="min-w-0">
                  <div class="text-xs font-extrabold text-amber-950 leading-snug">🔇 Kunci Suara (Anti Sahut-sahutan)</div>
                  <div class="text-[11px] font-semibold text-amber-800/80 leading-snug mt-0.5">
                    Mencegah suara HP ikut bunyi jika rekaman/unduhan belum tersedia.
                  </div>
                </div>
                <input id="vm-strict-toggle" type="checkbox" ${strictOn ? "checked" : ""} class="w-5 h-5 accent-emerald-600 shrink-0 cursor-pointer" />
              </label>
            `
                : ""
            }

            <!-- Status / Progress Bar -->
            ${
              statusText
                ? `
              <div class="bg-slate-100 border border-slate-200 rounded-2xl p-3 space-y-1.5">
                <div class="text-xs font-bold text-slate-700 leading-snug">${escapeHtml(statusText)}</div>
                ${
                  isDownloading || progressPct > 0
                    ? `<div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                         <div class="bg-emerald-500 h-full transition-all duration-300" style="width:${progressPct}%"></div>
                       </div>`
                    : ""
                }
              </div>
            `
                : ""
            }

            <!-- Konten Tab -->
            ${tabContentHtml}
          </div>
        </div>
      </div>
    `;

    // Kembalikan posisi scroll sebelumnya
    const newScrollEl = document.getElementById("vm-scroll-body");
    if (newScrollEl && savedScrollTop > 0) {
      newScrollEl.scrollTop = savedScrollTop;
    }

    // Bind Events Modal
    document.getElementById("vm-btn-close")?.addEventListener("click", () => {
      if (isDownloading) cancelRequested = true;
      if (mediaRecorder && mediaRecorder.state === "recording") mediaRecorder.stop();
      releaseMic();
      previewPlayer.pause();
      modalOpen = false;
      renderModal();
    });

    container.querySelectorAll("[data-vm-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (isDownloading || recordingTextKey) return;
        activeTab = btn.getAttribute("data-vm-tab");
        statusText = "";
        progressPct = 0;
        const sc = document.getElementById("vm-scroll-body");
        if (sc) sc.scrollTop = 0;
        renderModal();
      });
    });

    document.getElementById("vm-strict-toggle")?.addEventListener("change", (e) => {
      setStrictAiMode(e.target.checked);
    });

    // Events Tab AI
    if (activeTab === "ai") {
      document.getElementById("vm-voice-select")?.addEventListener("change", (e) => {
        selectedAiVoice = e.target.value;
        statusText = "";
        progressPct = 0;
        renderModal();
      });

      document.getElementById("vm-btn-use-ai")?.addEventListener("click", () => {
        selectAndApplyVoice(selectedAiVoice);
      });

      document.getElementById("vm-btn-save-apikey")?.addEventListener("click", () => {
        const val = (document.getElementById("vm-inline-apikey")?.value || "").trim();
        localStorage.setItem(GEMINI_KEY_STORAGE, val);
        if (typeof window.BoloSyncApiKey === "function") window.BoloSyncApiKey(val);
        statusText = val ? "✅ API Key tersimpan! Sekarang bisa langsung unduh Suara AI." : "ℹ️ API Key dikosongkan.";
        renderModal();
      });

      document.getElementById("vm-btn-clear-ai")?.addEventListener("click", async () => {
        if (!confirm("Hapus semua file suara AI tersimpan untuk karakter ini?")) return;
        await deleteVoiceCache(selectedAiVoice);
        statusText = "🗑️ Cache suara berhasil dihapus.";
        progressPct = 0;
        renderModal();
      });

      document.getElementById("vm-btn-stop")?.addEventListener("click", () => {
        cancelRequested = true;
      });

      document.getElementById("vm-btn-dl-next3")?.addEventListener("click", async () => {
        const keys = await getSavedKeysForVoice(selectedAiVoice);
        const pendingDays = missions.filter((day) =>
          getDayTexts(day).some((t) => !keys.has(`${selectedAiVoice}::${t}`))
        );
        downloadDays(pendingDays.slice(0, 3));
      });

      document.getElementById("vm-btn-dl-all")?.addEventListener("click", () => {
        downloadFullAllInOne();
      });

      container.querySelectorAll("[data-vm-dl-pack]").forEach((btn) => {
        btn.addEventListener("click", () => {
          downloadExtraPack(btn.getAttribute("data-vm-dl-pack"));
        });
      });

      container.querySelectorAll("[data-vm-dl-day]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const hariNum = parseInt(btn.getAttribute("data-vm-dl-day"), 10);
          const dayObj = missions.find((d) => d.hari === hariNum);
          if (dayObj) downloadDays([dayObj]);
        });
      });
    }

    // Events Tab Suara Sendiri
    if (activeTab === "custom") {
      const currentDayObj = missions.find((d) => d.hari === selectedRecordDay) || missions[0];
      const dayTexts = currentDayObj ? getDayTexts(currentDayObj) : [];

      document.getElementById("vm-btn-use-custom")?.addEventListener("click", () => {
        selectAndApplyVoice("custom");
      });

      document.getElementById("vm-rec-day-select")?.addEventListener("change", (e) => {
        selectedRecordDay = parseInt(e.target.value, 10) || 1;
        statusText = "";
        renderModal();
      });

      document.getElementById("vm-btn-stop-rec")?.addEventListener("click", stopRecordingClip);

      container.querySelectorAll("[data-rec-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.getAttribute("data-rec-idx"), 10);
          if (dayTexts[idx]) startRecordingClip(dayTexts[idx]);
        });
      });

      container.querySelectorAll("[data-play-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.getAttribute("data-play-idx"), 10);
          if (dayTexts[idx]) playPreviewClip("custom", dayTexts[idx]);
        });
      });

      container.querySelectorAll("[data-del-idx]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = parseInt(btn.getAttribute("data-del-idx"), 10);
          if (!dayTexts[idx]) return;
          await deleteSingleClip("custom", dayTexts[idx]);
          statusText = "🗑️ Rekaman dihapus.";
          renderModal();
        });
      });
    }

    // Events Tab Suara HP
    if (activeTab === "local") {
      document.getElementById("vm-btn-use-local")?.addEventListener("click", () => {
        selectAndApplyVoice("local");
      });
    }
  }

  window.BoloVoiceManager = {
    openModal(currentVoiceId, onSelectVoice, currentDayNumber = 1) {
      activeVoiceId = currentVoiceId || "local";
      if (currentVoiceId === "custom") {
        activeTab = "custom";
      } else if (currentVoiceId && currentVoiceId !== "local") {
        activeTab = "ai";
        selectedAiVoice = currentVoiceId;
      } else {
        activeTab = "ai";
      }
      selectedRecordDay = currentDayNumber || 1;
      onVoiceSelectCallback = onSelectVoice;
      statusText = "";
      progressPct = 0;
      modalOpen = true;
      renderModal();
    },
    getAudioUrl,
    saveBlob,
    isStrictAiMode,
    getStaticManifest: loadStaticManifest,
    hasStaticVoice
  };
})();
