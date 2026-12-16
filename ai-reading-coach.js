// ============================================================
// BOLO AI Reading & Pronunciation Coach v2
// - Mode 1: Live Per Kata (Hijau = Benar, Kuning = Kurang, Merah = Salah)
// - Mode 2: Analisis Audio AI (Gemini mendengar audio langsung)
// - Skor Akhir (0-100) + Tips Penyempurnaan + Klik kata untuk dengar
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
      label: "🌿 NG/NY & Akhir",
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
      label: "🌳 Cerita Pendek",
      items: [
        { text: "Ini buku Budi. Budi suka baca buku.", emoji: "📚", hint: "Berhenti sebentar saat ada tanda titik." },
        { text: "Ibu masak nasi di dapur. Nasi ibu enak sekali.", emoji: "🍳", hint: "Baca pelan-pelan dengan suara lantang." },
        { text: "Kucing Budi lucu. Kucing suka makan ikan.", emoji: "🐱", hint: "Perhatikan akhiran NG dan N." },
        { text: "Pagi ini hari cerah. Ayah dan Budi main bola.", emoji: "☀️", hint: "Ucapkan setiap kata dengan jelas." },
        { text: "Saya pintar membaca. Membaca buku itu sangat seru.", emoji: "🚀", hint: "Baca dengan percaya diri dan ceria!" }
      ]
    },
    {
      id: "custom",
      label: "✏️ Tulis Sendiri",
      items: []
    }
  ];

  const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;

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
  // HELPER TOKENISASI & KEMIRIPAN PELAFALAN (LEVENSHTEIN)
  // ============================================================
  function cleanWord(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function tokenizeTarget(text) {
    return String(text || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((raw) => ({
        raw,
        clean: cleanWord(raw),
        status: "pending", // "pending" | "benar" | "kurang" | "salah"
        note: ""
      }));
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[a.length][b.length];
  }

  function wordSimilarity(target, spoken) {
    if (!target || !spoken) return 0;
    if (target === spoken) return 1;
    const maxLen = Math.max(target.length, spoken.length);
    const dist = levenshtein(target, spoken);
    return Math.max(0, 1 - dist / maxLen);
  }

  // ============================================================
  // STATE COACH
  // ============================================================
  let modalOpen = false;
  let mode = "studio"; // "target" | "studio"
  let evalMode = SpeechRecognitionClass ? "live" : "audio"; // "live" | "audio"
  let activeLevelId = "mudah";
  let activeItemIdx = 0;
  let customText = "Ibu beli roti di toko.";
  let singleTarget = { text: "", emoji: "🗣️", hint: "" };

  let childName = "Bolo";
  let profileId = "default";
  let onEarnStarsCallback = null;

  let wordTokens = [];
  let activeWordCursor = 0;

  // State Live SpeechRecognition
  let recognition = null;
  let manualStopLive = false;
  let liveFinalText = "";
  let liveInterimText = "";
  let autoFinishTimer = null;

  // State Audio AI Recording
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
  // HELPER TARGET, RIWAYAT & CONTOH SUARA
  // ============================================================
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

  function resetWordTokens() {
    wordTokens = tokenizeTarget(getActiveTarget().text);
    activeWordCursor = 0;
    liveFinalText = "";
    liveInterimText = "";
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

  function stopReplay() {
    try {
      replayAudio.pause();
      replayAudio.currentTime = 0;
    } catch {}
  }

  // Tombol Dengarkan Contoh — DIJAMIN SELALU BERSUARA (dengan fallback aman)
  function playExampleVoice(text) {
    stopReplay();
    if (!text) return;

    if (typeof window.BoloSpeakText === "function") {
      window.BoloSpeakText(text, { allowFallback: true, rate: 0.85 });
      return;
    }

    if ("speechSynthesis" in window) {
      const speakNow = () => {
        const u = new SpeechSynthesisUtterance(String(text));
        u.lang = "id-ID";
        u.rate = 0.85;
        u.pitch = 1.05;
        window.__boloActiveUtt = u;
        window.speechSynthesis.speak(u);
      };
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        setTimeout(speakNow, 60);
      } else {
        speakNow();
      }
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

  // ============================================================
  // UPDATE WARNA KATA SECARA REAL-TIME (TANPA RE-RENDER PENUH)
  // ============================================================
  function getWordChipClass(status, isActive) {
    if (status === "benar") {
      return "bg-emerald-500 border-emerald-600 text-white shadow-sm scale-[1.03]";
    }
    if (status === "kurang") {
      return "bg-amber-400 border-amber-500 text-amber-950 shadow-sm";
    }
    if (status === "salah") {
      return "bg-rose-500 border-rose-600 text-white shadow-sm";
    }
    if (isActive && isRecording) {
      return "bg-sky-50 border-sky-400 text-slate-800 ring-4 ring-sky-200 animate-pulse";
    }
    return "bg-white border-amber-200 text-slate-800 hover:border-emerald-400";
  }

  function updateLiveWordChipsDOM() {
    wordTokens.forEach((tok, idx) => {
      const el = document.querySelector(`[data-rc-word="${idx}"]`);
      if (!el) return;
      const isActive = idx === activeWordCursor;
      el.className = `inline-flex items-center px-3 py-1.5 rounded-2xl border-[3px] font-fredoka font-bold transition-all duration-200 cursor-pointer select-none ${getWordChipClass(
        tok.status,
        isActive
      )}`;
    });

    const liveHeardEl = document.getElementById("rc-live-heard");
    if (liveHeardEl) {
      const combined = `${liveFinalText} ${liveInterimText}`.trim();
      liveHeardEl.textContent = combined ? `"${combined}"` : "Menunggu suara...";
    }
  }

  function evaluateLiveTranscript(isFinishing = false) {
    const combined = `${liveFinalText} ${liveInterimText}`.trim();
    const spoken = combined
      .split(/\s+/)
      .map(cleanWord)
      .filter(Boolean);

    const finalWordCount = liveFinalText
      .trim()
      .split(/\s+/)
      .map(cleanWord)
      .filter(Boolean).length;

    let sIdx = 0;
    let firstPending = wordTokens.length;

    for (let tIdx = 0; tIdx < wordTokens.length; tIdx++) {
      const targetClean = wordTokens[tIdx].clean;
      if (!targetClean) {
        wordTokens[tIdx].status = "benar";
        wordTokens[tIdx].note = "Sudah tepat!";
        continue;
      }

      if (sIdx >= spoken.length) {
        if (isFinishing) {
          wordTokens[tIdx].status = "salah";
          wordTokens[tIdx].note = "Belum dibaca / terlewat";
        } else {
          wordTokens[tIdx].status = "pending";
          wordTokens[tIdx].note = "";
          if (firstPending === wordTokens.length) firstPending = tIdx;
        }
        continue;
      }

      // Cek kecocokan di jendela 3 kata di depan (mendukung pengejaan 2 suku kata misal "ba ca" -> "baca")
      let bestSim = -1;
      let bestPos = sIdx;
      let bestConsume = 1;
      let bestSpokenLabel = spoken[sIdx];

      const maxScan = Math.min(spoken.length - 1, sIdx + 2);
      for (let p = sIdx; p <= maxScan; p++) {
        const singleSim = wordSimilarity(targetClean, spoken[p]);
        if (singleSim > bestSim) {
          bestSim = singleSim;
          bestPos = p;
          bestConsume = 1;
          bestSpokenLabel = spoken[p];
        }
        // Cek gabungan 2 kata (misal anak mengeja "ma kan" untuk "makan")
        if (p + 1 < spoken.length) {
          const merged = spoken[p] + spoken[p + 1];
          const mergedSim = wordSimilarity(targetClean, merged);
          if (mergedSim > bestSim) {
            bestSim = mergedSim;
            bestPos = p;
            bestConsume = 2;
            bestSpokenLabel = `${spoken[p]} ${spoken[p + 1]}`;
          }
        }
      }

      if (bestSim >= 0.82) {
        wordTokens[tIdx].status = "benar";
        wordTokens[tIdx].note = "Bagus, pelafalan jelas!";
        sIdx = bestPos + bestConsume;
      } else if (bestSim >= 0.5) {
        wordTokens[tIdx].status = "kurang";
        wordTokens[tIdx].note = `Hampir tepat (terdengar "${bestSpokenLabel}")`;
        sIdx = bestPos + bestConsume;
      } else {
        // Cek apakah kata yang diucapkan ternyata cocok dengan kata TARGET BERIKUTNYA (berarti kata ini terlewat)
        const nextTarget = wordTokens[tIdx + 1]?.clean;
        const nextNextTarget = wordTokens[tIdx + 2]?.clean;
        const matchesNext =
          (nextTarget && wordSimilarity(nextTarget, spoken[sIdx]) >= 0.78) ||
          (nextNextTarget && wordSimilarity(nextNextTarget, spoken[sIdx]) >= 0.78);

        if (matchesNext) {
          wordTokens[tIdx].status = "salah";
          wordTokens[tIdx].note = "Kata ini terlewat";
          // Jangan geser sIdx agar kata berikutnya bisa menangkap spoken[sIdx]
        } else if (isFinishing || sIdx < finalWordCount || sIdx < spoken.length - 1) {
          wordTokens[tIdx].status = "salah";
          wordTokens[tIdx].note = `Terdengar "${spoken[sIdx]}"`;
          sIdx++;
        } else {
          // Masih kata terakhir yang sedang diucapkan (interim) -> tandai kurang sementara agar tidak langsung merah
          wordTokens[tIdx].status = "kurang";
          wordTokens[tIdx].note = `Sedang diucapkan ("${spoken[sIdx]}")`;
          if (firstPending === wordTokens.length) firstPending = tIdx;
          sIdx++;
        }
      }
    }

    activeWordCursor = firstPending < wordTokens.length ? firstPending : wordTokens.length - 1;
    updateLiveWordChipsDOM();

    // Jika semua kata sudah hijau semua, akhiri otomatis setelah 900ms!
    if (!isFinishing && wordTokens.length > 0 && wordTokens.every((t) => t.status === "benar")) {
      clearTimeout(autoFinishTimer);
      autoFinishTimer = setTimeout(() => {
        if (isRecording && evalMode === "live") {
          stopLiveRecognition();
        }
      }, 900);
    }
  }

  // ============================================================
  // MODE 1: LIVE SPEECH RECOGNITION (BERWARNA REAL-TIME)
  // ============================================================
  function stopLiveRecognition() {
    clearTimeout(autoFinishTimer);
    clearInterval(recordTimer);
    recordTimer = null;
    manualStopLive = true;

    if (recognition) {
      try {
        recognition.onend = null;
        recognition.stop();
      } catch {}
      recognition = null;
    }

    if (!isRecording) return;
    isRecording = false;
    finalizeLiveResult();
  }

  async function finalizeLiveResult() {
    evaluateLiveTranscript(true);

    const target = getActiveTarget();
    const heardText = `${liveFinalText} ${liveInterimText}`.trim();

    if (!heardText) {
      errorMsg = "🎤 Suara belum terdengar. Coba baca lebih lantang dan dekat ke mikrofon ya!";
      resetWordTokens();
      renderModal();
      return;
    }

    // Hitung Skor Akhir: Hijau = 100, Kuning = 60, Merah = 0
    const totalWords = wordTokens.length || 1;
    let totalPoints = 0;
    let countBenar = 0;
    let countKurang = 0;
    let countSalah = 0;

    wordTokens.forEach((tok) => {
      if (tok.status === "benar") {
        totalPoints += 100;
        countBenar++;
      } else if (tok.status === "kurang") {
        totalPoints += 60;
        countKurang++;
      } else {
        countSalah++;
      }
    });

    const finalScore = Math.round(totalPoints / totalWords);
    const kurangWords = wordTokens.filter((t) => t.status === "kurang").map((t) => t.raw);
    const salahWords = wordTokens.filter((t) => t.status === "salah").map((t) => t.raw);

    // Bangun ringkasan & tips lokal instan
    const localTips = [];
    if (salahWords.length > 0) {
      localTips.push(`Latih lagi kata berwarna merah: ${salahWords.join(", ")} (ketuk katanya di atas untuk dengar contoh).`);
    }
    if (kurangWords.length > 0) {
      localTips.push(`Perjelas pengucapan kata berwarna kuning: ${kurangWords.join(", ")}.`);
    }
    if (localTips.length === 0) {
      localTips.push(`Mantap sekali ${childName}! Semua kata sudah dibaca dengan sangat jelas!`);
    }

    const summary =
      finalScore >= 85
        ? `Luar biasa ${childName}! ${countBenar} dari ${totalWords} kata sudah benar!`
        : finalScore >= 65
          ? `Bagus ${childName}! ${countBenar} kata benar, tinggal perbaiki yang kuning/merah ya!`
          : `Semangat ${childName}! Yuk ulangi pelan-pelan kata yang masih merah & kuning!`;

    const resultObj = {
      score: finalScore,
      isCorrect: finalScore >= 75,
      heardText,
      summary,
      breakdown: wordTokens.map((t) => ({
        kata: t.raw,
        status: t.status,
        catatan: t.note || (t.status === "benar" ? "Sudah jelas!" : "Perlu dilatih lagi")
      })),
      tipsLatihan: localTips
    };

    lastResult = resultObj;
    saveHistoryEntry(target.text, resultObj);

    if (finalScore >= 70 && !rewardedTargets.has(target.text)) {
      rewardedTargets.add(target.text);
      const bonus = finalScore >= 85 ? 15 : 10;
      if (typeof onEarnStarsCallback === "function") {
        onEarnStarsCallback(bonus, finalScore);
      }
    }

    renderModal();

    // Opsional: Jika ada API Key Gemini dan ada kata kuning/merah, perkaya tips dengan AI secara cepat di latar
    const apiKey = storage.getRaw(GEMINI_KEY_STORAGE, "").trim();
    if (apiKey && (kurangWords.length > 0 || salahWords.length > 0)) {
      enrichTipsWithGemini(apiKey, target.text, heardText, kurangWords, salahWords);
    }
  }

  async function enrichTipsWithGemini(apiKey, targetText, heardText, kurangWords, salahWords) {
    try {
      const prompt =
        `Kamu guru membaca anak TK/SD bernama ${childName}. ` +
        `Anak membaca "${targetText}", terdengar "${heardText}". ` +
        `Kata kurang jelas: [${kurangWords.join(", ")}]. Kata salah/terlewat: [${salahWords.join(", ")}]. ` +
        `Berikan 2 tips sangat singkat (1 kalimat per tips, ramah anak) cara menyempurnakan bacaan kata tersebut dalam format JSON {"tips":["...","..."]}.`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3, responseMimeType: "application/json" }
          })
        }
      );
      if (!res.ok) return;
      const data = await res.json();
      const txt = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!txt) return;
      const parsed = JSON.parse(stripMarkdownFences(txt));
      if (Array.isArray(parsed.tips) && parsed.tips.length > 0 && lastResult) {
        lastResult.tipsLatihan = parsed.tips;
        renderModal();
      }
    } catch {}
  }

  function startLiveRecognition() {
    if (!SpeechRecognitionClass) {
      evalMode = "audio";
      errorMsg = "ℹ️ Browser ini belum mendukung Live Per Kata, dialihkan ke Mode Audio AI.";
      renderModal();
      return;
    }

    if (typeof window.BoloStopSpeech === "function") window.BoloStopSpeech();
    stopReplay();

    errorMsg = "";
    lastResult = null;
    resetWordTokens();
    manualStopLive = false;
    isRecording = true;
    recordSeconds = 0;

    const createAndStart = () => {
      const rec = new SpeechRecognitionClass();
      rec.lang = "id-ID";
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        let newInterim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            liveFinalText = `${liveFinalText} ${transcript}`.trim();
          } else {
            newInterim += ` ${transcript}`;
          }
        }
        liveInterimText = newInterim.trim();
        evaluateLiveTranscript(false);
      };

      rec.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          manualStopLive = true;
          isRecording = false;
          clearInterval(recordTimer);
          errorMsg = "⚠️ Izin mikrofon ditolak. Izinkan mikrofon di Chrome HP dulu ya Bolo!";
          renderModal();
        } else if (event.error === "no-speech") {
          // Biarkan tetap lanjut menunggu suara anak
        }
      };

      rec.onend = () => {
        // Di Chrome Android, recognition suka berhenti otomatis saat anak jeda -> sambung lagi otomatis!
        if (isRecording && !manualStopLive) {
          if (liveInterimText) {
            liveFinalText = `${liveFinalText} ${liveInterimText}`.trim();
            liveInterimText = "";
          }
          try {
            recognition = createAndStart();
            recognition.start();
          } catch {
            stopLiveRecognition();
          }
        }
      };

      return rec;
    };

    try {
      recognition = createAndStart();
      recognition.start();
      renderModal();

      recordTimer = setInterval(() => {
        recordSeconds++;
        const timerEl = document.getElementById("rc-rec-timer");
        if (timerEl) timerEl.textContent = `${recordSeconds} dtk`;
        if (recordSeconds >= 25) {
          stopLiveRecognition();
        }
      }, 1000);
    } catch {
      isRecording = false;
      errorMsg = "⚠️ Gagal menyalakan mikrofon. Pastikan halaman dibuka lewat HTTPS (GitHub Pages).";
      renderModal();
    }
  }

  // ============================================================
  // MODE 2: REKAM AUDIO MENTAH -> GEMINI AI MENDENGARKAN LANGSUNG
  // ============================================================
  function releaseAudioMic() {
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

  async function evaluateAudioWithGemini(blob, targetText) {
    const apiKey = storage.getRaw(GEMINI_KEY_STORAGE, "").trim();
    if (!apiKey) throw new Error("NO_KEY");

    const base64Audio = await blobToBase64(blob);
    const cleanMime = (blob.type || "audio/webm").split(";")[0].trim() || "audio/webm";
    const expectedWords = tokenizeTarget(targetText).map((w) => w.raw);

    const promptText =
      `Kamu adalah guru membaca Bahasa Indonesia yang sabar dan ramah untuk anak bernama ${childName}.\n` +
      `Dengarkan rekaman suara anak membaca teks target: "${targetText}"\n` +
      `Daftar kata target berurutan: ${JSON.stringify(expectedWords)}\n\n` +
      `TUGAS:\n` +
      `1. Jika hening/tidak terbaca, beri score 0-15.\n` +
      `2. Tuliskan di "heardText" apa yang benar-benar diucapkan anak.\n` +
      `3. Di "breakdown", kembalikan penilaian UNTUK SETIAP KATA pada daftar kata target secara berurutan dengan status:\n` +
      `   - "benar" (Hijau): kata diucapkan benar & jelas.\n` +
      `   - "kurang" (Kuning): hampir benar tapi pelafalan huruf kurang jelas/ragu/pelan.\n` +
      `   - "salah" (Merah): salah kata, tertukar, atau terlewat tidak dibaca.\n` +
      `4. Hitung "score" (0-100) berdasarkan akurasi keseluruhan.\n` +
      `5. Isi "summary" (1-2 kalimat pujian/semangat) dan "tipsLatihan" (1-3 saran singkat untuk kata kuning/merah).`;

    const payload = {
      contents: [
        {
          parts: [
            { text: promptText },
            { inlineData: { mimeType: cleanMime, data: base64Audio } }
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
      if (res.status === 429) throw new Error("Kuota gratis Gemini sedang penuh. Tunggu sebentar atau pakai Mode Live Per Kata!");
      if (res.status === 400 || res.status === 401 || res.status === 403) throw new Error("API Key Gemini tidak valid.");
      throw new Error(`Gagal menghubungi AI (Status ${res.status}).`);
    }

    const data = await res.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error("Jawaban AI kosong.");

    const parsed = JSON.parse(stripMarkdownFences(rawText));
    parsed.score = Math.max(0, Math.min(100, Number(parsed.score) || 0));
    parsed.breakdown = Array.isArray(parsed.breakdown) ? parsed.breakdown : [];
    parsed.tipsLatihan = Array.isArray(parsed.tipsLatihan) ? parsed.tipsLatihan : [];

    // Normalisasi status menjadi tepat 3 warna: benar | kurang | salah
    parsed.breakdown = parsed.breakdown.map((item) => {
      const st = String(item.status || "").toLowerCase();
      let norm = "salah";
      if (st.includes("benar") || st === "hijau") norm = "benar";
      else if (st.includes("kurang") || st.includes("latih") || st === "kuning") norm = "kurang";
      return { ...item, status: norm };
    });

    return parsed;
  }

  async function startAudioRecording() {
    const apiKey = storage.getRaw(GEMINI_KEY_STORAGE, "").trim();
    if (!apiKey) {
      errorMsg = "🔑 Mode Audio AI butuh API Key Gemini. Isi di atas, atau pakai Mode ⚡ Live Per Kata (Gratis)!";
      renderModal();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      errorMsg = "⚠️ Browser tidak mendukung rekam audio. Buka lewat Chrome HTTPS (GitHub Pages).";
      renderModal();
      return;
    }

    if (typeof window.BoloStopSpeech === "function") window.BoloStopSpeech();
    stopReplay();

    errorMsg = "";
    lastResult = null;
    resetWordTokens();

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
        releaseAudioMic();

        if (blob.size < 1200) {
          errorMsg = "🎤 Rekaman terlalu singkat. Coba baca lebih lantang lalu tekan Selesai.";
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

          // Warnai kartu kata sesuai hasil breakdown AI
          wordTokens.forEach((tok, idx) => {
            const matched = result.breakdown[idx];
            if (matched) {
              tok.status = matched.status;
              tok.note = matched.catatan || "";
            }
          });

          saveHistoryEntry(target.text, result);

          if (result.score >= 70 && !rewardedTargets.has(target.text)) {
            rewardedTargets.add(target.text);
            const bonus = result.score >= 85 ? 15 : 10;
            if (typeof onEarnStarsCallback === "function") {
              onEarnStarsCallback(bonus, result.score);
            }
          }
        } catch (err) {
          errorMsg = err.message === "NO_KEY" ? "🔑 API Key Gemini belum diisi." : err.message || "Gagal menilai audio.";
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
        if (timerEl) timerEl.textContent = `${recordSeconds} dtk`;
        if (recordSeconds >= 20 && mediaRecorder && mediaRecorder.state === "recording") {
          stopAudioRecording();
        }
      }, 1000);
    } catch {
      releaseAudioMic();
      errorMsg = "⚠️ Izin mikrofon ditolak. Izinkan akses mikrofon di Chrome HP dulu ya Bolo!";
      renderModal();
    }
  }

  function stopAudioRecording() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
    } else {
      releaseAudioMic();
      renderModal();
    }
  }

  function handleStartReading() {
    if (evalMode === "live") startLiveRecognition();
    else startAudioRecording();
  }

  function handleStopReading() {
    if (evalMode === "live") stopLiveRecognition();
    else stopAudioRecording();
  }

  // ============================================================
  // RENDER UI MODAL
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
            Mengecek warna tiap kata (Hijau / Kuning / Merah) dan menghitung skor...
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
            title: "🌟 Hebat Sekali! Bacaanmu Sangat Bagus!"
          }
        : sc >= 65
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
        const st = item.status;
        const boxCls =
          st === "benar"
            ? "bg-emerald-100/90 border-emerald-400 text-emerald-950"
            : st === "kurang"
              ? "bg-amber-100/95 border-amber-400 text-amber-950"
              : "bg-rose-100/95 border-rose-400 text-rose-950";
        const icon = st === "benar" ? "🟢" : st === "kurang" ? "🟡" : "🔴";
        const label = st === "benar" ? "Benar" : st === "kurang" ? "Kurang" : "Salah";

        return `
          <div class="px-3 py-2 rounded-2xl border-2 text-left flex items-start gap-2 ${boxCls}">
            <span class="text-sm shrink-0 mt-0.5">${icon}</span>
            <div class="min-w-0">
              <div class="font-fredoka font-bold text-sm leading-tight">
                ${escapeHtml(item.kata)} <span class="text-[10px] font-black opacity-75">(${label})</span>
              </div>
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
        <!-- Skor Akhir -->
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

        <!-- Apa yang Terdengar + Putar Suaraku -->
        <div class="bg-white/90 border border-slate-200 rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="min-w-0">
            <span class="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
              Yang Terdengar:
            </span>
            <p class="text-xs sm:text-sm font-extrabold text-slate-700 italic break-words">
              "${escapeHtml(lastResult.heardText || "-")}"
            </p>
          </div>
          ${
            evalMode === "audio" && lastRecordingUrl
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
              🔍 Hasil Penilaian Per Kata:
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
              ✨ Yang Perlu Disempurnakan:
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

    if (wordTokens.length === 0) resetWordTokens();

    const wordSize =
      target.text.length > 35
        ? "text-lg sm:text-2xl"
        : target.text.length > 14
          ? "text-2xl sm:text-3xl"
          : "text-3xl sm:text-4xl";

    const wordChipsHtml = wordTokens
      .map((tok, idx) => {
        const isActive = idx === activeWordCursor;
        return `
          <button
            type="button"
            data-rc-word="${idx}"
            title="Ketuk untuk dengar cara baca kata ini"
            class="inline-flex items-center px-3 py-1.5 rounded-2xl border-[3px] font-fredoka font-bold transition-all duration-200 cursor-pointer select-none ${wordSize} ${getWordChipClass(
              tok.status,
              isActive
            )}"
          >
            ${escapeHtml(tok.raw)}
          </button>
        `;
      })
      .join("");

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

    const apiKeyNoticeHtml =
      evalMode === "audio" && !savedKey
        ? `
        <div class="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3 space-y-2">
          <div class="text-xs font-extrabold text-amber-900">
            🔑 Mode Audio AI memerlukan API Key Gemini (atau pindah ke Mode ⚡ Live Per Kata yang gratis!):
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
                        : h.score >= 65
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

    container.innerHTML = `
      <div class="fixed inset-0 z-[65] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden card-enter border-amber-300">
          <!-- Header -->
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

          <!-- Body -->
          <div class="p-4 sm:p-5 pt-3.5 overflow-y-auto flex-1 space-y-3.5">
            <!-- Pilih Mode Penilaian (Live Per Kata vs Audio AI) -->
            <div class="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
              <button type="button" data-rc-evalmode="live" ${isRecording || isAnalyzing ? "disabled" : ""} class="py-2 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer disabled:opacity-40 ${
                evalMode === "live" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"
              }">
                ⚡ Live Per Kata (Real-Time)
              </button>
              <button type="button" data-rc-evalmode="audio" ${isRecording || isAnalyzing ? "disabled" : ""} class="py-2 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer disabled:opacity-40 ${
                evalMode === "audio" ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"
              }">
                🎧 Audio AI (Rekam Penuh)
              </button>
            </div>

            ${apiKeyNoticeHtml}
            ${historyBoxHtml}
            ${levelTabsHtml}
            ${customInputHtml}

            <!-- Kartu Kata Berwarna -->
            <div class="bg-gradient-to-b from-amber-50 to-yellow-50 border-[3px] border-amber-300 rounded-3xl p-4 sm:p-5 text-center space-y-3.5">
              ${navHtml}
              <div class="text-4xl">${target.emoji || "🗣️"}</div>

              <!-- Deretan Kata yang Berubah Warna (Hijau / Kuning / Merah) -->
              <div id="rc-word-chips" class="flex flex-wrap items-center justify-center gap-2 py-1">
                ${wordChipsHtml}
              </div>

              <!-- Legenda 3 Warna -->
              <div class="flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-extrabold text-slate-600">
                <span class="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">🟢 Benar</span>
                <span class="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">🟡 Kurang</span>
                <span class="bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full">🔴 Salah</span>
              </div>

              ${
                target.hint
                  ? `<p class="text-xs font-bold text-amber-900/75">💡 ${escapeHtml(target.hint)} (Ketuk kata mana saja untuk dengar bunyinya)</p>`
                  : ""
              }

              <div class="pt-1 flex flex-wrap items-center justify-center gap-2.5">
                <button id="rc-btn-example" type="button" ${isRecording ? "disabled" : ""} class="btn-3d bg-white border-2 border-emerald-300 text-emerald-700 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold disabled:opacity-40 cursor-pointer">
                  🔊 Dengarkan Contoh
                </button>

                ${
                  isRecording
                    ? `<button id="rc-btn-stop" type="button" class="btn-3d bg-rose-500 hover:bg-rose-600 text-white px-5 py-2.5 rounded-2xl text-sm font-fredoka font-bold animate-pulse cursor-pointer flex items-center gap-2">
                        ⏹️ Selesai &amp; Skor (<span id="rc-rec-timer">${recordSeconds} dtk</span>)
                      </button>`
                    : `<button id="rc-btn-record" type="button" ${isAnalyzing ? "disabled" : ""} class="btn-3d btn-3d-emerald px-5 py-2.5 rounded-2xl text-sm sm:text-base font-fredoka font-bold disabled:opacity-40 cursor-pointer">
                        🎤 ${lastResult ? "Ulangi Membaca" : "Tekan & Mulai Baca!"}
                      </button>`
                }
              </div>

              ${
                isRecording
                  ? `
                <div class="bg-white/90 border border-rose-200 rounded-2xl p-2.5 space-y-1">
                  <p class="text-xs font-extrabold text-rose-600 animate-pulse">
                    🔴 Mikrofon aktif... Bacakan kata satu per satu!
                  </p>
                  ${
                    evalMode === "live"
                      ? `<p id="rc-live-heard" class="text-xs font-bold text-slate-600 italic">Menunggu suara...</p>`
                      : ""
                  }
                </div>
              `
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
      if (isRecording) {
        manualStopLive = true;
        clearInterval(recordTimer);
        if (recognition) {
          try {
            recognition.onend = null;
            recognition.stop();
          } catch {}
          recognition = null;
        }
        releaseAudioMic();
      }
      stopReplay();
      if (typeof window.BoloStopSpeech === "function") window.BoloStopSpeech();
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

    container.querySelectorAll("[data-rc-evalmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = btn.getAttribute("data-rc-evalmode");
        if (picked === "live" && !SpeechRecognitionClass) {
          errorMsg = "⚠️ Browser ini belum mendukung Mode Live Per Kata, silakan gunakan Mode Audio AI.";
          renderModal();
          return;
        }
        evalMode = picked;
        errorMsg = "";
        lastResult = null;
        resetWordTokens();
        renderModal();
      });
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
        resetWordTokens();
        renderModal();
      });
    });

    document.getElementById("rc-custom-text")?.addEventListener("input", (e) => {
      customText = e.target.value;
      lastResult = null;
      resetWordTokens();
      const chipsWrap = document.getElementById("rc-word-chips");
      if (chipsWrap) {
        chipsWrap.innerHTML = wordTokens
          .map(
            (tok, idx) =>
              `<button type="button" data-rc-word="${idx}" class="inline-flex items-center px-3 py-1.5 rounded-2xl border-[3px] font-fredoka font-bold text-2xl bg-white border-amber-200 text-slate-800 cursor-pointer">${escapeHtml(
                tok.raw
              )}</button>`
          )
          .join("");
        chipsWrap.querySelectorAll("[data-rc-word]").forEach((wBtn) => {
          wBtn.addEventListener("click", () => {
            const wIdx = parseInt(wBtn.getAttribute("data-rc-word"), 10);
            if (!isRecording && wordTokens[wIdx]) playExampleVoice(wordTokens[wIdx].raw);
          });
        });
      }
    });

    document.getElementById("rc-btn-prev")?.addEventListener("click", () => {
      if (activeItemIdx > 0) {
        activeItemIdx--;
        lastResult = null;
        errorMsg = "";
        resetWordTokens();
        renderModal();
      }
    });

    document.getElementById("rc-btn-next")?.addEventListener("click", () => {
      if (activeItemIdx < currentLevel.items.length - 1) {
        activeItemIdx++;
        lastResult = null;
        errorMsg = "";
        resetWordTokens();
        renderModal();
      }
    });

    // Klik tiap kata untuk mendengar cara baca kata itu saja
    container.querySelectorAll("[data-rc-word]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (isRecording) return;
        const idx = parseInt(btn.getAttribute("data-rc-word"), 10);
        if (wordTokens[idx]) playExampleVoice(wordTokens[idx].raw);
      });
    });

    document.getElementById("rc-btn-example")?.addEventListener("click", () => {
      playExampleVoice(getActiveTarget().text);
    });

    document.getElementById("rc-btn-record")?.addEventListener("click", handleStartReading);
    document.getElementById("rc-btn-stop")?.addEventListener("click", handleStopReading);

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
      resetWordTokens();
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
      resetWordTokens();
      modalOpen = true;
      renderModal();
    }
  };
})();
