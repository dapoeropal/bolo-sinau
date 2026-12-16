// ============================================================
// BOLO Voice Manager - Pre-Download Suara AI & Riwayat Offline
// Menggunakan IndexedDB (permanen di HP/PC & tahan refresh)
// ============================================================

(function () {
  "use strict";

  const DB_NAME = "BoloVoiceOfflineDB";
  const DB_VERSION = 1;
  const STORE_NAME = "audio_clips";
  const STRICT_AI_KEY = "bolo_strict_ai_voice";
  const GEMINI_KEY_STORAGE = "gemini_api_key";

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
  let dbPromise = null;
  let modalOpen = false;
  let selectedVoice = "Kore";
  let isDownloading = false;
  let cancelRequested = false;
  let downloadingDay = null;
  let statusText = "";
  let progressPct = 0;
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
        if (!objectUrlCache[key]) {
          objectUrlCache[key] = URL.createObjectURL(blob);
        }
        resolve(objectUrlCache[key]);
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
  // PROSES DOWNLOAD PER HARI (DENGAN JEDA AMAN ANTI LIMIT 429)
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

        // Jeda 2.2 detik agar tidak terkena batas kuota per menit Gemini
        if (i < queue.length - 1 && !cancelRequested) {
          await sleep(2200);
        }
      } catch (err) {
        if (err.message === "429") {
          statusText = `⚠️ Kuota per menit Gemini penuh. Tunggu 1 menit lalu klik Unduh lagi (progres ${done} suara sebelumnya sudah tersimpan!).`;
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
  // UI MODAL SETTING & RIWAYAT DOWNLOAD SUARA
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

  async function renderModal() {
    const container = ensureContainer();
    if (!modalOpen) {
      container.innerHTML = "";
      return;
    }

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

    container.innerHTML = `
      <div class="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] p-5 sm:p-6 w-full max-w-xl max-h-[90vh] flex flex-col gap-4 card-enter border-emerald-300">
          <!-- Header Modal -->
          <div class="flex items-center justify-between gap-2">
            <div>
              <span class="text-[10px] font-black text-emerald-700 bg-emerald-100 px-3 py-0.5 rounded-full uppercase">
                Pengaturan & Offline Cache
              </span>
              <h3 class="font-fredoka text-xl sm:text-2xl font-bold text-slate-800 mt-0.5">
                ⚙️ Pusat Download Suara AI
              </h3>
            </div>
            <button id="vm-btn-close" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center cursor-pointer">
              ✕
            </button>
          </div>

          <!-- Pilih Karakter Suara + Pakai Langsung -->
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

            <!-- Ringkasan Riwayat -->
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-emerald-900 pt-1">
              <span>📊 Riwayat Tersimpan: <strong>${totalCompleteDays}/30 Hari</strong> (${totalSavedClips}/${totalAllClips} audio)</span>
              <button id="vm-btn-clear-voice" type="button" ${isDownloading || totalSavedClips === 0 ? "disabled" : ""} class="text-rose-500 hover:underline disabled:opacity-40 cursor-pointer">
                🗑️ Hapus Cache Suara Ini
              </button>
            </div>
          </div>

          <!-- Toggle Anti Sahut-sahutan Suara HP -->
          <label class="flex items-center justify-between gap-3 bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 cursor-pointer">
            <div>
              <div class="text-xs sm:text-sm font-extrabold text-amber-950">🔇 Kunci Suara AI (Anti Sahut-sahutan Suara HP)</div>
              <div class="text-[11px] font-semibold text-amber-800/80">
                Jika aktif, aplikasi tidak akan pindah mendadak ke Suara HP saat kuota AI penuh.
              </div>
            </div>
            <input id="vm-strict-toggle" type="checkbox" ${strictOn ? "checked" : ""} class="w-5 h-5 accent-emerald-600 shrink-0 cursor-pointer" />
          </label>

          <!-- Tombol Aksi Batch + Progress -->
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

          <!-- Daftar Riwayat 30 Hari -->
          <div class="flex-1 overflow-y-auto space-y-2 pr-1">
            ${dayRowsHtml}
          </div>
        </div>
      </div>
    `;

    // Bind Events Modal
    document.getElementById("vm-btn-close")?.addEventListener("click", () => {
      if (isDownloading) cancelRequested = true;
      modalOpen = false;
      renderModal();
    });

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
      if (!confirm(`Hapus semua file suara tersimpan untuk karakter ini?`)) return;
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

  // Expose API Global untuk dipakai app.js
  window.BoloVoiceManager = {
    openModal(currentVoiceId, onSelectVoice) {
      selectedVoice = currentVoiceId && currentVoiceId !== "local" ? currentVoiceId : "Kore";
      onVoiceSelectCallback = onSelectVoice;
      statusText = "";
      progressPct = 0;
      modalOpen = true;
      renderModal();
    },
    getAudioUrl,
    saveBlob,
    isStrictAiMode
  };
})();