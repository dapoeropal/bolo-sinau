// ============================================================
// BOLO World Map - Peta Jalur Interaktif Sesuai 4 Tema Dunia
// Tema: Angkasa (Planet + Roket), Langit (Balon Udara),
//       Hutan Dino (Jeep Safari), Bawah Laut (Kapal Selam)
// ============================================================

(function () {
  "use strict";

  const THEME_MAP_CONFIG = {
    space: {
      isDark: true,
      sectionBg: "background: radial-gradient(circle at 18% 15%, #312e81 0%, #171543 48%, #090d24 100%);",
      sectionBorder: "border-indigo-400/60",
      titleColor: "text-white",
      subtitleColor: "text-indigo-200",
      badgeClass: "bg-indigo-500/80 text-white border border-indigo-300/50",
      pathDone: "#38bdf8",
      pathActive: "#facc15",
      pathLocked: "rgba(165, 180, 252, 0.28)",
      vehicleName: "Pesawat Luar Angkasa",
      worldNames: [
        { prefix: "Galaksi", icon: "🪐" },
        { prefix: "Nebula", icon: "☄️" },
        { prefix: "Orbit", icon: "🛸" },
        { prefix: "Bintang Utama", icon: "🌟" }
      ]
    },
    sky: {
      isDark: false,
      sectionBg: "background: linear-gradient(180deg, #bae6fd 0%, #e0f2fe 52%, #fef9c3 100%);",
      sectionBorder: "border-sky-300",
      titleColor: "text-slate-800",
      subtitleColor: "text-sky-800/80",
      badgeClass: "bg-sky-600 text-white",
      pathDone: "#10b981",
      pathActive: "#f59e0b",
      pathLocked: "rgba(14, 165, 233, 0.28)",
      vehicleName: "Balon Udara",
      worldNames: [
        { prefix: "Pulau Awan", icon: "🏝️" },
        { prefix: "Bukit Pelangi", icon: "🌈" },
        { prefix: "Taman Langit", icon: "🎈" },
        { prefix: "Istana Awan", icon: "🏰" }
      ]
    },
    dino: {
      isDark: false,
      sectionBg: "background: linear-gradient(180deg, #bbf7d0 0%, #dcfce7 48%, #fef3c7 100%);",
      sectionBorder: "border-emerald-400",
      titleColor: "text-emerald-950",
      subtitleColor: "text-emerald-800/80",
      badgeClass: "bg-emerald-600 text-white",
      pathDone: "#16a34a",
      pathActive: "#ea580c",
      pathLocked: "rgba(120, 113, 108, 0.32)",
      vehicleName: "Jeep Safari Dino",
      worldNames: [
        { prefix: "Lembah Dino", icon: "🌋" },
        { prefix: "Rimba Purba", icon: "🦕" },
        { prefix: "Jalur T-Rex", icon: "🦖" },
        { prefix: "Sarang Emas", icon: "🥚" }
      ]
    },
    ocean: {
      isDark: true,
      sectionBg: "background: linear-gradient(180deg, #0284c7 0%, #0369a1 45%, #0c4a6e 100%);",
      sectionBorder: "border-cyan-300/70",
      titleColor: "text-white",
      subtitleColor: "text-cyan-100",
      badgeClass: "bg-cyan-400/30 text-white border border-cyan-200/60",
      pathDone: "#5eead4",
      pathActive: "#fde047",
      pathLocked: "rgba(165, 243, 252, 0.3)",
      vehicleName: "Kapal Selam",
      worldNames: [
        { prefix: "Teluk Karang", icon: "🐚" },
        { prefix: "Taman Koral", icon: "🐠" },
        { prefix: "Palung Biru", icon: "🐙" },
        { prefix: "Istana Mutiara", icon: "🐳" }
      ]
    }
  };

  // Variasi Planet untuk Tema Angkasa
  const PLANET_STYLES = [
    {
      bg: "radial-gradient(circle at 30% 28%, #fb923c 0%, #ea580c 58%, #9a3412 100%)",
      ring: false,
      glow: "rgba(251, 146, 60, 0.55)"
    },
    {
      bg: "radial-gradient(circle at 30% 28%, #fde047 0%, #f59e0b 55%, #b45309 100%)",
      ring: true,
      ringColor: "rgba(253, 224, 71, 0.75)",
      glow: "rgba(250, 204, 21, 0.55)"
    },
    {
      bg: "radial-gradient(circle at 30% 28%, #38bdf8 0%, #2563eb 58%, #1e3a8a 100%)",
      ring: false,
      glow: "rgba(56, 189, 248, 0.55)"
    },
    {
      bg: "radial-gradient(circle at 30% 28%, #c084fc 0%, #9333ea 58%, #581c87 100%)",
      ring: true,
      ringColor: "rgba(232, 121, 249, 0.72)",
      glow: "rgba(192, 132, 252, 0.55)"
    },
    {
      bg: "radial-gradient(circle at 30% 28%, #4ade80 0%, #10b981 58%, #065f46 100%)",
      ring: false,
      glow: "rgba(52, 211, 153, 0.55)"
    },
    {
      bg: "radial-gradient(circle at 30% 28%, #fb7185 0%, #e11d48 58%, #881337 100%)",
      ring: false,
      glow: "rgba(251, 113, 133, 0.55)"
    },
    {
      bg: "radial-gradient(circle at 30% 28%, #fef08a 0%, #eab308 52%, #ca8a04 100%)",
      ring: true,
      ringColor: "rgba(254, 240, 138, 0.85)",
      glow: "rgba(250, 204, 21, 0.75)"
    }
  ];

  // ============================================================
  // KENDARAAN ANAK SESUAI TEMA (AVATAR DI DALAM KOKPIT)
  // ============================================================
  function renderRiderVehicle(themeId, profile, emojiToVectorUrl, escapeHtml, tiltRight = true) {
    const avatarUrl = emojiToVectorUrl(profile.avatar);
    const avatarImg = avatarUrl
      ? `<img src="${avatarUrl}" alt="${escapeHtml(profile.name)}" class="w-full h-full object-contain" onerror="this.replaceWith(document.createTextNode('${profile.avatar}'))" />`
      : `<span class="text-base leading-none">${profile.avatar}</span>`;

    // 1. PESAWAT LUAR ANGKASA (SPACE)
    if (themeId === "space") {
      const tiltCls = tiltRight ? "rotate-[18deg]" : "-rotate-[18deg]";
      return `
        <div class="vehicle-hover relative w-16 h-16 sm:w-[74px] sm:h-[74px] ${tiltCls} drop-shadow-[0_6px_12px_rgba(56,189,248,0.55)]" title="${escapeHtml(profile.name)} mengendarai Pesawat Luar Angkasa!">
          <svg viewBox="0 0 80 80" class="w-full h-full overflow-visible">
            <!-- Api Roket -->
            <g class="thruster-flame">
              <path d="M33 62 Q40 79 47 62 Z" fill="#f97316"/>
              <path d="M36 62 Q40 73 44 62 Z" fill="#fef08a"/>
            </g>
            <!-- Sayap Kiri & Kanan -->
            <path d="M24 44 L10 58 L24 58 Z" fill="#ef4444" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
            <path d="M56 44 L70 58 L56 58 Z" fill="#ef4444" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
            <!-- Badan Pesawat -->
            <path d="M40 6 C54 18, 58 38, 54 60 L26 60 C22 38, 26 18, 40 6 Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="2.6"/>
            <!-- Hidung Roket -->
            <path d="M40 6 C46 12, 50 18, 51 22 L29 22 C30 18, 34 12, 40 6 Z" fill="#ef4444"/>
            <!-- Mesin Bawah -->
            <rect x="31" y="58" width="18" height="5" rx="2.5" fill="#475569"/>
            <!-- Lingkaran Kaca Kokpit -->
            <circle cx="40" cy="39" r="13.5" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/>
          </svg>
          <div class="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden flex items-center justify-center p-0.5">
            ${avatarImg}
          </div>
        </div>
      `;
    }

    // 2. KAPAL SELAM KUNING (OCEAN)
    if (themeId === "ocean") {
      const flipCls = tiltRight ? "" : "-scale-x-100";
      return `
        <div class="vehicle-hover relative w-16 h-14 sm:w-[74px] sm:h-16 drop-shadow-[0_6px_10px_rgba(6,182,212,0.5)]" title="${escapeHtml(profile.name)} menyelam dengan Kapal Selam!">
          <svg viewBox="0 0 88 68" class="w-full h-full ${flipCls} overflow-visible">
            <!-- Periskop -->
            <path d="M44 20 L44 8 L54 8" fill="none" stroke="#eab308" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="34" y="18" width="20" height="10" rx="5" fill="#f59e0b" stroke="#ffffff" stroke-width="2"/>
            <!-- Baling-baling belakang -->
            <rect x="7" y="34" width="9" height="14" rx="4" fill="#ef4444"/>
            <circle cx="4" cy="34" r="3" fill="#e0f2fe" opacity="0.8"/>
            <circle cx="2" cy="45" r="2.2" fill="#e0f2fe" opacity="0.7"/>
            <!-- Badan Kapal Selam -->
            <rect x="14" y="24" width="64" height="34" rx="17" fill="#facc15" stroke="#ffffff" stroke-width="2.5"/>
            <path d="M22 49 L70 49" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>
            <!-- Jendela Kokpit -->
            <circle cx="48" cy="40" r="12.5" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>
          </svg>
          <div class="absolute ${tiltRight ? "left-[54%]" : "left-[46%]"} top-[58%] -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full overflow-hidden flex items-center justify-center p-0.5">
            ${avatarImg}
          </div>
        </div>
      `;
    }

    // 3. MOBIL JEEP SAFARI (DINO)
    if (themeId === "dino") {
      return `
        <div class="vehicle-hover relative w-16 h-14 sm:w-[74px] sm:h-16 drop-shadow-md" title="${escapeHtml(profile.name)} menjelajah dengan Jeep Safari!">
          <svg viewBox="0 0 88 68" class="w-full h-full overflow-visible">
            <!-- Atap Safari -->
            <rect x="20" y="12" width="40" height="22" rx="6" fill="#fef3c7" stroke="#047857" stroke-width="2.5"/>
            <!-- Badan Jeep -->
            <rect x="12" y="30" width="64" height="22" rx="7" fill="#10b981" stroke="#ffffff" stroke-width="2.5"/>
            <!-- Lampu Depan -->
            <circle cx="74" cy="39" r="4" fill="#fde047" stroke="#b45309" stroke-width="1.5"/>
            <!-- Roda -->
            <circle cx="27" cy="54" r="9" fill="#1e293b" stroke="#ffffff" stroke-width="2"/>
            <circle cx="27" cy="54" r="3.5" fill="#94a3b8"/>
            <circle cx="61" cy="54" r="9" fill="#1e293b" stroke="#ffffff" stroke-width="2"/>
            <circle cx="61" cy="54" r="3.5" fill="#94a3b8"/>
          </svg>
          <div class="absolute left-[46%] top-[34%] -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full overflow-hidden flex items-center justify-center">
            ${avatarImg}
          </div>
        </div>
      `;
    }

    // 4. BALON UDARA (SKY)
    return `
      <div class="vehicle-hover relative w-16 h-16 sm:w-[72px] sm:h-[72px] drop-shadow-md" title="${escapeHtml(profile.name)} terbang naik Balon Udara!">
        <svg viewBox="0 0 80 84" class="w-full h-full overflow-visible">
          <!-- Tali -->
          <line x1="30" y1="48" x2="33" y2="60" stroke="#92400e" stroke-width="2"/>
          <line x1="50" y1="48" x2="47" y2="60" stroke="#92400e" stroke-width="2"/>
          <!-- Balon -->
          <path d="M40 6 C59 6, 66 22, 60 39 C56 49, 48 51, 40 51 C32 51, 24 49, 20 39 C14 22, 21 6, 40 6 Z" fill="#f43f5e" stroke="#ffffff" stroke-width="2.5"/>
          <path d="M40 6 C50 6, 52 24, 48 50 L32 50 C28 24, 30 6, 40 6 Z" fill="#facc15"/>
          <!-- Keranjang -->
          <rect x="28" y="58" width="24" height="18" rx="5" fill="#b45309" stroke="#ffffff" stroke-width="2"/>
        </svg>
        <div class="absolute left-1/2 top-[67%] -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/95 border-2 border-amber-300 overflow-hidden flex items-center justify-center p-0.5 shadow">
          ${avatarImg}
        </div>
      </div>
    `;
  }

  // ============================================================
  // DEKORASI LATAR DI DALAM KARTU PETA SESUAI TEMA
  // ============================================================
  function renderMapScenery(themeId) {
    if (themeId === "space") {
      const stars = [
        [7, 10, 3, 0], [19, 26, 2, 0.7], [86, 12, 3.5, 1.1], [92, 34, 2, 0.3],
        [12, 48, 2.5, 1.6], [83, 55, 3, 0.9], [16, 74, 2, 0.4], [89, 78, 3, 1.4],
        [48, 16, 2.5, 1.9], [54, 42, 2, 0.5], [44, 68, 3, 1.2], [62, 88, 2.5, 0.8]
      ];
      return `
        <div class="absolute inset-0 pointer-events-none overflow-hidden">
          <div class="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-fuchsia-500/20 blur-3xl"></div>
          <div class="absolute bottom-8 -left-14 w-60 h-60 rounded-full bg-cyan-500/15 blur-3xl"></div>
          ${stars
            .map(
              ([l, t, sz, d]) =>
                `<span class="star-twinkle absolute rounded-full bg-white" style="left:${l}%;top:${t}%;width:${sz}px;height:${sz}px;animation-delay:${d}s;"></span>`
            )
            .join("")}
          <span class="absolute top-10 right-7 text-2xl opacity-45">☄️</span>
          <span class="absolute bottom-14 left-6 text-3xl opacity-40">🛸</span>
          <span class="absolute top-1/2 right-5 text-xl opacity-45">✨</span>
        </div>
      `;
    }

    if (themeId === "ocean") {
      return `
        <div class="absolute inset-0 pointer-events-none overflow-hidden">
          <div class="absolute -top-10 left-1/4 w-44 h-64 bg-cyan-200/15 rotate-12 blur-2xl"></div>
          <div class="absolute -top-10 right-1/4 w-36 h-64 bg-sky-200/15 -rotate-12 blur-2xl"></div>
          <span class="absolute top-12 right-8 text-2xl opacity-45">🐟</span>
          <span class="absolute top-1/2 left-5 text-2xl opacity-40">🪼</span>
          <span class="absolute bottom-4 left-6 text-3xl opacity-55">🪸</span>
          <span class="absolute bottom-4 right-8 text-3xl opacity-55">🐚</span>
        </div>
      `;
    }

    if (themeId === "dino") {
      return `
        <div class="absolute inset-0 pointer-events-none overflow-hidden">
          <span class="absolute top-10 right-6 text-3xl opacity-45">🌴</span>
          <span class="absolute top-1/3 left-4 text-2xl opacity-40">🐾</span>
          <span class="absolute top-2/3 right-6 text-2xl opacity-40">🐾</span>
          <span class="absolute bottom-4 left-5 text-3xl opacity-50">🌿</span>
          <span class="absolute bottom-4 right-6 text-3xl opacity-50">🌋</span>
        </div>
      `;
    }

    // Default: Sky
    return `
      <div class="absolute inset-0 pointer-events-none overflow-hidden">
        <span class="absolute top-10 right-8 text-3xl opacity-55">☁️</span>
        <span class="absolute top-1/2 left-5 text-3xl opacity-50">☁️</span>
        <span class="absolute bottom-8 right-6 text-2xl opacity-55">🌈</span>
      </div>
    `;
  }

  // ============================================================
  // RENDER NODE PLANET / PULAU SESUAI TEMA
  // ============================================================
  function renderNodeOrb(themeId, item, localPos, isCompleted, isCurrent, isAccessible, emojiToVectorUrl, escapeHtml) {
    const iconUrl = emojiToVectorUrl(item.icon);
    const iconHtml = iconUrl
      ? `<img src="${iconUrl}" alt="${escapeHtml(item.judul)}" class="w-8 h-8 sm:w-9 sm:h-9 object-contain drop-shadow-sm" onerror="this.replaceWith(document.createTextNode('${item.icon}'))" />`
      : `<span class="text-2xl leading-none">${item.icon}</span>`;

    // KHUSUS TEMA ANGKASA -> BENTUK PLANET + CINCIN SATURNUS
    if (themeId === "space") {
      const pStyle = PLANET_STYLES[(item.hari - 1) % PLANET_STYLES.length];
      const bgStyle = isAccessible
        ? `background: ${pStyle.bg}; box-shadow: 0 0 ${isCurrent ? "26px" : "14px"} ${pStyle.glow}, inset -8px -8px 14px rgba(0,0,0,0.32);`
        : "background: radial-gradient(circle at 30% 30%, #475569 0%, #334155 60%, #1e293b 100%); box-shadow: inset -6px -6px 12px rgba(0,0,0,0.45);";

      const ringHtml =
        pStyle.ring && isAccessible
          ? `<span class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[112px] sm:w-[126px] h-7 rounded-full border-[4px] -rotate-[18deg]" style="border-color:${pStyle.ringColor};"></span>`
          : "";

      return `
        <div class="relative w-[78px] h-[78px] sm:w-[90px] sm:h-[90px] flex items-center justify-center">
          ${ringHtml}
          <div
            class="relative z-10 w-[76px] h-[76px] sm:w-[86px] sm:h-[86px] rounded-full border-[3px] ${
              isCurrent
                ? "border-amber-300 planet-glow-active"
                : isCompleted
                  ? "border-emerald-300"
                  : isAccessible
                    ? "border-white/70"
                    : "border-slate-500/60 opacity-75"
            } flex flex-col items-center justify-center text-white overflow-hidden"
            style="${bgStyle}"
          >
            <!-- Efek Kawah Planet Halus -->
            <span class="pointer-events-none absolute top-2 left-3 w-3 h-3 rounded-full bg-white/20"></span>
            <span class="pointer-events-none absolute bottom-3 right-3 w-4 h-4 rounded-full bg-black/15"></span>
            <div class="relative z-10 flex items-center justify-center">${iconHtml}</div>
            <span class="relative z-10 text-[10px] font-black tracking-wide drop-shadow mt-0.5">HARI ${item.hari}</span>
          </div>
          ${
            isCompleted
              ? `<span class="absolute -bottom-1 -right-1 z-20 w-6 h-6 rounded-full bg-emerald-400 text-emerald-950 border-2 border-white text-xs font-black flex items-center justify-center shadow-md">✓</span>`
              : ""
          }
        </div>
      `;
    }

    // KHUSUS TEMA BAWAH LAUT -> KUBAH MUTIARA BERKILAU
    if (themeId === "ocean") {
      const orbCls = isCompleted
        ? "bg-gradient-to-b from-teal-300 to-emerald-500 border-white text-white shadow-[0_0_16px_rgba(94,234,212,0.65)]"
        : isCurrent
          ? "bg-gradient-to-b from-yellow-200 to-amber-400 border-white text-amber-950 planet-glow-active"
          : isAccessible
            ? "bg-gradient-to-b from-cyan-300 to-sky-500 border-cyan-100 text-white shadow-md"
            : "bg-sky-900/75 border-cyan-400/35 text-cyan-200/70 opacity-75";

      return `
        <div class="relative w-[76px] h-[76px] sm:w-[86px] sm:h-[86px] rounded-full border-4 flex flex-col items-center justify-center ${orbCls}">
          <span class="pointer-events-none absolute top-1.5 left-3 w-4 h-2.5 rounded-full bg-white/45 -rotate-12"></span>
          <div class="flex items-center justify-center">${iconHtml}</div>
          <span class="text-[10px] font-black leading-none mt-0.5">HARI ${item.hari}</span>
          ${
            isCompleted
              ? `<span class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white text-emerald-600 border-2 border-emerald-500 text-xs font-black flex items-center justify-center shadow">✓</span>`
              : ""
          }
        </div>
      `;
    }

    // TEMA DINO & LANGIT
    const orbCls = isCompleted
      ? "bg-gradient-to-b from-emerald-400 to-emerald-600 border-white text-white shadow-lg"
      : isCurrent
        ? "bg-gradient-to-b from-amber-300 to-orange-500 border-white text-amber-950 day-pulse"
        : isAccessible
          ? themeId === "dino"
            ? "bg-gradient-to-b from-lime-400 to-emerald-500 border-white text-emerald-950 shadow-md"
            : "bg-gradient-to-b from-sky-300 to-sky-500 border-white text-white shadow-md"
          : "bg-white/75 border-slate-300 text-slate-400 opacity-80";

    return `
      <div class="relative w-[76px] h-[76px] sm:w-[86px] sm:h-[86px] rounded-full border-4 flex flex-col items-center justify-center ${orbCls}">
        <div class="flex items-center justify-center">${iconHtml}</div>
        <span class="text-[10px] font-black leading-none mt-0.5">HARI ${item.hari}</span>
        ${
          isCompleted
            ? `<span class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white text-emerald-600 border-2 border-emerald-500 text-xs font-black flex items-center justify-center shadow">✓</span>`
            : ""
        }
      </div>
    `;
  }

  // ============================================================
  // RENDER JALUR MELENGKUNG (SVG FLIGHT PATH + NODES)
  // ============================================================
  function renderPathMap(params) {
    const { worldDays, profile, nextIdx, totalDone, themeId, freeMode, emojiToVectorUrl, escapeHtml } = params;
    const cfg = THEME_MAP_CONFIG[themeId] || THEME_MAP_CONFIG.sky;

    const ROW_H = 132;
    const TOP_PAD = 92;
    const BOTTOM_PAD = 68;
    const count = worldDays.length;
    const totalH = TOP_PAD + Math.max(0, count - 1) * ROW_H + BOTTOM_PAD;

    // Posisi X bergantian kiri (22%) -> kanan (78%) agar judul muat lega di HP & PC
    const points = worldDays.map((_, i) => ({
      xPct: i % 2 === 0 ? 22 : 78,
      y: TOP_PAD + i * ROW_H
    }));

    // Gambar kurva S-Bezier penghubung antar planet/pos
    const segmentsSvg = points
      .slice(0, -1)
      .map((p1, i) => {
        const p2 = points[i + 1];
        const x1 = p1.xPct * 10;
        const x2 = p2.xPct * 10;
        const midY = (p1.y + p2.y) / 2;
        const d = `M ${x1} ${p1.y} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${p2.y}`;

        const dayObj = worldDays[i];
        const isDone = profile.completedDays.includes(dayObj.item.hari);
        const isCurrentFlight = dayObj.idx === nextIdx && !isDone;

        if (isDone) {
          return `
            <path d="${d}" fill="none" stroke="${cfg.pathDone}" stroke-width="8" stroke-linecap="round" opacity="0.28" vector-effect="non-scaling-stroke" />
            <path d="${d}" fill="none" stroke="${cfg.pathDone}" stroke-width="4.5" stroke-dasharray="10 8" stroke-linecap="round" class="map-flight-dash" vector-effect="non-scaling-stroke" />
          `;
        }
        if (isCurrentFlight) {
          return `
            <path d="${d}" fill="none" stroke="${cfg.pathActive}" stroke-width="9" stroke-linecap="round" opacity="0.22" vector-effect="non-scaling-stroke" />
            <path d="${d}" fill="none" stroke="${cfg.pathActive}" stroke-width="4.5" stroke-dasharray="10 9" stroke-linecap="round" class="map-flight-dash" vector-effect="non-scaling-stroke" />
          `;
        }
        return `
          <path d="${d}" fill="none" stroke="${cfg.pathLocked}" stroke-width="4" stroke-dasharray="6 10" stroke-linecap="round" vector-effect="non-scaling-stroke" />
        `;
      })
      .join("");

    // Render tiap planet + kartu judul + kendaraan anak di hari aktif
    const nodesHtml = worldDays
      .map(({ item, idx }, localPos) => {
        const pt = points[localPos];
        const isLeft = localPos % 2 === 0;
        const isCompleted = profile.completedDays.includes(item.hari);
        const isCurrent = idx === nextIdx && !isCompleted;
        const isAccessible = freeMode || isCompleted || idx <= totalDone;

        let cardCls = "";
        let starBadge = "";

        if (cfg.isDark) {
          if (isCompleted) {
            cardCls = "bg-emerald-500/20 border-emerald-400/75 text-white backdrop-blur-md";
            starBadge = `<span class="text-xs">⭐⭐⭐</span>`;
          } else if (isCurrent) {
            cardCls = "bg-amber-400/20 border-amber-300 text-white backdrop-blur-md shadow-[0_0_20px_rgba(250,204,21,0.28)]";
            starBadge = `<span class="bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full text-[10px] font-black">▶ TERBANG!</span>`;
          } else if (isAccessible) {
            cardCls = "bg-white/15 border-sky-300/60 text-white backdrop-blur-md";
            starBadge = `<span class="text-[10px] font-black text-sky-200">▶ Siap</span>`;
          } else {
            cardCls = "bg-slate-900/45 border-white/15 text-slate-300/80 backdrop-blur-sm";
            starBadge = `<span class="text-[10px] font-bold opacity-80">🔒 Terkunci</span>`;
          }
        } else {
          if (isCompleted) {
            cardCls = "bg-white/95 border-emerald-400 text-emerald-950 shadow-sm";
            starBadge = `<span class="text-xs">⭐⭐⭐</span>`;
          } else if (isCurrent) {
            cardCls = "bg-amber-50/95 border-amber-400 text-amber-950 shadow-md";
            starBadge = `<span class="bg-amber-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black">▶ MAIN!</span>`;
          } else if (isAccessible) {
            cardCls = "bg-white/95 border-sky-300 text-slate-800 shadow-sm";
            starBadge = `<span class="text-[10px] font-black text-sky-600">▶ Siap</span>`;
          } else {
            cardCls = "bg-white/75 border-slate-200 text-slate-400";
            starBadge = `<span class="text-[10px] font-bold">🔒 Terkunci</span>`;
          }
        }

        const orbHtml = renderNodeOrb(
          themeId,
          item,
          localPos,
          isCompleted,
          isCurrent,
          isAccessible,
          emojiToVectorUrl,
          escapeHtml
        );

        const vehicleHtml = isCurrent
          ? `
            <div class="absolute -top-14 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
              ${renderRiderVehicle(themeId, profile, emojiToVectorUrl, escapeHtml, isLeft)}
            </div>
          `
          : "";

        // Kartu judul diposisikan di sebelah kanan planet (jika planet di kiri), atau sebelah kiri planet (jika planet di kanan)
        const cardPosStyle = isLeft
          ? "left: calc(22% + 52px); right: 8px; max-width: 280px;"
          : "right: calc(22% + 52px); left: auto; max-width: 280px; width: calc(78% - 60px);";

        return `
          <!-- Planet / Node Bulat -->
          <div
            data-day-idx="${idx}"
            data-accessible="${isAccessible}"
            class="map-node-btn absolute z-20 -translate-x-1/2 -translate-y-1/2 ${
              isAccessible ? "cursor-pointer" : "cursor-not-allowed day-locked"
            }"
            style="left: ${pt.xPct}%; top: ${pt.y}px;"
          >
            ${vehicleHtml}
            ${orbHtml}
          </div>

          <!-- Papan Judul Misi -->
          <div
            data-day-idx="${idx}"
            data-accessible="${isAccessible}"
            class="map-node-btn absolute z-20 -translate-y-1/2 rounded-2xl border-2 px-3 py-2 sm:px-3.5 sm:py-2.5 text-left ${cardCls} ${
              isAccessible ? "cursor-pointer" : "cursor-not-allowed day-locked"
            }"
            style="top: ${pt.y}px; ${cardPosStyle}"
          >
            <div class="flex items-center justify-between gap-1.5 mb-0.5">
              <span class="text-[9px] sm:text-[10px] font-black uppercase opacity-75 truncate">
                ${escapeHtml(item.kategori)}
              </span>
              <span class="shrink-0">${starBadge}</span>
            </div>
            <h4 class="font-fredoka text-xs sm:text-sm font-bold leading-snug line-clamp-2">
              ${escapeHtml(item.judul)}
            </h4>
          </div>
        `;
      })
      .join("");

    return `
      <div class="relative w-full max-w-3xl mx-auto" style="height: ${totalH}px;">
        <svg
          class="absolute inset-0 w-full h-full pointer-events-none z-10"
          viewBox="0 0 1000 ${totalH}"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          ${segmentsSvg}
        </svg>
        ${nodesHtml}
      </div>
    `;
  }

  // ============================================================
  // RENDER MODE DAFTAR (GRID) YANG JUGA MENGIKUTI TEMA
  // ============================================================
  function renderGridMap(params) {
    const { worldDays, profile, nextIdx, totalDone, themeId, freeMode, renderIllustration, escapeHtml } = params;
    const cfg = THEME_MAP_CONFIG[themeId] || THEME_MAP_CONFIG.sky;

    const cardsHtml = worldDays
      .map(({ item, idx }) => {
        const isCompleted = profile.completedDays.includes(item.hari);
        const isCurrent = idx === nextIdx && !isCompleted;
        const isAccessible = freeMode || isCompleted || idx <= totalDone;

        let cardClass = "";
        let statusBadge = `<span class="text-xs">🔒</span>`;
        let pillClass = cfg.isDark ? "bg-white/15 text-slate-300" : "bg-slate-200 text-slate-500";

        if (isCompleted) {
          cardClass = cfg.isDark
            ? "bg-emerald-500/20 border-emerald-400 text-white cursor-pointer"
            : "bg-white border-emerald-400 text-emerald-950 cursor-pointer";
          statusBadge = `<span class="bg-emerald-500 text-white w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-black shadow-sm">✓</span>`;
          pillClass = "bg-emerald-500 text-white";
        } else if (isCurrent) {
          cardClass = cfg.isDark
            ? "bg-amber-400/25 border-amber-300 text-white cursor-pointer day-pulse"
            : "bg-gradient-to-b from-amber-50 to-yellow-100 border-amber-400 text-slate-900 cursor-pointer day-pulse";
          statusBadge = `<span class="bg-amber-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black">MAIN!</span>`;
          pillClass = "bg-amber-400 text-amber-950";
        } else if (isAccessible) {
          cardClass = cfg.isDark
            ? "bg-white/15 border-sky-300/70 text-white cursor-pointer"
            : "bg-white border-sky-300 text-slate-800 cursor-pointer";
          statusBadge = `<span class="text-sky-400 text-xs font-black">▶</span>`;
          pillClass = "bg-sky-500/80 text-white";
        } else {
          cardClass = cfg.isDark
            ? "bg-slate-900/45 border-white/15 text-slate-400 opacity-75 cursor-not-allowed day-locked"
            : "bg-white/75 border-slate-200 text-slate-400 opacity-65 cursor-not-allowed day-locked";
        }

        return `
          <div
            data-day-idx="${idx}"
            data-accessible="${isAccessible}"
            class="day-card border-[3px] p-3 rounded-3xl flex flex-col justify-between items-center text-center min-h-[155px] backdrop-blur-sm ${cardClass}"
          >
            <div class="flex justify-between items-center gap-1 w-full">
              <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${pillClass}">HARI ${item.hari}</span>
              ${statusBadge}
            </div>
            <div class="my-2 flex flex-col items-center gap-1.5">
              ${renderIllustration(item.icon, item.judul, "sm")}
              <h4 class="font-fredoka text-xs sm:text-[13px] line-clamp-2 font-semibold leading-snug">
                ${escapeHtml(item.judul)}
              </h4>
            </div>
            <div class="text-[10px] font-extrabold opacity-80">
              ${isCompleted ? "⭐⭐⭐ Tuntas" : escapeHtml(item.kategori)}
            </div>
          </div>
        `;
      })
      .join("");

    return `<div class="relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">${cardsHtml}</div>`;
  }

  // ============================================================
  // FUNGSI UTAMA: RENDER 1 SECTION DUNIA SESUAI TEMA AKTIF
  // ============================================================
  function renderWorldSection(params) {
    const { world, worldIndex, worldDays, profile, themeId, mapView, emojiToVectorUrl, escapeHtml } = params;
    const cfg = THEME_MAP_CONFIG[themeId] || THEME_MAP_CONFIG.sky;
    const doneInWorld = worldDays.filter(({ item }) => profile.completedDays.includes(item.hari)).length;

    const themeMeta = cfg.worldNames[worldIndex] || { prefix: "", icon: world.icon };
    const shortTopic = world.title.replace(/^(Pulau|Hutan|Taman|Istana)\s+/i, "");
    const displayTitle = `${themeMeta.prefix} ${shortTopic}`.trim();
    const headerIconUrl = emojiToVectorUrl(themeMeta.icon);

    const contentHtml = mapView === "path" ? renderPathMap(params) : renderGridMap(params);

    return `
      <section
        class="relative overflow-hidden rounded-[2rem] border-[3px] ${cfg.sectionBorder} p-4 sm:p-6 shadow-xl space-y-4"
        style="${cfg.sectionBg}"
      >
        ${renderMapScenery(themeId)}

        <!-- Header Dunia -->
        <div class="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-2xl bg-gradient-to-br ${world.headerBg} p-2 flex items-center justify-center shadow-lg border-2 border-white/60">
              <img src="${headerIconUrl}" alt="${escapeHtml(displayTitle)}" class="w-full h-full object-contain" onerror="this.replaceWith(document.createTextNode('${themeMeta.icon}'))" />
            </div>
            <div>
              <h3 class="font-fredoka text-base sm:text-lg font-bold leading-tight ${cfg.titleColor}">
                ${escapeHtml(displayTitle)}
              </h3>
              <p class="text-xs font-bold ${cfg.subtitleColor}">
                ${escapeHtml(world.subtitle)} • ${cfg.vehicleName}
              </p>
            </div>
          </div>

          <span class="text-xs font-black px-3 py-1 rounded-full shadow-sm ${cfg.badgeClass}">
            ${doneInWorld} / ${worldDays.length} Selesai
          </span>
        </div>

        <!-- Isi Peta Jalur / Daftar -->
        ${contentHtml}
      </section>
    `;
  }

  window.BoloWorldMap = {
    renderWorldSection
  };
})();