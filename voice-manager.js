// ============================================================
// BOLO Voice Manager
// 1) Upload Audio Fonik per Huruf (IndexedDB + Auto-Commit GitHub)
// 2) Pre-Download Suara AI Offline (IndexedDB)
// ============================================================

(function () {
  "use strict";

  const DB_NAME = "BoloVoiceOfflineDB";
  const DB_VERSION = 1;
  const STORE_NAME = "audio_clips";
  const STRICT_AI_KEY = "bolo_strict_ai_voice";
  const GEMINI_KEY_STORAGE = "gemini_api_key";
  const GH_CONFIG_KEY = "bolo_github_audio_cfg";
  const PHONEME_VOICE_ID = "__PHONEME_CUSTOM__";

  const PHONEME_LIST = [
    "a", "i", "u", "e", "o",
    "b", "c", "d", "f", "g", "h", "j", "k", "l", "m",
    "n", "p", "r", "s", "t", "v", "w", "y", "z",
    "ng", "ny", "kh", "sy"
  ];

  const VOICES = [
    { id: "Kore", name: "👧 Kakak Ceria (AI)" },
    { id: "Puck", name: "🤖 Robot Pintar (AI)" },
    { id: "Leda", name: "📖 Bunda Pendongeng (AI)" },
    { id: "Orus", name: "🤠 Kakak Petualang (AI)" },
    { id: "Zephyr", name: "🧙‍♂️ Kakek Bijak (AI)" },
    { id: "Aoede", name: "🧚‍♀️ Ibu Peri (AI)" },
    { id: "Fenrir", name: "🐻 Paman Beruang (AI)" },
    { id: "Charon", name: "🦸‍♂️ Ksatria (AI)" }
  ];

  const objectUrlCache = {};
  const previewPlayer = new Audio();
  let dbPromise = null;
  let modalOpen = false;
  let activeTab = "phoneme"; // "phoneme" | "ai"
  let selectedVoice = "Kore";
  let isDownloading = false;
  let cancelRequested = false;
  let downloadingDay = null;
  let statusText = "";
  let progressPct = 0;
  let phonemeStatusText = "";
  let uploadingLetter = null;
  let pendingUploadLetter = null;
  let githubStatusMap = {}; // { a: true/false } hasil cek ./audio/a.mp3
  let onVoiceSelectCallback = null;

  // ============================================================
  // INDEXEDDB HELPER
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

  async function getAudioUrl(voiceId, text) {
    const key = `${voiceId}::${text}`;
    if (objectUrlCache[key]) return objectUrlCache[key];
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

  async function getPhonemeAudioUrl(letter) {
    if (!letter) return null;
    return getAudioUrl(PHONEME_VOICE_ID, String(letter).trim().toLowerCase());
  }

  async function getSavedKeysForVoice(voiceId) {
    try {
      const db = await openDB();
      return await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const idx = tx.objectStore(STORE_NAME).index("voiceId");
        const req = idx.getAllKeys(IDBKeyRange.only(voiceId));
        req.onsuccess = () => resolve(new Set(req.result || []));
        req.onerror = () => resolve(new Set());
      });
    } catch {
      return new Set();
    }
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
  // GITHUB CONTENTS API HELPER (AUTO-UPLOAD ./audio/{huruf}.mp3)
  // ============================================================
  function getGithubConfig() {
    try {
      const raw = localStorage.getItem(GH_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          owner: (parsed.owner || "").trim(),
          repo: (parsed.repo || "").trim(),
          branch: (parsed.branch || "main").trim() || "main",
          token: (parsed.token || "").trim()
        };
      }
    } catch {}
    return { owner: "", repo: "", branch: "main", token: "" };
  }

  function saveGithubConfig(cfg) {
    try {
      localStorage.setItem(GH_CONFIG_KEY, JSON.stringify(cfg));
    } catch {}
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || "");
        const idx = res.indexOf(",");
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function uploadPhonemeToGitHub(letter, fileBlob) {
    const cfg = getGithubConfig();
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      return { uploaded: false, reason: "NO_CONFIG" };
    }

    const cleanLetter = String(letter).trim().toLowerCase();
    const path = `audio/${cleanLetter}.mp3`;
    const apiUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${path}`;
    const headers = {
      Authorization: `Bearer ${cfg.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    };

    // Cek apakah file sudah ada di GitHub agar mendapat SHA untuk overwrite
    let sha = null;
    const checkRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(cfg.branch)}`, { headers });
    if (checkRes.ok) {
      const data = await checkRes.json();
      sha = data.sha || null;
    } else if (checkRes.status !== 404) {
      const errJson = await checkRes.json().catch(() => ({}));
      throw new Error(errJson.message || `GitHub HTTP ${checkRes.status}`);
    }

    const base64Content = await blobToBase64(fileBlob);
    const body = {
      message: `Upload audio fonik huruf ${cleanLetter}`,
      content: base64Content,
      branch: cfg.branch
    };
    if (sha) body.sha = sha;

    const putRes = await fetch(apiUrl, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!putRes.ok) {
      const errJson = await putRes.json().catch(() => ({}));
      throw new Error(errJson.message || `Gagal upload ke GitHub (HTTP ${putRes.status})`);
    }

    return { uploaded: true, path };
  }

  async function scanStaticAudioFiles() {
    const checks = PHONEME_LIST.map(async (letter) => {
      try {
        const res = await fetch(`./audio/${letter}.mp3`, { method: "HEAD", cache: "no-cache" });
        githubStatusMap[letter] = res.ok;
      } catch {
        githubStatusMap[letter] = false;
      }
    });
    await Promise.allSettled(checks);
  }

  async function handlePhonemeFileSelected(letter, file) {
    if (!letter || !file) return;
    const cleanLetter = letter.toLowerCase();
    uploadingLetter = cleanLetter;
    phonemeStatusText = `⏳ Menyimpan audio huruf "${cleanLetter}"...`;
    renderModal();

    try {
      // 1. Simpan instan ke IndexedDB supaya langsung bisa diputar sekarang juga
      await saveBlob(PHONEME_VOICE_ID, cleanLetter, file);

      // 2. Jika konfigurasi GitHub terisi, otomatis commit ke folder ./audio/
      const ghResult = await uploadPhonemeToGitHub(cleanLetter, file);
      if (ghResult.uploaded) {
        githubStatusMap[cleanLetter] = true;
        phonemeStatusText = `✅ Huruf "${cleanLetter}" tersimpan di HP & berhasil ter-upload ke GitHub (${ghResult.path})!`;
      } else {
        phonemeStatusText = `💾 Huruf "${cleanLetter}" tersimpan lokal di HP (isi Pengaturan GitHub di atas jika ingin otomatis push ke repo).`;
      }
    } catch (err) {
      phonemeStatusText = `⚠️ Tersimpan lokal di HP, tapi gagal upload ke GitHub: ${err.message}`;
    } finally {
      uploadingLetter = null;
      renderModal();
    }
  }

  async function previewPhoneme(letter) {
    const cleanLetter = letter.toLowerCase();
    try {
      previewPlayer.pause();
      previewPlayer.currentTime = 0;
    } catch {}

    const localUrl = await getPhonemeAudioUrl(cleanLetter);
    const src = localUrl || `./audio/${cleanLetter}.mp3?t=${Date.now()}`;
    previewPlayer.src = src;
    previewPlayer.play().catch(() => {
      phonemeStatusText = `ℹ️ Audio untuk huruf "${cleanLetter}" belum tersedia.`;
      renderModal();
    });
  }

  // ============================================================
  // EKSTRAK DAFTAR TEKS PER HARI (PERSIS SAMA DENGAN app.js)
  // ============================================================
  function getActivitySpeechText(activity) {
    if (!activity) return "";
    if (activity.tipe === "fonem" || activity.tipe === "suara-gambar") {
      return activity.audioText || `Bunyi huruf ini adalah ${activity.bunyi}. ${activity.kata}.`;
    }
    if (activity.tipe === "blending") {
      return activity.audioHasil || `Ayo gabungkan bunyi menjadi ${activity.hasil}.`;
    }
    if (activity.tipe === "tulis") {
      return `Ayo menulis ${activity.huruf}. Ikuti bayangannya pelan-pelan ya!`;
    }
    if (activity.tipe === "tebak") {
      return activity.soal;
    }
    if (activity.tipe === "deteksi_bunyi") {
  return `Dengarkan baik-baik! Apakah ada bunyi ${activity.bunyiTarget} pada kata ${activity.kata}?`;
}
if (activity.tipe === "segmenting") {
  return `Ayo pecah kata ${activity.kata}. Ada berapa suku kata pada kata ${activity.kata}?`;
}
if (activity.tipe === "susun_suku") {
  return `Ayo cari dan susun kartu suku kata untuk gambar ${activity.kata}!`;
}
if (activity.tipe === "cerita_mini" && activity.kalimat && !activity.kalimat.includes("{NAMA}")) {
  return activity.kalimat;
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

  // ============================================================
  // GEMINI TTS FETCHER (MENGEMBALIKAN WAV BLOB)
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
    const aturanFonik =
      "Penting: saat melafalkan bunyi huruf (fonem), ucapkan bunyi konsonan secara murni, singkat, dan lembut tanpa menambahkan vokal 'e' atau 'eh' di belakangnya. ";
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
    return aturanFonik + (map[voiceId] || "Bacakan dengan suara ramah dan jelas untuk anak belajar membaca: ");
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
  // PROSES DOWNLOAD PER HARI (ANTI LIMIT 429)
  // ============================================================
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function downloadDays(dayList) {
    const key = (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim();
    if (!key) {
      alert("🔑 Isi API Key Gemini dulu ya Bolo (klik tombol API Suara AI di pojok kanan atas).");
      return;
    }

    isDownloading = true;
    cancelRequested = false;
    progressPct = 0;

    const savedKeys = await getSavedKeysForVoice(selectedVoice);
    const queue = [];
    dayList.forEach((day) => {
      getDayTexts(day).forEach((text) => {
        const k = `${selectedVoice}::${text}`;
        if (!savedKeys.has(k)) {
          queue.push({ hari: day.hari, text });
        }
      });
    });

    if (queue.length === 0) {
      isDownloading = false;
      statusText = "✅ Semua suara pada hari yang dipilih sudah tersimpan di HP!";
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
      downloadingDay = item.hari;
      statusText = `⬇️ Mengunduh Hari ke-${item.hari} (${i + 1}/${queue.length})...`;
      progressPct = Math.round((i / queue.length) * 100);
      renderModal();

      try {
        const blob = await fetchGeminiBlob(item.text, selectedVoice);
        await saveBlob(selectedVoice, item.text, blob);
        done++;
        progressPct = Math.round(((i + 1) / queue.length) * 100);
        renderModal();

        if (i < queue.length - 1 && !cancelRequested) {
          await sleep(2200);
        }
      } catch (err) {
        if (err.message === "429") {
          statusText = `⚠️ Kuota per menit Gemini penuh. Tunggu 1 menit lalu klik Unduh lagi (${done} suara sudah aman tersimpan).`;
        } else {
          statusText = `⚠️ Gagal mengunduh (${err.message}). Cek koneksi internet atau API Key.`;
        }
        break;
      }
    }

    if (!cancelRequested && done === queue.length) {
      statusText = `🎉 Selesai! ${done} suara baru berhasil disimpan untuk mode offline.`;
      progressPct = 100;
    }

    isDownloading = false;
    downloadingDay = null;
    renderModal();
  }

  // ============================================================
  // MODE ANTI SAHUT-SAHUTAN SUARA HP
  // ============================================================
  function isStrictAiMode() {
    return localStorage.getItem(STRICT_AI_KEY) === "true";
  }

  function setStrictAiMode(val) {
    localStorage.setItem(STRICT_AI_KEY, val ? "true" : "false");
  }

  // ============================================================
  // UI MODAL SETTING (2 TAB: UPLOAD HURUF GITHUB + DOWNLOAD AI)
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

  function escapeAttr(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  async function renderPhonemeTabHtml() {
    const localKeys = await getSavedKeysForVoice(PHONEME_VOICE_ID);
    const ghCfg = getGithubConfig();
    const ghReady = Boolean(ghCfg.owner && ghCfg.repo && ghCfg.token);

    let readyCount = 0;
    const cardsHtml = PHONEME_LIST.map((letter) => {
      const hasLocal = localKeys.has(`${PHONEME_VOICE_ID}::${letter}`);
      const hasStatic = Boolean(githubStatusMap[letter]);
      const isReady = hasLocal || hasStatic;
      if (isReady) readyCount++;

      const isUploading = uploadingLetter === letter;
      const badge = hasLocal
        ? `<span class="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">💾 Siap</span>`
        : hasStatic
          ? `<span class="text-[10px] font-black text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full">☁️ GitHub</span>`
          : `<span class="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Belum</span>`;

      return `
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-2xl border-2 ${
          isReady ? "bg-emerald-50/70 border-emerald-200" : "bg-slate-50 border-slate-200"
        }">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center font-fredoka font-bold text-lg text-slate-800 shrink-0">
              ${letter}
            </div>
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-slate-700 truncate">${letter}.mp3</div>
              <div class="mt-0.5">${badge}</div>
            </div>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-vm-play-letter="${letter}"
              ${!isReady || isUploading ? "disabled" : ""}
              class="w-8 h-8 rounded-xl bg-white border-2 border-emerald-200 text-emerald-600 disabled:opacity-35 text-xs font-black flex items-center justify-center cursor-pointer"
              title="Tes bunyi ${letter}"
            >
              ▶
            </button>
            <button
              type="button"
              data-vm-upload-letter="${letter}"
              ${uploadingLetter ? "disabled" : ""}
              class="btn-3d btn-3d-sky px-2.5 h-8 rounded-xl text-[11px] font-extrabold disabled:opacity-45 cursor-pointer"
              title="Upload MP3 untuk huruf ${letter}"
            >
              ${isUploading ? "⏳" : "⬆️"}
            </button>
            ${
              hasLocal
                ? `<button
                    type="button"
                    data-vm-del-letter="${letter}"
                    class="w-7 h-8 rounded-xl bg-rose-50 border border-rose-200 text-rose-500 text-[11px] font-black flex items-center justify-center cursor-pointer"
                    title="Hapus salinan lokal HP"
                  >✕</button>`
                : ""
            }
          </div>
        </div>
      `;
    }).join("");

    return `
      <!-- Input file tersembunyi -->
      <input id="vm-hidden-audio-input" type="file" accept=".mp3,audio/mpeg,audio/*" class="hidden" />

      <!-- Pengaturan Auto-Upload GitHub (otomatis mengecil saat sudah aktif agar area huruf lega) -->
      <details class="bg-slate-50 border-2 border-slate-200 rounded-2xl p-3 shrink-0" ${ghReady ? "" : "open"}>
        <summary class="cursor-pointer flex items-center justify-between text-xs font-extrabold text-slate-700 select-none py-0.5">
          <span>🐙 Auto-Upload ke GitHub (${ghReady ? "✅ Aktif" : "Opsional • Belum Disetting"})</span>
          <span class="text-[11px] text-sky-600">Atur ▾</span>
        </summary>
        <div class="mt-3 space-y-2">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input id="vm-gh-owner" type="text" placeholder="Username GitHub" value="${escapeAttr(ghCfg.owner)}" class="bg-white border-2 border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold" />
            <input id="vm-gh-repo" type="text" placeholder="Nama Repository" value="${escapeAttr(ghCfg.repo)}" class="bg-white border-2 border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold" />
            <input id="vm-gh-branch" type="text" placeholder="Branch (main)" value="${escapeAttr(ghCfg.branch)}" class="bg-white border-2 border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold" />
          </div>
          <div class="flex flex-col sm:flex-row gap-2">
            <input id="vm-gh-token" type="password" placeholder="GitHub Token (Fine-grained PAT: Contents Read/Write)" value="${escapeAttr(ghCfg.token)}" class="flex-1 bg-white border-2 border-slate-200 rounded-xl px-3 py-1.5 text-xs font-mono" />
            <button id="vm-btn-save-gh" type="button" class="btn-3d btn-3d-emerald px-4 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer shrink-0">
              💾 Simpan GitHub
            </button>
          </div>
          <p class="text-[11px] text-slate-500 font-semibold leading-snug">
            Token hanya disimpan di HP/PC ini. Saat aktif, upload huruf otomatis masuk ke folder <code>audio/</code> di repo GitHub kamu.
          </p>
        </div>
      </details>

      <!-- Info Status -->
      <div class="flex items-center justify-between text-xs font-extrabold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
        <span>🔊 Audio Fonik Siap: <strong>${readyCount}/${PHONEME_LIST.length} Huruf</strong></span>
        <span class="text-[11px] text-slate-500">Format disarankan: .mp3</span>
      </div>

      ${
        phonemeStatusText
          ? `<div class="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs font-bold text-amber-900">${phonemeStatusText}</div>`
          : ""
      }

      <!-- Grid 28 Huruf (Area Scroll Lega di HP) -->
      <div class="flex-1 min-h-[260px] sm:min-h-[300px] overflow-y-auto overscroll-contain grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-1.5 pt-1 pb-2">
        ${cardsHtml}
      </div>
    `;
  }

  async function renderAiTabHtml() {
    const missions = window.MISI_30_HARI || [];
    const savedKeys = await getSavedKeysForVoice(selectedVoice);
    const strictOn = isStrictAiMode();

    let totalCompleteDays = 0;
    let totalSavedClips = 0;
    let totalAllClips = 0;

    const dayRowsHtml = missions
      .map((day) => {
        const texts = getDayTexts(day);
        const savedCount = texts.filter((t) => savedKeys.has(`${selectedVoice}::${t}`)).length;
        const isFull = texts.length > 0 && savedCount === texts.length;
        if (isFull) totalCompleteDays++;
        totalSavedClips += savedCount;
        totalAllClips += texts.length;

        const isActiveDl = isDownloading && downloadingDay === day.hari;

        return `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-2xl border-2 ${
            isFull
              ? "bg-emerald-50 border-emerald-200"
              : isActiveDl
                ? "bg-sky-50 border-sky-300"
                : "bg-slate-50 border-slate-200"
          }">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${
                  isFull ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-600"
                }">HARI ${day.hari}</span>
                <span class="text-xs font-extrabold text-slate-700 truncate">${day.judul}</span>
              </div>
              <div class="text-[11px] font-bold mt-0.5 ${isFull ? "text-emerald-600" : "text-slate-400"}">
                ${isFull ? "✅ Siap Offline" : `${savedCount}/${texts.length} audio tersimpan`}
              </div>
            </div>

            ${
              isFull
                ? `<span class="text-xs font-black text-emerald-600 px-2.5 py-1">Tersimpan</span>`
                : `<button
                    type="button"
                    data-vm-dl-day="${day.hari}"
                    ${isDownloading ? "disabled" : ""}
                    class="btn-3d btn-3d-sky px-3 py-1.5 rounded-xl text-xs font-extrabold disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    ${isActiveDl ? "⏳..." : "⬇️ Unduh"}
                  </button>`
            }
          </div>
        `;
      })
      .join("");

    const voiceOptionsHtml = VOICES.map(
      (v) => `<option value="${v.id}" ${selectedVoice === v.id ? "selected" : ""}>${v.name}</option>`
    ).join("");

    return `
      <div class="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-3.5 space-y-2.5">
        <div class="flex flex-col sm:flex-row sm:items-center gap-2">
          <label class="text-xs font-black text-emerald-800 shrink-0">Pilih Suara AI:</label>
          <select id="vm-voice-select" ${isDownloading ? "disabled" : ""} class="flex-1 bg-white border-2 border-emerald-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-slate-700">
            ${voiceOptionsHtml}
          </select>
          <button id="vm-btn-use-voice" type="button" ${isDownloading ? "disabled" : ""} class="btn-3d btn-3d-emerald px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer shrink-0">
            ✓ Pakai Suara Ini
          </button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-emerald-900 pt-1">
          <span>📊 Tersimpan: <strong>${totalCompleteDays}/30 Hari</strong> (${totalSavedClips}/${totalAllClips} audio)</span>
          <button id="vm-btn-clear-voice" type="button" ${isDownloading || totalSavedClips === 0 ? "disabled" : ""} class="text-rose-500 hover:underline disabled:opacity-40 cursor-pointer">
            🗑️ Hapus Cache Suara Ini
          </button>
        </div>
      </div>

      <label class="flex items-center justify-between gap-3 bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 cursor-pointer">
        <div>
          <div class="text-xs sm:text-sm font-extrabold text-amber-950">🔇 Kunci Suara AI (Anti Sahut-sahutan Suara HP)</div>
          <div class="text-[11px] font-semibold text-amber-800/80">
            Jika aktif, aplikasi tidak pindah mendadak ke Suara HP saat kuota AI penuh.
          </div>
        </div>
        <input id="vm-strict-toggle" type="checkbox" ${strictOn ? "checked" : ""} class="w-5 h-5 accent-emerald-600 shrink-0 cursor-pointer" />
      </label>

      <div class="space-y-2">
        <div class="flex flex-wrap gap-2">
          ${
            isDownloading
              ? `<button id="vm-btn-stop" type="button" class="btn-3d bg-rose-500 text-white px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold flex-1 cursor-pointer">⏹️ Hentikan Download</button>`
              : `<button id="vm-btn-dl-next3" type="button" class="btn-3d btn-3d-amber px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold flex-1 cursor-pointer">⚡ Unduh 3 Hari Berikutnya</button>
                 <button id="vm-btn-dl-all" type="button" class="btn-3d btn-3d-sky px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold flex-1 cursor-pointer">📦 Unduh Semua (30 Hari)</button>`
          }
        </div>

        ${
          statusText
            ? `<div class="bg-slate-100 rounded-xl p-2.5 space-y-1.5">
                <div class="text-xs font-bold text-slate-700">${statusText}</div>
                ${
                  isDownloading || progressPct > 0
                    ? `<div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                         <div class="bg-emerald-500 h-full transition-all duration-300" style="width:${progressPct}%"></div>
                       </div>`
                    : ""
                }
              </div>`
            : ""
        }
      </div>

      <div class="flex-1 overflow-y-auto space-y-2 pr-1">
        ${dayRowsHtml}
      </div>
    `;
  }

  async function renderModal() {
    const container = ensureContainer();
    if (!modalOpen) {
      container.innerHTML = "";
      return;
    }

    const bodyHtml = activeTab === "phoneme" ? await renderPhonemeTabHtml() : await renderAiTabHtml();

    container.innerHTML = `
      <div class="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] p-4 sm:p-6 w-full max-w-2xl h-[88dvh] max-h-[760px] flex flex-col gap-3 card-enter border-emerald-300">
          <!-- Header Modal -->
          <div class="flex items-center justify-between gap-2">
            <div>
              <span class="text-[10px] font-black text-emerald-700 bg-emerald-100 px-3 py-0.5 rounded-full uppercase">
                Pengaturan Audio & Offline
              </span>
              <h3 class="font-fredoka text-xl sm:text-2xl font-bold text-slate-800 mt-0.5">
                ⚙️ Pusat Suara BOLO
              </h3>
            </div>
            <button id="vm-btn-close" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center cursor-pointer">
              ✕
            </button>
          </div>

          <!-- Tab Switcher -->
          <div class="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl">
            <button id="vm-tab-phoneme" type="button" class="py-2 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              activeTab === "phoneme" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }">
              🎙️ Upload Huruf (GitHub)
            </button>
            <button id="vm-tab-ai" type="button" class="py-2 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              activeTab === "ai" ? "bg-white text-sky-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }">
              ☁️ Unduh Suara AI
            </button>
          </div>

          ${bodyHtml}
        </div>
      </div>
    `;

    // Bind Common Events
    document.getElementById("vm-btn-close")?.addEventListener("click", () => {
      if (isDownloading) cancelRequested = true;
      try { previewPlayer.pause(); } catch {}
      modalOpen = false;
      renderModal();
    });

    document.getElementById("vm-tab-phoneme")?.addEventListener("click", () => {
      activeTab = "phoneme";
      renderModal();
    });

    document.getElementById("vm-tab-ai")?.addEventListener("click", () => {
      activeTab = "ai";
      renderModal();
    });

    // Bind Tab 1: Phoneme Upload & GitHub
    if (activeTab === "phoneme") {
      document.getElementById("vm-btn-save-gh")?.addEventListener("click", () => {
        const cfg = {
          owner: (document.getElementById("vm-gh-owner")?.value || "").trim(),
          repo: (document.getElementById("vm-gh-repo")?.value || "").trim(),
          branch: (document.getElementById("vm-gh-branch")?.value || "main").trim() || "main",
          token: (document.getElementById("vm-gh-token")?.value || "").trim()
        };
        saveGithubConfig(cfg);
        phonemeStatusText =
          cfg.owner && cfg.repo && cfg.token
            ? "✅ Pengaturan GitHub tersimpan! Upload huruf akan otomatis masuk ke folder audio/ di repo."
            : "ℹ️ Pengaturan GitHub dikosongkan. Upload huruf akan disimpan lokal di HP.";
        renderModal();
      });

      const fileInput = document.getElementById("vm-hidden-audio-input");
      if (fileInput) {
        fileInput.addEventListener("change", (e) => {
          const file = e.target.files?.[0];
          const target = pendingUploadLetter;
          e.target.value = "";
          if (file && target) {
            handlePhonemeFileSelected(target, file);
          }
        });
      }

      container.querySelectorAll("[data-vm-upload-letter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          pendingUploadLetter = btn.getAttribute("data-vm-upload-letter");
          document.getElementById("vm-hidden-audio-input")?.click();
        });
      });

      container.querySelectorAll("[data-vm-play-letter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          previewPhoneme(btn.getAttribute("data-vm-play-letter"));
        });
      });

      container.querySelectorAll("[data-vm-del-letter]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const letter = btn.getAttribute("data-vm-del-letter");
          await deleteSingleClip(PHONEME_VOICE_ID, letter);
          phonemeStatusText = `🗑️ Salinan lokal huruf "${letter}" dihapus.`;
          renderModal();
        });
      });
    }

    // Bind Tab 2: AI Voice Downloader
    if (activeTab === "ai") {
      const missions = window.MISI_30_HARI || [];

      document.getElementById("vm-voice-select")?.addEventListener("change", (e) => {
        selectedVoice = e.target.value;
        statusText = "";
        progressPct = 0;
        renderModal();
      });

      document.getElementById("vm-btn-use-voice")?.addEventListener("click", () => {
        if (typeof onVoiceSelectCallback === "function") {
          onVoiceSelectCallback(selectedVoice);
        }
        statusText = `✅ Suara aktif sekarang diubah ke ${selectedVoice}!`;
        renderModal();
      });

      document.getElementById("vm-strict-toggle")?.addEventListener("change", (e) => {
        setStrictAiMode(e.target.checked);
      });

      document.getElementById("vm-btn-clear-voice")?.addEventListener("click", async () => {
        if (!confirm("Hapus semua file suara tersimpan untuk karakter ini?")) return;
        await deleteVoiceCache(selectedVoice);
        statusText = "🗑️ Cache suara berhasil dihapus.";
        progressPct = 0;
        renderModal();
      });

      document.getElementById("vm-btn-stop")?.addEventListener("click", () => {
        cancelRequested = true;
      });

      document.getElementById("vm-btn-dl-next3")?.addEventListener("click", async () => {
        const keys = await getSavedKeysForVoice(selectedVoice);
        const pendingDays = missions.filter((day) =>
          getDayTexts(day).some((t) => !keys.has(`${selectedVoice}::${t}`))
        );
        downloadDays(pendingDays.slice(0, 3));
      });

      document.getElementById("vm-btn-dl-all")?.addEventListener("click", () => {
        downloadDays(missions);
      });

      container.querySelectorAll("[data-vm-dl-day]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const hariNum = parseInt(btn.getAttribute("data-vm-dl-day"), 10);
          const dayObj = missions.find((d) => d.hari === hariNum);
          if (dayObj) downloadDays([dayObj]);
        });
      });
    }
  }

  // Expose API Global untuk dipakai app.js
  window.BoloVoiceManager = {
    async openModal(currentVoiceId, onSelectVoice) {
      selectedVoice = currentVoiceId && currentVoiceId !== "local" ? currentVoiceId : "Kore";
      onVoiceSelectCallback = onSelectVoice;
      statusText = "";
      phonemeStatusText = "";
      progressPct = 0;
      modalOpen = true;
      renderModal();
      await scanStaticAudioFiles();
      if (modalOpen) renderModal();
    },
    getAudioUrl,
    getPhonemeAudioUrl,
    saveBlob,
    isStrictAiMode
  };
})();