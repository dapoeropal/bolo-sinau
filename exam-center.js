// ============================================================
// BOLO Exam Center - Mode Ujian Bintang (Minggu 1-4 & Wisuda)
// Soal acak dari data-misi.js, skor 0-100, medali & masuk Rapor
// ============================================================

(function () {
  "use strict";

  const EXAM_STORAGE_KEY = "bolo_exam_results_v1";
  const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  const EXAM_STAGES = [
    {
      id: "m1",
      title: "Ujian Minggu 1",
      subtitle: "Vokal & Suku Kata Awal (B, C, D, G)",
      range: [1, 7],
      count: 8,
      icon: "🏝️",
      accent: "from-emerald-400 to-teal-500",
      border: "border-emerald-300"
    },
    {
      id: "m2",
      title: "Ujian Minggu 2",
      subtitle: "Suku Kata Lanjutan (H, J, K, L, M, N)",
      range: [8, 14],
      count: 8,
      icon: "🌳",
      accent: "from-sky-400 to-blue-500",
      border: "border-sky-300"
    },
    {
      id: "m3",
      title: "Ujian Minggu 3",
      subtitle: "Konsonan Akhir & Kalimat Pendek",
      range: [15, 21],
      count: 8,
      icon: "🎈",
      accent: "from-violet-400 to-purple-500",
      border: "border-violet-300"
    },
    {
      id: "m4",
      title: "Ujian Minggu 4",
      subtitle: "Kata Tertutup, NG/NY & Cerita",
      range: [22, 30],
      count: 8,
      icon: "🚀",
      accent: "from-amber-400 to-orange-500",
      border: "border-amber-300"
    },
    {
      id: "wisuda",
      title: "Ujian Wisuda BOLO",
      subtitle: "Campuran Semua Materi Hari 1–30",
      range: [1, 30],
      count: 10,
      icon: "🎓",
      accent: "from-rose-500 via-amber-500 to-emerald-500",
      border: "border-amber-400"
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
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    }
  };

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function cleanWord(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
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

  function textSimilarity(a, b) {
    const ca = cleanWord(a);
    const cb = cleanWord(b);
    if (!ca || !cb) return 0;
    if (ca === cb) return 1;
    return Math.max(0, 1 - levenshtein(ca, cb) / Math.max(ca.length, cb.length));
  }

  function getMedalInfo(score) {
    if (score >= 90) return { icon: "🥇", label: "Medali Emas", badge: "bg-amber-100 text-amber-800 border-amber-300" };
    if (score >= 75) return { icon: "🥈", label: "Medali Perak", badge: "bg-sky-100 text-sky-800 border-sky-300" };
    if (score >= 60) return { icon: "🥉", label: "Medali Perunggu", badge: "bg-orange-100 text-orange-800 border-orange-300" };
    return { icon: "💪", label: "Perlu Latihan Lagi", badge: "bg-rose-100 text-rose-700 border-rose-300" };
  }

  function getProfileExamData(profileId) {
    const all = storage.get(EXAM_STORAGE_KEY, {});
    const pid = String(profileId || "default");
    const entry = all[pid] || { bestScores: {}, history: [] };
    if (!entry.bestScores) entry.bestScores = {};
    if (!Array.isArray(entry.history)) entry.history = [];
    return entry;
  }

  function saveProfileExamResult(profileId, stage, score, wrongItems) {
    const all = storage.get(EXAM_STORAGE_KEY, {});
    const pid = String(profileId || "default");
    const entry = getProfileExamData(pid);

    const prevBest = Number(entry.bestScores[stage.id]) || 0;
    if (score >= prevBest) entry.bestScores[stage.id] = score;

    entry.history.unshift({
      stageId: stage.id,
      stageTitle: stage.title,
      score,
      wrongItems: wrongItems.slice(0, 6),
      date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    });
    entry.history = entry.history.slice(0, 15);
    all[pid] = entry;
    storage.set(EXAM_STORAGE_KEY, all);
  }

  // ============================================================
  // GENERATOR SOAL UJIAN OTOMATIS DARI MISI_30_HARI
  // ============================================================
  function buildExamQuestions(stage) {
    const missions = (window.MISI_30_HARI || []).filter(
      (d) => d.hari >= stage.range[0] && d.hari <= stage.range[1]
    );

    const soundItems = [];
    const blendItems = [];
    const quizItems = [];

    missions.forEach((day) => {
      (day.aktivitas || []).forEach((act) => {
        if ((act.tipe === "suara-gambar" || act.tipe === "fonem") && act.kata) {
          soundItems.push(act);
        } else if (act.tipe === "blending" && act.hasil) {
          blendItems.push(act);
        } else if (act.tipe === "tebak" && Array.isArray(act.pilihan)) {
          quizItems.push(act);
        }
      });
    });

    const allWordPool = [
      ...soundItems.map((x) => String(x.kata).toUpperCase()),
      ...blendItems.map((x) => String(x.hasil).toUpperCase())
    ].filter((v, i, a) => v && a.indexOf(v) === i);

    const allLetterPool = [
      ...soundItems.map((x) => String(x.huruf).toUpperCase()),
      ...blendItems.map((x) => String(x.hasil).toUpperCase())
    ].filter((v, i, a) => v && a.indexOf(v) === i);

    const pickDistractors = (pool, correct, count = 2) => {
      const others = shuffle(pool.filter((p) => p.toUpperCase() !== String(correct).toUpperCase()));
      return others.slice(0, count);
    };

    const generated = [];

    // 1. Soal Gambar -> Baca Tulisan (tanpa emoji di opsi, anak harus membaca!)
    shuffle([...soundItems, ...blendItems]).slice(0, 3).forEach((item) => {
      const correctWord = String(item.kata || item.hasil).toUpperCase();
      const distractors = pickDistractors(allWordPool, correctWord, 2);
      if (distractors.length < 2) return;
      const options = shuffle([correctWord, ...distractors]);
      generated.push({
        type: "image-word",
        badge: "👀 Baca & Cocokkan Gambar",
        prompt: "Manakah tulisan yang cocok dengan gambar ini?",
        emoji: item.gambar || "📖",
        audio: "Manakah tulisan yang cocok dengan gambar ini?",
        options,
        answerIdx: options.indexOf(correctWord),
        reviewLabel: correctWord
      });
    });

    // 2. Soal Dengar Bunyi -> Pilih Huruf / Suku Kata
    shuffle([...blendItems, ...soundItems]).slice(0, 3).forEach((item) => {
      const target = String(item.hasil || item.huruf).toUpperCase();
      const distractors = pickDistractors(allLetterPool, target, 2);
      if (distractors.length < 2) return;
      const options = shuffle([target, ...distractors]);
      generated.push({
        type: "listen-pick",
        badge: "👂 Dengar & Pilih",
        prompt: "Dengarkan suara BOLO, lalu ketuk tulisan yang tepat!",
        audio: `Pilih tulisan yang berbunyi: ${target}`,
        options,
        answerIdx: options.indexOf(target),
        reviewLabel: target
      });
    });

    // 3. Soal Kuis Evaluasi Asli
    shuffle(quizItems).slice(0, 2).forEach((q) => {
      generated.push({
        type: "quiz",
        badge: "🎯 Pertanyaan Evaluasi",
        prompt: q.soal,
        audio: q.soal,
        options: q.pilihan,
        answerIdx: q.jawaban,
        reviewLabel: q.pilihan[q.jawaban]
      });
    });

    // 4. Soal Tes Membaca Lantang (2 soal)
    const speakCandidates = shuffle([
      ...blendItems.map((b) => ({ text: b.hasil, emoji: b.gambar || "🗣️" })),
      ...soundItems.map((s) => ({ text: s.kata, emoji: s.gambar || "🗣️" }))
    ]);
    speakCandidates.slice(0, 2).forEach((sc) => {
      generated.push({
        type: "read-aloud",
        badge: "🎤 Tes Membaca Lantang",
        prompt: "Bacalah tulisan di bawah ini dengan suara yang jelas!",
        targetText: String(sc.text).toUpperCase(),
        emoji: sc.emoji,
        audio: "Sekarang giliran kamu! Bacalah tulisan di layar dengan suara lantang!",
        reviewLabel: String(sc.text).toUpperCase()
      });
    });

    return shuffle(generated).slice(0, stage.count);
  }

  // ============================================================
  // STATE MODAL UJIAN
  // ============================================================
  let modalOpen = false;
  let activeStage = null;
  let currentProfile = null;
  let callbacks = {};

  let questions = [];
  let qIndex = 0;
  let correctCount = 0;
  let wrongItems = [];
  let answeredState = null; // null | { isCorrect, chosenIdx, note }
  let finishedSummary = null;

  let isListening = false;
  let recognition = null;
  let heardLive = "";

  function ensureContainer() {
    let el = document.getElementById("bolo-exam-root");
    if (!el) {
      el = document.createElement("div");
      el.id = "bolo-exam-root";
      document.body.appendChild(el);
    }
    return el;
  }

  function stopMic() {
    isListening = false;
    if (recognition) {
      try {
        recognition.onend = null;
        recognition.stop();
      } catch {}
      recognition = null;
    }
  }

  function speakPrompt(text) {
    if (!text) return;
    callbacks.onSpeak?.(text, { allowFallback: true, rate: 0.88 });
  }

  function submitChoiceAnswer(idx) {
    if (answeredState) return;
    const q = questions[qIndex];
    if (!q) return;

    const isCorrect = idx === q.answerIdx;
    if (isCorrect) {
      correctCount++;
      callbacks.onSfx?.("correct");
    } else {
      wrongItems.push(q.reviewLabel);
      callbacks.onSfx?.("wrong");
    }

    answeredState = {
      isCorrect,
      chosenIdx: idx,
      note: isCorrect
        ? "✅ Hebat! Jawabanmu benar!"
        : `💡 Jawaban yang tepat adalah: ${q.options[q.answerIdx]}`
    };
    renderModal();
  }

  function submitReadAloudResult(isCorrect, heardText = "") {
    stopMic();
    if (answeredState) return;
    const q = questions[qIndex];
    if (!q) return;

    if (isCorrect) {
      correctCount++;
      callbacks.onSfx?.("correct");
    } else {
      wrongItems.push(q.reviewLabel);
      callbacks.onSfx?.("wrong");
    }

    answeredState = {
      isCorrect,
      chosenIdx: -1,
      note: isCorrect
        ? `✅ Mantap! Bacaan "${q.targetText}" sudah benar!${heardText ? ` (Terdengar: "${heardText}")` : ""}`
        : `💡 Belum tepat.${heardText ? ` Terdengar: "${heardText}".` : ""} Nanti kita latih lagi kata "${q.targetText}" ya!`
    };
    renderModal();
  }

  function startMicForExam() {
    const q = questions[qIndex];
    if (!q || answeredState || !SpeechRecognitionClass) return;

    callbacks.onStopSpeech?.();
    stopMic();
    heardLive = "";
    isListening = true;

    try {
      const rec = new SpeechRecognitionClass();
      rec.lang = "id-ID";
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        let txt = "";
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i++) {
          txt += ` ${event.results[i][0]?.transcript || ""}`;
          if (event.results[i].isFinal) hasFinal = true;
        }
        heardLive = txt.trim();
        const el = document.getElementById("ex-heard-live");
        if (el) el.textContent = heardLive ? `"${heardLive}"` : "Mendengarkan...";

        const sim = textSimilarity(q.targetText, heardLive);
        if (sim >= 0.72) {
          submitReadAloudResult(true, heardLive);
        } else if (hasFinal && heardLive) {
          submitReadAloudResult(sim >= 0.65, heardLive);
        }
      };

      rec.onerror = () => {
        stopMic();
        renderModal();
      };

      rec.onend = () => {
        if (isListening && !answeredState) {
          isListening = false;
          if (heardLive) {
            const sim = textSimilarity(q.targetText, heardLive);
            submitReadAloudResult(sim >= 0.65, heardLive);
          } else {
            renderModal();
          }
        }
      };

      recognition = rec;
      rec.start();
      renderModal();
    } catch {
      stopMic();
      renderModal();
    }
  }

  function goNextQuestion() {
    stopMic();
    callbacks.onStopSpeech?.();

    if (qIndex < questions.length - 1) {
      qIndex++;
      answeredState = null;
      heardLive = "";
      callbacks.onSfx?.("pop");
      renderModal();
      speakPrompt(questions[qIndex]?.audio);
      return;
    }

    // Selesai Ujian -> Hitung Skor 0-100 & Simpan
    const total = questions.length || 1;
    const score = Math.round((correctCount / total) * 100);
    const stars = score >= 90 ? 35 : score >= 75 ? 25 : score >= 60 ? 15 : 5;
    const medal = getMedalInfo(score);
    const uniqueWrong = Array.from(new Set(wrongItems));

    if (currentProfile && activeStage) {
      saveProfileExamResult(currentProfile.id, activeStage, score, uniqueWrong);
    }

    finishedSummary = {
      score,
      correctCount,
      total,
      stars,
      medal,
      wrongItems: uniqueWrong
    };

    callbacks.onSfx?.("fanfare");
    callbacks.onStarBurst?.(null, null, 20);
    callbacks.onComplete?.({
      stars,
      score,
      stageTitle: activeStage.title
    });

    renderModal();
    speakPrompt(
      `Ujian selesai ${currentProfile?.name || "Bolo"}! Nilaimu ${score} dan kamu mendapat ${stars} bintang!`
    );
  }

  // ============================================================
  // RENDER MODAL UJIAN
  // ============================================================
  function renderQuestionBody() {
    const q = questions[qIndex];
    if (!q) return "";

    if (q.type === "read-aloud") {
      return `
        <div class="text-center space-y-5 py-2">
          <span class="inline-block text-xs font-black text-violet-700 bg-violet-100 px-4 py-1 rounded-full uppercase">
            ${q.badge}
          </span>
          <p class="text-sm font-bold text-slate-600">${escapeHtml(q.prompt)}</p>

          <div class="bg-gradient-to-b from-amber-50 to-yellow-50 border-[3px] border-amber-300 rounded-3xl p-6 space-y-3">
            <div class="text-4xl">${q.emoji}</div>
            <div class="font-fredoka text-3xl sm:text-5xl font-bold text-slate-800 tracking-wide">
              ${escapeHtml(q.targetText)}
            </div>
          </div>

          ${
            !answeredState
              ? `
            <div class="space-y-3">
              ${
                SpeechRecognitionClass
                  ? `<button id="ex-btn-mic" type="button" class="btn-3d ${
                      isListening ? "bg-rose-500 text-white animate-pulse" : "btn-3d-emerald"
                    } px-7 py-3 rounded-2xl font-fredoka font-bold text-base cursor-pointer">
                      ${isListening ? "🔴 Sedang Mendengarkan..." : "🎤 Tekan & Bacakan!"}
                    </button>
                    ${
                      isListening
                        ? `<p id="ex-heard-live" class="text-xs font-bold text-slate-500 italic">Mendengarkan...</p>`
                        : ""
                    }`
                  : ""
              }

              <div class="pt-1 border-t border-slate-100">
                <p class="text-[11px] font-bold text-slate-400 mb-2">
                  Atau penilaian langsung oleh Orang Tua:
                </p>
                <div class="flex justify-center gap-2.5">
                  <button id="ex-btn-manual-ok" type="button" class="btn-3d bg-emerald-100 border-2 border-emerald-300 text-emerald-800 px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer">
                    ✅ Sudah Benar
                  </button>
                  <button id="ex-btn-manual-no" type="button" class="btn-3d bg-rose-100 border-2 border-rose-300 text-rose-700 px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer">
                    ❌ Masih Salah
                  </button>
                </div>
              </div>
            </div>
          `
              : ""
          }
        </div>
      `;
    }

    const optionsHtml = q.options
      .map((opt, idx) => {
        let cls = "bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50 hover:border-sky-300";
        if (answeredState) {
          if (idx === q.answerIdx) {
            cls = "bg-emerald-500 border-emerald-600 text-white scale-[1.02]";
          } else if (idx === answeredState.chosenIdx && !answeredState.isCorrect) {
            cls = "bg-rose-500 border-rose-600 text-white";
          } else {
            cls = "bg-slate-50 border-slate-200 text-slate-400 opacity-50";
          }
        }
        return `
          <button
            type="button"
            data-ex-opt="${idx}"
            ${answeredState ? "disabled" : ""}
            class="btn-3d p-4 rounded-2xl border-[3px] font-fredoka text-xl sm:text-2xl font-bold transition cursor-pointer ${cls}"
          >
            ${escapeHtml(opt)}
          </button>
        `;
      })
      .join("");

    return `
      <div class="text-center space-y-5 py-2">
        <span class="inline-block text-xs font-black text-sky-700 bg-sky-100 px-4 py-1 rounded-full uppercase">
          ${q.badge}
        </span>

        ${q.emoji ? `<div class="text-6xl leading-none">${q.emoji}</div>` : ""}

        <h4 class="font-fredoka text-lg sm:text-2xl font-bold text-slate-800 leading-snug">
          ${escapeHtml(q.prompt)}
        </h4>

        <button id="ex-btn-repeat" type="button" class="btn-3d bg-amber-100 border-2 border-amber-300 text-amber-900 px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer">
          🔊 Dengarkan Soal
        </button>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          ${optionsHtml}
        </div>
      </div>
    `;
  }

  function renderModal() {
    const container = ensureContainer();
    if (!modalOpen || !activeStage) {
      container.innerHTML = "";
      return;
    }

    const bodyHtml = finishedSummary
      ? `
        <div class="text-center space-y-5 py-2 card-enter">
          <div class="text-6xl animate-bounce">${finishedSummary.medal.icon}</div>
          <div class="space-y-1">
            <span class="inline-block text-xs font-black px-4 py-1 rounded-full border-2 ${finishedSummary.medal.badge}">
              ${finishedSummary.medal.label}
            </span>
            <h4 class="font-fredoka text-2xl sm:text-3xl font-bold text-slate-800">
              Nilai ${escapeHtml(currentProfile?.name || "Bolo")}: ${finishedSummary.score} / 100
            </h4>
            <p class="text-xs sm:text-sm font-bold text-slate-500">
              Benar ${finishedSummary.correctCount} dari ${finishedSummary.total} soal • Hadiah +${finishedSummary.stars} ⭐ Bintang!
            </p>
          </div>

          ${
            finishedSummary.wrongItems.length > 0
              ? `<div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5 text-left space-y-1">
                  <div class="text-xs font-black text-amber-900 uppercase">📌 Perlu Dilatih Lagi:</div>
                  <p class="text-xs sm:text-sm font-extrabold text-rose-600">
                    ${escapeHtml(finishedSummary.wrongItems.join(", "))}
                  </p>
                </div>`
              : `<div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3.5 text-sm font-extrabold text-emerald-800">
                  🌟 Sempurna! Tidak ada satu pun yang salah!
                </div>`
          }

          <div class="flex gap-2.5 pt-1">
            <button id="ex-btn-retry" type="button" class="btn-3d bg-slate-100 text-slate-700 font-extrabold text-sm py-3 rounded-2xl flex-1 cursor-pointer">
              🔄 Ulangi Ujian
            </button>
            <button id="ex-btn-done" type="button" class="btn-3d btn-3d-emerald font-fredoka font-bold text-base py-3 rounded-2xl flex-[1.4] cursor-pointer">
              ✓ Selesai
            </button>
          </div>
        </div>
      `
      : `
        <div class="space-y-4">
          <div class="flex items-center justify-between text-xs font-black text-slate-500">
            <span>Soal ${qIndex + 1} dari ${questions.length}</span>
            <span class="text-emerald-600">Benar: ${correctCount}</span>
          </div>
          <div class="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
            <div class="bg-gradient-to-r from-amber-400 to-emerald-500 h-full transition-all" style="width:${Math.round(
              ((qIndex + (answeredState ? 1 : 0)) / Math.max(1, questions.length)) * 100
            )}%"></div>
          </div>

          ${renderQuestionBody()}

          ${
            answeredState
              ? `
            <div class="rounded-2xl border-2 p-3 text-center text-xs sm:text-sm font-extrabold card-enter ${
              answeredState.isCorrect
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-amber-50 border-amber-300 text-amber-900"
            }">
              ${escapeHtml(answeredState.note)}
            </div>
            <button id="ex-btn-next" type="button" class="btn-3d btn-3d-amber w-full py-3 rounded-2xl font-fredoka font-bold text-base cursor-pointer">
              ${qIndex === questions.length - 1 ? "🏆 Lihat Nilai Akhir!" : "Soal Berikutnya →"}
            </button>
          `
              : ""
          }
        </div>
      `;

    container.innerHTML = `
      <div class="fixed inset-0 z-[72] bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden card-enter border-amber-300">
          <div class="p-4 sm:p-5 pb-3 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0 bg-white">
            <div class="min-w-0">
              <span class="inline-block text-[10px] font-black text-amber-800 bg-amber-100 px-3 py-0.5 rounded-full uppercase">
                Mode Ujian Bintang
              </span>
              <h3 class="font-fredoka text-lg sm:text-2xl font-bold text-slate-800 mt-0.5 truncate">
                ${activeStage.icon} ${escapeHtml(activeStage.title)}
              </h3>
            </div>
            <button id="ex-btn-close" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center shrink-0 cursor-pointer">
              ✕
            </button>
          </div>

          <div class="p-4 sm:p-5 overflow-y-auto flex-1">
            ${bodyHtml}
          </div>
        </div>
      </div>
    `;

    const closeAll = () => {
      stopMic();
      callbacks.onStopSpeech?.();
      callbacks.onSfx?.("pop");
      modalOpen = false;
      renderModal();
    };

    document.getElementById("ex-btn-close")?.addEventListener("click", closeAll);
    document.getElementById("ex-btn-done")?.addEventListener("click", closeAll);
    document.getElementById("ex-btn-retry")?.addEventListener("click", () => {
      startExam({ stageId: activeStage.id, profile: currentProfile, ...callbacks });
    });

    document.getElementById("ex-btn-repeat")?.addEventListener("click", () => {
      callbacks.onSfx?.("pop");
      speakPrompt(questions[qIndex]?.audio);
    });

    container.querySelectorAll("[data-ex-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        submitChoiceAnswer(parseInt(btn.getAttribute("data-ex-opt"), 10));
      });
    });

    document.getElementById("ex-btn-mic")?.addEventListener("click", () => {
      if (isListening) stopMic();
      else startMicForExam();
    });
    document.getElementById("ex-btn-manual-ok")?.addEventListener("click", () => submitReadAloudResult(true));
    document.getElementById("ex-btn-manual-no")?.addEventListener("click", () => submitReadAloudResult(false));
    document.getElementById("ex-btn-next")?.addEventListener("click", goNextQuestion);
  }

  // ============================================================
  // RENDER TAB "🏆 UJIAN" DI BERANDA & RINGKASAN UNTUK RAPOR
  // ============================================================
  function renderExamTab({ profile }) {
    const data = getProfileExamData(profile?.id);
    const completedDays = profile?.completedDays || [];

    const cardsHtml = EXAM_STAGES.map((st) => {
      const best = data.bestScores[st.id];
      const hasTaken = typeof best === "number";
      const medal = hasTaken ? getMedalInfo(best) : null;

      let doneInRange = 0;
      const totalInRange = st.range[1] - st.range[0] + 1;
      for (let d = st.range[0]; d <= st.range[1]; d++) {
        if (completedDays.includes(d)) doneInRange++;
      }

      return `
        <div class="toy-card rounded-3xl p-4 sm:p-5 border-[3px] ${st.border} flex flex-col justify-between gap-3.5">
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br ${st.accent} text-2xl flex items-center justify-center shadow-md shrink-0">
                ${st.icon}
              </div>
              <div class="min-w-0">
                <h4 class="font-fredoka text-base sm:text-lg font-bold text-slate-800 leading-tight">
                  ${escapeHtml(st.title)}
                </h4>
                <p class="text-xs font-bold text-slate-500 mt-0.5">${escapeHtml(st.subtitle)}</p>
              </div>
            </div>

            ${
              hasTaken
                ? `<span class="shrink-0 text-xs font-black px-2.5 py-1 rounded-xl border ${medal.badge}">
                    ${medal.icon} ${best}
                  </span>`
                : `<span class="shrink-0 text-[10px] font-black px-2.5 py-1 rounded-xl bg-slate-100 text-slate-500">
                    ${st.count} Soal
                  </span>`
            }
          </div>

          <div class="flex items-center justify-between gap-2 text-[11px] font-extrabold text-slate-500">
            <span>📚 Materi: ${doneInRange}/${totalInRange} hari belajar</span>
            <span>${hasTaken ? `Nilai Terbaik: ${best}/100` : "Belum diuji"}</span>
          </div>

          <button
            type="button"
            data-start-exam="${st.id}"
            class="btn-3d ${hasTaken ? "btn-3d-sky" : "btn-3d-amber"} w-full py-2.5 rounded-2xl font-fredoka font-bold text-sm cursor-pointer"
          >
            ${hasTaken ? "🔄 Ulangi Ujian" : "🚀 Mulai Ujian Bintang"}
          </button>
        </div>
      `;
    }).join("");

    return `
      <div class="space-y-4 card-enter">
        <div class="toy-card rounded-3xl p-4 sm:p-5 border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 flex items-center gap-3.5">
          <div class="text-4xl shrink-0">🏆</div>
          <div>
            <h3 class="font-fredoka text-lg font-bold text-slate-800">Ujian Bintang &amp; Naik Tingkat</h3>
            <p class="text-xs sm:text-sm font-bold text-slate-600">
              Uji kemampuan membaca ${escapeHtml(profile?.name || "anak")} tanpa bantuan. Hasil nilai &amp; materi yang perlu dilatih otomatis tercatat di Rapor Orang Tua!
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${cardsHtml}
        </div>
      </div>
    `;
  }

  function renderExamReportSummary(profileId) {
    const data = getProfileExamData(profileId);
    if (!data.history.length) {
      return `
        <div class="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-3.5 space-y-1">
          <div class="text-xs font-black text-amber-900 uppercase tracking-wider">🏆 Hasil Ujian Bintang</div>
          <p class="text-xs font-bold text-slate-500">Belum ada ujian yang dikerjakan. Coba buka tab <strong>🏆 Ujian</strong> di Beranda.</p>
        </div>
      `;
    }

    const rows = data.history
      .slice(0, 5)
      .map((h) => {
        const medal = getMedalInfo(h.score);
        return `
          <div class="bg-white border border-amber-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs">
            <div class="min-w-0">
              <div class="font-extrabold text-slate-700">${medal.icon} ${escapeHtml(h.stageTitle)}</div>
              <div class="text-[10px] font-bold text-slate-400">
                ${escapeHtml(h.date)}${
                  h.wrongItems?.length ? ` • Latih: ${escapeHtml(h.wrongItems.join(", "))}` : " • Sempurna!"
                }
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-lg font-black shrink-0 ${medal.badge}">${h.score}</span>
          </div>
        `;
      })
      .join("");

    return `
      <div class="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-3.5 space-y-2">
        <div class="text-xs font-black text-amber-900 uppercase tracking-wider">🏆 Hasil Ujian Bintang</div>
        <div class="space-y-1.5">${rows}</div>
      </div>
    `;
  }

  function startExam(opts) {
    stopMic();
    const stage = EXAM_STAGES.find((s) => s.id === opts.stageId) || EXAM_STAGES[0];
    activeStage = stage;
    currentProfile = opts.profile;
    callbacks = opts;
    questions = buildExamQuestions(stage);
    qIndex = 0;
    correctCount = 0;
    wrongItems = [];
    answeredState = null;
    finishedSummary = null;
    heardLive = "";
    modalOpen = true;
    renderModal();
    speakPrompt(questions[0]?.audio);
  }

  window.BoloExamCenter = {
    startExam,
    renderExamTab,
    renderExamReportSummary
  };
})();