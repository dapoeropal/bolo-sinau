// ============================================================
// BOLO AI Reading & Pronunciation Coach (Fixed Clean Copy)
// Mendengarkan suara anak (MediaRecorder) -> Dinilai Gemini AI
// Output: Skor 0-100, status benar/belum, cek per kata & tips perbaikan
// ============================================================

(function () {
  "use strict";

  const GEMINI_KEY_STORAGE = "gemini_api_key";
  const HISTORY_KEY = "bolo_reading_history_v1";

  const READING_LEVELS = [
    {
      id: "mudah",
      label: "🌱 Kata Mudah",
      items: [
        { text: "BACA BUKU", emoji: "📖", hint: "Ucapkan jelas dua kata: ba-ca, bu-ku." },
        { text: "MATA KAKI", emoji: "👣", hint: "Ucapkan jelas: ma-ta, ka-ki." },
        { text: "SAPI SUSU", emoji: "🐮", hint: "Perhatikan bunyi S di awal setiap kata." },
        { text: "ROTI MADU", emoji: "🍞", hint: "Getarkan huruf R pada kata ROTI." },
        { text: "BOLA BIRU", emoji: "⚽", hint: "Ucapkan jelas suku kata bo-la, bi-ru." },
        { text: "KUDA LARI", emoji: "🐎", hint: "Ucapkan mantap: ku-da, la-ri." },
        { text: "TOPI BARU", emoji: "🤠", hint: "Perhatikan huruf T dan R." },
        { text: "NASI TAHU", emoji: "🍚", hint: "Ucapkan jelas huruf H pada TAHU." }
      ]
    },
    {
      id: "menengah",
      label: "🌿 Kata NG/NY & Akhir",
      items: [
        { text: "MAKAN NASI", emoji: "🍚", hint: "Bunyikan huruf N di akhir kata MAKAN." },
        { text: "MINUM SUSU", emoji: "🥛", hint: "Rapatkan bibir untuk huruf M di akhir MINUM." },
        { text: "BUNGA MAWAR", emoji: "🌹", hint: "Bunyikan sengau NG pada BUNGA dan R di akhir MAWAR." },
        { text: "BURUNG TERBANG", emoji: "🐦", hint: "Perhatikan bunyi NG di akhir kedua kata." },
        { text: "NYANYI LAGU", emoji: "🎵", hint: "Latih bunyi sengau NY pada NYANYI." },
        { text: "BEBEK BERENANG", emoji: "🦆", hint: "Bunyikan huruf K di akhir BEBEK dan NG di BERENANG." },
        { text: "PISANG KUNING", emoji: "🍌", hint: "Dengungkan NG di akhir PISANG dan KUNING." },
        { text: "PENSIL WARNA", emoji: "✏️", hint: "Bunyikan huruf L di akhir PENSIL." }
      ]
    },
    {
      id: "cerita",
      label: "🌳 Kalimat & Cerita",
      items: [
        { text: "Ini buku Budi. Budi suka baca buku.", emoji: "📚", hint: "Berhenti sebentar saat ada tanda titik." },
        { text: "Ibu masak nasi di dapur. Nasi ibu enak sekali.", emoji: "🍳", hint: "Baca pelan-pelan dengan suara lantang." },
        { text: "Kucing Budi lucu. Kucing suka makan ikan.", emoji: "🐱", hint: "Perhatikan akhiran NG dan N." },
        { text: "Pagi ini hari cerah. Ayah dan Budi main bola.", emoji: "☀️", hint: "Ucapkan setiap kata dengan jelas dan tidak terburu-buru." },
        { text: "Saya pintar membaca. Membaca buku itu sangat seru.", emoji: "🚀", hint: "Baca dengan percaya diri dan intonasi ceria!" }
      ]
    },
    {
      id: "custom",
      label: "✏️ Tulis Sendiri",
      items: []
    }
  ];

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const storage = {
    get(key, fallback) {
      try {
        const val = localStorage.getItem(key);
        return val !== null ? JSON.parse(val) : fallback;
      } catch {
        return fallback;
      }
    },
    getRaw(key, fallback = "") {
      try {
        const val = localStorage.getItem(key);
        return val !== null ? val : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    },
    setRaw(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {}
    }
  };

  // ============================================================
  // STATE COACH
  // ============================================================
  let modalOpen = false;
  let mode = "studio"; // "target" (dari dalam misi) | "studio" (dari beranda)
  let activeLevelId = "mudah";
  let activeItemIdx = 0;
  let customText = "Ibu beli roti di toko.";
  let singleTarget = { text: "", emoji: "🗣️", hint: "" };

  let childName = "Bolo";
  let profileId = "default";
  let onEarnStarsCallback = null;

  let isRecording = false;
  let isAnalyzing = false;
  let recordSeconds = 0;
  let recordTimer = null;
  let mediaRecorder = null;
  let recordingStream = null;
  let recordingChunks = [];
  let lastRecordingUrl = null;
  let lastResult = null;
  let errorMsg = "";
  let showHistory = false;
  let rewardedTargets = new Set();

  const replayAudio = new Audio();

  // ============================================================
  // HELPER AUDIO & GEMINI MULTIMODAL
  // ============================================================
  function stopReplay() {
    try {
      replayAudio.pause();
      replayAudio.currentTime = 0;
    } catch {}
  }

  function releaseMic() {
    clearInterval(recordTimer);
    recordTimer = null;
    if (recordingStream) {
      recordingStream.getTracks().forEach((t) => t.stop());
      recordingStream = null;
    }
    mediaRecorder = null;
    isRecording = false;
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || "");
        const commaIdx = res.indexOf(",");
        resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
      };
      reader.onerror = () => reject(new Error("Gagal memproses rekaman audio."));
      reader.readAsDataURL(blob);
    });
  }

  function getActiveTarget() {
    if (mode === "target") return singleTarget;
    if (activeLevelId === "custom") {
      return {
        text: customText.trim() || "Saya suka membaca buku.",
        emoji: "✏️",
        hint: "Bacalah teks buatan Orang Tua di atas dengan lantang dan jelas."
      };
    }
    const lvl = READING_LEVELS.find((l) => l.id === activeLevelId) || READING_LEVELS[0];
    return lvl.items[activeItemIdx] || lvl.items[0];
  }

  function getHistory() {
    const all = storage.get(HISTORY_KEY, {});
    return Array.isArray(all[profileId]) ? all[profileId] : [];
  }

  function saveHistoryEntry(targetText, result) {
    const all = storage.get(HISTORY_KEY, {});
    const list = Array.isArray(all[profileId]) ? all[profileId] : [];
    list.unshift({
      text: targetText,
      score: result.score,
      isCorrect: result.isCorrect,
      date: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      })
    });
    all[profileId] = list.slice(0, 15);
    storage.set(HISTORY_KEY, all);
  }

  function playExampleVoice(text) {
    stopReplay();
    if (!text) return;
    if (typeof window.BoloSpeakText === "function") {
      window.BoloSpeakText(text);
    } else if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "id-ID";
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    }
  }

  function stripMarkdownFences(rawText) {
    const fence = String.fromCharCode(96, 96, 96);
    let clean = String(rawText || "").trim();
    if (clean.startsWith(fence + "json")) clean = clean.slice(7);
    else if (clean.startsWith(fence)) clean = clean.slice(3);
    if (clean.endsWith(fence)) clean = clean.slice(0, -3);
    return clean.trim();
  }

  async function evaluateAudioWithGemini(blob, targetText) {
    const apiKey = storage.getRaw(GEMINI_KEY_STORAGE, "").trim();
    if (!apiKey) {
      throw new Error("NO_KEY");
    }

    const base64Audio = await blobToBase64(blob);
    const cleanMime = (blob.type || "audio/webm").split(";")[0].trim() || "audio/webm";

    const promptText =
      `Kamu adalah guru membaca Bahasa Indonesia yang sabar, hangat, dan ramah untuk anak TK/SD bernama ${childName}.\n` +
      `Dengarkan rekaman suara anak yang sedang belajar membaca teks target berikut:\n` +
      `TEKS TARGET: "${targetText}"\n\n` +
      `TUGAS EVALUASI PELAFALAN & MEMBACA:\n` +
      `1. Dengarkan audio dengan teliti. Jika rekaman hening, hanya suara bising, atau tidak terdengar anak membaca, beri score 0-20 dan sampaikan lembut agar anak mencoba membaca lebih dekat ke mikrofon.\n` +
      `2. Tuliskan di "heardText" transkripsi jujur apa yang benar-benar diucapkan anak.\n` +
      `3. Berikan nilai "score" dari 0 sampai 100 berdasarkan ketepatan bacaan, kelengkapan kata, dan kejelasan pelafalan (vokal a/i/u/e/o, konsonan, akhiran m/n/r/k/s, dan bunyi ng/ny). Beri toleransi wajar untuk suara anak kecil, namun tetap jujur jika ada kata yang terlewat, tertukar, atau kurang jelas.\n` +
      `4. Set "isCorrect": true jika score >= 75, false jika < 75.\n` +
      `5. Di "summary": tulis 1-2 kalimat pujian atau semangat yang ramah anak (gunakan panggilan ${childName}).\n` +
      `6. Di "breakdown": pecah teks target per kata (atau per suku kata jika target hanya 1 kata). Untuk setiap bagian beri "kata", "status" ("benar" atau "perlu_latih"), dan "catatan" singkat 3-8 kata.\n` +
      `7. Di "tipsLatihan": berikan 1 sampai 3 poin singkat yang konkret tentang bagian mana saja yang harus disempurnakan bacaannya dan cara melatihnya.`;

    const payload = {
      contents: [
        {
          parts: [
            { text: promptText },
            {
              inlineData: {
                mimeType: cleanMime,
                data: base64Audio
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            score: { type: "INTEGER" },
            isCorrect: { type: "BOOLEAN" },
            heardText: { type: "STRING" },
            summary: { type: "STRING" },
            breakdown: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  kata: { type: "STRING" },
                  status: { type: "STRING" },
                  catatan: { type: "STRING" }
                },
                required: ["kata", "status", "catatan"]
              }
            },
            tipsLatihan: {
              type: "ARRAY",
              items: { type: "STRING" }
            }
          },
          required: ["score", "isCorrect", "heardText", "summary", "breakdown", "tipsLatihan"]
        }
      }
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      if (res.status === 429) {
        throw new Error("Kuota gratis Gemini sedang penuh (batas per menit). Tunggu sebentar lalu coba lagi ya Bolo!");
      }
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        throw new Error("API Key Gemini tidak valid atau ditolak. Cek lagi API Key kamu ya Bolo.");
      }
      throw new Error(`Gagal menghubungi AI (Status ${res.status}). Cek koneksi internet.`);
    }

    const data = await res.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error("Jawaban AI kosong. Coba rekam ulang ya!");

    const parsed = JSON.parse(stripMarkdownFences(rawText));
    parsed.score = Math.max(0, Math.min(100, Number(parsed.score) || 0));
    parsed.isCorrect = typeof parsed.isCorrect === "boolean" ? parsed.isCorrect : parsed.score >= 75;
    parsed.breakdown = Array.isArray(parsed.breakdown) ? parsed.breakdown : [];
    parsed.tipsLatihan = Array.isArray(parsed.tipsLatihan) ? parsed.tipsLatihan : [];
    return parsed;
  }

  // ============================================================
  // KONTROL REKAM SUARA ANAK
  // ============================================================
  async function startRecording() {
    const apiKey = storage.getRaw(GEMINI_KEY_STORAGE, "").trim();
    if (!apiKey) {
      errorMsg = "🔑 Isi API Key Gemini dulu di kotak atas agar AI bisa mendengarkan dan menilai bacaan anak.";
      renderModal();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      errorMsg = "⚠️ Browser tidak mendukung rekam suara. Pastikan membuka lewat link HTTPS (GitHub Pages) di Chrome.";
      renderModal();
      return;
    }

    if (typeof window.BoloStopSpeech === "function") window.BoloStopSpeech();
    stopReplay();

    errorMsg = "";
    lastResult = null;

    try {
      recordingStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      });

      const mimeCandidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
      const supportedMime = mimeCandidates.find(
        (m) => typeof MediaRecorder.isTypeSupported === "function" && MediaRecorder.isTypeSupported(m)
      );

      mediaRecorder = supportedMime
        ? new MediaRecorder(recordingStream, { mimeType: supportedMime })
        : new MediaRecorder(recordingStream);

      recordingChunks = [];
      recordSeconds = 0;
      isRecording = true;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordingChunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const mime = mediaRecorder?.mimeType || "audio/webm";
        const blob = new Blob(recordingChunks, { type: mime });
        releaseMic();

        if (blob.size < 1200) {
          errorMsg = "🎤 Rekaman terlalu singkat. Tekan Mulai Baca, bacakan dengan suara jelas, lalu tekan Selesai.";
          renderModal();
          return;
        }

        if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
        lastRecordingUrl = URL.createObjectURL(blob);

        isAnalyzing = true;
        errorMsg = "";
        renderModal();

        const target = getActiveTarget();
        try {
          const result = await evaluateAudioWithGemini(blob, target.text);
          lastResult = result;
          saveHistoryEntry(target.text, result);

          if (result.score >= 70 && !rewardedTargets.has(target.text)) {
            rewardedTargets.add(target.text);
            const bonus = result.score >= 85 ? 15 : 10;
            if (typeof onEarnStarsCallback === "function") {
              onEarnStarsCallback(bonus, result.score);
            }
          }
        } catch (err) {
          errorMsg =
            err.message === "NO_KEY"
              ? "🔑 API Key Gemini belum diisi."
              : err.message || "Gagal menilai bacaan. Coba lagi ya!";
        } finally {
          isAnalyzing = false;
          renderModal();
        }
      };

      mediaRecorder.start();
      renderModal();

      recordTimer = setInterval(() => {
        recordSeconds++;
        const timerEl = document.getElementById("rc-rec-timer");
        if (timerEl) timerEl.textContent = `${recordSeconds} detik`;
        if (recordSeconds >= 20 && mediaRecorder && mediaRecorder.state === "recording") {
          stopRecording();
        }
      }, 1000);
    } catch {
      releaseMic();
      errorMsg = "⚠️ Izin mikrofon ditolak. Izinkan akses mikrofon di Chrome HP dulu ya Bolo!";
      renderModal();
    }
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
    } else {
      releaseMic();
      renderModal();
    }
  }

  // ============================================================
  // RENDER UI MODAL PELATIH BACA & PELAFALAN AI
  // ============================================================
  function ensureContainer() {
    let el = document.getElementById("bolo-reading-coach-root");
    if (!el) {
      el = document.createElement("div");
      el.id = "bolo-reading-coach-root";
      document.body.appendChild(el);
    }
    return el;
  }

  function renderResultBox() {
    if (isAnalyzing) {
      return `
        <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-5 text-center space-y-2.5 card-enter">
          <div class="text-4xl animate-bounce">🤖</div>
          <div class="font-fredoka text-lg font-bold text-sky-800">
            AI sedang mendengarkan bacaan ${escapeHtml(childName)}...
          </div>
          <p class="text-xs font-bold text-sky-600">
            Tunggu sebentar ya, sedang mengecek pelafalan tiap kata!
          </p>
        </div>
      `;
    }

    if (!lastResult) return "";

    const sc = lastResult.score;
    const theme =
      sc >= 85
        ? {
            bg: "bg-emerald-50 border-emerald-300",
            ring: "bg-emerald-500 text-white",
            title: "🌟 Hebat Sekali! Bacaanmu Sudah Benar!"
          }
        : sc >= 70
          ? {
              bg: "bg-amber-50 border-amber-300",
              ring: "bg-amber-500 text-white",
              title: "👍 Bagus! Sedikit Lagi Sempurna!"
            }
          : {
              bg: "bg-rose-50 border-rose-300",
              ring: "bg-rose-500 text-white",
              title: "💪 Ayo Latihan Pelan-Pelan Lagi!"
            };

    const breakdownHtml = lastResult.breakdown
      .map((item) => {
        const ok = String(item.status || "").toLowerCase() === "benar";
        return `
          <div class="px-3 py-2 rounded-2xl border-2 text-left flex items-start gap-2 ${
            ok ? "bg-emerald-100/80 border-emerald-300 text-emerald-900" : "bg-orange-100/90 border-orange-300 text-orange-950"
          }">
            <span class="text-sm shrink-0 mt-0.5">${ok ? "✅" : "⚠️"}</span>
            <div class="min-w-0">
              <div class="font-fredoka font-bold text-sm leading-tight">${escapeHtml(item.kata)}</div>
              <div class="text-[11px] font-bold opacity-85 leading-snug">${escapeHtml(item.catatan)}</div>
            </div>
          </div>
        `;
      })
      .join("");

    const tipsHtml = lastResult.tipsLatihan
      .map(
        (tip) => `
        <li class="flex items-start gap-2 text-xs font-bold text-slate-700 leading-relaxed">
          <span class="text-amber-500 shrink-0">🎯</span>
          <span>${escapeHtml(tip)}</span>
        </li>
      `
      )
      .join("");

    return `
      <div class="rounded-3xl border-[3px] p-4 space-y-4 card-enter ${theme.bg}">
        <div class="flex items-center gap-3.5">
          <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl ${theme.ring} shadow-md flex flex-col items-center justify-center shrink-0">
            <span class="font-fredoka text-2xl sm:text-3xl font-black leading-none">${sc}</span>
            <span class="text-[10px] font-extrabold opacity-90">SKOR</span>
          </div>
          <div class="min-w-0 flex-1 space-y-1">
            <div class="font-fredoka text-base sm:text-lg font-bold text-slate-800 leading-tight">
              ${theme.title}
            </div>
            <p class="text-xs sm:text-sm font-bold text-slate-600 leading-snug">
              ${escapeHtml(lastResult.summary)}
            </p>
          </div>
        </div>

        <div class="bg-white/90 border border-slate-200 rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="min-w-0">
            <span class="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
              Yang Terdengar oleh AI:
            </span>
            <p class="text-xs sm:text-sm font-extrabold text-slate-700 italic break-words">
              "${escapeHtml(lastResult.heardText || "-")}"
            </p>
          </div>
          ${
            lastRecordingUrl
              ? `<button id="rc-btn-replay" type="button" class="btn-3d bg-sky-100 text-sky-800 border border-sky-200 px-3 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer">
                  ▶️ Dengar Suaraku
                </button>`
              : ""
          }
        </div>

        ${
          breakdownHtml
            ? `
          <div class="space-y-2">
            <div class="text-[11px] font-black text-slate-600 uppercase tracking-wider">
              🔍 Cek Bacaan Per Kata:
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${breakdownHtml}
            </div>
          </div>
        `
            : ""
        }

        ${
          tipsHtml
            ? `
          <div class="bg-white/90 border-2 border-amber-200 rounded-2xl p-3 space-y-1.5">
            <div class="text-[11px] font-black text-amber-800 uppercase tracking-wider">
              ✨ Yang Perlu Disempurnakan / Latihan:
            </div>
            <ul class="space-y-1">${tipsHtml}</ul>
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  function renderModal() {
    const container = ensureContainer();
    if (!modalOpen) {
      container.innerHTML = "";
      return;
    }

    const savedKey = storage.getRaw(GEMINI_KEY_STORAGE, "").trim();
    const target = getActiveTarget();
    const currentLevel = READING_LEVELS.find((l) => l.id === activeLevelId) || READING_LEVELS[0];
    const historyList = getHistory();

    const levelTabsHtml =
      mode === "studio"
        ? `
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
          ${READING_LEVELS.map(
            (lvl) => `
            <button type="button" data-rc-level="${lvl.id}" ${isRecording || isAnalyzing ? "disabled" : ""} class="py-2 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition cursor-pointer disabled:opacity-40 ${
              activeLevelId === lvl.id ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }">
              ${lvl.label}
            </button>
          `
          ).join("")}
        </div>
      `
        : "";

    const navHtml =
      mode === "studio" && activeLevelId !== "custom"
        ? `
        <div class="flex items-center justify-between gap-2 text-xs font-extrabold text-slate-500">
          <button id="rc-btn-prev" type="button" ${activeItemIdx === 0 || isRecording || isAnalyzing ? "disabled" : ""} class="btn-3d bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl disabled:opacity-35 cursor-pointer">
            ← Sebelumnya
          </button>
          <span>Bacaan ${activeItemIdx + 1} / ${currentLevel.items.length}</span>
          <button id="rc-btn-next" type="button" ${activeItemIdx >= currentLevel.items.length - 1 || isRecording || isAnalyzing ? "disabled" : ""} class="btn-3d bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl disabled:opacity-35 cursor-pointer">
            Berikutnya →
          </button>
        </div>
      `
        : "";

    const customInputHtml =
      mode === "studio" && activeLevelId === "custom"
        ? `
        <div class="space-y-1.5">
          <label for="rc-custom-text" class="block text-[11px] font-black text-slate-500 uppercase tracking-wider">
            Ketik Kata atau Kalimat untuk Dibaca Anak:
          </label>
          <textarea
            id="rc-custom-text"
            rows="2"
            placeholder="Contoh: Budi pergi ke sekolah bersama ayah."
            class="w-full p-3 rounded-2xl border-2 border-emerald-200 focus:border-emerald-400 focus:outline-none text-sm font-bold text-slate-800 resize-none"
          >${escapeHtml(customText)}</textarea>
        </div>
      `
        : "";

    const apiKeyNoticeHtml = !savedKey
      ? `
      <div class="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3 space-y-2">
        <div class="text-xs font-extrabold text-amber-900">
          🔑 Masukkan API Key Gemini agar AI bisa mendengarkan &amp; memberi skor bacaan:
        </div>
        <div class="flex items-center gap-2">
          <input id="rc-apikey-input" type="password" placeholder="Tempel API Key Gemini (AIzaSy...)" class="flex-1 min-w-0 bg-white border-2 border-amber-200 rounded-xl px-3 py-2 text-xs font-mono" />
          <button id="rc-btn-savekey" type="button" class="btn-3d bg-slate-800 text-white px-3 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer">
            Simpan
          </button>
        </div>
      </div>
    `
      : "";

    const historyBoxHtml = showHistory
      ? `
      <div class="bg-slate-50 border-2 border-slate-200 rounded-2xl p-3 space-y-2 card-enter">
        <div class="flex items-center justify-between">
          <span class="text-xs font-black text-slate-600 uppercase">📊 Riwayat Skor ${escapeHtml(childName)}</span>
          <button id="rc-btn-close-hist" type="button" class="text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer">Tutup</button>
        </div>
        ${
          historyList.length === 0
            ? `<p class="text-xs font-bold text-slate-400 text-center py-2">Belum ada riwayat bacaan.</p>`
            : `<div class="space-y-1.5 max-h-40 overflow-y-auto">
                ${historyList
                  .map(
                    (h) => `
                  <div class="bg-white border border-slate-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs">
                    <div class="min-w-0">
                      <div class="font-extrabold text-slate-700 truncate">${escapeHtml(h.text)}</div>
                      <div class="text-[10px] font-bold text-slate-400">${escapeHtml(h.date)}</div>
                    </div>
                    <span class="px-2.5 py-1 rounded-lg font-black shrink-0 ${
                      h.score >= 85
                        ? "bg-emerald-100 text-emerald-700"
                        : h.score >= 70
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-700"
                    }">${h.score}</span>
                  </div>
                `
                  )
                  .join("")}
              </div>`
        }
      </div>
    `
      : "";

    const textSize =
      target.text.length > 35
        ? "text-xl sm:text-2xl"
        : target.text.length > 14
          ? "text-2xl sm:text-3xl"
          : "text-3xl sm:text-5xl";

    container.innerHTML = `
      <div class="fixed inset-0 z-[65] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden card-enter border-amber-300">
          <div class="p-4 sm:p-5 pb-3 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0 bg-white">
            <div class="min-w-0">
              <span class="inline-block text-[10px] font-black text-amber-800 bg-amber-100 px-3 py-0.5 rounded-full uppercase">
                Pelatih Pelafalan &amp; Skor AI
              </span>
              <h3 class="font-fredoka text-lg sm:text-2xl font-bold text-slate-800 mt-0.5 truncate">
                🎤 Ayo Baca &amp; Dinilai AI!
              </h3>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button id="rc-btn-toggle-hist" type="button" class="px-2.5 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-extrabold cursor-pointer" title="Riwayat Skor">
                📊 ${historyList.length}
              </button>
              <button id="rc-btn-close" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center cursor-pointer">
                ✕
              </button>
            </div>
          </div>

          <div class="p-4 sm:p-5 pt-3.5 overflow-y-auto flex-1 space-y-4">
            ${apiKeyNoticeHtml}
            ${historyBoxHtml}
            ${levelTabsHtml}
            ${customInputHtml}

            <div class="bg-gradient-to-b from-amber-50 to-yellow-50 border-[3px] border-amber-300 rounded-3xl p-5 text-center space-y-3">
              ${navHtml}
              <div class="text-4xl">${target.emoji || "🗣️"}</div>
              <div id="rc-target-display" class="font-fredoka ${textSize} font-bold text-slate-800 leading-snug break-words">
                ${escapeHtml(target.text)}
              </div>
              ${
                target.hint
                  ? `<p class="text-xs font-bold text-amber-900/75">💡 ${escapeHtml(target.hint)}</p>`
                  : ""
              }

              <div class="pt-1 flex flex-wrap items-center justify-center gap-2.5">
                <button id="rc-btn-example" type="button" ${isRecording ? "disabled" : ""} class="btn-3d bg-white border-2 border-emerald-300 text-emerald-700 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold disabled:opacity-40 cursor-pointer">
                  🔊 Dengarkan Contoh
                </button>

                ${
                  isRecording
                    ? `<button id="rc-btn-stop" type="button" class="btn-3d bg-rose-500 hover:bg-rose-600 text-white px-6 py-2.5 rounded-2xl text-sm font-fredoka font-bold animate-pulse cursor-pointer flex items-center gap-2">
                        ⏹️ Selesai &amp; Nilai AI (<span id="rc-rec-timer">${recordSeconds} detik</span>)
                      </button>`
                    : `<button id="rc-btn-record" type="button" ${isAnalyzing ? "disabled" : ""} class="btn-3d btn-3d-emerald px-6 py-2.5 rounded-2xl text-sm sm:text-base font-fredoka font-bold disabled:opacity-40 cursor-pointer">
                        🎤 ${lastResult ? "Coba Ucapkan Lagi" : "Tekan & Mulai Baca!"}
                      </button>`
                }
              </div>

              ${
                isRecording
                  ? `<p class="text-xs font-extrabold text-rose-600 animate-pulse">🔴 Mikrofon aktif... Ayo bacakan kalimat di atas dengan suara jelas!</p>`
                  : ""
              }
            </div>

            ${
              errorMsg
                ? `<div class="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3 text-xs font-bold text-rose-700">${escapeHtml(errorMsg)}</div>`
                : ""
            }

            ${renderResultBox()}
          </div>
        </div>
      </div>
    `;

    // Bind Events
    document.getElementById("rc-btn-close")?.addEventListener("click", () => {
      if (isRecording) stopRecording();
      releaseMic();
      stopReplay();
      modalOpen = false;
      renderModal();
    });

    document.getElementById("rc-btn-toggle-hist")?.addEventListener("click", () => {
      showHistory = !showHistory;
      renderModal();
    });
    document.getElementById("rc-btn-close-hist")?.addEventListener("click", () => {
      showHistory = false;
      renderModal();
    });

    document.getElementById("rc-btn-savekey")?.addEventListener("click", () => {
      const val = (document.getElementById("rc-apikey-input")?.value || "").trim();
      storage.setRaw(GEMINI_KEY_STORAGE, val);
      if (typeof window.BoloSyncApiKey === "function") window.BoloSyncApiKey(val);
      errorMsg = val ? "" : "API Key masih kosong.";
      renderModal();
    });

    container.querySelectorAll("[data-rc-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeLevelId = btn.getAttribute("data-rc-level");
        activeItemIdx = 0;
        lastResult = null;
        errorMsg = "";
        renderModal();
      });
    });

    document.getElementById("rc-custom-text")?.addEventListener("input", (e) => {
      customText = e.target.value;
      const disp = document.getElementById("rc-target-display");
      if (disp) disp.textContent = customText.trim() || "Saya suka membaca buku.";
    });

    document.getElementById("rc-btn-prev")?.addEventListener("click", () => {
      if (activeItemIdx > 0) {
        activeItemIdx--;
        lastResult = null;
        errorMsg = "";
        renderModal();
      }
    });

    document.getElementById("rc-btn-next")?.addEventListener("click", () => {
      if (activeItemIdx < currentLevel.items.length - 1) {
        activeItemIdx++;
        lastResult = null;
        errorMsg = "";
        renderModal();
      }
    });

    document.getElementById("rc-btn-example")?.addEventListener("click", () => {
      playExampleVoice(getActiveTarget().text);
    });

    document.getElementById("rc-btn-record")?.addEventListener("click", startRecording);
    document.getElementById("rc-btn-stop")?.addEventListener("click", stopRecording);

    document.getElementById("rc-btn-replay")?.addEventListener("click", () => {
      if (!lastRecordingUrl) return;
      stopReplay();
      replayAudio.src = lastRecordingUrl;
      replayAudio.play().catch(() => {});
    });
  }

  // Expose API Global
  window.BoloReadingCoach = {
    openForTarget({ text, emoji = "🗣️", hint = "", studentName = "Bolo", studentId = "default", onEarnStars }) {
      mode = "target";
      singleTarget = { text, emoji, hint };
      childName = studentName || "Bolo";
      profileId = String(studentId || "default");
      onEarnStarsCallback = onEarnStars;
      lastResult = null;
      errorMsg = "";
      showHistory = false;
      modalOpen = true;
      renderModal();
    },
    openReadingStudio({ studentName = "Bolo", studentId = "default", onEarnStars }) {
      mode = "studio";
      childName = studentName || "Bolo";
      profileId = String(studentId || "default");
      onEarnStarsCallback = onEarnStars;
      lastResult = null;
      errorMsg = "";
      showHistory = false;
      modalOpen = true;
      renderModal();
    }
  };
})();
