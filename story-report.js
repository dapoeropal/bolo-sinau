// ============================================================
// BOLO Story & Parent Report - Tahap 4
// 1. Buku Cerita Paragraf Interaktif (Nama Anak + Kata Demi Kata + Skor)
// 2. Rapor Orang Tua per Profil Anak
// ============================================================

(function () {
  "use strict";

  const GEMINI_KEY_STORAGE = "gemini_api_key";
  const HISTORY_KEY = "bolo_reading_history_v1";

  const STORY_TEMPLATES = [
    {
      title: "Petualangan Pagi yang Ceria",
      emoji: "☀️",
      build(name) {
        return `${name} adalah anak yang ceria. Setiap pagi ${name} bangun dan menyapa matahari. ${name} sangat suka membaca buku cerita. ${name} juga rajin belajar menulis huruf dan suku kata. Di dekat rumah ${name} ada taman bunga yang harum. ${name} membaca pelan-pelan dengan suara jelas. Setiap hari ${name} belajar hal baru bersama Bolo.`;
      }
    },
    {
      title: "Kucing Lucu & Buku Cerita",
      emoji: "🐱",
      build(name) {
        return `${name} punya seekor kucing kecil yang lucu. Nama kucing ${name} adalah Mochi. Pagi ini ${name} memberi makan dan minum susu. Setelah itu ${name} duduk di meja belajar. ${name} membuka buku cerita bergambar. ${name} membaca kata demi kata dengan semangat. Kucing Mochi duduk manis menemani ${name} belajar.`;
      }
    },
    {
      title: "Roket Kecil ke Planet Bintang",
      emoji: "🚀",
      build(name) {
        return `${name} naik roket kecil menuju angkasa. Di atas sana ${name} melihat bulan dan bintang terang. ${name} melintas di dekat planet biru dan planet merah. Di dalam roket ${name} membawa buku bacaan. ${name} membaca setiap kata dengan lantang. Perjalanan ${name} terasa sangat seru dan menyenangkan.`;
      }
    },
    {
      title: "Kebun Buah & Kue Manis",
      emoji: "🍓",
      build(name) {
        return `Hari ini ${name} jalan-jalan ke kebun buah. Di sana ada apel merah, pisang kuning, dan nanas segar. ${name} memetik buah bersama ayah dan ibu. Lalu ${name} membantu ibu menyiapkan kue manis. Sebelum makan, ${name} membaca doa dan kata-kata di buku. ${name} senang sekali menjadi anak pintar.`;
      }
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
    }
  };

  // ============================================================
  // HELPER KATA & KEMIRIPAN PELAFALAN
  // ============================================================
  function cleanWord(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function tokenizeParagraph(text) {
    return String(text || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((raw) => ({
        raw,
        clean: cleanWord(raw),
        status: "pending" // "pending" | "benar" | "kurang" | "salah"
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

  function wordSimilarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    return Math.max(0, 1 - levenshtein(a, b) / Math.max(a.length, b.length));
  }

  // ============================================================
  // STATE STORY & REPORT
  // ============================================================
  let modalOpen = false;
  let activeTab = "story"; // "story" | "report"
  let activeTemplateIdx = 0;
  let storyText = "";
  let tokens = [];
  let highlightIdx = -1;

  let isReadingLive = false;
  let isGeneratingAi = false;
  let manualStop = false;
  let recognition = null;
  let finalSpoken = "";
  let interimSpoken = "";
  let lastScoreSummary = null;
  let statusNote = "";
  let narratorTimer = null;

  let currentProfile = null;
  let callbacks = {};

  function ensureContainer() {
    let el = document.getElementById("bolo-story-report-root");
    if (!el) {
      el = document.createElement("div");
      el.id = "bolo-story-report-root";
      document.body.appendChild(el);
    }
    return el;
  }

  function getChildName() {
    return (currentProfile?.name || "Bolo").trim() || "Bolo";
  }

  function buildTemplateStory(idx) {
    const tpl = STORY_TEMPLATES[idx % STORY_TEMPLATES.length] || STORY_TEMPLATES[0];
    return tpl.build(getChildName());
  }

  function initTokensFromStory() {
    tokens = tokenizeParagraph(storyText);
    highlightIdx = -1;
    finalSpoken = "";
    interimSpoken = "";
    lastScoreSummary = null;
  }

  function stopNarratorTimer() {
    if (narratorTimer) {
      clearInterval(narratorTimer);
      narratorTimer = null;
    }
  }

  function stopAllReading() {
    stopNarratorTimer();
    manualStop = true;
    isReadingLive = false;
    if (recognition) {
      try {
        recognition.onend = null;
        recognition.stop();
      } catch {}
      recognition = null;
    }
    callbacks.onStopSpeech?.();
  }

  function speakWordOrStory(txt, rate = 0.88) {
    if (!txt) return;
    if (typeof callbacks.onSpeak === "function") {
      callbacks.onSpeak(txt, { allowFallback: true, rate });
    } else if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(txt));
        u.lang = "id-ID";
        u.rate = rate;
        window.speechSynthesis.speak(u);
      } catch {}
    }
  }

  // Narasi paragraf kata demi kata dengan sorotan bergerak
  function playStoryWordByWord() {
    if (!tokens.length) return;
    stopAllReading();

    const stepMs = 460;
    let i = 0;
    highlightIdx = 0;
    updateParagraphTokensDOM();
    speakWordOrStory(tokens[0].raw, 0.92);

    narratorTimer = setInterval(() => {
      i++;
      if (i >= tokens.length) {
        stopNarratorTimer();
        highlightIdx = -1;
        updateParagraphTokensDOM();
        return;
      }
      highlightIdx = i;
      updateParagraphTokensDOM();
      speakWordOrStory(tokens[i].raw, 0.95);
    }, stepMs);
  }

  // ============================================================
  // WARNA KATA DALAM PARAGRAF (HIJAU = BENAR, KUNING = KURANG, MERAH = SALAH)
  // ============================================================
  function getTokenClass(tok, idx) {
    if (tok.status === "benar") {
      return "bg-emerald-500 text-white shadow-sm";
    }
    if (tok.status === "kurang") {
      return "bg-amber-300 text-amber-950 shadow-sm";
    }
    if (tok.status === "salah") {
      return "bg-rose-500 text-white shadow-sm";
    }
    if (idx === highlightIdx) {
      return "bg-sky-200 text-sky-950 ring-2 ring-sky-500";
    }
    return "text-slate-800 hover:bg-amber-100/90";
  }

  function updateParagraphTokensDOM() {
    tokens.forEach((tok, idx) => {
      const el = document.querySelector(`[data-st-word="${idx}"]`);
      if (!el) return;
      el.className = `inline-block px-1.5 py-0.5 my-0.5 rounded-lg font-fredoka font-semibold transition-colors duration-150 cursor-pointer select-none ${getTokenClass(
        tok,
        idx
      )}`;
    });

    const heardLive = document.getElementById("st-live-heard");
    if (heardLive) {
      const txt = `${finalSpoken} ${interimSpoken}`.trim();
      heardLive.textContent = txt ? `"${txt}"` : "Mendengarkan suara anak membaca...";
    }
  }

  function evaluateParagraphLive(finishing = false) {
    const combined = `${finalSpoken} ${interimSpoken}`.trim();
    const spokenWords = combined.split(/\s+/).map(cleanWord).filter(Boolean);
    const finalCount = finalSpoken.trim().split(/\s+/).map(cleanWord).filter(Boolean).length;

    let sIdx = 0;
    let firstUnfinished = tokens.length;

    for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
      const target = tokens[tIdx].clean;
      if (!target) {
        tokens[tIdx].status = "benar";
        continue;
      }

      if (sIdx >= spokenWords.length) {
        if (finishing) {
          tokens[tIdx].status = "salah";
        } else {
          tokens[tIdx].status = "pending";
          if (firstUnfinished === tokens.length) firstUnfinished = tIdx;
        }
        continue;
      }

      let bestSim = -1;
      let bestPos = sIdx;
      let bestConsume = 1;

      const maxScan = Math.min(spokenWords.length - 1, sIdx + 2);
      for (let p = sIdx; p <= maxScan; p++) {
        const sim1 = wordSimilarity(target, spokenWords[p]);
        if (sim1 > bestSim) {
          bestSim = sim1;
          bestPos = p;
          bestConsume = 1;
        }
        if (p + 1 < spokenWords.length) {
          const sim2 = wordSimilarity(target, spokenWords[p] + spokenWords[p + 1]);
          if (sim2 > bestSim) {
            bestSim = sim2;
            bestPos = p;
            bestConsume = 2;
          }
        }
      }

      if (bestSim >= 0.8) {
        tokens[tIdx].status = "benar";
        sIdx = bestPos + bestConsume;
      } else if (bestSim >= 0.48) {
        tokens[tIdx].status = "kurang";
        sIdx = bestPos + bestConsume;
      } else {
        const nextT = tokens[tIdx + 1]?.clean;
        const next2T = tokens[tIdx + 2]?.clean;
        const skipAhead =
          (nextT && wordSimilarity(nextT, spokenWords[sIdx]) >= 0.78) ||
          (next2T && wordSimilarity(next2T, spokenWords[sIdx]) >= 0.78);

        if (skipAhead) {
          tokens[tIdx].status = "salah";
        } else if (finishing || sIdx < finalCount || sIdx < spokenWords.length - 1) {
          tokens[tIdx].status = "salah";
          sIdx++;
        } else {
          tokens[tIdx].status = "kurang";
          if (firstUnfinished === tokens.length) firstUnfinished = tIdx;
          sIdx++;
        }
      }
    }

    highlightIdx = firstUnfinished < tokens.length ? firstUnfinished : -1;
    updateParagraphTokensDOM();
  }

  function startParagraphReading() {
    if (!SpeechRecognitionClass) {
      statusNote = "⚠️ Browser ini belum mendukung baca langsung per kata. Ketuk kata satu per satu untuk mendengar bunyinya!";
      renderModal();
      return;
    }

    stopAllReading();
    initTokensFromStory();
    manualStop = false;
    isReadingLive = true;
    statusNote = "";

    const createRec = () => {
      const rec = new SpeechRecognitionClass();
      rec.lang = "id-ID";
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        let inter = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const tr = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalSpoken = `${finalSpoken} ${tr}`.trim();
          } else {
            inter += ` ${tr}`;
          }
        }
        interimSpoken = inter.trim();
        evaluateParagraphLive(false);
      };

      rec.onerror = (ev) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          manualStop = true;
          isReadingLive = false;
          statusNote = "⚠️ Izin mikrofon ditolak. Izinkan mikrofon di Chrome HP ya Bolo!";
          renderModal();
        }
      };

      rec.onend = () => {
        if (isReadingLive && !manualStop) {
          if (interimSpoken) {
            finalSpoken = `${finalSpoken} ${interimSpoken}`.trim();
            interimSpoken = "";
          }
          try {
            recognition = createRec();
            recognition.start();
          } catch {
            finishParagraphReading();
          }
        }
      };

      return rec;
    };

    try {
      recognition = createRec();
      recognition.start();
      renderModal();
    } catch {
      isReadingLive = false;
      statusNote = "⚠️ Gagal membuka mikrofon. Pastikan halaman dibuka lewat HTTPS.";
      renderModal();
    }
  }

  function finishParagraphReading() {
    manualStop = true;
    isReadingLive = false;
    if (recognition) {
      try {
        recognition.onend = null;
        recognition.stop();
      } catch {}
      recognition = null;
    }

    evaluateParagraphLive(true);

    const heard = `${finalSpoken} ${interimSpoken}`.trim();
    if (!heard) {
      statusNote = "🎤 Belum ada suara terdengar. Coba tekan Mulai Baca Cerita lagi ya!";
      renderModal();
      return;
    }

    const total = tokens.length || 1;
    let pts = 0;
    let benar = 0;
    const perluLatih = [];

    tokens.forEach((t) => {
      if (t.status === "benar") {
        pts += 100;
        benar++;
      } else if (t.status === "kurang") {
        pts += 60;
        if (!perluLatih.includes(t.raw)) perluLatih.push(t.raw);
      } else {
        if (!perluLatih.includes(t.raw)) perluLatih.push(t.raw);
      }
    });

    const score = Math.round(pts / total);
    const starsEarned = score >= 85 ? 20 : score >= 65 ? 10 : 0;

    lastScoreSummary = {
      score,
      benar,
      total,
      heard,
      perluLatih: perluLatih.slice(0, 8),
      starsEarned
    };

    if (starsEarned > 0 && currentProfile) {
      callbacks.onAwardStars?.(starsEarned, score);
    }

    // Simpan ke riwayat bacaan agar muncul di Rapor Orang Tua
    if (currentProfile) {
      const pid = String(currentProfile.id);
      const allHist = storage.get(HISTORY_KEY, {});
      const list = Array.isArray(allHist[pid]) ? allHist[pid] : [];
      list.unshift({
        text: `Cerita: ${storyText.slice(0, 48)}...`,
        score,
        weakWords: perluLatih.slice(0, 6),
        date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short" })
      });
      allHist[pid] = list.slice(0, 20);
      storage.set(HISTORY_KEY, allHist);
    }

    renderModal();
  }

  // ============================================================
  // GENERATE CERITA BARU (TEMPLATE INSTAN + OPSIONAL GEMINI AI)
  // ============================================================
  function generateNextTemplateStory() {
    stopAllReading();
    activeTemplateIdx = (activeTemplateIdx + 1) % STORY_TEMPLATES.length;
    storyText = buildTemplateStory(activeTemplateIdx);
    initTokensFromStory();
    statusNote = `✨ Cerita baru untuk ${getChildName()} siap dibaca!`;
    renderModal();
  }

  async function generateAiCustomStory() {
    const key = storage.getRaw(GEMINI_KEY_STORAGE, "").trim();
    if (!key) {
      generateNextTemplateStory();
      return;
    }

    stopAllReading();
    isGeneratingAi = true;
    statusNote = `🤖 Sedang merangkai cerita khusus untuk ${getChildName()}...`;
    renderModal();

    const name = getChildName();
    const prompt =
      `Buatkan 1 paragraf cerita pendek anak TK/SD (4 sampai 6 kalimat singkat, mudah dibaca, memakai huruf & suku kata sederhana) dengan tokoh utama bernama "${name}". ` +
      `JANGAN pakai tanda kutip pembuka/penutup atau judul. Langsung isi ceritanya saja dalam Bahasa Indonesia yang ceria.`;

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.75 }
          })
        }
      );
      const data = await res.json();
      const generated = (data.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
      if (generated) {
        storyText = generated;
        initTokensFromStory();
        statusNote = `🌟 Cerita AI spesial untuk ${name} sudah jadi!`;
      } else {
        generateNextTemplateStory();
      }
    } catch {
      generateNextTemplateStory();
    } finally {
      isGeneratingAi = false;
      renderModal();
    }
  }

  // ============================================================
  // RENDER TAB 1: BUKU CERITA PARAGRAF KATA DEMI KATA
  // ============================================================
  function renderStoryTab() {
    if (!storyText) storyText = buildTemplateStory(activeTemplateIdx);
    if (!tokens.length) initTokensFromStory();

    const name = getChildName();
    const tpl = STORY_TEMPLATES[activeTemplateIdx % STORY_TEMPLATES.length] || STORY_TEMPLATES[0];
    const hasAiKey = Boolean(storage.getRaw(GEMINI_KEY_STORAGE, "").trim());

    const chipsHtml = tokens
      .map(
        (tok, idx) => `
        <span
          data-st-word="${idx}"
          title="Ketuk untuk dengar kata ini"
          class="inline-block px-1.5 py-0.5 my-0.5 rounded-lg font-fredoka font-semibold transition-colors duration-150 cursor-pointer select-none ${getTokenClass(
            tok,
            idx
          )}"
        >${escapeHtml(tok.raw)}</span>
      `
      )
      .join(" ");

    const scoreBoxHtml = lastScoreSummary
      ? `
      <div class="rounded-3xl border-[3px] p-4 space-y-2.5 card-enter ${
        lastScoreSummary.score >= 80
          ? "bg-emerald-50 border-emerald-300"
          : lastScoreSummary.score >= 60
            ? "bg-amber-50 border-amber-300"
            : "bg-rose-50 border-rose-300"
      }">
        <div class="flex items-center justify-between gap-3">
          <div>
            <div class="text-xs font-black uppercase text-slate-500">Skor Membaca Cerita</div>
            <div class="font-fredoka text-2xl sm:text-3xl font-bold text-slate-800">
              ${lastScoreSummary.score} / 100
              <span class="text-xs font-extrabold text-slate-500">(${lastScoreSummary.benar}/${lastScoreSummary.total} kata pas)</span>
            </div>
          </div>
          ${
            lastScoreSummary.starsEarned > 0
              ? `<span class="bg-amber-400 text-amber-950 px-3 py-1.5 rounded-2xl font-fredoka font-bold text-sm">+${lastScoreSummary.starsEarned} ⭐</span>`
              : ""
          }
        </div>

        <p class="text-xs font-bold text-slate-600 italic">
          Terdengar: "${escapeHtml(lastScoreSummary.heard)}"
        </p>

        ${
          lastScoreSummary.perluLatih.length > 0
            ? `<div class="bg-white/90 border border-amber-200 rounded-2xl p-2.5 text-xs font-extrabold text-amber-900">
                🎯 Kata yang perlu dilatih lagi (ketuk katanya di paragraf atas):
                <span class="text-rose-600">${escapeHtml(lastScoreSummary.perluLatih.join(", "))}</span>
              </div>`
            : `<div class="bg-white/90 border border-emerald-200 rounded-2xl p-2.5 text-xs font-extrabold text-emerald-800">
                🌟 Keren sekali! Hampir semua kata dibaca dengan tepat!
              </div>`
        }
      </div>
    `
      : "";

    return `
      <div class="space-y-3.5">
        <!-- Bar Cerita & Pembuat Cerita Nama Anak -->
        <div class="bg-gradient-to-r from-violet-50 to-indigo-50 border-2 border-violet-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-2xl">${tpl.emoji}</span>
            <div class="min-w-0">
              <div class="font-fredoka text-sm sm:text-base font-bold text-slate-800 truncate">
                ${escapeHtml(tpl.title)} • Tokoh: ${escapeHtml(name)}
              </div>
              <div class="text-[11px] font-bold text-slate-500">
                Ketuk kata satu per satu atau tekan Baca Cerita
              </div>
            </div>
          </div>

          <div class="flex items-center gap-1.5">
            <button id="st-btn-next-tpl" type="button" class="btn-3d bg-white border border-violet-300 text-violet-800 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer">
              🔄 Ganti Cerita
            </button>
            ${
              hasAiKey
                ? `<button id="st-btn-ai-story" type="button" ${isGeneratingAi ? "disabled" : ""} class="btn-3d btn-3d-violet px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50">
                    ${isGeneratingAi ? "⏳..." : "✨ Cerita AI"}
                  </button>`
                : ""
            }
          </div>
        </div>

        <!-- Halaman Buku Cerita Paragraf Kata Demi Kata -->
        <div class="bg-gradient-to-b from-amber-50/90 to-white border-[3px] border-amber-300 rounded-3xl p-4 sm:p-6 space-y-3 shadow-inner">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold text-slate-600">
            <span>📖 Ayo baca ceritanya — kata demi kata!</span>
            <div class="flex items-center gap-2">
              <span class="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">🟢 Benar</span>
              <span class="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">🟡 Kurang</span>
              <span class="bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full">🔴 Salah</span>
            </div>
          </div>

          <div id="st-paragraph-box" class="text-lg sm:text-2xl leading-relaxed sm:leading-[2.1] text-slate-800 py-1">
            ${chipsHtml}
          </div>
        </div>

        <!-- Tombol Kontrol Baca & Dengar -->
        <div class="flex flex-wrap items-center gap-2">
          <button id="st-btn-narrate" type="button" ${isReadingLive ? "disabled" : ""} class="btn-3d bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-900 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold cursor-pointer disabled:opacity-40 flex-1 sm:flex-none">
            🔊 Dengarkan Cerita
          </button>

          ${
            isReadingLive
              ? `<button id="st-btn-stop-live" type="button" class="btn-3d bg-rose-500 text-white px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-fredoka font-bold animate-pulse cursor-pointer flex-1">
                  ⏹️ Selesai &amp; Hitung Skor
                </button>`
              : `<button id="st-btn-start-live" type="button" class="btn-3d btn-3d-emerald px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-fredoka font-bold cursor-pointer flex-1">
                  🎤 Mulai Baca Cerita!
                </button>`
          }
        </div>

        ${
          isReadingLive
            ? `<div class="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3 space-y-1">
                <div class="text-xs font-extrabold text-rose-600 animate-pulse">
                  🔴 Mikrofon aktif... Bacakan paragraf cerita di atas dengan jelas!
                </div>
                <div id="st-live-heard" class="text-xs font-bold text-slate-600 italic">
                  ${escapeHtml(finalSpoken ? `"${finalSpoken}"` : "Mendengarkan suara anak membaca...")}
                </div>
              </div>`
            : ""
        }

        ${
          statusNote
            ? `<div class="bg-slate-100 border border-slate-200 rounded-2xl p-2.5 px-3 text-xs font-bold text-slate-700">
                ${escapeHtml(statusNote)}
              </div>`
            : ""
        }

        ${scoreBoxHtml}
      </div>
    `;
  }

  // ============================================================
  // RENDER TAB 2: RAPOR ORANG TUA
  // ============================================================
  function renderParentReportTab() {
    const p = currentProfile || {};
    const name = getChildName();
    const doneDays = Array.isArray(p.completedDays) ? p.completedDays.length : 0;
    const totalDays = (window.MISI_30_HARI || []).length || 30;
    const pct = Math.round((doneDays / totalDays) * 100) || 0;
    const stars = Number(p.starCount) || 0;
    const stickers = Array.isArray(p.stickers) ? p.stickers.length : 0;
    const balloonWins = Number(p.balloonGamesWon) || 0;
    const streak = Number(p.streakCount) || 0;

    const pid = String(p.id || "default");
    const allHist = storage.get(HISTORY_KEY, {});
    const histList = Array.isArray(allHist[pid]) ? allHist[pid] : [];

    const avgScore =
      histList.length > 0
        ? Math.round(histList.reduce((acc, item) => acc + (Number(item.score) || 0), 0) / histList.length)
        : null;

    // Kumpulkan kata/bacaan yang skornya < 80 untuk bahan latihan ulang orang tua
    const weakList = histList
      .filter((h) => (Number(h.score) || 0) < 80)
      .slice(0, 6);

    const recentHtml =
      histList.length === 0
        ? `<p class="text-xs font-bold text-slate-400 text-center py-3">Belum ada catatan skor baca. Ajak ${escapeHtml(name)} mencoba baca di tab Buku Cerita atau Latihan Baca!</p>`
        : `<div class="space-y-1.5 max-h-44 overflow-y-auto">
            ${histList
              .slice(0, 8)
              .map(
                (h) => `
              <div class="bg-white border border-slate-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <div class="min-w-0">
                  <div class="font-extrabold text-slate-700 truncate">${escapeHtml(h.text)}</div>
                  <div class="text-[10px] font-bold text-slate-400">${escapeHtml(h.date || "")}</div>
                </div>
                <span class="px-2.5 py-1 rounded-lg font-black shrink-0 ${
                  h.score >= 80
                    ? "bg-emerald-100 text-emerald-700"
                    : h.score >= 60
                      ? "bg-amber-100 text-amber-800"
                      : "bg-rose-100 text-rose-700"
                }">Skor ${h.score}</span>
              </div>
            `
              )
              .join("")}
          </div>`;

    return `
      <div class="space-y-4">
        <!-- Ringkasan Profil -->
        <div class="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-4 text-white flex items-center justify-between gap-3 shadow-md">
          <div>
            <div class="text-[11px] font-black uppercase opacity-90">Rapor Belajar Pendamping</div>
            <h4 class="font-fredoka text-xl sm:text-2xl font-bold">${escapeHtml(name)}</h4>
            <p class="text-xs font-semibold opacity-90">
              ${p.parentName ? `Orang Tua: ${escapeHtml(p.parentName)}` : "Pendamping Belajar"}
            </p>
          </div>
          <div class="text-right">
            <div class="font-fredoka text-2xl font-bold">${pct}%</div>
            <div class="text-[11px] font-bold opacity-90">${doneDays}/${totalDays} Hari</div>
          </div>
        </div>

        <!-- 4 Kotak Metrik -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 text-center">
            <div class="text-xl">⭐</div>
            <div class="font-fredoka text-lg font-bold text-amber-700">${stars}</div>
            <div class="text-[10px] font-extrabold text-slate-500">Total Bintang</div>
          </div>
          <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-3 text-center">
            <div class="text-xl">🎯</div>
            <div class="font-fredoka text-lg font-bold text-sky-700">${avgScore !== null ? avgScore : "-"}</div>
            <div class="text-[10px] font-extrabold text-slate-500">Rata-Rata Baca</div>
          </div>
          <div class="bg-orange-50 border-2 border-orange-200 rounded-2xl p-3 text-center">
            <div class="text-xl">🔥</div>
            <div class="font-fredoka text-lg font-bold text-orange-600">${streak} Hari</div>
            <div class="text-[10px] font-extrabold text-slate-500">Streak Aktif</div>
          </div>
          <div class="bg-violet-50 border-2 border-violet-200 rounded-2xl p-3 text-center">
            <div class="text-xl">🎈</div>
            <div class="font-fredoka text-lg font-bold text-violet-700">${balloonWins}x</div>
            <div class="text-[10px] font-extrabold text-slate-500">Game Balon (${stickers} Stiker)</div>
          </div>
        </div>

        <!-- Fokus Latihan Ulang -->
        <div class="bg-rose-50/80 border-2 border-rose-200 rounded-2xl p-3.5 space-y-1.5">
          <div class="text-xs font-black text-rose-900 uppercase tracking-wider">
            📌 Saran Latihan Ulang untuk ${escapeHtml(name)}
          </div>
          ${
            weakList.length === 0
              ? `<p class="text-xs font-bold text-emerald-700">✅ Belum ada bacaan yang perlu diperbaiki. Pertahankan rutinitas harian!</p>`
              : `<ul class="space-y-1 text-xs font-bold text-slate-700">
                  ${weakList
                    .map(
                      (w) =>
                        `<li>• <strong>${escapeHtml(w.text)}</strong> (Skor ${w.score})${
                          Array.isArray(w.weakWords) && w.weakWords.length
                            ? ` — latih kata: <span class="text-rose-600">${escapeHtml(w.weakWords.join(", "))}</span>`
                            : ""
                        }</li>`
                    )
                    .join("")}
                </ul>`
          }
        </div>

        ${window.BoloExamCenter ? window.BoloExamCenter.renderExamReportSummary(pid) : ""}

        <!-- Catatan Terbaru -->
        <div class="bg-slate-50 border-2 border-slate-200 rounded-2xl p-3.5 space-y-2">
          <div class="text-xs font-black text-slate-600 uppercase tracking-wider">
            🕒 Riwayat Baca Terbaru
          </div>
          ${recentHtml}
        </div>
      </div>
    `;
  }

  // ============================================================
  // RENDER MODAL UTAMA
  // ============================================================
  function renderModal() {
    const container = ensureContainer();
    if (!modalOpen) {
      container.innerHTML = "";
      return;
    }

    container.innerHTML = `
      <div class="fixed inset-0 z-[69] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden card-enter border-violet-300">
          <!-- Header -->
          <div class="p-4 sm:p-5 pb-3 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0 bg-white">
            <div class="min-w-0">
              <span class="inline-block text-[10px] font-black text-violet-700 bg-violet-100 px-3 py-0.5 rounded-full uppercase">
                Cerita &amp; Rapor Belajar
              </span>
              <h3 class="font-fredoka text-lg sm:text-2xl font-bold text-slate-800 mt-0.5 truncate">
                ${activeTab === "story" ? "📖 Buku Cerita Kata Demi Kata" : "📊 Rapor Orang Tua"}
              </h3>
            </div>
            <button id="sr-btn-close" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center shrink-0 cursor-pointer">
              ✕
            </button>
          </div>

          <!-- Body Scrollable -->
          <div class="p-4 sm:p-5 pt-3.5 overflow-y-auto flex-1 space-y-3.5">
            <!-- 2 Tab: Buku Cerita & Rapor Orang Tua -->
            <div class="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
              <button type="button" data-sr-tab="story" class="py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === "story" ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"
              }">
                📖 Cerita Kata Demi Kata
              </button>
              <button type="button" data-sr-tab="report" class="py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === "report" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"
              }">
                📊 Rapor Orang Tua
              </button>
            </div>

            ${activeTab === "story" ? renderStoryTab() : renderParentReportTab()}
          </div>
        </div>
      </div>
    `;

    // Bind Events
    document.getElementById("sr-btn-close")?.addEventListener("click", () => {
      stopAllReading();
      callbacks.onSfx?.("pop");
      modalOpen = false;
      renderModal();
    });

    container.querySelectorAll("[data-sr-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopAllReading();
        callbacks.onSfx?.("pop");
        activeTab = btn.getAttribute("data-sr-tab");
        statusNote = "";
        renderModal();
      });
    });

    if (activeTab === "story") {
      document.getElementById("st-btn-next-tpl")?.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        generateNextTemplateStory();
      });

      document.getElementById("st-btn-ai-story")?.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        generateAiCustomStory();
      });

      document.getElementById("st-btn-narrate")?.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        playStoryWordByWord();
      });

      document.getElementById("st-btn-start-live")?.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        startParagraphReading();
      });

      document.getElementById("st-btn-stop-live")?.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        finishParagraphReading();
      });

      container.querySelectorAll("[data-st-word]").forEach((el) => {
        el.addEventListener("click", () => {
          if (isReadingLive) return;
          const idx = parseInt(el.getAttribute("data-st-word"), 10);
          if (tokens[idx]) {
            callbacks.onSfx?.("pop");
            highlightIdx = idx;
            updateParagraphTokensDOM();
            speakWordOrStory(tokens[idx].raw, 0.92);
          }
        });
      });
    }
  }

  window.BoloStoryReport = {
    openModal(opts) {
      stopAllReading();
      currentProfile = opts.profile;
      callbacks = opts;
      activeTab = opts.initialTab || "story";
      storyText = buildTemplateStory(activeTemplateIdx);
      initTokensFromStory();
      statusNote = "";
      modalOpen = true;
      renderModal();
    }
  };
})();
