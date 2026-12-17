// ============================================================
// BOLO Balloon Game - Mini-Game Pecahkan Balon Suku Kata
// Ramah anak: 10 target seru, anti-tumpuk, suara panggilan & bonus ⭐
// ============================================================

(function () {
  "use strict";

  const TOTAL_ROUNDS = 10;
  const BALLOON_COUNT = 5;

  const GAME_LEVELS = [
    {
      id: "vokal",
      label: "🌱 Vokal",
      desc: "A, I, U, E, O",
      pool: ["A", "I", "U", "E", "O"]
    },
    {
      id: "sukukata",
      label: "🌿 Suku Kata",
      desc: "BA, BI, BU, MA, TA...",
      pool: [
        "BA", "BI", "BU", "CA", "CI", "CU",
        "DA", "DI", "DU", "GA", "GI", "GU",
        "KA", "KI", "KU", "LA", "LI", "LU",
        "MA", "MI", "MU", "NA", "NI", "NU",
        "PA", "PI", "PU", "RA", "RO", "RU",
        "SA", "SI", "SU", "TA", "TI", "TO"
      ]
    },
    {
      id: "kata",
      label: "🌳 Kata Pendek",
      desc: "BACA, BUKU, SAPI...",
      pool: [
        "BACA", "BUKU", "MATA", "KAKI",
        "NASI", "SUSU", "SAPI", "ROTI",
        "TOPI", "DADU", "KUDA", "BOLA",
        "GIGI", "GULA", "PITA", "JARI",
        "RUSA", "TALI", "MEJA", "LABU"
      ]
    }
  ];

  const BALLOON_PALETTE = [
    { grad: "from-rose-400 to-rose-600", border: "border-rose-300", knot: "#e11d48" },
    { grad: "from-sky-400 to-blue-600", border: "border-sky-300", knot: "#0284c7" },
    { grad: "from-amber-300 to-orange-500", border: "border-amber-200", knot: "#ea580c" },
    { grad: "from-emerald-400 to-teal-600", border: "border-emerald-300", knot: "#059669" },
    { grad: "from-violet-400 to-purple-600", border: "border-violet-300", knot: "#7c3aed" },
    { grad: "from-pink-400 to-fuchsia-600", border: "border-pink-300", knot: "#c026d3" }
  ];

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // ============================================================
  // STATE GAME BALON
  // ============================================================
  let modalOpen = false;
  let phase = "menu"; // "menu" | "playing" | "finished"
  let activeLevelId = "sukukata";
  let childName = "Bolo";
  let callbacks = {};

  let currentRound = 0;
  let correctHits = 0;
  let wrongHits = 0;
  let combo = 0;
  let maxCombo = 0;
  let earnedStars = 0;
  let currentTarget = "";
  let feedbackMsg = "";
  let feedbackType = "info"; // "info" | "good" | "warn"

  let balloons = [];
  let nextBalloonId = 1;
  let rafId = null;
  let lastFrameTime = 0;

  function ensureContainer() {
    let el = document.getElementById("bolo-balloon-root");
    if (!el) {
      el = document.createElement("div");
      el.id = "bolo-balloon-root";
      document.body.appendChild(el);
    }
    return el;
  }

  function getActiveLevel() {
    return GAME_LEVELS.find((l) => l.id === activeLevelId) || GAME_LEVELS[1];
  }

  function pickRandom(arr, exclude = null) {
    if (!arr || arr.length === 0) return "";
    if (arr.length === 1) return arr[0];
    let picked = arr[Math.floor(Math.random() * arr.length)];
    let guard = 0;
    while (picked === exclude && guard < 12) {
      picked = arr[Math.floor(Math.random() * arr.length)];
      guard++;
    }
    return picked;
  }

  function speakTarget(text) {
    if (!text) return;
    callbacks.onSpeak?.(`Pecahkan balon ${text}!`, { allowFallback: true, rate: 0.88 });
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameTime = 0;
  }

  // ============================================================
  // LOGIKA SPAWN & ANIMASI BALON
  // ============================================================
  function createBalloon(laneIndex, startY, forcedText = null) {
    const level = getActiveLevel();
    const laneCount = BALLOON_COUNT;
    const laneStep = 84 / laneCount; // 8%..92% agar tidak kepotong tepi
    const baseLeft = 8 + laneIndex * laneStep + laneStep / 2;
    const jitter = (Math.random() - 0.5) * 6;
    const xPct = Math.max(10, Math.min(90, baseLeft + jitter));

    const text = forcedText || pickRandom(level.pool, currentTarget);
    const palette = BALLOON_PALETTE[(nextBalloonId + laneIndex) % BALLOON_PALETTE.length];

    return {
      id: nextBalloonId++,
      lane: laneIndex,
      text,
      xPct,
      yPx: startY,
      speed: 44 + Math.random() * 24,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 6 + Math.random() * 6,
      palette,
      popped: false,
      el: null
    };
  }

  function ensureTargetBalloonOnScreen(stageH) {
    const hasTarget = balloons.some((b) => !b.popped && b.text === currentTarget);
    if (!hasTarget && balloons.length > 0) {
      // Pilih balon paling rendah (paling dekat bawah) agar cepat terlihat anak
      let candidate = balloons[0];
      balloons.forEach((b) => {
        if (b.yPx > candidate.yPx) candidate = b;
      });
      candidate.text = currentTarget;
      if (candidate.yPx < 70) candidate.yPx = stageH + 20;
      if (candidate.el) {
        const labelEl = candidate.el.querySelector(".balloon-label");
        if (labelEl) labelEl.textContent = candidate.text;
      }
    }
  }

  function spawnPopEffect(stageEl, xPx, yPx, text, isGood) {
    if (!stageEl) return;
    const burst = document.createElement("div");
    burst.className = "pointer-events-none absolute z-30 font-fredoka font-black text-center card-enter";
    burst.style.left = `${xPx}px`;
    burst.style.top = `${yPx}px`;
    burst.style.transform = "translate(-50%, -50%)";
    burst.innerHTML = isGood
      ? `<div class="text-3xl leading-none">💥</div><div class="text-sm text-emerald-700 bg-white/90 px-2 py-0.5 rounded-full shadow mt-0.5">${escapeHtml(text)} ⭐</div>`
      : `<div class="text-xs text-rose-700 bg-white/95 px-2.5 py-1 rounded-full shadow border border-rose-200">Itu ${escapeHtml(text)}!</div>`;
    stageEl.appendChild(burst);
    setTimeout(() => burst.remove(), 750);
  }

  function mountBalloonEl(stageEl, b) {
    const isLong = b.text.length >= 4;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "absolute top-0 left-0 -translate-x-1/2 cursor-pointer select-none focus:outline-none z-20";
    btn.style.touchAction = "manipulation";
    btn.style.willChange = "transform";

    btn.innerHTML = `
      <div class="relative flex flex-col items-center">
        <div class="w-[70px] h-[84px] sm:w-[82px] sm:h-[96px] rounded-[50%_50%_48%_48%/54%_54%_46%_46%] bg-gradient-to-b ${b.palette.grad} border-[3px] ${b.palette.border} shadow-lg flex items-center justify-center relative overflow-hidden">
          <span class="absolute top-2.5 left-3 w-3.5 h-6 rounded-full bg-white/35 -rotate-12 pointer-events-none"></span>
          <span class="balloon-label font-fredoka font-bold text-white drop-shadow ${
            isLong ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
          } tracking-wide px-1">${escapeHtml(b.text)}</span>
        </div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:7px solid ${b.palette.knot};margin-top:-2px;"></div>
        <div class="w-[2px] h-7 bg-slate-400/70 rounded-full"></div>
      </div>
    `;

    const onTap = (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleBalloonTap(b, e);
    };

    btn.addEventListener("pointerdown", onTap);
    stageEl.appendChild(btn);
    b.el = btn;
  }

  function handleBalloonTap(b, e) {
    if (phase !== "playing" || b.popped) return;
    const stageEl = document.getElementById("balloon-stage");
    if (!stageEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    const tapX = e.clientX ? e.clientX - stageRect.left : (b.xPct / 100) * stageRect.width;
    const tapY = e.clientY ? e.clientY - stageRect.top : b.yPx;

    if (b.text === currentTarget) {
      // BENAR! Pecahkan balon
      b.popped = true;
      correctHits++;
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      currentRound++;

      callbacks.onSfx?.("correct");
      callbacks.onStarBurst?.(e.clientX || null, e.clientY || null, 10);
      spawnPopEffect(stageEl, tapX, tapY, b.text, true);

      if (b.el) {
        b.el.remove();
        b.el = null;
      }

      if (currentRound >= TOTAL_ROUNDS) {
        finishGame();
        return;
      }

      // Lanjut target berikutnya
      const level = getActiveLevel();
      currentTarget = pickRandom(level.pool, currentTarget);
      feedbackMsg = `🎉 Hebat ${childName}! Sekarang cari balon "${currentTarget}"!`;
      feedbackType = "good";

      // Respawn balon baru di lane yang sama dari bawah
      const idx = balloons.indexOf(b);
      const fresh = createBalloon(b.lane, stageRect.height + 35, currentTarget);
      if (idx !== -1) balloons[idx] = fresh;
      mountBalloonEl(stageEl, fresh);

      updateHudDOM();
      speakTarget(currentTarget);
    } else {
      // SALAH! Balon bergoyang lembut
      wrongHits++;
      combo = 0;
      callbacks.onSfx?.("wrong");
      feedbackMsg = `💪 Itu balon "${b.text}". Ayo cari balon "${currentTarget}" ya!`;
      feedbackType = "warn";
      spawnPopEffect(stageEl, tapX, tapY, b.text, false);

      if (b.el) {
        b.el.classList.remove("animate-shake");
        void b.el.offsetWidth;
        b.el.classList.add("animate-shake");
      }
      updateHudDOM();
    }
  }

  function updateHudDOM() {
    const targetEl = document.getElementById("bg-target-word");
    const roundEl = document.getElementById("bg-round-badge");
    const comboEl = document.getElementById("bg-combo-badge");
    const fbEl = document.getElementById("bg-feedback-bar");

    if (targetEl) targetEl.textContent = currentTarget;
    if (roundEl) roundEl.textContent = `${currentRound} / ${TOTAL_ROUNDS}`;
    if (comboEl) comboEl.textContent = combo >= 2 ? `🔥 x${combo}` : `🎈 ${correctHits}`;
    if (fbEl) {
      fbEl.textContent = feedbackMsg;
      fbEl.className = `text-xs font-extrabold text-center px-3 py-1.5 rounded-xl border ${
        feedbackType === "good"
          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
          : feedbackType === "warn"
            ? "bg-rose-50 border-rose-200 text-rose-600"
            : "bg-sky-50 border-sky-200 text-sky-800"
      }`;
    }
  }

  function startPlaying() {
    stopLoop();
    const level = getActiveLevel();
    phase = "playing";
    currentRound = 0;
    correctHits = 0;
    wrongHits = 0;
    combo = 0;
    maxCombo = 0;
    earnedStars = 0;
    currentTarget = pickRandom(level.pool);
    feedbackMsg = `🎯 Ketuk balon bertuliskan "${currentTarget}"!`;
    feedbackType = "info";

    renderModal();

    const stageEl = document.getElementById("balloon-stage");
    if (!stageEl) return;

    const stageH = stageEl.clientHeight || 340;
    balloons = [];
    const targetLane = Math.floor(Math.random() * BALLOON_COUNT);

    for (let i = 0; i < BALLOON_COUNT; i++) {
      const startY = stageH * 0.52 + i * 52 + Math.random() * 30;
      const forced = i === targetLane ? currentTarget : null;
      const b = createBalloon(i, startY, forced);
      balloons.push(b);
      mountBalloonEl(stageEl, b);
    }

    speakTarget(currentTarget);
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(tickLoop);
  }

  function tickLoop(now) {
    if (!modalOpen || phase !== "playing") return;
    rafId = requestAnimationFrame(tickLoop);

    const stageEl = document.getElementById("balloon-stage");
    if (!stageEl) return;

    const dt = Math.min(0.05, (now - lastFrameTime) / 1000 || 0.016);
    lastFrameTime = now;

    const stageW = stageEl.clientWidth || 320;
    const stageH = stageEl.clientHeight || 340;

    balloons.forEach((b, idx) => {
      if (b.popped) return;
      b.yPx -= b.speed * dt;
      const swayX = Math.sin(now / 650 + b.swayPhase) * b.swayAmp;
      const xPx = (b.xPct / 100) * stageW + swayX;

      if (b.el) {
        b.el.style.transform = `translate3d(${xPx}px, ${b.yPx}px, 0) translateX(-50%)`;
      }

      // Jika melewati batas atas, munculkan lagi dari bawah
      if (b.yPx < -125) {
        if (b.el) b.el.remove();
        const needTarget = !balloons.some((other) => other !== b && !other.popped && other.text === currentTarget);
        const respawned = createBalloon(b.lane, stageH + 25 + Math.random() * 45, needTarget ? currentTarget : null);
        balloons[idx] = respawned;
        mountBalloonEl(stageEl, respawned);
      }
    });

    ensureTargetBalloonOnScreen(stageH);
  }

  function finishGame() {
    stopLoop();
    phase = "finished";

    const accuracy = Math.round((correctHits / Math.max(1, correctHits + wrongHits)) * 100);
    earnedStars = accuracy >= 90 ? 25 : accuracy >= 70 ? 20 : 15;

    callbacks.onSfx?.("fanfare");
    callbacks.onStarBurst?.(null, null, 20);
    callbacks.onComplete?.({
      stars: earnedStars,
      accuracy,
      maxCombo,
      levelId: activeLevelId
    });

    renderModal();
    callbacks.onSpeak?.(
      `Hore! Hebat sekali ${childName}! Semua balon berhasil dipecahkan dan kamu dapat ${earnedStars} bintang!`,
      { allowFallback: true }
    );
  }

  // ============================================================
  // RENDER MODAL GAME BALON
  // ============================================================
  function renderModal() {
    const container = ensureContainer();
    if (!modalOpen) {
      container.innerHTML = "";
      return;
    }

    let contentHtml = "";

    if (phase === "menu") {
      const levelCardsHtml = GAME_LEVELS.map(
        (lvl) => `
        <button
          type="button"
          data-bg-level="${lvl.id}"
          class="p-3.5 rounded-2xl border-[3px] text-left transition cursor-pointer flex items-center justify-between gap-2 ${
            activeLevelId === lvl.id
              ? "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-200"
              : "bg-slate-50 border-slate-200 hover:bg-white"
          }"
        >
          <div>
            <div class="font-fredoka text-base font-bold text-slate-800">${lvl.label}</div>
            <div class="text-xs font-bold text-slate-500">${lvl.desc}</div>
          </div>
          <span class="text-lg">${activeLevelId === lvl.id ? "✅" : "⭕"}</span>
        </button>
      `
      ).join("");

      contentHtml = `
        <div class="text-center space-y-4">
          <div class="bg-gradient-to-br from-sky-100 via-white to-amber-100 border-[3px] border-sky-200 rounded-3xl p-5 space-y-2">
            <div class="text-5xl animate-bounce">🎈</div>
            <h4 class="font-fredoka text-xl sm:text-2xl font-bold text-slate-800">
              Ayo Pecahkan 10 Balon!
            </h4>
            <p class="text-xs sm:text-sm font-bold text-slate-600 max-w-md mx-auto">
              Dengarkan suara BOLO, lalu ketuk balon yang bertuliskan huruf atau suku kata yang tepat untuk dapat banyak bintang ⭐!
            </p>
          </div>

          <div class="space-y-2 text-left">
            <div class="text-xs font-black text-slate-500 uppercase tracking-wider px-1">
              Pilih Tingkat Permainan:
            </div>
            <div class="grid grid-cols-1 gap-2">${levelCardsHtml}</div>
          </div>

          <button id="bg-btn-start" type="button" class="btn-3d btn-3d-emerald w-full py-3.5 rounded-2xl font-fredoka text-lg font-bold cursor-pointer">
            🚀 Mulai Pecahkan Balon!
          </button>
        </div>
      `;
    } else if (phase === "playing") {
      contentHtml = `
        <div class="space-y-3">
          <!-- Bar Target & Skor -->
          <div class="bg-gradient-to-r from-amber-100 to-yellow-100 border-[3px] border-amber-300 rounded-2xl p-3 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <button id="bg-btn-repeat" type="button" class="w-10 h-10 rounded-xl bg-emerald-500 text-white shadow flex items-center justify-center text-base shrink-0 btn-3d cursor-pointer" title="Ulangi suara target">
                🔊
              </button>
              <div class="min-w-0">
                <span class="text-[10px] font-black text-amber-800 uppercase block leading-none">Pecahkan Balon:</span>
                <span id="bg-target-word" class="font-fredoka text-2xl sm:text-3xl font-bold text-rose-600 leading-tight block">
                  ${escapeHtml(currentTarget)}
                </span>
              </div>
            </div>

            <div class="flex items-center gap-1.5 shrink-0">
              <span id="bg-combo-badge" class="bg-white border border-amber-300 text-amber-800 px-2.5 py-1 rounded-xl text-xs font-black">
                🎈 ${correctHits}
              </span>
              <span id="bg-round-badge" class="bg-emerald-500 text-white px-2.5 py-1 rounded-xl text-xs font-black">
                ${currentRound} / ${TOTAL_ROUNDS}
              </span>
            </div>
          </div>

          <!-- Panggung Balon Terbang -->
          <div
            id="balloon-stage"
            class="relative w-full h-[330px] sm:h-[375px] rounded-3xl overflow-hidden border-4 border-sky-200 bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-100 shadow-inner select-none"
            style="touch-action: manipulation;"
          >
            <div class="absolute top-4 left-6 text-3xl opacity-55 pointer-events-none">☁️</div>
            <div class="absolute top-12 right-8 text-4xl opacity-50 pointer-events-none">☁️</div>
            <div class="absolute bottom-2 left-0 right-0 flex justify-around text-2xl opacity-55 pointer-events-none">
              <span>🌿</span><span>🌼</span><span>🌱</span><span>🌷</span><span>🌿</span>
            </div>
          </div>

          <!-- Bar Pesan -->
          <div id="bg-feedback-bar" class="text-xs font-extrabold text-center px-3 py-1.5 rounded-xl border bg-sky-50 border-sky-200 text-sky-800">
            ${escapeHtml(feedbackMsg)}
          </div>
        </div>
      `;
    } else if (phase === "finished") {
      const accuracy = Math.round((correctHits / Math.max(1, correctHits + wrongHits)) * 100);
      contentHtml = `
        <div class="text-center space-y-5 py-3 card-enter">
          <div class="text-6xl animate-bounce">🏆</div>
          <div class="space-y-1">
            <span class="bg-emerald-100 text-emerald-700 font-black text-xs px-4 py-1 rounded-full uppercase">
              Permainan Selesai!
            </span>
            <h4 class="font-fredoka text-2xl sm:text-3xl font-bold text-slate-800">
              Hebat Sekali ${escapeHtml(childName)}!
            </h4>
          </div>

          <div class="grid grid-cols-3 gap-2.5">
            <div class="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3">
              <div class="text-2xl">⭐</div>
              <div class="font-fredoka text-xl font-bold text-amber-700">+${earnedStars}</div>
              <div class="text-[10px] font-extrabold text-slate-500">Bintang</div>
            </div>
            <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3">
              <div class="text-2xl">🎯</div>
              <div class="font-fredoka text-xl font-bold text-emerald-700">${accuracy}%</div>
              <div class="text-[10px] font-extrabold text-slate-500">Ketepatan</div>
            </div>
            <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-3">
              <div class="text-2xl">🔥</div>
              <div class="font-fredoka text-xl font-bold text-sky-700">x${maxCombo}</div>
              <div class="text-[10px] font-extrabold text-slate-500">Combo</div>
            </div>
          </div>

          <div class="flex gap-2.5">
            <button id="bg-btn-menu" type="button" class="btn-3d bg-slate-100 text-slate-700 font-extrabold text-sm py-3 rounded-2xl flex-1 cursor-pointer">
              Ganti Level
            </button>
            <button id="bg-btn-again" type="button" class="btn-3d btn-3d-emerald font-fredoka font-bold text-base py-3 rounded-2xl flex-[1.5] cursor-pointer">
              🎈 Main Lagi!
            </button>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="fixed inset-0 z-[68] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden card-enter border-sky-300">
          <!-- Header -->
          <div class="p-4 pb-3 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0 bg-white">
            <div class="min-w-0">
              <span class="inline-block text-[10px] font-black text-sky-700 bg-sky-100 px-3 py-0.5 rounded-full uppercase">
                Mini-Game Baca Cepat
              </span>
              <h3 class="font-fredoka text-lg sm:text-2xl font-bold text-slate-800 mt-0.5 truncate">
                🎈 Pecahkan Balon Suku Kata
              </h3>
            </div>
            <button id="bg-btn-close" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center shrink-0 cursor-pointer">
              ✕
            </button>
          </div>

          <!-- Body -->
          <div class="p-4 sm:p-5 overflow-y-auto flex-1">
            ${contentHtml}
          </div>
        </div>
      </div>
    `;

    // Bind Events
    document.getElementById("bg-btn-close")?.addEventListener("click", () => {
      stopLoop();
      callbacks.onStopSpeech?.();
      callbacks.onSfx?.("pop");
      modalOpen = false;
      renderModal();
    });

    if (phase === "menu") {
      container.querySelectorAll("[data-bg-level]").forEach((btn) => {
        btn.addEventListener("click", () => {
          callbacks.onSfx?.("pop");
          activeLevelId = btn.getAttribute("data-bg-level");
          renderModal();
        });
      });

      document.getElementById("bg-btn-start")?.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        startPlaying();
      });
    }

    if (phase === "playing") {
      document.getElementById("bg-btn-repeat")?.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        speakTarget(currentTarget);
      });
    }

    if (phase === "finished") {
      document.getElementById("bg-btn-again")?.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        startPlaying();
      });
      document.getElementById("bg-btn-menu")?.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        phase = "menu";
        renderModal();
      });
    }
  }

  window.BoloBalloonGame = {
    openModal(opts) {
      stopLoop();
      childName = opts.studentName || "Bolo";
      callbacks = opts;
      phase = "menu";
      modalOpen = true;
      renderModal();
    }
  };
})();