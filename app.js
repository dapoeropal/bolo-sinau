// ============================================================
// BOLO Sinau Moco Tulis - Tahap 4 Lengkap
// Fitur: 5 Profil, 4 Tema + Peta Planet/Jalur, Baki Pasir LED,
//        Suara AI/Rekam, Skor Baca AI, Toko & Stiker, Game Balon,
//        Streak & Peti Harta, Buku Cerita Kata Demi Kata & Rapor
// ============================================================

(function () {
  "use strict";

  const PROFILES_KEY = "bolo_profiles_v1";
  const ACTIVE_PROFILE_KEY = "bolo_active_profile_id";
  const GEMINI_KEY_STORAGE = "gemini_api_key";
  const SILENT_WAV =
    "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

  const AVATARS = ["🦁", "🐰", "🐼", "🦊", "🐱", "🦖", "🦄", "🐻", "🚀", "🦋"];

  const STICKER_POOL = [
    { id: "st_dino", name: "Dinosaurus", emoji: "🦖" },
    { id: "st_rocket", name: "Roket Luar Angkasa", emoji: "🚀" },
    { id: "st_unicorn", name: "Unicorn Ajaib", emoji: "🦄" },
    { id: "st_robot", name: "Robot Pintar", emoji: "🤖" },
    { id: "st_lion", name: "Singa Pemberani", emoji: "🦁" },
    { id: "st_cat", name: "Kucing Lucu", emoji: "🐱" },
    { id: "st_dolphin", name: "Lumba-Lumba", emoji: "🐬" },
    { id: "st_butterfly", name: "Kupu-Kupu", emoji: "🦋" },
    { id: "st_rainbow", name: "Pelangi Ceria", emoji: "🌈" },
    { id: "st_cake", name: "Kue Ulang Tahun", emoji: "🎂" },
    { id: "st_crown", name: "Mahkota Emas", emoji: "👑" },
    { id: "st_trophy", name: "Piala Juara", emoji: "🏆" }
  ];

  const TREASURE_CHESTS = [
    { days: 1, title: "Peti Perunggu", icon: "🥉", stars: 20, bonusSticker: false, rewardText: "+20 ⭐" },
    { days: 3, title: "Peti Perak", icon: "🥈", stars: 40, bonusSticker: true, rewardText: "+40 ⭐ & Stiker" },
    { days: 7, title: "Peti Emas", icon: "🥇", stars: 80, bonusSticker: true, rewardText: "+80 ⭐ & Stiker" }
  ];

  const THEMES = [
    {
      id: "sky",
      name: "Langit",
      icon: "☁️",
      pill: "bg-sky-100 border-sky-300 text-sky-800",
      hero: "from-emerald-500 via-teal-500 to-sky-500",
      decos: [
        { emoji: "✨", style: "top:12%;left:7%;animation-delay:0s;" },
        { emoji: "🎈", style: "top:26%;right:8%;animation-delay:1.1s;" },
        { emoji: "🌈", style: "bottom:16%;left:5%;animation-delay:2s;" },
        { emoji: "⭐", style: "bottom:12%;right:7%;animation-delay:0.6s;" }
      ]
    },
    {
      id: "space",
      name: "Angkasa",
      icon: "🚀",
      pill: "bg-indigo-100 border-indigo-300 text-indigo-900",
      hero: "from-indigo-600 via-violet-600 to-fuchsia-600",
      decos: [
        { emoji: "🪐", style: "top:14%;left:6%;animation-delay:0.3s;font-size:2rem;" },
        { emoji: "🚀", style: "top:28%;right:7%;animation-delay:1.2s;font-size:1.9rem;" },
        { emoji: "🌙", style: "bottom:20%;left:8%;animation-delay:1.8s;font-size:1.8rem;" },
        { emoji: "✨", style: "top:52%;right:10%;animation-delay:0.5s;font-size:1.5rem;" },
        { emoji: "⭐", style: "bottom:11%;right:14%;animation-delay:2.2s;font-size:1.6rem;" }
      ]
    },
    {
      id: "dino",
      name: "Hutan Dino",
      icon: "🦕",
      pill: "bg-emerald-100 border-emerald-300 text-emerald-900",
      hero: "from-emerald-600 via-green-500 to-lime-500",
      decos: [
        { emoji: "🌿", style: "top:13%;left:6%;animation-delay:0.2s;font-size:2rem;" },
        { emoji: "🦕", style: "top:25%;right:7%;animation-delay:1.4s;font-size:2rem;" },
        { emoji: "🌴", style: "bottom:15%;left:5%;animation-delay:0.8s;font-size:2.1rem;" },
        { emoji: "🦋", style: "bottom:18%;right:9%;animation-delay:1.9s;font-size:1.6rem;" }
      ]
    },
    {
      id: "ocean",
      name: "Bawah Laut",
      icon: "🐠",
      pill: "bg-cyan-100 border-cyan-300 text-cyan-900",
      hero: "from-cyan-500 via-sky-500 to-blue-600",
      decos: [
        { emoji: "🐠", style: "top:15%;left:7%;animation-delay:0.4s;font-size:1.9rem;" },
        { emoji: "🐙", style: "top:30%;right:7%;animation-delay:1.3s;font-size:1.9rem;" },
        { emoji: "🐳", style: "bottom:14%;left:6%;animation-delay:2.1s;font-size:2rem;" },
        { emoji: "🐚", style: "bottom:12%;right:8%;animation-delay:0.9s;font-size:1.7rem;" }
      ]
    }
  ];

  const VOICES = [
    { id: "local", name: "📱 Suara HP (Gratis)" },
    { id: "custom", name: "🎤 Suara Sendiri (Rekam)" },
    { id: "Kore", name: "👧 Kakak Ceria (AI)" },
    { id: "Puck", name: "🤖 Robot Pintar (AI)" },
    { id: "Leda", name: "📖 Bunda Pendongeng (AI)" },
    { id: "Orus", name: "🤠 Kakak Petualang (AI)" },
    { id: "Zephyr", name: "🧙‍♂️ Kakek Bijak (AI)" },
    { id: "Aoede", name: "🧚‍♀️ Ibu Peri (AI)" },
    { id: "Fenrir", name: "🐻 Paman Beruang (AI)" },
    { id: "Charon", name: "🦸‍♂️ Ksatria (AI)" }
  ];

  const SLOT_THEMES = [
    { ring: "border-emerald-300", softBg: "from-emerald-50 to-teal-50", badge: "bg-emerald-100 text-emerald-700", btn: "btn-3d-emerald" },
    { ring: "border-sky-300", softBg: "from-sky-50 to-blue-50", badge: "bg-sky-100 text-sky-700", btn: "btn-3d-sky" },
    { ring: "border-violet-300", softBg: "from-violet-50 to-purple-50", badge: "bg-violet-100 text-violet-700", btn: "btn-3d-violet" },
    { ring: "border-rose-300", softBg: "from-rose-50 to-pink-50", badge: "bg-rose-100 text-rose-700", btn: "btn-3d-amber" },
    { ring: "border-amber-300", softBg: "from-amber-50 to-yellow-50", badge: "bg-amber-100 text-amber-800", btn: "btn-3d-amber" }
  ];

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
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  };

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // ============================================================
  // HELPER TANGGAL LOKAL, STREAK HARIAN & PETI HARTA KARUN
  // ============================================================
  function getLocalDateStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getEffectiveStreak(profile) {
    if (!profile || !profile.lastActiveDate) return 0;
    const today = getLocalDateStr(0);
    const yesterday = getLocalDateStr(-1);
    if (profile.lastActiveDate === today || profile.lastActiveDate === yesterday) {
      return Number(profile.streakCount) || 0;
    }
    return 0;
  }

  function recordDailyActivity() {
    const profile = getActiveProfile();
    if (!profile) return;
    const today = getLocalDateStr(0);
    const yesterday = getLocalDateStr(-1);

    if (profile.lastActiveDate === today) return;

    if (profile.lastActiveDate === yesterday) {
      profile.streakCount = (Number(profile.streakCount) || 0) + 1;
    } else {
      profile.streakCount = 1;
    }
    profile.lastActiveDate = today;
    saveProfiles();
  }

  function claimTreasureChest(daysTarget, clickEvent) {
    const profile = getActiveProfile();
    if (!profile) return;
    if (window.BoloShop) window.BoloShop.normalizeProfileRewards(profile);
    if (!Array.isArray(profile.claimedChests)) profile.claimedChests = [];

    const chest = TREASURE_CHESTS.find((c) => c.days === daysTarget);
    if (!chest) return;

    const currentStreak = getEffectiveStreak(profile);
    if (profile.claimedChests.includes(daysTarget)) {
      playSfx("pop");
      showToast(`✅ ${chest.title} sudah pernah dibuka!`);
      return;
    }

    if (currentStreak < daysTarget) {
      playSfx("wrong");
      const kurang = daysTarget - currentStreak;
      showToast(`🔥 Belajar ${kurang} hari lagi berturut-turut untuk membuka ${chest.title}!`);
      return;
    }

    profile.claimedChests.push(daysTarget);
    profile.starCount += chest.stars;

    let giftedSticker = null;
    let extraStars = 0;
    if (chest.bonusSticker) {
      const locked = STICKER_POOL.filter((s) => !profile.stickers.includes(s.id));
      if (locked.length > 0) {
        giftedSticker = locked[Math.floor(Math.random() * locked.length)];
        profile.stickers.push(giftedSticker.id);
      } else {
        extraStars = 25;
        profile.starCount += extraStars;
      }
    }

    saveProfiles();
    playSfx("fanfare");
    spawnStarBurst(clickEvent?.clientX || null, clickEvent?.clientY || null, 22);

    state.chestRewardModal = {
      chest,
      giftedSticker,
      totalStars: chest.stars + extraStars
    };
    render();

    const stickerVoice = giftedSticker ? ` dan stiker gratis ${giftedSticker.name}` : "";
    speakText(
      `Hore ${profile.name}! Kamu membuka ${chest.title} dan mendapat ${chest.stars + extraStars} bintang${stickerVoice}!`,
      { allowFallback: true }
    );
  }

  // ============================================================
  // HELPER TEMA DUNIA & EFEK LEDAKAN BINTANG
  // ============================================================
  function getThemeObj() {
    return THEMES.find((t) => t.id === state.theme) || THEMES[0];
  }

  function applyThemeToDocument() {
    const themeObj = getThemeObj();
    document.body.setAttribute("data-theme", themeObj.id);

    let layer = document.getElementById("bolo-theme-deco-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "bolo-theme-deco-layer";
      layer.className = "no-print fixed inset-0 pointer-events-none overflow-hidden z-0";
      layer.setAttribute("aria-hidden", "true");
      document.body.insertBefore(layer, document.body.firstChild);
    }

    const bubblesHtml =
      themeObj.id === "ocean"
        ? [12, 32, 54, 76, 89]
            .map(
              (left, i) =>
                `<span class="bubble-rise" style="left:${left}%;width:${16 + (i % 3) * 10}px;height:${
                  16 + (i % 3) * 10
                }px;animation-delay:${i * 1.7}s;animation-duration:${7 + (i % 3) * 2}s;"></span>`
            )
            .join("")
        : "";

    const decosHtml = themeObj.decos
      .map((d) => `<span class="theme-deco-item" style="${d.style}">${d.emoji}</span>`)
      .join("");

    layer.innerHTML = bubblesHtml + decosHtml;
  }

  function spawnStarBurst(originX = null, originY = null, count = 12) {
    const cx = originX ?? window.innerWidth / 2;
    const cy = originY ?? window.innerHeight * 0.42;
    const icons = ["⭐", "✨", "🌟", "💫", "🎉"];

    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "star-burst-particle";
      el.textContent = icons[i % icons.length];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 65 + Math.random() * 95;
      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      el.style.setProperty("--tx", `${Math.round(Math.cos(angle) * dist)}px`);
      el.style.setProperty("--ty", `${Math.round(Math.sin(angle) * dist - 20)}px`);
      el.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 320)}deg`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }

    const starBadge = document.getElementById("header-star-badge");
    if (starBadge) {
      starBadge.classList.remove("star-badge-pop");
      void starBadge.offsetWidth;
      starBadge.classList.add("star-badge-pop");
    }
  }

  // ============================================================
  // HELPER ILUSTRASI VEKTOR KARTUN HD
  // ============================================================
  function emojiToVectorUrl(emoji) {
    if (!emoji) return "";
    const str = String(emoji).trim();
    const hasZwj = str.indexOf("\u200d") !== -1;
    const codePoints = [];
    for (const ch of str) {
      const cp = ch.codePointAt(0);
      if (!hasZwj && cp === 0xfe0f) continue;
      codePoints.push(cp.toString(16));
    }
    if (!codePoints.length) return "";
    return `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codePoints.join("-")}.svg`;
  }

  function renderIllustration(emoji, alt = "Ilustrasi", size = "lg") {
    const url = emojiToVectorUrl(emoji);
    const presets = {
      xl: {
        box: "w-36 h-36 sm:w-44 sm:h-44 rounded-[2.2rem] border-4 border-white shadow-xl bg-gradient-to-br from-sky-100 via-white to-amber-100 p-4",
        img: "w-full h-full object-contain drop-shadow-md",
        fallback: "text-7xl sm:text-8xl"
      },
      lg: {
        box: "w-28 h-28 sm:w-36 sm:h-36 rounded-[1.8rem] border-4 border-white shadow-lg bg-gradient-to-br from-emerald-50 via-white to-amber-100 p-3.5",
        img: "w-full h-full object-contain drop-shadow-md",
        fallback: "text-6xl sm:text-7xl"
      },
      md: {
        box: "w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-[3px] border-white shadow-md bg-gradient-to-br from-amber-50 to-sky-50 p-2",
        img: "w-full h-full object-contain drop-shadow-sm",
        fallback: "text-4xl"
      },
      sm: {
        box: "w-12 h-12 rounded-2xl border-2 border-white shadow-sm bg-white/95 p-1.5",
        img: "w-full h-full object-contain",
        fallback: "text-2xl"
      }
    };

    const p = presets[size] || presets.lg;

    return `
      <div class="inline-flex items-center justify-center shrink-0 relative ${p.box}">
        ${
          url
            ? `<img src="${url}" alt="${escapeHtml(alt)}" loading="lazy" class="${p.img}" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';" />`
            : ""
        }
        <span style="${url ? "display:none;" : "display:flex;"}" class="items-center justify-center ${p.fallback} leading-none select-none">
          ${emoji}
        </span>
      </div>
    `;
  }

  // ============================================================
  // KODE WARNA KARTU HURUF (VOKAL BIRU, KONSONAN MERAH)
  // ============================================================
  function isVowelSound(str) {
    const clean = String(str || "").trim().toLowerCase();
    return ["a", "i", "u", "e", "o"].includes(clean);
  }

  function getCardColorStyle(text) {
    const clean = String(text || "").trim();
    if (isVowelSound(clean)) {
      return {
        label: "Huruf Vokal",
        card: "from-sky-50 to-blue-100 border-sky-400",
        text: "text-blue-600",
        subText: "text-blue-600/45",
        block: "bg-sky-100 border-sky-500 text-blue-700"
      };
    }
    if (clean.length <= 2 && /^[a-z]+$/i.test(clean)) {
      return {
        label: "Huruf Konsonan",
        card: "from-rose-50 to-red-100 border-rose-400",
        text: "text-rose-600",
        subText: "text-rose-600/45",
        block: "bg-rose-100 border-rose-500 text-rose-700"
      };
    }
    return {
      label: "Kata Bacaan",
      card: "from-amber-50 to-yellow-100 border-amber-400",
      text: "text-orange-500",
      subText: "text-amber-700/45",
      block: "bg-amber-100 border-amber-400 text-amber-950"
    };
  }

  // ============================================================
  // HELPER AUDIO PCM KE WAV (UNTUK GEMINI AI TTS)
  // ============================================================
  function base64ToArrayBuffer(base64) {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function pcmToWav(pcmData, sampleRate) {
    const dataSize = pcmData.byteLength;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);
    const writeString = (v, offset, str) => {
      for (let i = 0; i < str.length; i++) v.setUint8(offset + i, str.charCodeAt(i));
    };

    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(view, 8, "WAVE");
    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, "data");
    view.setUint32(40, dataSize, true);

    new Uint8Array(buffer, 44).set(new Uint8Array(pcmData));
    return buffer;
  }

  function getVoicePromptPrefix(voiceId) {
    switch (voiceId) {
      case "Fenrir": return "Bacakan dengan suara paman beruang yang ramah, hangat, dan lucu untuk anak: ";
      case "Puck": return "Bacakan dengan suara robot pintar yang ceria dan seru untuk anak: ";
      case "Kore": return "Bacakan dengan suara kakak perempuan yang ceria, lembut, dan semangat untuk anak: ";
      case "Aoede": return "Bacakan dengan suara ibu peri yang lembut dan ajaib untuk anak: ";
      case "Leda": return "Bacakan dengan intonasi bunda pendongeng yang ramah dan menyenangkan: ";
      case "Orus": return "Bacakan dengan suara kakak petualang yang enerjik dan ramah anak: ";
      case "Zephyr": return "Bacakan dengan suara kakek bijak yang sabar dan hangat: ";
      case "Charon": return "Bacakan dengan suara ksatria yang gagah namun ramah untuk anak: ";
      default: return "Bacakan dengan suara ramah dan jelas untuk anak belajar membaca: ";
    }
  }

  // ============================================================
  // MANAJEMEN 5 PROFIL ANAK
  // ============================================================
  function createEmptySlot(slotNumber) {
    return {
      id: slotNumber,
      isFilled: false,
      name: "",
      parentName: "",
      avatar: AVATARS[(slotNumber - 1) % AVATARS.length],
      currentDayIndex: 0,
      completedDays: [],
      starCount: 0,
      ownedItems: window.BoloShop ? window.BoloShop.getDefaultOwned() : ["hat_default", "eyes_none", "outfit_none"],
      equippedGear: window.BoloShop ? window.BoloShop.getDefaultGear() : { hat: "hat_default", eyes: "eyes_none", outfit: "outfit_none" },
      stickers: [],
      streakCount: 0,
      lastActiveDate: "",
      claimedChests: [],
      balloonGamesWon: 0
    };
  }

  function loadInitialProfiles() {
    const saved = storage.get(PROFILES_KEY, null);
    if (Array.isArray(saved) && saved.length === 5) {
      return saved.map((p, i) => {
        const merged = {
          ...createEmptySlot(i + 1),
          ...p,
          id: i + 1,
          completedDays: Array.isArray(p.completedDays) ? p.completedDays : [],
          claimedChests: Array.isArray(p.claimedChests) ? p.claimedChests : [],
          starCount: Number(p.starCount) || 0,
          currentDayIndex: Number(p.currentDayIndex) || 0,
          streakCount: Number(p.streakCount) || 0,
          balloonGamesWon: Number(p.balloonGamesWon) || 0
        };
        if (window.BoloShop) window.BoloShop.normalizeProfileRewards(merged);
        return merged;
      });
    }

    const slots = [1, 2, 3, 4, 5].map(createEmptySlot);
    const oldDays = storage.get("bolo_completed_days", []);
    const oldStars = storage.get("bolo_stars", 0);
    const oldName = storage.get("bolo_student_name", "");
    const oldDayIdx = storage.get("bolo_current_day", 0);

    if ((Array.isArray(oldDays) && oldDays.length > 0) || oldStars > 0 || (oldName && oldName !== "Bolo Hebat")) {
      slots[0] = {
        ...slots[0],
        isFilled: true,
        name: oldName || "Bolo Hebat",
        parentName: "",
        currentDayIndex: Number(oldDayIdx) || 0,
        completedDays: Array.isArray(oldDays) ? oldDays : [],
        starCount: Number(oldStars) || 0
      };
    }

    storage.set(PROFILES_KEY, slots);
    return slots;
  }

  // ============================================================
  // SOUND EFFECTS ENGINE (WEB AUDIO API)
  // ============================================================
  let audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSfx(type) {
    if (!state.sfxEnabled) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      const playTone = (freq, start, dur, wave = "sine", vol = 0.12) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(vol, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur);
      };

      if (type === "pop") {
        playTone(520, now, 0.08, "triangle", 0.14);
        playTone(760, now + 0.04, 0.07, "sine", 0.1);
      } else if (type === "correct") {
        playTone(523.25, now, 0.14, "triangle", 0.16);
        playTone(659.25, now + 0.1, 0.14, "triangle", 0.16);
        playTone(783.99, now + 0.2, 0.24, "triangle", 0.18);
      } else if (type === "wrong") {
        playTone(260, now, 0.14, "sawtooth", 0.07);
        playTone(200, now + 0.12, 0.18, "sawtooth", 0.07);
      } else if (type === "fanfare") {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => playTone(n, now + i * 0.11, 0.28, "triangle", 0.16));
      }
    } catch {}
  }

  // ============================================================
  // DATA DUNIA PETUALANGAN (4 MINGGU)
  // ============================================================
  const WORLDS = [
    {
      title: "Pulau Vokal & Suku Kata Awal",
      subtitle: "Minggu 1 • Hari 1–7",
      icon: "🏝️",
      start: 1,
      end: 7,
      headerBg: "from-emerald-400 to-teal-500",
      badgeBg: "bg-emerald-600 text-white"
    },
    {
      title: "Hutan Suku Kata Seru",
      subtitle: "Minggu 2 • Hari 8–14",
      icon: "🌳",
      start: 8,
      end: 14,
      headerBg: "from-sky-400 to-blue-500",
      badgeBg: "bg-sky-600 text-white"
    },
    {
      title: "Taman Rangkai Kalimat",
      subtitle: "Minggu 3 • Hari 15–21",
      icon: "🎈",
      start: 15,
      end: 21,
      headerBg: "from-violet-400 to-purple-500",
      badgeBg: "bg-violet-600 text-white"
    },
    {
      title: "Istana Cerita & Wisuda",
      subtitle: "Minggu 4 • Hari 22–30",
      icon: "🚀",
      start: 22,
      end: 30,
      headerBg: "from-amber-400 to-orange-500",
      badgeBg: "bg-orange-500 text-white"
    }
  ];

  // ============================================================
  // STATE UTAMA APLIKASI
  // ============================================================
  const initialProfiles = loadInitialProfiles();
  const savedActiveId = storage.get(ACTIVE_PROFILE_KEY, null);
  const validSavedActive = initialProfiles.some((p) => p.id === savedActiveId && p.isFilled)
    ? savedActiveId
    : null;

  const state = {
    profiles: initialProfiles,
    activeProfileId: validSavedActive,
    apiKey: storage.getRaw(GEMINI_KEY_STORAGE, ""),
    voice: storage.get("bolo_voice", "local"),
    theme: storage.get("bolo_theme", "sky"),
    mapView: storage.get("bolo_map_view", "path"),
    homeTab: storage.get("bolo_home_tab", "belajar"), // "belajar" | "latihan" | "ujian"
    parentLockEnabled: storage.get("bolo_parent_lock", false),
    isSpeaking: false,
    isTtsLoading: false,
    freeMode: storage.get("bolo_free_mode", false),
    sfxEnabled: storage.get("bolo_sfx", true),
    boardMode: storage.get("bolo_board_mode", "sand"),
    ledGuideEnabled: storage.get("bolo_led_guide", true),
    screen: "profiles",
    currentActivityIndex: 0,
    mascotMood: "idle",
    mascotLine: "Halo Bolo! Ayo belajar membaca dan menulis bareng aku!",
    wrongOptions: [],
    quizSolved: false,
    lastWrongIdx: null,
    penColor: "#2563eb",
    toastMessage: "",
    blendedRevealed: false,
    lastEarnedBonus: 50,
    showParentTips: false,
    editingSlotId: null,
    formName: "",
    formParentName: "",
    formAvatar: "🦁",
    openHomeAfterSave: false,
    isParentModalOpen: false,
    parentGateChallenge: null,
    chestRewardModal: null
  };

  window.BoloSyncApiKey = (newKey) => {
    state.apiKey = newKey || "";
    render();
  };

  let toastTimer = null;
  let writingBoardCtrl = null;
  let blendingTimers = [];
  let ttsAbortController = null;
  let activeLocalUtterance = null;
  const audioCache = {};
  const audioPlayer = new Audio();

  audioPlayer.addEventListener("ended", () => {
    state.isSpeaking = false;
    updateVoiceControlsUI();
  });
  audioPlayer.addEventListener("error", () => {
    state.isSpeaking = false;
    updateVoiceControlsUI();
  });

  // ============================================================
  // ENGINE SUARA (ANDROID CHROME SAFE)
  // ============================================================
  function clearBlendingTimers() {
    blendingTimers.forEach((id) => clearTimeout(id));
    blendingTimers = [];
  }

  function unlockAudioPlayerSync() {
    try {
      audioPlayer.src = SILENT_WAV;
      const p = audioPlayer.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          audioPlayer.pause();
          audioPlayer.currentTime = 0;
        }).catch(() => {});
      }
    } catch {}
  }

  function updateVoiceControlsUI() {
    const playBtn = document.getElementById("btn-voice-bar-play");
    if (playBtn) {
      if (state.isSpeaking) {
        playBtn.className = "btn-3d bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer animate-pulse shrink-0";
        playBtn.innerHTML = `<i class="fa-solid fa-stop-circle"></i> Berhenti`;
      } else if (state.isTtsLoading) {
        playBtn.className = "btn-3d bg-sky-500 text-white px-4 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 opacity-75 shrink-0";
        playBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Memuat...`;
      } else {
        playBtn.className = "btn-3d btn-3d-emerald px-4 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0";
        playBtn.innerHTML = `<i class="fa-solid fa-volume-high"></i> Dengarkan`;
      }
    }

    const exBtn = document.getElementById("rc-btn-example");
    if (exBtn) {
      if (state.isTtsLoading) {
        exBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Memuat Suara...`;
      } else if (state.isSpeaking) {
        exBtn.innerHTML = `🔊 Sedang Membaca...`;
      } else {
        exBtn.innerHTML = `🔊 Dengarkan Contoh`;
      }
    }

    const mascotAvatar = document.getElementById("mission-mascot-avatar");
    if (mascotAvatar) {
      mascotAvatar.innerHTML = getMascotSVG(state.mascotMood, state.isSpeaking);
    }
  }

  function stopSpeech() {
    clearBlendingTimers();
    if (ttsAbortController) {
      ttsAbortController.abort();
      ttsAbortController = null;
    }
    try {
      audioPlayer.pause();
      audioPlayer.currentTime = 0;
    } catch {}
    if ("speechSynthesis" in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {}
    }
    activeLocalUtterance = null;
    state.isSpeaking = false;
    state.isTtsLoading = false;
    updateVoiceControlsUI();
  }

  function speakLocal(text, rate = 0.88) {
    if (!text) return;
    if (!("speechSynthesis" in window)) {
      showToast("⚠️ Browser HP ini tidak mendukung suara teks otomatis.");
      return;
    }

    const doSpeak = () => {
      try {
        window.speechSynthesis.resume();
        const utterance = new SpeechSynthesisUtterance(String(text));
        utterance.lang = "id-ID";
        utterance.rate = rate;
        utterance.pitch = 1.05;
        utterance.volume = 1;

        const voices = window.speechSynthesis.getVoices() || [];
        const bestIdVoice =
          voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("id") && /google/i.test(v.name)) ||
          voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("id"));
        if (bestIdVoice) utterance.voice = bestIdVoice;

        activeLocalUtterance = utterance;
        state.isSpeaking = true;
        updateVoiceControlsUI();

        utterance.onend = () => {
          activeLocalUtterance = null;
          state.isSpeaking = false;
          updateVoiceControlsUI();
        };
        utterance.onerror = () => {
          activeLocalUtterance = null;
          state.isSpeaking = false;
          updateVoiceControlsUI();
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        state.isSpeaking = false;
        updateVoiceControlsUI();
      }
    };

    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        setTimeout(doSpeak, 75);
      } else {
        doSpeak();
      }
    } catch {
      doSpeak();
    }
  }

  async function fetchGeminiAudio(textToRead, voiceId, signal) {
    const key = state.apiKey.trim();
    const payload = {
      contents: [{ parts: [{ text: `${getVoicePromptPrefix(voiceId)}${textToRead}` }] }],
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
      body: JSON.stringify(payload),
      signal
    });

    if (!res.ok) {
      if (res.status === 429) throw new Error("429");
      url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal
      });
      if (!res.ok) {
        if (res.status === 429) throw new Error("429");
        throw new Error("Gagal memuat suara AI.");
      }
    }

    const data = await res.json();
    const audioData = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!audioData || !audioData.data) throw new Error("Data suara kosong.");

    const sampleRateMatch = audioData.mimeType?.match(/rate=(\d+)/);
    const sampleRate = sampleRateMatch ? parseInt(sampleRateMatch[1], 10) : 24000;
    const pcmBuffer = base64ToArrayBuffer(audioData.data);
    const wavBuffer = pcmToWav(pcmBuffer, sampleRate);
    const blob = new Blob([wavBuffer], { type: "audio/wav" });
    return URL.createObjectURL(blob);
  }

  async function speakText(text, options = {}) {
    const { rate = 0.88, forceLocal = false, silentIfMissing = false, allowFallback = false } = options;
    if (!text) return;

    stopSpeech();

    if (forceLocal || state.voice === "local") {
      speakLocal(text, rate);
      return;
    }

    const strictMode = allowFallback ? false : (window.BoloVoiceManager?.isStrictAiMode?.() ?? true);
    const cacheKey = `${state.voice}::${text}`;

    if (audioCache[cacheKey]) {
      audioPlayer.src = audioCache[cacheKey];
      state.isSpeaking = true;
      updateVoiceControlsUI();
      audioPlayer.play().catch(() => {
        state.isSpeaking = false;
        updateVoiceControlsUI();
        if (!strictMode) speakLocal(text, rate);
      });
      return;
    }

    unlockAudioPlayerSync();

    if (state.voice === "custom") {
      if (window.BoloVoiceManager) {
        const customUrl = await window.BoloVoiceManager.getAudioUrl("custom", text);
        if (customUrl) {
          audioCache[cacheKey] = customUrl;
          audioPlayer.src = customUrl;
          state.isSpeaking = true;
          updateVoiceControlsUI();
          audioPlayer.play().catch(() => {
            state.isSpeaking = false;
            updateVoiceControlsUI();
            if (!strictMode) speakLocal(text, rate);
          });
          return;
        }
      }
      if (strictMode) {
        if (!silentIfMissing) {
          showToast("🎤 Kalimat ini belum direkam. Ketuk ⚙️ Ortu → Atur Suara untuk merekam!");
        }
      } else {
        speakLocal(text, rate);
      }
      return;
    }

    if (window.BoloVoiceManager) {
      const offlineUrl = await window.BoloVoiceManager.getAudioUrl(state.voice, text);
      if (offlineUrl) {
        audioCache[cacheKey] = offlineUrl;
        audioPlayer.src = offlineUrl;
        state.isSpeaking = true;
        updateVoiceControlsUI();
        audioPlayer.play().catch(() => {
          state.isSpeaking = false;
          updateVoiceControlsUI();
          if (!strictMode) speakLocal(text, rate);
        });
        return;
      }
    }

    if (!state.apiKey.trim()) {
      if (strictMode) {
        if (!silentIfMissing) showToast("🔑 Isi API Key & unduh Suara AI dulu di ⚙️ Menu Orang Tua.");
      } else {
        speakLocal(text, rate);
      }
      return;
    }

    state.isTtsLoading = true;
    updateVoiceControlsUI();
    ttsAbortController = new AbortController();
    const currentSignal = ttsAbortController.signal;
    const timeoutId = setTimeout(() => {
      if (ttsAbortController) ttsAbortController.abort();
    }, 8000);

    try {
      const audioUrl = await fetchGeminiAudio(text, state.voice, currentSignal);
      clearTimeout(timeoutId);
      if (currentSignal.aborted) return;

      audioCache[cacheKey] = audioUrl;
      if (window.BoloVoiceManager) {
        fetch(audioUrl)
          .then((r) => r.blob())
          .then((b) => window.BoloVoiceManager.saveBlob(state.voice, text, b))
          .catch(() => {});
      }

      state.isTtsLoading = false;
      state.isSpeaking = true;
      updateVoiceControlsUI();
      audioPlayer.src = audioUrl;
      audioPlayer.play().catch(() => {
        state.isSpeaking = false;
        updateVoiceControlsUI();
        if (!strictMode) speakLocal(text, rate);
      });
    } catch (err) {
      clearTimeout(timeoutId);
      state.isTtsLoading = false;
      updateVoiceControlsUI();
      if (err.name === "AbortError" && !allowFallback) return;
      if (strictMode) {
        if (!silentIfMissing) {
          showToast("⚠️ Suara AI belum diunduh / kuota penuh. Unduh dulu di ⚙️ Menu Orang Tua.");
        }
      } else {
        if (err.message && err.message.includes("429") && !allowFallback) {
          showToast("⚠️ Kuota suara AI penuh. Dialihkan ke Suara HP.");
        }
        speakLocal(text, rate);
      }
    }
  }

  window.BoloSpeakText = (text, opts = {}) => speakText(text, opts);
  window.BoloStopSpeech = stopSpeech;

  // ============================================================
  // HELPER PROFIL AKTIF & FITUR TAMBAHAN
  // ============================================================
  function saveProfiles() {
    storage.set(PROFILES_KEY, state.profiles);
  }

  function getActiveProfile() {
    if (!state.activeProfileId) return null;
    return state.profiles.find((p) => p.id === state.activeProfileId) || null;
  }

  function updateActiveProfile(mutator) {
    const profile = getActiveProfile();
    if (!profile) return;
    mutator(profile);
    saveProfiles();
  }

  function openRewardShop() {
    const profile = getActiveProfile();
    if (!profile || !window.BoloShop) return;
    stopSpeech();
    playSfx("pop");
    window.BoloShop.openModal({
      profile,
      onUpdateProfile() {
        saveProfiles();
        render();
      },
      onSfx: playSfx,
      onStarBurst: spawnStarBurst,
      onSpeak: speakText,
      getMascotPreviewHtml(gear) {
        return getMascotSVG("happy", false, gear);
      }
    });
  }

  function openBalloonGame() {
    const profile = getActiveProfile();
    if (!profile || !window.BoloBalloonGame) return;
    stopSpeech();
    playSfx("pop");
    window.BoloBalloonGame.openModal({
      studentName: profile.name || "Bolo",
      onSfx: playSfx,
      onStarBurst: spawnStarBurst,
      onSpeak: speakText,
      onStopSpeech: stopSpeech,
      onComplete({ stars }) {
        updateActiveProfile((p) => {
          p.starCount += stars;
          p.balloonGamesWon = (Number(p.balloonGamesWon) || 0) + 1;
        });
        recordDailyActivity();
        render();
        showToast(`🎈 Yeay ${profile.name}! +${stars} Bintang dari Game Balon!`);
      }
    });
  }

  function openStoryAndReport(initialTab = "story") {
    const profile = getActiveProfile();
    if (!profile || !window.BoloStoryReport) return;
    stopSpeech();
    playSfx("pop");
    window.BoloStoryReport.openModal({
      profile,
      initialTab,
      onSfx: playSfx,
      onSpeak: speakText,
      onStopSpeech: stopSpeech,
      onAwardStars(bonus, score) {
        updateActiveProfile((p) => {
          p.starCount += bonus;
        });
        recordDailyActivity();
        playSfx("correct");
        spawnStarBurst(null, null, 14);
        showToast(`📖 Hebat ${profile.name}! Skor baca ${score} (+${bonus} Bintang!)`);
        render();
      }
    });
  }

  function awardReadingStars(bonus, score) {
    const profile = getActiveProfile();
    if (!profile) return;
    updateActiveProfile((p) => {
      p.starCount += bonus;
    });
    recordDailyActivity();
    playSfx("correct");
    spawnStarBurst(null, null, 14);
    showToast(`🌟 Hebat ${profile.name}! Skor baca ${score} (+${bonus} Bintang!)`);
    render();
  }

  function selectProfile(id) {
    const profile = state.profiles.find((p) => p.id === id && p.isFilled);
    if (!profile) return;
    stopSpeech();
    playSfx("pop");
    state.activeProfileId = id;
    storage.set(ACTIVE_PROFILE_KEY, id);
    state.screen = "home";
    state.mascotMood = "happy";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    speakText(`Halo ${profile.name}! Selamat datang di Bolo Sinau! Ayo kita belajar membaca bersama!`, {
      silentIfMissing: true,
      allowFallback: state.voice === "local"
    });
  }

  function openProfileModal(slotId, enterHomeAfter = false) {
    const slot = state.profiles.find((p) => p.id === slotId);
    if (!slot) return;
    playSfx("pop");
    state.editingSlotId = slotId;
    state.formName = slot.isFilled ? slot.name : "";
    state.formParentName = slot.isFilled ? slot.parentName : "";
    state.formAvatar = slot.avatar || AVATARS[(slotId - 1) % AVATARS.length];
    state.openHomeAfterSave = enterHomeAfter;
    render();
    const nameInput = document.getElementById("modal-child-name");
    if (nameInput) nameInput.focus();
  }

  function closeProfileModal() {
    playSfx("pop");
    state.editingSlotId = null;
    render();
  }

  function saveProfileModal(e) {
    if (e) e.preventDefault();
    const slot = state.profiles.find((p) => p.id === state.editingSlotId);
    if (!slot) return;

    const cleanName = state.formName.trim();
    const cleanParent = state.formParentName.trim();

    if (!cleanName) {
      playSfx("wrong");
      showToast("✏️ Isi Nama Anak dulu ya Bolo!");
      const nameInput = document.getElementById("modal-child-name");
      if (nameInput) nameInput.focus();
      return;
    }

    const wasEmpty = !slot.isFilled;
    slot.isFilled = true;
    slot.name = cleanName;
    slot.parentName = cleanParent;
    slot.avatar = state.formAvatar;
    if (window.BoloShop) window.BoloShop.normalizeProfileRewards(slot);
    saveProfiles();

    const shouldEnterHome = state.openHomeAfterSave || wasEmpty;
    const savedId = slot.id;
    state.editingSlotId = null;
    playSfx("correct");

    if (shouldEnterHome) {
      state.activeProfileId = savedId;
      storage.set(ACTIVE_PROFILE_KEY, savedId);
      state.screen = "home";
      state.mascotMood = "happy";
      render();
      spawnStarBurst(null, null, 12);
      showToast(`🎉 Profil ${cleanName} siap digunakan!`);
      speakText(`Halo ${cleanName}! Selamat datang di Bolo Sinau!`, { silentIfMissing: true });
    } else {
      render();
      showToast(`✅ Profil ${cleanName} berhasil diperbarui!`);
    }
  }

  function deleteProfileSlot(slotId) {
    const slot = state.profiles.find((p) => p.id === slotId);
    if (!slot || !slot.isFilled) return;

    const ok = confirm(
      `Hapus profil "${slot.name}" beserta seluruh bintang (${slot.starCount}), stiker, dan progres (${slot.completedDays.length} hari)?`
    );
    if (!ok) return;

    stopSpeech();
    playSfx("pop");
    const idx = state.profiles.findIndex((p) => p.id === slotId);
    state.profiles[idx] = createEmptySlot(slotId);
    saveProfiles();

    if (state.activeProfileId === slotId) {
      state.activeProfileId = null;
      storage.remove(ACTIVE_PROFILE_KEY);
      state.screen = "profiles";
    }
    render();
    showToast(`🗑️ Slot Anak ${slotId} dikosongkan.`);
  }

  // ============================================================
  // MENU ORANG TUA
  // ============================================================
  function openParentMenu() {
    playSfx("pop");
    if (state.parentLockEnabled) {
      const a = 2 + Math.floor(Math.random() * 5);
      const b = 1 + Math.floor(Math.random() * 5);
      state.parentGateChallenge = { a, b, answer: a + b, input: "", error: false };
      state.isParentModalOpen = false;
      render();
      document.getElementById("parent-gate-input")?.focus();
      return;
    }
    state.isParentModalOpen = true;
    render();
  }

  function closeParentModals() {
    playSfx("pop");
    state.isParentModalOpen = false;
    state.parentGateChallenge = null;
    render();
  }

  function setTheme(themeId) {
    playSfx("pop");
    state.theme = themeId;
    storage.set("bolo_theme", themeId);
    applyThemeToDocument();
    const tObj = getThemeObj();
    showToast(`${tObj.icon} Tema diubah ke Dunia ${tObj.name}!`);
    render();
  }

  function setMapView(view) {
    playSfx("pop");
    state.mapView = view;
    storage.set("bolo_map_view", view);
    render();
  }

  function setHomeTab(tab) {
    playSfx("pop");
    state.homeTab = tab;
    storage.set("bolo_home_tab", tab);
    render();
  }

  function openExamStage(stageId) {
    const profile = getActiveProfile();
    if (!profile || !window.BoloExamCenter) return;
    stopSpeech();
    playSfx("pop");
    window.BoloExamCenter.startExam({
      stageId,
      profile,
      onSfx: playSfx,
      onSpeak: speakText,
      onStopSpeech: stopSpeech,
      onStarBurst: spawnStarBurst,
      onComplete({ stars, score, stageTitle }) {
        if (stars > 0) {
          updateActiveProfile((p) => {
            p.starCount += stars;
          });
        }
        recordDailyActivity();
        render();
        showToast(`🏆 ${stageTitle} selesai! Skor ${score} (+${stars} ⭐)`);
      }
    });
  }

  // ============================================================
  // HELPER DATA AKTIVITAS
  // ============================================================
  function getCurrentDay() {
    const list = window.MISI_30_HARI || [];
    const profile = getActiveProfile();
    const idx = profile ? profile.currentDayIndex : 0;
    return list[idx] || list[0];
  }

  function getCurrentActivity() {
    const day = getCurrentDay();
    return day?.aktivitas?.[state.currentActivityIndex] || null;
  }

  function getNextPlayableDayIndex(profile) {
    const list = window.MISI_30_HARI || [];
    const completed = profile?.completedDays || [];
    const nextIdx = list.findIndex((d) => !completed.includes(d.hari));
    return nextIdx === -1 ? list.length - 1 : nextIdx;
  }

  function getActivitySpeech(activity) {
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

  function setDefaultMascotLine(activity) {
    const profile = getActiveProfile();
    const childName = profile?.name || "Bolo";
    if (!activity) return;
    if (activity.tipe === "fonem" || activity.tipe === "suara-gambar") {
      state.mascotLine = `Ayo ${childName}, dengarkan lalu coba ucapkan "${activity.kata}" biar dinilai AI!`;
    } else if (activity.tipe === "blending") {
      state.mascotLine = `Ketuk baloknya lalu coba bacakan "${activity.hasil}" untuk dapat skor AI ya ${childName}!`;
    } else if (activity.tipe === "tulis") {
      state.mascotLine = `Mulai dari angka 1 dan ikuti arah lampu LED untuk menulis "${activity.huruf}" ya ${childName}!`;
    } else if (activity.tipe === "tebak") {
      state.mascotLine = `Ayo tebak ${childName}! Jawaban mana yang paling tepat ya? 🤔`;
    }
  }

  function showToast(msg) {
    state.toastMessage = msg;
    const toastEl = document.getElementById("bolo-toast");
    if (toastEl) {
      toastEl.textContent = msg;
      toastEl.classList.remove("hidden");
    } else {
      render();
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      state.toastMessage = "";
      const el = document.getElementById("bolo-toast");
      if (el) el.classList.add("hidden");
    }, 3200);
  }

  function highlightTargetSound(word, target) {
    const safeWord = escapeHtml(word);
    const safeTarget = escapeHtml(target);
    const idx = safeWord.toLowerCase().indexOf(safeTarget.toLowerCase());
    if (idx === -1) return safeWord;
    const before = safeWord.slice(0, idx);
    const match = safeWord.slice(idx, idx + safeTarget.length);
    const after = safeWord.slice(idx + safeTarget.length);
    return `${before}<span class="text-orange-500 bg-amber-100 px-1.5 rounded-lg">${match}</span>${after}`;
  }

  function getActiveVoiceShortLabel() {
    const found = VOICES.find((v) => v.id === state.voice);
    if (!found) return "Atur Suara";
    return found.name.replace(/\s*\(.*?\)/g, "");
  }

  // ============================================================
  // SVG MASKOT BOLO HIDUP + AKSESORIS DARI TOKO HADIAH
  // ============================================================
  function getMascotSVG(mood = "idle", talking = false, customGear = null) {
    const isHappy = mood === "happy";
    const profile = getActiveProfile();
    const gear =
      customGear ||
      (state.screen !== "profiles" && profile?.equippedGear
        ? profile.equippedGear
        : { hat: "hat_default", eyes: "eyes_none", outfit: "outfit_none" });

    const backLayer = window.BoloShop ? window.BoloShop.getBackLayerSVG(gear) : "";
    const hatLayer = window.BoloShop
      ? window.BoloShop.getHatSVG(gear)
      : `
        <path d="M27 46 C27 22, 103 22, 103 46 Z" fill="#0ea5e9" stroke="#ffffff" stroke-width="3"/>
        <rect x="22" y="42" width="86" height="8" rx="4" fill="#0284c7"/>
        <rect x="62" y="16" width="6" height="10" rx="3" fill="#f43f5e"/>
        <ellipse cx="65" cy="16" rx="16" ry="4.5" fill="#facc15" stroke="#ea580c" stroke-width="2"/>
        <circle cx="65" cy="16" r="4.5" fill="#ef4444"/>
      `;
    const eyesLayer = window.BoloShop ? window.BoloShop.getEyesSVG(gear) : "";
    const frontOutfitLayer = window.BoloShop ? window.BoloShop.getFrontOutfitSVG(gear) : "";

    return `
      <svg viewBox="0 0 130 130" class="w-full h-full drop-shadow-lg overflow-visible">
        ${isHappy ? `<text x="6" y="24" font-size="16">✨</text><text x="106" y="26" font-size="16">⭐</text>` : ""}
        ${backLayer}
        <circle cx="20" cy="68" r="11" fill="#f59e0b" stroke="#ffffff" stroke-width="3.5"/>
        <circle cx="110" cy="68" r="11" fill="#f59e0b" stroke="#ffffff" stroke-width="3.5"/>
        <circle cx="65" cy="68" r="48" fill="#fbbf24" stroke="#ffffff" stroke-width="4.5"/>
        ${hatLayer}
        ${
          isHappy
            ? `<path d="M39 65 Q47 55 55 65" stroke="#1e293b" stroke-width="5" stroke-linecap="round" fill="none"/>
               <path d="M75 65 Q83 55 91 65" stroke="#1e293b" stroke-width="5" stroke-linecap="round" fill="none"/>`
            : `<g class="bolo-eye">
                 <circle cx="47" cy="63" r="7.5" fill="#1e293b"/>
                 <circle cx="44" cy="60" r="2.8" fill="#ffffff"/>
               </g>
               <g class="bolo-eye">
                 <circle cx="83" cy="63" r="7.5" fill="#1e293b"/>
                 <circle cx="80" cy="60" r="2.8" fill="#ffffff"/>
               </g>`
        }
        ${eyesLayer}
        <ellipse cx="35" cy="75" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.72"/>
        <ellipse cx="95" cy="75" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.72"/>
        ${
          talking
            ? `<g class="bolo-mouth-talk">
                 <ellipse cx="65" cy="84" rx="13" ry="10" fill="#e11d48" stroke="#1e293b" stroke-width="3.5"/>
                 <ellipse cx="65" cy="88" rx="7" ry="4" fill="#fda4af"/>
               </g>`
            : isHappy
              ? `<path d="M48 77 Q65 98 82 77 Z" fill="#e11d48" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
                 <path d="M56 85 Q65 92 74 85" fill="#fda4af"/>`
              : `<path d="M50 78 Q65 93 80 78" stroke="#1e293b" stroke-width="5" stroke-linecap="round" fill="none"/>`
        }
        ${frontOutfitLayer}
      </svg>
    `;
  }

  // ============================================================
  // RANGKAI SUKU KATA INTERAKTIF
  // ============================================================
  function playSinglePhonemeTile(tileIndex) {
    const activity = getCurrentActivity();
    if (!activity || activity.tipe !== "blending") return;

    clearBlendingTimers();
    playSfx("pop");

    const tiles = document.querySelectorAll("[data-blend-tile]");
    tiles.forEach((el) => el.classList.remove("blend-block-active"));

    const targetEl = document.querySelector(`[data-blend-tile="${tileIndex}"]`);
    if (targetEl) {
      targetEl.classList.add("blend-block-active");
      const t = setTimeout(() => targetEl.classList.remove("blend-block-active"), 500);
      blendingTimers.push(t);
    }

    if (state.voice === "local") {
      const soundText = activity.bunyiPotongan?.[tileIndex] || activity.potongan[tileIndex];
      speakLocal(soundText, 0.82);
    }
  }

  function runFullBlending() {
    const activity = getCurrentActivity();
    const profile = getActiveProfile();
    if (!activity || activity.tipe !== "blending") return;

    stopSpeech();
    const tiles = document.querySelectorAll("[data-blend-tile]");
    tiles.forEach((el) => el.classList.remove("blend-block-active"));

    const isLocalVoice = state.voice === "local";
    const stepMs = isLocalVoice ? 620 : 420;

    activity.potongan.forEach((part, idx) => {
      const t = setTimeout(() => {
        tiles.forEach((el) => el.classList.remove("blend-block-active"));
        const tileEl = document.querySelector(`[data-blend-tile="${idx}"]`);
        if (tileEl) tileEl.classList.add("blend-block-active");
        playSfx("pop");
        if (isLocalVoice) {
          const soundText = activity.bunyiPotongan?.[idx] || part;
          speakLocal(soundText, 0.85);
        }
      }, idx * stepMs);
      blendingTimers.push(t);
    });

    const finalDelay = activity.potongan.length * stepMs + 200;
    const finalTimer = setTimeout(() => {
      tiles.forEach((el) => el.classList.remove("blend-block-active"));
      state.blendedRevealed = true;
      state.mascotMood = "happy";
      state.mascotLine = `Yey ${profile?.name || "Bolo"}! Dibacanya "${activity.hasil}"! Sekarang coba ucapkan biar dinilai AI ya! 🎉`;

      playSfx("correct");
      spawnStarBurst(null, null, 10);

      const resultBox = document.getElementById("blending-result-box");
      if (resultBox) {
        resultBox.classList.remove("opacity-50", "scale-95", "border-slate-200", "bg-slate-50");
        resultBox.classList.add("opacity-100", "scale-105", "border-emerald-400", "bg-emerald-50", "shadow-lg");
        setTimeout(() => resultBox.classList.remove("scale-105"), 300);
      }

      const mascotText = document.getElementById("mascot-line-text");
      if (mascotText) mascotText.textContent = state.mascotLine;

      const mascotAvatar = document.getElementById("mission-mascot-avatar");
      if (mascotAvatar) {
        mascotAvatar.classList.remove("bolo-idle");
        mascotAvatar.classList.add("bolo-happy");
        mascotAvatar.innerHTML = getMascotSVG("happy", true);
      }

      speakText(activity.audioHasil || activity.hasil);
    }, finalDelay);
    blendingTimers.push(finalTimer);
  }

  // ============================================================
  // NAVIGASI & AKSI UTAMA
  // ============================================================
  function goProfiles() {
    stopSpeech();
    playSfx("pop");
    state.screen = "profiles";
    state.mascotMood = "idle";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHome() {
    if (!getActiveProfile()) {
      goProfiles();
      return;
    }
    stopSpeech();
    playSfx("pop");
    state.screen = "home";
    state.mascotMood = "idle";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startDay(idx) {
    if (!getActiveProfile()) {
      goProfiles();
      return;
    }
    stopSpeech();
    playSfx("pop");
    updateActiveProfile((p) => {
      p.currentDayIndex = idx;
    });
    state.currentActivityIndex = 0;
    state.wrongOptions = [];
    state.quizSolved = false;
    state.lastWrongIdx = null;
    state.blendedRevealed = false;
    state.showParentTips = false;
    state.mascotMood = "idle";
    state.screen = "mission";

    const activity = getCurrentActivity();
    setDefaultMascotLine(activity);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    speakText(getActivitySpeech(activity));
  }

  function goToActivity(newIndex) {
    const day = getCurrentDay();
    if (!day || newIndex < 0 || newIndex >= day.aktivitas.length) return;

    stopSpeech();
    playSfx("pop");
    state.currentActivityIndex = newIndex;
    state.wrongOptions = [];
    state.quizSolved = false;
    state.lastWrongIdx = null;
    state.blendedRevealed = false;
    state.showParentTips = false;
    state.mascotMood = "idle";

    const activity = getCurrentActivity();
    setDefaultMascotLine(activity);
    render();
    speakText(getActivitySpeech(activity));
  }

  function nextActivity() {
    const day = getCurrentDay();
    const profile = getActiveProfile();
    if (!day || !profile) return;

    if (state.currentActivityIndex < day.aktivitas.length - 1) {
      goToActivity(state.currentActivityIndex + 1);
      return;
    }

    stopSpeech();
    const alreadyDone = profile.completedDays.includes(day.hari);
    const bonus = alreadyDone ? 10 : 50;

    updateActiveProfile((p) => {
      if (!p.completedDays.includes(day.hari)) {
        p.completedDays = [...p.completedDays, day.hari];
      }
      p.starCount += bonus;
    });
    recordDailyActivity();

    state.lastEarnedBonus = bonus;
    playSfx("fanfare");
    spawnStarBurst(null, null, 18);

    if (day.hari === 30) {
      state.screen = "certificate";
      render();
      speakText(`Selamat ${profile.name}! Kamu sudah lulus misi tiga puluh hari Bolo Sinau!`, { silentIfMissing: true });
    } else {
      state.screen = "day_complete";
      state.mascotMood = "happy";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      speakText(`Hore! Selamat ${profile.name}! Misi hari ke ${day.hari} selesai!`, { silentIfMissing: true });
    }
  }

  function handleQuizAnswer(idx, clickEvent) {
    const activity = getCurrentActivity();
    const profile = getActiveProfile();
    if (!activity || !profile || state.quizSolved || state.wrongOptions.includes(idx)) return;

    if (idx === activity.jawaban) {
      state.quizSolved = true;
      state.lastWrongIdx = null;
      state.mascotMood = "happy";
      state.mascotLine = `Wah pintar sekali ${profile.name}! Jawabanmu tepat! ⭐`;
      updateActiveProfile((p) => {
        p.starCount += 10;
      });
      playSfx("correct");
      render();
      spawnStarBurst(clickEvent?.clientX || null, clickEvent?.clientY || null, 14);
      speakText(`Hore! Jawabanmu benar ${profile.name}! Hebat!`, { silentIfMissing: true });
    } else {
      state.wrongOptions = [...state.wrongOptions, idx];
      state.lastWrongIdx = idx;
      state.mascotMood = "idle";
      state.mascotLine = `Hampir tepat ${profile.name}! Yuk coba pilih kotak lainnya ya! 💪`;
      playSfx("wrong");
      render();
      speakText("Ayo coba lagi, pasti bisa!", { silentIfMissing: true });
    }
  }

  function openVoiceSettings() {
    state.isParentModalOpen = false;
    render();
    playSfx("pop");
    const day = getCurrentDay();
    if (window.BoloVoiceManager) {
      window.BoloVoiceManager.openModal(
        state.voice,
        (pickedVoice) => {
          handleVoiceChange(pickedVoice, true);
        },
        day ? day.hari : 1
      );
    }
  }

  function openReadingStudio() {
    stopSpeech();
    playSfx("pop");
    const profile = getActiveProfile();
    if (window.BoloReadingCoach) {
      window.BoloReadingCoach.openReadingStudio({
        studentName: profile?.name || "Bolo",
        studentId: profile?.id || "default",
        onEarnStars: awardReadingStars
      });
    }
  }

  function openPronunciationForCurrentActivity() {
    const activity = getCurrentActivity();
    const profile = getActiveProfile();
    if (!activity || !window.BoloReadingCoach) return;

    stopSpeech();
    playSfx("pop");

    let targetText = "";
    let hint = "";
    if (activity.tipe === "fonem" || activity.tipe === "suara-gambar") {
      targetText = activity.kata || activity.huruf;
      hint = `Ucapkan kata "${targetText}" dengan lantang dan jelas!`;
    } else if (activity.tipe === "blending") {
      targetText = activity.hasil;
      hint = `Bacakan "${activity.hasil}" dengan jelas! Contoh: ${activity.kataContoh}.`;
    }

    if (!targetText) return;
    window.BoloReadingCoach.openForTarget({
      text: targetText,
      emoji: activity.gambar || "🗣️",
      hint,
      studentName: profile?.name || "Bolo",
      studentId: profile?.id || "default",
      onEarnStars: awardReadingStars
    });
  }

  function handleVoiceChange(newVoiceId, fromModal = false) {
    stopSpeech();
    state.voice = newVoiceId;
    storage.set("bolo_voice", newVoiceId);

    playSfx("pop");
    const chosen = VOICES.find((v) => v.id === newVoiceId);
    showToast(`🎙️ Suara aktif: ${chosen ? chosen.name : newVoiceId}`);
    render();

    const hasBundled = window.BoloVoiceManager?.hasStaticVoice?.(newVoiceId);
    if (!fromModal && !hasBundled && newVoiceId !== "local" && newVoiceId !== "custom" && !state.apiKey.trim()) {
      openVoiceSettings();
    }
  }

  function toggleFreeMode() {
    playSfx("pop");
    state.freeMode = !state.freeMode;
    storage.set("bolo_free_mode", state.freeMode);
    showToast(
      state.freeMode
        ? "🔓 Mode Bebas aktif! Semua 30 hari bisa dipilih langsung."
        : "🔒 Mode Runtut aktif! Selesaikan misi hari demi hari."
    );
    render();
  }

  function toggleSfx() {
    state.sfxEnabled = !state.sfxEnabled;
    storage.set("bolo_sfx", state.sfxEnabled);
    if (state.sfxEnabled) playSfx("pop");
    showToast(state.sfxEnabled ? "🔔 Efek suara dinyalakan!" : "🔕 Efek suara dimatikan.");
    render();
  }

  function toggleParentLock() {
    playSfx("pop");
    state.parentLockEnabled = !state.parentLockEnabled;
    storage.set("bolo_parent_lock", state.parentLockEnabled);
    showToast(
      state.parentLockEnabled
        ? "🔒 Kunci Menu Anak aktif (pakai hitungan ringan)."
        : "🔓 Kunci Menu Anak dimatikan."
    );
    render();
  }

  function restartActiveChild() {
    const profile = getActiveProfile();
    if (!profile) return;
    const ok = confirm(
      `Ulangi progres belajar milik "${profile.name}" dari Hari ke-1?\n(Progres 4 anak lainnya tetap aman!)`
    );
    if (!ok) return;

    stopSpeech();
    state.isParentModalOpen = false;
    updateActiveProfile((p) => {
      p.currentDayIndex = 0;
      p.completedDays = [];
      p.starCount = 0;
    });
    state.screen = "home";
    state.mascotMood = "idle";
    render();
    showToast(`🔄 Progres ${profile.name} diulang dari Hari ke-1.`);
  }

  // ============================================================
  // INISIALISASI BAKI PASIR & LAMPU LED URUTAN MENULIS
  // ============================================================
  function initWritingBoard() {
    if (writingBoardCtrl) {
      writingBoardCtrl.cleanup();
      writingBoardCtrl = null;
    }

    const activity = getCurrentActivity();
    const guideCanvas = document.getElementById("guide-canvas");
    const drawCanvas = document.getElementById("tracing-canvas");
    if (!activity || !guideCanvas || !drawCanvas || !window.BoloWritingBoard) return;

    writingBoardCtrl = window.BoloWritingBoard.mount({
      guideCanvas,
      drawCanvas,
      targetText: activity.huruf,
      boardMode: state.boardMode,
      penColor: state.penColor,
      guideEnabled: state.ledGuideEnabled,
      onSfx: playSfx,
      onStatusUpdate(msg, highlight) {
        const statusEl = document.getElementById("draw-status");
        if (statusEl) {
          statusEl.textContent = msg;
          statusEl.className = highlight
            ? "text-center text-xs sm:text-sm text-emerald-600 font-extrabold"
            : "text-center text-xs sm:text-sm text-slate-500 font-bold";
        }
      },
      onLetterListUpdate(info) {
        const stepBadge = document.getElementById("writing-step-badge");
        if (stepBadge) {
          if (!state.ledGuideEnabled) {
            stepBadge.textContent = "✍️ Mode Bebas";
          } else if (info.wordDone || info.letterDone) {
            stepBadge.textContent = "✅ Selesai!";
          } else {
            stepBadge.textContent = `💡 Langkah ${info.activeStrokeIdx + 1} / ${info.totalStrokes}`;
          }
        }

        const strip = document.getElementById("writing-word-strip");
        if (strip && info.letters.length > 1) {
          strip.innerHTML = info.letters
            .map((ch, idx) => {
              const isDone = info.completedLetters.includes(idx);
              const isActive = idx === info.currentLetterIdx;
              const cls = isActive
                ? "bg-amber-400 border-amber-500 text-amber-950 scale-110 shadow-md"
                : isDone
                  ? "bg-emerald-500 border-emerald-600 text-white"
                  : "bg-white border-slate-200 text-slate-500";
              return `
                <button
                  type="button"
                  data-pick-letter="${idx}"
                  class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-2 font-fredoka font-bold text-base flex items-center justify-center transition cursor-pointer ${cls}"
                >
                  ${isDone && !isActive ? "✓" : escapeHtml(ch)}
                </button>
              `;
            })
            .join("");

          strip.querySelectorAll("[data-pick-letter]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const idx = parseInt(btn.getAttribute("data-pick-letter"), 10);
              writingBoardCtrl?.selectLetter(idx);
            });
          });
        }
      },
      onAllComplete(text) {
        const profile = getActiveProfile();
        spawnStarBurst(null, null, 14);
        const mascotText = document.getElementById("mascot-line-text");
        if (mascotText) {
          mascotText.textContent = `Hebat sekali ${profile?.name || "Bolo"}! Tulisan "${text}" selesai sesuai urutan! 🌟`;
        }
        const mascotAvatar = document.getElementById("mission-mascot-avatar");
        if (mascotAvatar) {
          mascotAvatar.classList.remove("bolo-idle");
          mascotAvatar.classList.add("bolo-happy");
          mascotAvatar.innerHTML = getMascotSVG("happy", false);
        }
        showToast(`🌟 Hebat! Berhasil menulis "${text}" sesuai urutan lampu!`);
      }
    });

    document.getElementById("btn-clear-canvas")?.addEventListener("click", () => {
      writingBoardCtrl?.clear();
    });

    document.getElementById("btn-toggle-led")?.addEventListener("click", () => {
      playSfx("pop");
      state.ledGuideEnabled = !state.ledGuideEnabled;
      storage.set("bolo_led_guide", state.ledGuideEnabled);
      writingBoardCtrl?.setGuideEnabled(state.ledGuideEnabled);
      const btn = document.getElementById("btn-toggle-led");
      if (btn) {
        btn.className = `px-2.5 py-1.5 rounded-xl text-[11px] font-black transition cursor-pointer ${
          state.ledGuideEnabled ? "bg-emerald-500 text-white shadow-sm" : "bg-slate-200 text-slate-500"
        }`;
        btn.textContent = state.ledGuideEnabled ? "💡 LED: ON" : "💡 LED: OFF";
      }
    });

    document.querySelectorAll("[data-pen-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("pop");
        const color = btn.getAttribute("data-pen-color");
        state.penColor = color;
        writingBoardCtrl?.setPenColor(color);
        document.querySelectorAll("[data-pen-color]").forEach((b) => {
          b.classList.remove("ring-4", "ring-amber-300", "scale-110");
        });
        btn.classList.add("ring-4", "ring-amber-300", "scale-110");
      });
    });

    document.querySelectorAll("[data-board-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("pop");
        const mode = btn.getAttribute("data-board-mode");
        state.boardMode = mode;
        storage.set("bolo_board_mode", mode);
        if (mode === "sand" && state.penColor === "#2563eb") {
          state.penColor = "sand";
        } else if (mode === "notebook" && state.penColor === "sand") {
          state.penColor = "#2563eb";
        }
        render();
      });
    });
  }

  // ============================================================
  // RENDER HEADER
  // ============================================================
  function renderHeader() {
    const profile = getActiveProfile();
    const onProfilesScreen = state.screen === "profiles";
    const onMissionScreen = state.screen === "mission";
    const filledCount = state.profiles.filter((p) => p.isFilled).length;
    const streak = profile ? getEffectiveStreak(profile) : 0;

    return `
      <header class="no-print flex items-center justify-between gap-2 mb-5 bg-white/95 backdrop-blur-md rounded-3xl px-3.5 py-2.5 shadow-md border-2 border-white">
        <button
          id="btn-logo-home"
          type="button"
          class="flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
          title="${onProfilesScreen ? "Pilih Profil Anak" : "Kembali ke Peta Petualangan"}"
        >
          <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden shadow-md bg-transparent flex items-center justify-center shrink-0">
            <img
              src="./icon.png"
              alt="Logo BOLO"
              class="w-full h-full object-contain"
              onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';"
            />
            <span style="display:none;" class="text-2xl">🎈</span>
          </div>
          <div class="min-w-0">
            <h1 class="font-fredoka text-base sm:text-xl font-bold text-emerald-600 leading-none truncate">
              BOLO Sinau
            </h1>
            <p class="text-[10px] sm:text-xs text-slate-500 font-extrabold mt-0.5 truncate">
              ${onMissionScreen ? "Mode Fokus Belajar" : "Membaca & Menulis • 30 Hari"}
            </p>
          </div>
        </button>

        <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
          ${
            onProfilesScreen || !profile
              ? `
            <div class="bg-emerald-50 border-2 border-emerald-200 text-emerald-700 px-2.5 py-1.5 rounded-2xl font-extrabold text-xs">
              👨‍👩‍👧‍👦 ${filledCount}/5
            </div>
            <button
              id="btn-open-parent-menu"
              type="button"
              class="px-3 h-9 rounded-2xl border-2 bg-sky-50 border-sky-300 text-sky-800 text-xs font-extrabold flex items-center gap-1.5 btn-3d cursor-pointer"
              title="Pengaturan Suara & Tema"
            >
              <span>⚙️</span>
              <span>Ortu</span>
            </button>
          `
              : `
            <button
              id="btn-switch-profile"
              type="button"
              class="btn-3d bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-emerald-900 px-2.5 py-1.5 rounded-2xl font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
              title="Ganti Profil Anak"
            >
              <span class="text-base leading-none">${profile.avatar}</span>
              <span class="max-w-[62px] sm:max-w-[100px] truncate">${escapeHtml(profile.name)}</span>
            </button>

            ${
              streak > 0
                ? `<div class="hidden sm:flex items-center gap-1 bg-orange-50 border-2 border-orange-300 text-orange-700 px-2.5 py-1.5 rounded-2xl font-extrabold text-xs" title="Streak Belajar Berturut-turut">
                    <span>🔥</span>
                    <span>${streak}</span>
                  </div>`
                : ""
            }

            <button
              id="header-star-badge"
              type="button"
              class="btn-3d bg-gradient-to-r from-amber-100 to-yellow-100 hover:from-amber-200 hover:to-yellow-200 border-2 border-amber-300 text-amber-800 px-2.5 py-1.5 rounded-2xl font-extrabold text-xs flex items-center gap-1 cursor-pointer"
              title="Ketuk untuk buka Toko Hadiah & Stiker!"
            >
              <span>⭐</span>
              <span>${profile.starCount}</span>
              <span class="text-[10px]">🛍️</span>
            </button>

            <button
              id="btn-open-parent-menu"
              type="button"
              class="px-2.5 sm:px-3 h-9 rounded-2xl border-2 bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700 text-xs font-extrabold flex items-center gap-1 btn-3d cursor-pointer"
              title="Menu Orang Tua (Suara, Tema, Mode Bebas, Reset)"
            >
              <span>⚙️</span>
              <span class="hidden sm:inline">Ortu</span>
            </button>
          `
          }
        </div>
      </header>
    `;
  }

  // ============================================================
  // RENDER MODAL PETI HARTA KARUN TERBUKA
  // ============================================================
  function renderChestRewardModal() {
    const data = state.chestRewardModal;
    if (!data) return "";

    return `
      <div class="fixed inset-0 z-[75] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="toy-card bg-white rounded-[2.2rem] p-6 sm:p-8 w-full max-w-sm text-center space-y-4 card-enter border-amber-400">
          <div class="text-6xl animate-bounce">🎁</div>
          <div class="space-y-1">
            <span class="bg-amber-100 text-amber-800 font-black text-[11px] px-3 py-1 rounded-full uppercase">
              ${data.chest.icon} ${escapeHtml(data.chest.title)} Terbuka!
            </span>
            <h3 class="font-fredoka text-2xl font-bold text-slate-800 pt-1">
              Hore! Hadiah Streak!
            </h3>
          </div>

          <div class="bg-gradient-to-br from-amber-50 to-yellow-100 border-2 border-amber-300 rounded-2xl p-4 space-y-2">
            <div class="font-fredoka text-3xl font-bold text-amber-700">
              +${data.totalStars} ⭐ Bintang!
            </div>
            ${
              data.giftedSticker
                ? `<div class="bg-white rounded-xl p-2.5 border border-amber-200 flex items-center justify-center gap-2 text-sm font-extrabold text-violet-700">
                    <span class="text-2xl">${data.giftedSticker.emoji}</span>
                    <span>+ Stiker "${escapeHtml(data.giftedSticker.name)}"</span>
                  </div>`
                : ""
            }
          </div>

          <button id="btn-close-chest-modal" type="button" class="btn-3d btn-3d-emerald w-full py-3 rounded-2xl font-fredoka font-bold text-base cursor-pointer">
            🎉 Mantap! Ambil Hadiah
          </button>
        </div>
      </div>
    `;
  }

  // ============================================================
  // RENDER MODAL MENU ORANG TUA & KUNCI HITUNGAN RINGAN
  // ============================================================
  function renderParentGateModal() {
    const ch = state.parentGateChallenge;
    if (!ch) return "";
    return `
      <div class="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="toy-card bg-white rounded-[2rem] p-6 w-full max-w-sm space-y-4 card-enter border-sky-300 text-center">
          <div class="text-4xl">🔐</div>
          <div>
            <h3 class="font-fredoka text-xl font-bold text-slate-800">Kunci Orang Tua</h3>
            <p class="text-xs font-bold text-slate-500 mt-1">
              Jawab hitungan ini untuk membuka Menu Orang Tua:
            </p>
          </div>
          <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl py-3 font-fredoka text-3xl font-bold text-sky-700">
            ${ch.a} + ${ch.b} = ?
          </div>
          <form id="parent-gate-form" class="space-y-3">
            <input
              id="parent-gate-input"
              type="number"
              inputmode="numeric"
              placeholder="Ketik jawaban..."
              value="${escapeHtml(ch.input)}"
              class="w-full text-center px-4 py-3 rounded-2xl border-2 ${
                ch.error ? "border-rose-400 bg-rose-50" : "border-slate-200"
              } focus:border-sky-400 focus:outline-none font-fredoka text-xl font-bold"
            />
            ${ch.error ? `<p class="text-xs font-bold text-rose-500">Jawaban belum tepat, coba lagi ya!</p>` : ""}
            <div class="flex gap-2">
              <button id="btn-close-parent-gate" type="button" class="btn-3d bg-slate-100 text-slate-600 font-extrabold text-sm py-2.5 rounded-2xl flex-1 cursor-pointer">
                Batal
              </button>
              <button type="submit" class="btn-3d btn-3d-sky font-fredoka font-bold text-sm py-2.5 rounded-2xl flex-1 cursor-pointer">
                Buka Menu
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderParentMenuModal() {
    if (!state.isParentModalOpen) return "";
    const profile = getActiveProfile();

    const themeButtonsHtml = THEMES.map(
      (t) => `
      <button
        type="button"
        data-pick-theme="${t.id}"
        class="p-2.5 rounded-2xl border-2 text-xs font-extrabold flex flex-col items-center gap-1 transition cursor-pointer ${
          state.theme === t.id
            ? "bg-amber-50 border-amber-400 ring-2 ring-amber-200 text-amber-900 scale-[1.03]"
            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-white"
        }"
      >
        <span class="text-xl leading-none">${t.icon}</span>
        <span>${t.name}</span>
      </button>
    `
    ).join("");

    return `
      <div class="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden card-enter border-emerald-300">
          <div class="p-4 sm:p-5 pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <span class="text-[10px] font-black text-emerald-700 bg-emerald-100 px-3 py-0.5 rounded-full uppercase">
                Pengaturan Pendamping
              </span>
              <h3 class="font-fredoka text-xl font-bold text-slate-800 mt-0.5">⚙️ Menu Orang Tua</h3>
            </div>
            <button id="btn-close-parent-menu" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center cursor-pointer">
              ✕
            </button>
          </div>

          <div class="p-4 sm:p-5 overflow-y-auto space-y-4">
            ${
              profile
                ? `
              <button id="pm-btn-report" type="button" class="w-full btn-3d btn-3d-emerald p-3.5 rounded-2xl flex items-center justify-between text-left cursor-pointer">
                <div>
                  <div class="font-fredoka text-base font-bold">📊 Rapor Belajar ${escapeHtml(profile.name)}</div>
                  <div class="text-[11px] font-semibold opacity-90">Lihat progres misi, rata-rata baca &amp; saran latihan</div>
                </div>
                <span class="text-lg">→</span>
              </button>
            `
                : ""
            }

            <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-xs font-black text-sky-900">🎙️ Suara Bolo</div>
                <div class="text-[11px] font-bold text-sky-700 truncate">Aktif: ${escapeHtml(getActiveVoiceShortLabel())}</div>
              </div>
              <button id="pm-btn-voice" type="button" class="btn-3d btn-3d-sky px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 cursor-pointer">
                Atur / Unduh
              </button>
            </div>

            <div class="space-y-2">
              <div class="text-xs font-black text-slate-600 uppercase tracking-wider">🎨 Tema Dunia Anak</div>
              <div class="grid grid-cols-4 gap-2">${themeButtonsHtml}</div>
            </div>

            <div class="space-y-2">
              <button id="pm-btn-freemode" type="button" class="w-full p-3 rounded-2xl border-2 flex items-center justify-between text-left transition cursor-pointer ${
                state.freeMode ? "bg-violet-50 border-violet-300" : "bg-slate-50 border-slate-200"
              }">
                <div>
                  <div class="text-xs font-extrabold text-slate-800">🔓 Mode Bebas (Buka 30 Hari)</div>
                  <div class="text-[11px] font-semibold text-slate-500">Pilih hari mana saja tanpa urut</div>
                </div>
                <span class="text-xs font-black px-2.5 py-1 rounded-full ${
                  state.freeMode ? "bg-violet-500 text-white" : "bg-slate-200 text-slate-600"
                }">${state.freeMode ? "AKTIF" : "MATI"}</span>
              </button>

              <button id="pm-btn-sfx" type="button" class="w-full p-3 rounded-2xl border-2 flex items-center justify-between text-left transition cursor-pointer ${
                state.sfxEnabled ? "bg-emerald-50 border-emerald-300" : "bg-slate-50 border-slate-200"
              }">
                <div>
                  <div class="text-xs font-extrabold text-slate-800">🔔 Efek Suara Game (SFX)</div>
                  <div class="text-[11px] font-semibold text-slate-500">Bunyi pop, benar, dan fanfare</div>
                </div>
                <span class="text-xs font-black px-2.5 py-1 rounded-full ${
                  state.sfxEnabled ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-600"
                }">${state.sfxEnabled ? "NYALA" : "MATI"}</span>
              </button>

              <button id="pm-btn-lock" type="button" class="w-full p-3 rounded-2xl border-2 flex items-center justify-between text-left transition cursor-pointer ${
                state.parentLockEnabled ? "bg-amber-50 border-amber-300" : "bg-slate-50 border-slate-200"
              }">
                <div>
                  <div class="text-xs font-extrabold text-slate-800">🔐 Kunci Menu Anak</div>
                  <div class="text-[11px] font-semibold text-slate-500">Minta hitungan ringan sebelum masuk sini</div>
                </div>
                <span class="text-xs font-black px-2.5 py-1 rounded-full ${
                  state.parentLockEnabled ? "bg-amber-500 text-white" : "bg-slate-200 text-slate-600"
                }">${state.parentLockEnabled ? "AKTIF" : "MATI"}</span>
              </button>
            </div>

            ${
              profile
                ? `
              <div class="pt-2 border-t border-slate-100">
                <button id="pm-btn-restart" type="button" class="w-full btn-3d bg-rose-50 hover:bg-rose-100 border-2 border-rose-200 text-rose-600 py-2.5 rounded-2xl text-xs font-extrabold cursor-pointer">
                  🔄 Ulangi Progres "${escapeHtml(profile.name)}" dari Hari ke-1
                </button>
              </div>
            `
                : ""
            }
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================
  // RENDER SCREEN 0: PILIH PROFIL 5 ANAK
  // ============================================================
  function renderProfilesScreen() {
    const totalMissions = (window.MISI_30_HARI || []).length || 30;
    const themeObj = getThemeObj();

    const cardsHtml = state.profiles
      .map((slot, idx) => {
        const theme = SLOT_THEMES[idx % SLOT_THEMES.length];

        if (!slot.isFilled) {
          return `
            <button
              type="button"
              data-add-slot="${slot.id}"
              class="day-card group bg-white/85 hover:bg-white border-[3px] border-dashed ${theme.ring} rounded-[2rem] p-5 flex flex-col items-center justify-center text-center min-h-[250px] gap-3 cursor-pointer"
            >
              <span class="text-[11px] font-black px-3 py-0.5 rounded-full ${theme.badge}">
                SLOT ANAK ${slot.id}
              </span>
              <div class="w-20 h-20 rounded-full bg-gradient-to-br ${theme.softBg} border-2 border-white shadow-inner flex items-center justify-center text-4xl group-hover:scale-110 transition">
                ➕
              </div>
              <div>
                <h3 class="font-fredoka text-lg font-bold text-slate-700">Buat Profil Baru</h3>
                <p class="text-xs font-bold text-slate-400 mt-0.5">Isi nama anak &amp; orang tua</p>
              </div>
            </button>
          `;
        }

        const doneCount = slot.completedDays.length;
        const streak = getEffectiveStreak(slot);
        const pct = Math.round((doneCount / totalMissions) * 100);
        const isLastActive = state.activeProfileId === slot.id;

        return `
          <div class="toy-card bg-gradient-to-b ${theme.softBg} border-[3px] ${theme.ring} rounded-[2rem] p-5 flex flex-col justify-between min-h-[250px] relative">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-black px-2.5 py-1 rounded-full ${theme.badge}">
                ANAK ${slot.id} ${isLastActive ? "• AKTIF" : ""}
              </span>
              <div class="flex items-center gap-1.5">
                <button type="button" data-edit-slot="${slot.id}" class="w-8 h-8 rounded-xl bg-white/90 hover:bg-white border border-slate-200 text-slate-600 hover:text-emerald-600 flex items-center justify-center text-xs shadow-sm cursor-pointer" title="Edit Profil">
                  <i class="fa-solid fa-pen"></i>
                </button>
                <button type="button" data-delete-slot="${slot.id}" class="w-8 h-8 rounded-xl bg-white/90 hover:bg-rose-50 border border-slate-200 text-slate-400 hover:text-rose-500 flex items-center justify-center text-xs shadow-sm cursor-pointer" title="Hapus Profil">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>

            <div class="text-center my-3 space-y-1.5 flex flex-col items-center">
              ${renderIllustration(slot.avatar, slot.name, "md")}
              <h3 class="font-fredoka text-xl font-bold text-slate-800 truncate w-full pt-1" title="${escapeHtml(slot.name)}">
                ${escapeHtml(slot.name)}
              </h3>
              <p class="text-xs font-extrabold text-slate-500 truncate w-full" title="${escapeHtml(slot.parentName)}">
                👨‍👩‍👧 ${slot.parentName ? `Ortu: ${escapeHtml(slot.parentName)}` : "Ortu: (belum diisi)"}
              </p>
            </div>

            <div class="space-y-2 mb-3">
              <div class="flex items-center justify-between text-[11px] font-extrabold text-slate-600">
                <span>📚 ${doneCount}/${totalMissions}</span>
                ${streak > 0 ? `<span class="text-orange-600">🔥 ${streak} hr</span>` : `<span class="text-violet-600">🎨 ${(slot.stickers || []).length}</span>`}
                <span class="text-amber-600">⭐ ${slot.starCount}</span>
              </div>
              <div class="w-full bg-white/90 rounded-full h-2.5 overflow-hidden border border-slate-200/70">
                <div class="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all" style="width: ${Math.max(pct, doneCount > 0 ? 6 : 0)}%"></div>
              </div>
            </div>

            <button type="button" data-select-slot="${slot.id}" class="btn-3d ${theme.btn} w-full py-2.5 rounded-2xl font-fredoka font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer">
              ▶ Mulai Belajar
            </button>
          </div>
        `;
      })
      .join("");

    return `
      <div class="space-y-6 card-enter">
        <div class="bg-gradient-to-r ${themeObj.hero} rounded-[2rem] p-5 sm:p-7 text-white shadow-xl border-4 border-white/80 flex flex-col sm:flex-row items-center gap-5 relative overflow-hidden">
          <div class="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full pointer-events-none"></div>
          <div class="w-24 h-24 sm:w-28 sm:h-28 shrink-0 bolo-idle relative z-10">
            ${getMascotSVG("happy", false)}
          </div>
          <div class="text-center sm:text-left space-y-2 relative z-10 flex-1">
            <span class="inline-block bg-amber-400 text-amber-950 font-black text-[11px] px-3 py-1 rounded-full uppercase tracking-wider">
              5 Profil Anak Mandiri
            </span>
            <h2 class="font-fredoka text-2xl sm:text-3xl font-bold leading-tight">
              Siapa yang Mau Belajar Hari Ini?
            </h2>
            <p class="text-xs sm:text-sm font-semibold opacity-95 max-w-xl">
              Pilih profil anak di bawah, atau ketuk <strong>⚙️ Ortu</strong> di kanan atas untuk memilih Tema Dunia &amp; Suara BOLO!
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${cardsHtml}
        </div>
      </div>
    `;
  }

  // ============================================================
  // RENDER MODAL TAMBAH / EDIT PROFIL
  // ============================================================
  function renderProfileModal() {
    if (state.editingSlotId === null) return "";
    const slot = state.profiles.find((p) => p.id === state.editingSlotId);
    const isNew = !slot?.isFilled;

    const avatarsHtml = AVATARS.map(
      (av) => `
      <button
        type="button"
        data-pick-avatar="${av}"
        class="w-12 h-12 rounded-2xl text-2xl flex items-center justify-center border-2 transition cursor-pointer p-1.5 ${
          state.formAvatar === av
            ? "bg-amber-100 border-amber-400 ring-4 ring-amber-200 scale-110"
            : "bg-slate-50 border-slate-200 hover:bg-slate-100"
        }"
      >
        <img src="${emojiToVectorUrl(av)}" alt="${av}" class="w-full h-full object-contain" onerror="this.replaceWith(document.createTextNode('${av}'))" />
      </button>
    `
    ).join("");

    return `
      <div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="toy-card bg-white rounded-[2rem] p-6 sm:p-7 w-full max-w-md space-y-5 card-enter border-amber-300 relative max-h-[92vh] overflow-y-auto">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-[11px] font-black text-emerald-700 bg-emerald-100 px-3 py-0.5 rounded-full uppercase">
                Slot Anak ${state.editingSlotId}
              </span>
              <h3 class="font-fredoka text-2xl font-bold text-slate-800 mt-1">
                ${isNew ? "Buat Profil Anak Baru" : "Edit Profil Anak"}
              </h3>
            </div>
            <button id="btn-close-modal" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center cursor-pointer">
              ✕
            </button>
          </div>

          <form id="profile-modal-form" class="space-y-4">
            <div class="space-y-2">
              <label class="block text-xs font-black text-slate-600 uppercase tracking-wider">Pilih Avatar Lucu</label>
              <div class="grid grid-cols-5 gap-2 justify-items-center">${avatarsHtml}</div>
            </div>

            <div class="space-y-1.5">
              <label for="modal-child-name" class="block text-xs font-black text-slate-600 uppercase tracking-wider">Nama Anak *</label>
              <input id="modal-child-name" type="text" maxlength="30" required placeholder="Contoh: Azki / Zahra" value="${escapeHtml(state.formName)}" class="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 focus:outline-none font-bold text-slate-800" />
            </div>

            <div class="space-y-1.5">
              <label for="modal-parent-name" class="block text-xs font-black text-slate-600 uppercase tracking-wider">Nama Orang Tua / Pendamping</label>
              <input id="modal-parent-name" type="text" maxlength="40" placeholder="Contoh: Ayah & Ibu" value="${escapeHtml(state.formParentName)}" class="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-sky-400 focus:ring-4 focus:ring-sky-100 focus:outline-none font-bold text-slate-800" />
            </div>

            <div class="flex items-center gap-3 pt-2">
              <button id="btn-cancel-modal" type="button" class="btn-3d bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-sm px-5 py-3 rounded-2xl flex-1 cursor-pointer">
                Batal
              </button>
              <button type="submit" class="btn-3d btn-3d-emerald font-fredoka font-bold text-base px-5 py-3 rounded-2xl flex-[1.6] cursor-pointer">
                ${isNew ? "🚀 Simpan & Mulai!" : "💾 Simpan Profil"}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  // ============================================================
  // RENDER KARTU STREAK HARIAN & PETI HARTA KARUN
  // ============================================================
  function renderStreakTreasureCard(profile) {
    const streak = getEffectiveStreak(profile);
    const today = getLocalDateStr(0);
    const doneToday = profile.lastActiveDate === today;
    const claimed = Array.isArray(profile.claimedChests) ? profile.claimedChests : [];

    const chestsHtml = TREASURE_CHESTS.map((ch) => {
      const isClaimed = claimed.includes(ch.days);
      const canClaim = !isClaimed && streak >= ch.days;

      let cardCls = "bg-slate-50 border-slate-200 text-slate-500";
      let badgeText = `🔒 ${ch.days} Hari`;

      if (isClaimed) {
        cardCls = "bg-emerald-50 border-emerald-300 text-emerald-800";
        badgeText = "✓ Dibuka";
      } else if (canClaim) {
        cardCls = "bg-gradient-to-b from-amber-100 to-yellow-100 border-amber-400 text-amber-950 day-pulse";
        badgeText = "🎁 BUKA!";
      }

      return `
        <button
          type="button"
          data-claim-chest="${ch.days}"
          class="btn-3d rounded-2xl border-2 p-2.5 text-center flex flex-col items-center justify-between gap-1 cursor-pointer ${cardCls}"
        >
          <span class="text-2xl leading-none">${isClaimed ? "📭" : canClaim ? "🎁" : "🧰"}</span>
          <div class="font-fredoka text-xs font-bold leading-tight">${ch.icon} ${ch.title}</div>
          <div class="text-[10px] font-extrabold opacity-80">${ch.rewardText}</div>
          <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${
            isClaimed
              ? "bg-emerald-500 text-white"
              : canClaim
                ? "bg-amber-500 text-white"
                : "bg-slate-200 text-slate-600"
          }">${badgeText}</span>
        </button>
      `;
    }).join("");

    return `
      <div class="toy-card rounded-[2rem] p-4 sm:p-5 space-y-3.5 border-amber-200">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 text-white text-2xl flex items-center justify-center shadow-md">
              🔥
            </div>
            <div>
              <div class="font-fredoka text-base sm:text-lg font-bold text-slate-800 leading-tight">
                ${streak > 0 ? `${streak} Hari Berturut-turut!` : "Ayo Mulai Streak Hari Ini!"}
              </div>
              <p class="text-[11px] sm:text-xs font-bold text-slate-500">
                ${
                  doneToday
                    ? "✅ Hebat! Hari ini sudah aktif belajar. Jaga terus ya!"
                    : "Selesaikan 1 misi, Game Balon, atau Baca Cerita untuk menyalakan api 🔥!"
                }
              </p>
            </div>
          </div>

          <span class="text-[11px] font-black px-3 py-1 rounded-full ${
            doneToday ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
          }">
            ${doneToday ? "🔥 Aktif Hari Ini" : "⏳ Belum Hari Ini"}
          </span>
        </div>

        <div class="grid grid-cols-3 gap-2.5">
          ${chestsHtml}
        </div>
      </div>
    `;
  }

  // ============================================================
  // RENDER SCREEN 1: BERANDA PETUALANGAN + CERITA KATA DEMI KATA
  // ============================================================
  function renderHome() {
    const profile = getActiveProfile();
    if (!profile) return renderProfilesScreen();

    const missions = window.MISI_30_HARI || [];
    const totalDone = profile.completedDays.length;
    const stickerCount = Array.isArray(profile.stickers) ? profile.stickers.length : 0;
    const progressPercent = Math.round((totalDone / missions.length) * 100) || 0;
    const nextIdx = getNextPlayableDayIndex(profile);
    const nextDay = missions[nextIdx];
    const themeObj = getThemeObj();

    const themeBarHtml = THEMES.map(
      (t) => `
      <button
        type="button"
        data-pick-theme="${t.id}"
        class="px-3 py-1.5 rounded-2xl border-2 text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
          state.theme === t.id
            ? "bg-white border-amber-400 text-slate-800 shadow-md scale-105"
            : "bg-white/75 border-white/80 text-slate-600 hover:bg-white"
        }"
      >
        <span>${t.icon}</span>
        <span>${t.name}</span>
      </button>
    `
    ).join("");

    const worldsHtml = WORLDS.map((world, worldIndex) => {
      const worldDays = missions
        .map((item, idx) => ({ item, idx }))
        .filter(({ item }) => item.hari >= world.start && item.hari <= world.end);

      if (window.BoloWorldMap) {
        return window.BoloWorldMap.renderWorldSection({
          world,
          worldIndex,
          worldDays,
          profile,
          nextIdx,
          totalDone,
          themeId: state.theme,
          mapView: state.mapView,
          freeMode: state.freeMode,
          emojiToVectorUrl,
          renderIllustration,
          escapeHtml
        });
      }

      return "";
    }).join("");

    return `
      <div class="space-y-5 card-enter">
        <div class="bg-gradient-to-br ${themeObj.hero} rounded-[2rem] p-5 sm:p-7 text-white shadow-xl border-4 border-white/80 relative overflow-hidden flex flex-col md:flex-row items-center gap-5">
          <div class="absolute -right-10 -top-10 w-44 h-44 bg-white/10 rounded-full pointer-events-none"></div>
          <div class="absolute -left-10 -bottom-12 w-36 h-36 bg-amber-300/20 rounded-full pointer-events-none"></div>

          <button id="btn-hero-mascot-shop" type="button" class="relative z-10 shrink-0 cursor-pointer group" title="Ketuk Bolo untuk ganti aksesoris di Toko Hadiah!">
            <div class="w-28 h-28 sm:w-36 sm:h-36 ${state.mascotMood === "happy" ? "bolo-happy" : "bolo-idle"} group-hover:scale-105 transition">
              ${getMascotSVG(state.mascotMood, false)}
            </div>
            <div class="absolute -bottom-1 -right-1 w-12 h-12 rounded-full bg-white border-4 border-amber-300 shadow-md p-1.5 flex items-center justify-center">
              <img src="${emojiToVectorUrl(profile.avatar)}" alt="${escapeHtml(profile.name)}" class="w-full h-full object-contain" onerror="this.replaceWith(document.createTextNode('${profile.avatar}'))" />
            </div>
          </button>

          <div class="space-y-3 text-center md:text-left flex-1 w-full relative z-10">
            <div class="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span class="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-extrabold">
                ${themeObj.icon} Dunia ${themeObj.name}
              </span>
              <button
                id="btn-edit-active-profile"
                type="button"
                class="inline-flex items-center gap-1.5 bg-black/15 hover:bg-black/25 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-extrabold transition cursor-pointer"
              >
                👨‍👩‍👧 ${profile.parentName ? `Ortu: ${escapeHtml(profile.parentName)}` : "Isi Nama Orang Tua"} ✏️
              </button>
            </div>

            <h2 class="text-2xl sm:text-3xl font-fredoka font-bold leading-tight drop-shadow-sm">
              Halo ${escapeHtml(profile.name)}! Ayo Main Sambil Belajar!
            </h2>

            <div class="max-w-md mx-auto md:mx-0">
              <div class="flex justify-between text-xs font-extrabold mb-1.5">
                <span>🗺️ Perjalanan ${escapeHtml(profile.name)}</span>
                <span>${totalDone} / ${missions.length} Hari (${progressPercent}%)</span>
              </div>
              <div class="w-full bg-black/20 rounded-full h-4 p-0.5 overflow-hidden">
                <div class="bg-gradient-to-r from-yellow-300 to-amber-400 h-full rounded-full transition-all duration-500" style="width: ${Math.max(progressPercent, 4)}%"></div>
              </div>
            </div>

            <div class="pt-2 flex flex-wrap gap-2 justify-center md:justify-start">
              ${
                nextDay
                  ? `
                <button id="btn-play-next-day" data-next-idx="${nextIdx}" type="button" class="btn-3d btn-3d-amber px-5 py-2.5 rounded-2xl font-fredoka font-bold text-base flex items-center gap-1.5 cursor-pointer">
                  <span>▶</span> Lanjut Hari ke-${nextDay.hari}
                </button>
              `
                  : ""
              }
              <button id="btn-open-shop" type="button" class="btn-3d bg-white text-amber-800 px-4 py-2.5 rounded-2xl font-fredoka font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer">
                🛍️ Toko (${stickerCount})
              </button>
              ${
                totalDone >= 30
                  ? `
                <button id="btn-open-cert" type="button" class="btn-3d bg-white text-emerald-700 px-4 py-2.5 rounded-2xl font-fredoka font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer">
                  🎓 Sertifikat
                </button>
              `
                  : ""
              }
            </div>
          </div>
        </div>

        <!-- 3 TAB UTAMA: BELAJAR | LATIHAN | UJIAN -->
        <div class="bg-white/95 backdrop-blur-md p-1.5 rounded-3xl border-2 border-white shadow-md grid grid-cols-3 gap-1.5">
          <button type="button" data-home-tab="belajar" class="py-2.5 sm:py-3 px-2 rounded-2xl font-fredoka font-bold text-sm sm:text-base transition flex items-center justify-center gap-1.5 cursor-pointer ${
            state.homeTab === "belajar"
              ? "bg-gradient-to-b from-emerald-400 to-emerald-500 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
          }">
            <span>🗺️</span><span>Belajar</span>
          </button>
          <button type="button" data-home-tab="latihan" class="py-2.5 sm:py-3 px-2 rounded-2xl font-fredoka font-bold text-sm sm:text-base transition flex items-center justify-center gap-1.5 cursor-pointer ${
            state.homeTab === "latihan"
              ? "bg-gradient-to-b from-violet-400 to-violet-600 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
          }">
            <span>🎮</span><span>Latihan</span>
          </button>
          <button type="button" data-home-tab="ujian" class="py-2.5 sm:py-3 px-2 rounded-2xl font-fredoka font-bold text-sm sm:text-base transition flex items-center justify-center gap-1.5 cursor-pointer ${
            state.homeTab === "ujian"
              ? "bg-gradient-to-b from-amber-400 to-orange-500 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
          }">
            <span>🏆</span><span>Ujian</span>
          </button>
        </div>

        ${
          state.homeTab === "belajar"
            ? `
          ${renderStreakTreasureCard(profile)}

          <div class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-1.5">${themeBarHtml}</div>

            <div class="inline-flex bg-white/85 p-1 rounded-2xl border-2 border-white shadow-sm gap-1">
              <button type="button" data-map-view="path" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                state.mapView === "path" ? "bg-emerald-500 text-white shadow-sm" : "text-slate-600"
              }">
                🗺️ Peta Jalur
              </button>
              <button type="button" data-map-view="grid" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                state.mapView === "grid" ? "bg-emerald-500 text-white shadow-sm" : "text-slate-600"
              }">
                ⊞ Daftar
              </button>
            </div>
          </div>

          <div class="space-y-5">${worldsHtml}</div>
        `
            : state.homeTab === "latihan"
              ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 card-enter">
            <button id="btn-open-balloon-game" type="button" class="toy-card rounded-3xl p-5 border-[3px] border-rose-300 bg-gradient-to-br from-rose-50 to-orange-50 text-left flex items-center gap-4 hover:scale-[1.01] transition cursor-pointer">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-400 to-rose-600 text-3xl flex items-center justify-center shadow-md shrink-0">🎈</div>
              <div>
                <h4 class="font-fredoka text-lg font-bold text-slate-800">Pecahkan Balon Suku Kata</h4>
                <p class="text-xs font-bold text-slate-500 mt-0.5">Game cepat melatih refleks membaca &amp; panen bintang ⭐</p>
              </div>
            </button>

            <button id="btn-open-story-book" type="button" class="toy-card rounded-3xl p-5 border-[3px] border-violet-300 bg-gradient-to-br from-violet-50 to-indigo-50 text-left flex items-center gap-4 hover:scale-[1.01] transition cursor-pointer">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-600 text-3xl flex items-center justify-center shadow-md shrink-0">📖</div>
              <div>
                <h4 class="font-fredoka text-lg font-bold text-slate-800">Buku Cerita Kata Demi Kata</h4>
                <p class="text-xs font-bold text-slate-500 mt-0.5">Cerita seru pakai nama ${escapeHtml(profile.name)} dengan sorotan warna</p>
              </div>
            </button>

            <button id="btn-open-reading-studio" type="button" class="toy-card rounded-3xl p-5 border-[3px] border-sky-300 bg-gradient-to-br from-sky-50 to-cyan-50 text-left flex items-center gap-4 hover:scale-[1.01] transition cursor-pointer">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-3xl flex items-center justify-center shadow-md shrink-0">🎤</div>
              <div>
                <h4 class="font-fredoka text-lg font-bold text-slate-800">Studio Skor Baca AI</h4>
                <p class="text-xs font-bold text-slate-500 mt-0.5">Latih pelafalan per kata (Hijau/Kuning/Merah) + tulis soal sendiri</p>
              </div>
            </button>

            <button id="btn-latihan-shop" type="button" class="toy-card rounded-3xl p-5 border-[3px] border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50 text-left flex items-center gap-4 hover:scale-[1.01] transition cursor-pointer">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-3xl flex items-center justify-center shadow-md shrink-0">🛍️</div>
              <div>
                <h4 class="font-fredoka text-lg font-bold text-slate-800">Toko Aksesoris &amp; Stiker</h4>
                <p class="text-xs font-bold text-slate-500 mt-0.5">Tukar bintang untuk hias BOLO &amp; koleksi ${stickerCount} stiker</p>
              </div>
            </button>
          </div>
        `
              : window.BoloExamCenter
                ? window.BoloExamCenter.renderExamTab({ profile })
                : ""
        }
      </div>
    `;
  }

  // ============================================================
  // RENDER KONTEN TIAP AKTIVITAS
  // ============================================================
  function renderActivityContent(activity) {
    if (activity.tipe === "fonem" || activity.tipe === "suara-gambar") {
      const mStyle = getCardColorStyle(activity.huruf);
      const len = String(activity.huruf || "").length;
      const letterSize =
        len > 2 ? "text-5xl sm:text-6xl" : len === 2 ? "text-6xl sm:text-7xl" : "text-8xl sm:text-[108px]";

      return `
        <div class="text-center space-y-5 flex-1 flex flex-col justify-center items-center py-2 card-enter">
          <span class="text-xs font-black text-emerald-700 bg-emerald-100 border-2 border-emerald-200 px-4 py-1 rounded-full uppercase tracking-wider">
            🔤 Kenal Huruf • ${mStyle.label}
          </span>

          <div class="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7 py-1">
            <button
              id="btn-flashcard-tap"
              type="button"
              class="relative bg-gradient-to-b ${mStyle.card} border-4 rounded-[2.2rem] w-40 h-40 sm:w-44 sm:h-44 shadow-lg btn-3d cursor-pointer flex items-center justify-center gap-2 px-3"
              title="Ketuk untuk mendengar suara huruf!"
            >
              <span class="${letterSize} font-fredoka font-bold ${mStyle.text} leading-none drop-shadow-sm">
                ${escapeHtml(activity.huruf)}
              </span>
              ${
                activity.kapital
                  ? `<span class="text-3xl font-fredoka font-bold ${mStyle.subText} self-end mb-4">${escapeHtml(activity.kapital)}</span>`
                  : ""
              }
              <span class="absolute -top-3 -right-3 bg-emerald-500 text-white w-9 h-9 rounded-full flex items-center justify-center text-base shadow-md border-2 border-white">
                🔊
              </span>
            </button>

            <button id="btn-picture-tap" type="button" class="btn-3d cursor-pointer rounded-[2.2rem]" title="Ketuk gambarnya!">
              ${renderIllustration(activity.gambar, activity.kata, "xl")}
            </button>
          </div>

          <div class="space-y-1.5">
            <div class="text-3xl sm:text-4xl font-fredoka font-bold text-slate-800 tracking-wide">
              ${highlightTargetSound(activity.kata, activity.huruf)}
            </div>
            <p class="text-sm sm:text-base text-slate-600 font-bold">
              Baca bersama:
              <span class="bg-emerald-100 text-emerald-700 px-3 py-0.5 rounded-xl font-black text-base sm:text-lg">
                "${escapeHtml(activity.bunyi)}"
              </span>
            </p>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button id="btn-play-activity-audio" type="button" class="btn-3d btn-3d-emerald px-5 py-3 rounded-2xl font-fredoka font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer">
              🔊 Dengarkan
            </button>

            <button id="btn-practice-pronounce" type="button" class="btn-3d btn-3d-violet px-5 py-3 rounded-2xl font-fredoka font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer">
              🎤 Coba Ucapkan &amp; Nilai AI
            </button>

            ${
              activity.tips
                ? `
              <button id="btn-toggle-tips" type="button" class="text-xs font-extrabold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-2xl transition cursor-pointer">
                💡 ${state.showParentTips ? "Tutup Tips" : "Tips"}
              </button>
            `
                : ""
            }
          </div>

          ${
            activity.tips && state.showParentTips
              ? `
            <div class="w-full max-w-lg bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 text-xs text-amber-900 font-bold text-left card-enter">
              💡 <strong>Catatan Orang Tua/Pendamping:</strong> ${escapeHtml(activity.tips)}
            </div>
          `
              : ""
          }
        </div>
      `;
    }

    if (activity.tipe === "blending") {
      const tilesHtml = activity.potongan
        .map((part, idx) => {
          const isSingleLetter = part.length === 1 && /^[a-z]$/i.test(part);
          const colorCls = isSingleLetter
            ? getCardColorStyle(part).block
            : idx % 2 === 0
              ? "bg-amber-100 border-amber-400 text-amber-950"
              : "bg-sky-100 border-sky-400 text-sky-950";
          return `
            <button
              type="button"
              data-blend-tile="${idx}"
              class="blend-block min-w-[64px] sm:min-w-[78px] px-4 py-3.5 sm:py-4 rounded-2xl border-[3px] ${colorCls} font-fredoka text-3xl sm:text-4xl font-bold cursor-pointer"
            >
              ${escapeHtml(part)}
            </button>
          `;
        })
        .join(`<span class="text-amber-400 font-black text-2xl select-none">+</span>`);

      return `
        <div class="text-center space-y-5 flex-1 flex flex-col justify-center items-center py-3 card-enter">
          <div>
            <span class="text-xs font-black text-amber-800 bg-amber-100 border-2 border-amber-300 px-4 py-1 rounded-full uppercase tracking-wider">
              🧩 Rangkai Suku Kata &amp; Baca
            </span>
            <p class="text-xs sm:text-sm text-slate-500 font-bold mt-2">
              Ketuk balok satu per satu, dengarkan, lalu coba ucapkan biar dinilai AI!
            </p>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 px-2 py-1">
            ${tilesHtml}
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2.5">
            <button id="btn-blend-all" type="button" class="btn-3d btn-3d-emerald px-6 py-3 rounded-2xl font-fredoka font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer">
              ✨ Gabungkan &amp; Baca!
            </button>
            <button id="btn-practice-pronounce" type="button" class="btn-3d btn-3d-violet px-6 py-3 rounded-2xl font-fredoka font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer">
              🎤 Coba Baca &amp; Nilai AI
            </button>
          </div>

          <div
            id="blending-result-box"
            class="transition-all duration-300 rounded-[2rem] border-[3px] px-6 py-4 flex flex-col sm:flex-row items-center gap-4 sm:gap-5 ${
              state.blendedRevealed
                ? "opacity-100 scale-100 border-emerald-400 bg-emerald-50 shadow-md"
                : "opacity-50 scale-95 border-slate-200 bg-slate-50"
            }"
          >
            ${renderIllustration(activity.gambar, activity.hasil, "lg")}
            <div class="text-center sm:text-left">
              <div class="text-3xl sm:text-4xl font-fredoka font-bold text-emerald-700 leading-tight">
                ${escapeHtml(activity.hasil)}
              </div>
              <div class="text-xs sm:text-sm font-extrabold text-slate-500 mt-0.5">
                Contoh: ${escapeHtml(activity.kataContoh)}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (activity.tipe === "tulis") {
      const isSand = state.boardMode === "sand";
      const letters = window.BoloWritingBoard
        ? window.BoloWritingBoard.extractLetters(activity.huruf)
        : [activity.huruf];

      const crayons = [
        ...(isSand ? [{ val: "sand", label: "Pasir", cls: "bg-amber-700" }] : []),
        { val: "#2563eb", label: "Biru", cls: "bg-blue-500" },
        { val: "#e11d48", label: "Merah", cls: "bg-rose-500" },
        { val: "#059669", label: "Hijau", cls: "bg-emerald-500" },
        { val: "rainbow", label: "Pelangi!", cls: "rainbow-swatch" }
      ];

      const boardBgStyle = isSand
        ? "border-amber-400 bg-gradient-to-br from-amber-100 via-yellow-100 to-orange-100"
        : "border-sky-200 writing-canvas-container";

      return `
        <div class="space-y-3 flex-1 flex flex-col justify-between">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <div class="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1">
                <button type="button" data-board-mode="sand" class="px-2.5 py-1 rounded-lg text-[11px] font-black transition cursor-pointer ${
                  isSand ? "bg-amber-400 text-amber-950 shadow-sm" : "text-slate-500"
                }">
                  🏖️ Baki Pasir
                </button>
                <button type="button" data-board-mode="notebook" class="px-2.5 py-1 rounded-lg text-[11px] font-black transition cursor-pointer ${
                  !isSand ? "bg-sky-500 text-white shadow-sm" : "text-slate-500"
                }">
                  📓 Buku Tulis
                </button>
              </div>

              <button id="btn-toggle-led" type="button" class="px-2.5 py-1.5 rounded-xl text-[11px] font-black transition cursor-pointer ${
                state.ledGuideEnabled ? "bg-emerald-500 text-white shadow-sm" : "bg-slate-200 text-slate-500"
              }">
                ${state.ledGuideEnabled ? "💡 LED: ON" : "💡 LED: OFF"}
              </button>
            </div>

            <span id="writing-step-badge" class="text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-300 px-3 py-1 rounded-full">
              💡 Langkah 1
            </span>
          </div>

          <p class="text-xs sm:text-sm text-slate-600 font-bold">
            ${escapeHtml(activity.panduan)}
          </p>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <div class="flex items-center gap-1.5 px-1">
                ${crayons
                  .map(
                    (c) => `
                  <button
                    type="button"
                    data-pen-color="${c.val}"
                    title="Warna ${c.label}"
                    class="w-7 h-7 rounded-full border-2 border-white shadow-sm ${c.cls} cursor-pointer transition ${
                      state.penColor === c.val ? "ring-4 ring-amber-300 scale-110" : "hover:scale-110"
                    }"
                  ></button>
                `
                  )
                  .join("")}
              </div>

              <button id="btn-clear-canvas" type="button" class="text-xs font-extrabold text-rose-600 bg-white border-2 border-rose-200 px-3 py-1.5 rounded-xl hover:bg-rose-50 btn-3d cursor-pointer">
                🧹 Ratakan
              </button>
            </div>

            ${
              letters.length > 1
                ? `<div id="writing-word-strip" class="flex flex-wrap items-center gap-1.5"></div>`
                : ""
            }
          </div>

          <div
            class="relative border-[5px] ${boardBgStyle} rounded-3xl overflow-hidden min-h-[270px] sm:min-h-[320px] flex-1 shadow-inner select-none"
            style="touch-action: none;"
          >
            ${
              !isSand
                ? `
              <div class="absolute left-0 right-0 top-[22%] border-b-2 border-sky-200/70 pointer-events-none"></div>
              <div class="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-b-2 border-dashed border-rose-300/75 pointer-events-none"></div>
              <div class="absolute left-0 right-0 bottom-[22%] border-b-2 border-sky-300/80 pointer-events-none"></div>
            `
                : `
              <div class="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-b-2 border-dashed border-amber-400/50 pointer-events-none"></div>
            `
            }

            <canvas id="guide-canvas" class="absolute inset-0 w-full h-full pointer-events-none block"></canvas>
            <canvas id="tracing-canvas" class="absolute inset-0 w-full h-full cursor-crosshair block" style="touch-action: none;"></canvas>
          </div>

          <div id="draw-status" class="text-center text-xs sm:text-sm text-slate-500 font-bold">
            💡 Mulai dari angka 1, ikuti lampu LED yang bergerak ke bintang ★!
          </div>
        </div>
      `;
    }

    if (activity.tipe === "tebak") {
      const optionLabels = ["A", "B", "C", "D"];
      const pastelBorders = [
        "border-sky-300 bg-sky-50/70 hover:bg-sky-100",
        "border-violet-300 bg-violet-50/70 hover:bg-violet-100",
        "border-amber-300 bg-amber-50/70 hover:bg-amber-100"
      ];

      const parseOptionVisual = (text) => {
        const trimmed = String(text).trim();
        const spaceIdx = trimmed.indexOf(" ");
        if (spaceIdx > 0) {
          const firstToken = trimmed.slice(0, spaceIdx);
          const rest = trimmed.slice(spaceIdx + 1).trim();
          if (/[^\w\s.,!?()-]/.test(firstToken) && firstToken.length <= 6) {
            return { emoji: firstToken, label: rest };
          }
        }
        return { emoji: "", label: trimmed };
      };

      const optionsHtml = activity.pilihan
        .map((pil, idx) => {
          const isWrong = state.wrongOptions.includes(idx);
          const isCorrectAndSolved = state.quizSolved && idx === activity.jawaban;
          const shouldShake = state.lastWrongIdx === idx;
          const parsed = parseOptionVisual(pil);

          let btnStyle = `${pastelBorders[idx % pastelBorders.length]} text-slate-800`;
          if (isCorrectAndSolved) {
            btnStyle = "bg-gradient-to-b from-emerald-400 to-emerald-500 border-emerald-600 text-white scale-105";
          } else if (isWrong) {
            btnStyle = "bg-rose-100 border-rose-300 text-rose-600 opacity-65 cursor-not-allowed";
          } else if (state.quizSolved) {
            btnStyle = "opacity-40 border-slate-200 bg-slate-50 text-slate-400";
          }

          return `
            <button
              type="button"
              data-quiz-idx="${idx}"
              ${state.quizSolved || isWrong ? "disabled" : ""}
              class="btn-3d p-4 sm:p-5 rounded-3xl border-[3px] text-lg sm:text-xl font-fredoka font-bold text-center flex flex-col items-center justify-center gap-2 cursor-pointer ${btnStyle} ${
                shouldShake ? "animate-shake" : ""
              }"
            >
              <span class="text-[11px] font-black px-2.5 py-0.5 rounded-full ${
                isCorrectAndSolved ? "bg-white/25 text-white" : "bg-white/85 text-slate-500"
              }">
                ${isCorrectAndSolved ? "✓ BENAR" : isWrong ? "✗ COBA LAGI" : `PILIHAN ${optionLabels[idx] || idx + 1}`}
              </span>
              ${parsed.emoji ? renderIllustration(parsed.emoji, parsed.label, "md") : ""}
              <span>${escapeHtml(parsed.label)}</span>
            </button>
          `;
        })
        .join("");

      return `
        <div class="space-y-6 flex-1 flex flex-col justify-center py-3 card-enter">
          <div class="text-center space-y-2">
            <span class="text-xs font-black text-purple-700 bg-purple-100 border-2 border-purple-200 px-4 py-1 rounded-full uppercase tracking-wider inline-block">
              🎯 Tebak Kata &amp; Gambar
            </span>
            <h3 class="font-fredoka text-xl sm:text-2xl text-slate-800 font-bold leading-snug">
              ${escapeHtml(activity.soal)}
            </h3>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            ${optionsHtml}
          </div>

          ${
            state.quizSolved
              ? `<div class="bg-emerald-100 border-2 border-emerald-300 text-emerald-800 rounded-2xl py-3 px-4 text-center font-fredoka font-bold text-base card-enter">
                  🎉 YEAY BENAR! Kamu dapat +10 Bintang! ⭐
                </div>`
              : state.wrongOptions.length > 0
                ? `<div class="bg-rose-50 border-2 border-rose-200 text-rose-600 rounded-2xl py-2.5 px-4 text-center font-bold text-sm">
                    💪 Belum tepat, yuk coba pilihan lainnya!
                  </div>`
                : ""
          }
        </div>
      `;
    }

    return "";
  }

  // ============================================================
  // RENDER SCREEN 2: MISI HARIAN
  // ============================================================
  function renderMission() {
    const day = getCurrentDay();
    const activity = getCurrentActivity();
    if (!day || !activity) return "";

    const totalSteps = day.aktivitas.length;
    const isLast = state.currentActivityIndex === totalSteps - 1;
    const isNextDisabled = activity.tipe === "tebak" && !state.quizSolved;

    const stepDotsHtml = day.aktivitas
      .map((_, i) => {
        if (i < state.currentActivityIndex) {
          return `<span class="h-3 flex-1 rounded-full bg-emerald-400 transition-all"></span>`;
        }
        if (i === state.currentActivityIndex) {
          return `<span class="h-3 flex-[1.6] rounded-full bg-amber-400 ring-2 ring-amber-200 transition-all"></span>`;
        }
        return `<span class="h-3 flex-1 rounded-full bg-slate-200 transition-all"></span>`;
      })
      .join("");

    return `
      <div class="space-y-4">
        <div class="bg-white/95 rounded-3xl p-3.5 shadow-sm border-2 border-white space-y-3">
          <div class="flex items-center justify-between gap-2">
            <button id="btn-back-home" type="button" class="btn-3d bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs px-3.5 py-2 rounded-2xl flex items-center gap-1.5 cursor-pointer">
              ← Peta
            </button>

            <div class="text-center flex-1 px-2 min-w-0">
              <span class="text-[11px] font-black text-amber-600 uppercase tracking-wider block">
                Hari ke-${day.hari}
              </span>
              <span class="font-fredoka text-sm sm:text-base text-slate-800 font-bold truncate block">
                ${escapeHtml(day.judul)}
              </span>
            </div>

            <button
              id="btn-voice-bar-play"
              type="button"
              class="btn-3d ${
                state.isSpeaking
                  ? "bg-rose-500 hover:bg-rose-600 text-white animate-pulse"
                  : state.isTtsLoading
                    ? "bg-sky-500 text-white opacity-75"
                    : "btn-3d-emerald"
              } px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              ${
                state.isSpeaking
                  ? `<i class="fa-solid fa-stop-circle"></i> Berhenti`
                  : state.isTtsLoading
                    ? `<i class="fa-solid fa-spinner fa-spin"></i> Memuat...`
                    : `<i class="fa-solid fa-volume-high"></i> Dengarkan`
              }
            </button>
          </div>

          <div class="flex items-center gap-1.5 px-1">${stepDotsHtml}</div>
        </div>

        <div class="bg-gradient-to-r from-amber-100 to-yellow-50 border-[3px] border-amber-300 rounded-3xl p-3.5 flex gap-3.5 items-center shadow-sm">
          <button id="btn-mascot-voice" type="button" class="w-16 h-16 sm:w-20 sm:h-20 shrink-0 cursor-pointer" title="Ketuk Bolo untuk mengulang suara">
            <div id="mission-mascot-avatar" class="w-full h-full ${state.mascotMood === "happy" ? "bolo-happy" : "bolo-idle"}">
              ${getMascotSVG(state.mascotMood, state.isSpeaking)}
            </div>
          </button>

          <div class="flex-1 bg-white p-3.5 rounded-2xl border-2 border-amber-200 shadow-sm relative">
            <p id="mascot-line-text" class="text-xs sm:text-sm font-extrabold text-slate-700 leading-relaxed">
              ${escapeHtml(state.mascotLine)}
            </p>
            <button id="btn-repeat-voice" type="button" class="text-xs text-emerald-600 font-black inline-flex items-center gap-1 mt-1.5 hover:underline cursor-pointer">
              🔊 Ulangi Suara Bolo
            </button>
          </div>
        </div>

        <div class="toy-card rounded-[2rem] p-5 sm:p-7 min-h-[410px] flex flex-col justify-between">
          ${renderActivityContent(activity)}

          <div class="mt-6 pt-4 border-t-2 border-slate-100 flex items-center justify-between gap-3">
            <button
              id="btn-prev-activity"
              type="button"
              ${state.currentActivityIndex === 0 ? "disabled" : ""}
              class="btn-3d bg-slate-100 text-slate-600 disabled:opacity-35 disabled:cursor-not-allowed font-extrabold text-xs sm:text-sm py-3 px-4 sm:px-5 rounded-2xl cursor-pointer"
            >
              ← Kembali
            </button>

            <button
              id="btn-next-activity"
              type="button"
              ${isNextDisabled ? "disabled" : ""}
              class="btn-3d px-6 sm:px-8 py-3 rounded-2xl font-fredoka font-bold text-sm sm:text-base cursor-pointer ${
                isNextDisabled
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : isLast
                    ? "btn-3d-emerald"
                    : "btn-3d-amber"
              }"
            >
              ${isLast ? "Selesai Hari Ini! 🏆" : "Lanjut →"}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================
  // RENDER SCREEN 3: PERAYAAN SELESAI MISI HARIAN
  // ============================================================
  function renderDayComplete() {
    const profile = getActiveProfile();
    const day = getCurrentDay();
    const missions = window.MISI_30_HARI || [];
    const currentIdx = profile ? profile.currentDayIndex : 0;
    const hasNextDay = currentIdx < missions.length - 1;
    const streak = profile ? getEffectiveStreak(profile) : 0;

    const confettiItems = ["🎉", "⭐", "🏆", "✨", "🎈", "🌟", "🎊"]
      .map(
        (emoji, i) => `
        <span class="confetti text-3xl" style="left: ${6 + i * 14}%; animation-delay: ${i * 0.3}s; animation-duration: ${2.6 + (i % 3) * 0.5}s;">${emoji}</span>
      `
      )
      .join("");

    return `
      <div class="text-center py-4 relative">
        <div class="no-print pointer-events-none fixed inset-0 overflow-hidden z-0">${confettiItems}</div>

        <div class="toy-card rounded-[2.2rem] p-7 sm:p-10 max-w-lg mx-auto space-y-6 relative z-10 card-enter border-amber-300">
          <div class="w-32 h-32 mx-auto bolo-happy">${getMascotSVG("happy", false)}</div>

          <div class="space-y-2">
            <span class="bg-emerald-100 text-emerald-700 font-black text-xs px-4 py-1.5 rounded-full uppercase tracking-wider">
              🏆 Misi Hari ke-${day.hari} Tuntas!
            </span>
            <h2 class="font-fredoka text-3xl sm:text-4xl font-bold text-slate-800">
              Hebat Sekali ${escapeHtml(profile?.name || "Bolo")}!
            </h2>
            <p class="text-sm sm:text-base text-slate-600 font-bold">
              Kamu berhasil menyelesaikan <strong>"${escapeHtml(day.judul)}"</strong>!
            </p>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3">
            <div class="bg-gradient-to-r from-amber-50 to-yellow-100 border-[3px] border-amber-300 rounded-3xl p-3.5 inline-flex items-center gap-2.5 shadow-sm">
              <span class="text-3xl animate-bounce">⭐</span>
              <div class="text-left">
                <div class="font-fredoka text-xl font-bold text-amber-700">+${state.lastEarnedBonus} Bintang!</div>
                <div class="text-[11px] font-extrabold text-amber-800/70">Total: ${profile?.starCount || 0} ⭐</div>
              </div>
            </div>

            ${
              streak > 0
                ? `<div class="bg-orange-50 border-[3px] border-orange-300 rounded-3xl p-3.5 inline-flex items-center gap-2 shadow-sm">
                    <span class="text-3xl">🔥</span>
                    <div class="text-left">
                      <div class="font-fredoka text-xl font-bold text-orange-600">${streak} Hari</div>
                      <div class="text-[11px] font-extrabold text-orange-700/70">Streak Aktif!</div>
                    </div>
                  </div>`
                : ""
            }
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
            ${
              hasNextDay
                ? `<button id="btn-go-next-day" type="button" class="btn-3d btn-3d-emerald px-7 py-3.5 rounded-2xl font-fredoka font-bold text-base flex items-center gap-2 cursor-pointer">🚀 Lanjut Hari ke-${day.hari + 1}</button>`
                : ""
            }
            <button id="btn-complete-shop" type="button" class="btn-3d btn-3d-violet px-6 py-3.5 rounded-2xl font-fredoka font-bold text-base flex items-center gap-2 cursor-pointer">
              🛍️ Tukar Bintang
            </button>
            <button id="btn-complete-home" type="button" class="btn-3d btn-3d-amber px-6 py-3.5 rounded-2xl font-fredoka font-bold text-base flex items-center gap-2 cursor-pointer">
              🗺️ Peta Petualangan
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================
  // RENDER SCREEN 4: SERTIFIKAT WISUDA 30 HARI
  // ============================================================
  function renderCertificate() {
    const profile = getActiveProfile();
    if (!profile) return renderProfilesScreen();

    const confettiItems = ["🎉", "⭐", "🏆", "✨", "🎈", "🌟", "🎓", "🎊"]
      .map(
        (emoji, i) => `
        <span class="confetti text-2xl" style="left: ${8 + i * 11.5}%; animation-delay: ${i * 0.35}s; animation-duration: ${2.8 + (i % 3) * 0.6}s;">${emoji}</span>
      `
      )
      .join("");

    const tanggal = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    return `
      <div class="text-center space-y-6 relative overflow-hidden py-4">
        <div class="no-print pointer-events-none fixed inset-0 overflow-hidden z-0">${confettiItems}</div>

        <div class="print-card bg-white border-[6px] border-amber-400 rounded-[2.2rem] p-6 sm:p-9 shadow-2xl max-w-xl mx-auto space-y-5 relative z-10 overflow-hidden card-enter">
          <div class="absolute -top-1 -right-1 w-28 h-28 overflow-hidden pointer-events-none">
            <div class="bg-amber-400 text-amber-950 font-black text-[10px] tracking-wider uppercase py-1.5 text-center w-36 transform rotate-45 translate-x-7 translate-y-6 shadow-sm">
              LULUS 30 HARI
            </div>
          </div>

          <div class="flex flex-col items-center space-y-2 pt-2">
            <div class="w-24 h-24 bolo-happy">${getMascotSVG("happy", false)}</div>
            <span class="bg-emerald-100 text-emerald-700 font-black text-xs px-4 py-1.5 rounded-full uppercase tracking-wider">
              🎓 Sertifikat Kelulusan Sinau Moco Tulis
            </span>
            <h2 class="font-fredoka text-2xl sm:text-3xl font-bold text-slate-800">
              Selamat! Kamu Juara Membaca!
            </h2>
          </div>

          <div class="bg-amber-50 border-[3px] border-dashed border-amber-300 rounded-3xl p-4 space-y-3">
            <div>
              <p class="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Diberikan Kepada:</p>
              <input id="input-student-name" type="text" value="${escapeHtml(profile.name)}" aria-label="Nama Anak" class="w-full text-center font-fredoka text-2xl sm:text-3xl font-bold text-emerald-700 bg-transparent border-b-2 border-amber-300 focus:border-emerald-500 focus:outline-none pb-1" />
            </div>

            <div>
              <p class="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Putra / Putri dari Orang Tua / Pendamping:</p>
              <input id="input-parent-name" type="text" placeholder="Ketuk untuk isi nama Orang Tua" value="${escapeHtml(profile.parentName)}" aria-label="Nama Orang Tua" class="w-full text-center font-fredoka text-base sm:text-lg font-bold text-sky-700 bg-transparent border-b-2 border-amber-200 focus:border-sky-500 focus:outline-none pb-0.5" />
            </div>
          </div>

          <p class="text-sm text-slate-600 font-semibold leading-relaxed">
            Telah menuntaskan seluruh <strong>Petualangan 30 Hari BOLO Sinau Moco Tulis (Metode Suku Kata)</strong> dan berhasil menguasai huruf, suku kata, membaca, serta menulis dengan luar biasa!
          </p>

          <div class="grid grid-cols-2 gap-3">
            <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3">
              <span class="text-2xl block">📚</span>
              <span class="font-fredoka text-lg font-bold text-emerald-700">30 / 30 Hari</span>
              <span class="block text-[11px] text-slate-500 font-bold">Misi Tuntas</span>
            </div>
            <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3">
              <span class="text-2xl block">⭐</span>
              <span class="font-fredoka text-lg font-bold text-amber-600">${profile.starCount} Bintang</span>
              <span class="block text-[11px] text-slate-500 font-bold">Total Bintang</span>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-bold px-2">
            <div>Lulus pada: <span class="text-slate-700">${tanggal}</span></div>
            <div class="text-center">
              <span class="block text-[10px] uppercase tracking-wider text-slate-400">Orang Tua / Pendamping</span>
              <div class="h-7"></div>
              <span id="cert-parent-sign" class="border-t border-slate-300 pt-1 px-4 text-slate-700 font-extrabold">
                ${escapeHtml(profile.parentName || "Orang Tua Hebat")}
              </span>
            </div>
          </div>

          <div class="no-print flex flex-wrap items-center justify-center gap-3 pt-2">
            <button id="btn-cert-voice" type="button" class="btn-3d btn-3d-emerald px-5 py-2.5 rounded-2xl font-fredoka font-bold text-sm cursor-pointer">
              🔊 Ucapan Selamat
            </button>
            <button id="btn-cert-print" type="button" class="btn-3d btn-3d-sky px-5 py-2.5 rounded-2xl font-fredoka font-bold text-sm cursor-pointer">
              🖨️ Cetak Sertifikat
            </button>
            <button id="btn-cert-home" type="button" class="btn-3d btn-3d-amber px-5 py-2.5 rounded-2xl font-fredoka font-bold text-sm cursor-pointer">
              🗺️ Peta Petualangan
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ============================================================
  // BINDING EVENT & RENDER UTAMA
  // ============================================================
  function bindEvents() {
    const logoBtn = document.getElementById("btn-logo-home");
    if (logoBtn) {
      logoBtn.addEventListener("click", () => {
        if (state.screen === "profiles") return;
        goHome();
      });
    }

    document.getElementById("btn-open-parent-menu")?.addEventListener("click", openParentMenu);
    document.getElementById("btn-switch-profile")?.addEventListener("click", goProfiles);
    document.getElementById("header-star-badge")?.addEventListener("click", openRewardShop);

    document.getElementById("btn-close-chest-modal")?.addEventListener("click", () => {
      playSfx("pop");
      state.chestRewardModal = null;
      render();
    });

    document.querySelectorAll("[data-pick-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setTheme(btn.getAttribute("data-pick-theme"));
      });
    });

    if (state.parentGateChallenge) {
      document.getElementById("btn-close-parent-gate")?.addEventListener("click", closeParentModals);
      document.getElementById("parent-gate-input")?.addEventListener("input", (e) => {
        state.parentGateChallenge.input = e.target.value;
      });
      document.getElementById("parent-gate-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const ans = parseInt(state.parentGateChallenge.input, 10);
        if (ans === state.parentGateChallenge.answer) {
          playSfx("correct");
          state.parentGateChallenge = null;
          state.isParentModalOpen = true;
          render();
        } else {
          playSfx("wrong");
          state.parentGateChallenge.error = true;
          state.parentGateChallenge.input = "";
          render();
          document.getElementById("parent-gate-input")?.focus();
        }
      });
    }

    if (state.isParentModalOpen) {
      document.getElementById("btn-close-parent-menu")?.addEventListener("click", closeParentModals);
      document.getElementById("pm-btn-report")?.addEventListener("click", () => {
        state.isParentModalOpen = false;
        render();
        openStoryAndReport("report");
      });
      document.getElementById("pm-btn-voice")?.addEventListener("click", openVoiceSettings);
      document.getElementById("pm-btn-freemode")?.addEventListener("click", toggleFreeMode);
      document.getElementById("pm-btn-sfx")?.addEventListener("click", toggleSfx);
      document.getElementById("pm-btn-lock")?.addEventListener("click", toggleParentLock);
      document.getElementById("pm-btn-restart")?.addEventListener("click", restartActiveChild);
    }

    if (state.editingSlotId !== null) {
      document.getElementById("btn-close-modal")?.addEventListener("click", closeProfileModal);
      document.getElementById("btn-cancel-modal")?.addEventListener("click", closeProfileModal);

      document.getElementById("modal-child-name")?.addEventListener("input", (e) => {
        state.formName = e.target.value;
      });
      document.getElementById("modal-parent-name")?.addEventListener("input", (e) => {
        state.formParentName = e.target.value;
      });

      document.querySelectorAll("[data-pick-avatar]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playSfx("pop");
          state.formAvatar = btn.getAttribute("data-pick-avatar");
          render();
        });
      });

      document.getElementById("profile-modal-form")?.addEventListener("submit", saveProfileModal);
    }

    if (state.screen === "profiles") {
      document.querySelectorAll("[data-add-slot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openProfileModal(parseInt(btn.getAttribute("data-add-slot"), 10), true);
        });
      });

      document.querySelectorAll("[data-select-slot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectProfile(parseInt(btn.getAttribute("data-select-slot"), 10));
        });
      });

      document.querySelectorAll("[data-edit-slot]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          openProfileModal(parseInt(btn.getAttribute("data-edit-slot"), 10), false);
        });
      });

      document.querySelectorAll("[data-delete-slot]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteProfileSlot(parseInt(btn.getAttribute("data-delete-slot"), 10));
        });
      });
    }

    if (state.screen === "home") {
      document.querySelectorAll("[data-home-tab]").forEach((btn) => {
        btn.addEventListener("click", () => setHomeTab(btn.getAttribute("data-home-tab")));
      });

      document.querySelectorAll("[data-start-exam]").forEach((btn) => {
        btn.addEventListener("click", () => openExamStage(btn.getAttribute("data-start-exam")));
      });

      document.getElementById("btn-open-story-book")?.addEventListener("click", () => openStoryAndReport("story"));
      document.getElementById("btn-open-balloon-game")?.addEventListener("click", openBalloonGame);
      document.getElementById("btn-open-reading-studio")?.addEventListener("click", openReadingStudio);
      document.getElementById("btn-open-shop")?.addEventListener("click", openRewardShop);
      document.getElementById("btn-latihan-shop")?.addEventListener("click", openRewardShop);
      document.getElementById("btn-hero-mascot-shop")?.addEventListener("click", openRewardShop);

      document.querySelectorAll("[data-claim-chest]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          claimTreasureChest(parseInt(btn.getAttribute("data-claim-chest"), 10), e);
        });
      });

      document.querySelectorAll("[data-map-view]").forEach((btn) => {
        btn.addEventListener("click", () => {
          setMapView(btn.getAttribute("data-map-view"));
        });
      });

      const editActiveBtn = document.getElementById("btn-edit-active-profile");
      if (editActiveBtn && state.activeProfileId) {
        editActiveBtn.addEventListener("click", () => openProfileModal(state.activeProfileId, false));
      }

      const playNextBtn = document.getElementById("btn-play-next-day");
      if (playNextBtn) {
        playNextBtn.addEventListener("click", () => {
          startDay(parseInt(playNextBtn.getAttribute("data-next-idx"), 10));
        });
      }

      document.querySelectorAll("[data-day-idx]").forEach((card) => {
        card.addEventListener("click", () => {
          const idx = parseInt(card.getAttribute("data-day-idx"), 10);
          const accessible = card.getAttribute("data-accessible") === "true";
          if (accessible) {
            startDay(idx);
          } else {
            playSfx("wrong");
            showToast("🔒 Selesaikan hari sebelumnya dulu, atau buka Mode Bebas di ⚙️ Ortu!");
          }
        });
      });

      document.getElementById("btn-open-cert")?.addEventListener("click", () => {
        playSfx("fanfare");
        state.screen = "certificate";
        render();
      });
    }

    if (state.screen === "mission") {
      const activity = getCurrentActivity();

      document.getElementById("btn-back-home")?.addEventListener("click", goHome);
      document.getElementById("btn-practice-pronounce")?.addEventListener("click", openPronunciationForCurrentActivity);

      document.getElementById("btn-voice-bar-play")?.addEventListener("click", () => {
        if (state.isSpeaking || state.isTtsLoading) {
          stopSpeech();
        } else {
          playSfx("pop");
          speakText(getActivitySpeech(activity));
        }
      });

      const repeatVoice = () => {
        playSfx("pop");
        speakText(getActivitySpeech(activity));
      };

      document.getElementById("btn-mascot-voice")?.addEventListener("click", repeatVoice);
      document.getElementById("btn-repeat-voice")?.addEventListener("click", repeatVoice);
      document.getElementById("btn-play-activity-audio")?.addEventListener("click", repeatVoice);

      const bounceAndSpeak = (el) => {
        el.classList.remove("animate-boing");
        void el.offsetWidth;
        el.classList.add("animate-boing");
        repeatVoice();
      };
      const flashcardBtn = document.getElementById("btn-flashcard-tap");
      const pictureBtn = document.getElementById("btn-picture-tap");
      if (flashcardBtn) flashcardBtn.addEventListener("click", () => bounceAndSpeak(flashcardBtn));
      if (pictureBtn) pictureBtn.addEventListener("click", () => bounceAndSpeak(pictureBtn));

      document.getElementById("btn-toggle-tips")?.addEventListener("click", () => {
        playSfx("pop");
        state.showParentTips = !state.showParentTips;
        render();
      });

      document.querySelectorAll("[data-blend-tile]").forEach((tile) => {
        tile.addEventListener("click", () => {
          playSinglePhonemeTile(parseInt(tile.getAttribute("data-blend-tile"), 10));
        });
      });

      document.getElementById("btn-blend-all")?.addEventListener("click", runFullBlending);

      document.querySelectorAll("[data-quiz-idx]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          handleQuizAnswer(parseInt(btn.getAttribute("data-quiz-idx"), 10), e);
        });
      });

      document.getElementById("btn-prev-activity")?.addEventListener("click", () => {
        goToActivity(state.currentActivityIndex - 1);
      });
      document.getElementById("btn-next-activity")?.addEventListener("click", nextActivity);

      if (activity && activity.tipe === "tulis") {
        initWritingBoard();
      }
    }

    if (state.screen === "day_complete") {
      const profile = getActiveProfile();
      document.getElementById("btn-go-next-day")?.addEventListener("click", () => {
        if (profile) startDay(profile.currentDayIndex + 1);
      });
      document.getElementById("btn-complete-shop")?.addEventListener("click", openRewardShop);
      document.getElementById("btn-complete-home")?.addEventListener("click", goHome);
    }

    if (state.screen === "certificate") {
      document.getElementById("input-student-name")?.addEventListener("input", (e) => {
        updateActiveProfile((p) => {
          p.name = e.target.value;
        });
      });

      document.getElementById("input-parent-name")?.addEventListener("input", (e) => {
        const val = e.target.value;
        updateActiveProfile((p) => {
          p.parentName = val;
        });
        const signEl = document.getElementById("cert-parent-sign");
        if (signEl) signEl.textContent = val.trim() || "Orang Tua Hebat";
      });

      document.getElementById("btn-cert-voice")?.addEventListener("click", () => {
        const p = getActiveProfile();
        const nama = p?.name?.trim() || "Bolo";
        const ortu = p?.parentName?.trim() ? `, kebanggaan ${p.parentName.trim()}` : "";
        speakText(
          `Selamat ${nama}${ortu}! Kamu sudah lulus petualangan tiga puluh hari Bolo Sinau dan sekarang juara membaca dan menulis! Hebat sekali!`,
          { allowFallback: true }
        );
      });

      document.getElementById("btn-cert-print")?.addEventListener("click", () => window.print());
      document.getElementById("btn-cert-home")?.addEventListener("click", goHome);
    }
  }

  function render() {
    applyThemeToDocument();

    const root = document.getElementById("root");
    if (!root) return;

    if (!window.MISI_30_HARI || !window.MISI_30_HARI.length) {
      root.innerHTML = `
        <div class="max-w-md mx-auto mt-16 toy-card p-6 rounded-3xl text-center space-y-2">
          <div class="text-4xl">⚠️</div>
          <h2 class="font-fredoka text-lg font-bold text-rose-600">File data-misi.js belum terbaca</h2>
          <p class="text-sm text-slate-600 font-semibold">Pastikan file <b>data-misi.js</b> ada di satu folder yang sama dengan <b>index.html</b>.</p>
        </div>
      `;
      return;
    }

    if (writingBoardCtrl) {
      writingBoardCtrl.cleanup();
      writingBoardCtrl = null;
    }

    let screenHtml = "";
    if (state.screen === "profiles") screenHtml = renderProfilesScreen();
    else if (state.screen === "home") screenHtml = renderHome();
    else if (state.screen === "mission") screenHtml = renderMission();
    else if (state.screen === "day_complete") screenHtml = renderDayComplete();
    else if (state.screen === "certificate") screenHtml = renderCertificate();

    root.innerHTML = `
      <div class="max-w-5xl mx-auto px-4 py-5 md:py-8">
        ${renderHeader()}

        <div
          id="bolo-toast"
          class="no-print ${state.toastMessage ? "" : "hidden"} fixed bottom-5 left-1/2 -translate-x-1/2 z-[90] bg-slate-900/95 text-white text-xs sm:text-sm font-extrabold px-5 py-3 rounded-2xl shadow-xl text-center max-w-[90vw] border-2 border-amber-400"
        >
          ${escapeHtml(state.toastMessage)}
        </div>

        ${screenHtml}
        ${renderProfileModal()}
        ${renderParentGateModal()}
        ${renderParentMenuModal()}
        ${renderChestRewardModal()}
      </div>
    `;

    bindEvents();
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
  }

  render();

  if (window.BoloVoiceManager?.getStaticManifest) {
    window.BoloVoiceManager.getStaticManifest().then((m) => {
      if (localStorage.getItem("bolo_voice") === null && Array.isArray(m.voices) && m.voices.length > 0) {
        state.voice = m.voices[0];
        render();
      }
    });
  }
})();
