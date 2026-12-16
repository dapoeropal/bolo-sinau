// ============================================================
// BOLO Sinau Moco Tulis - Metode Fonik + 5 Profil Anak
// Upgrade: Pilihan Suara AI (Gemini TTS) + Ilustrasi Stiker HD
// ============================================================

(function () {
  "use strict";

  const PROFILES_KEY = "bolo_profiles_v1";
  const ACTIVE_PROFILE_KEY = "bolo_active_profile_id";
  const GEMINI_KEY_STORAGE = "gemini_api_key";

  const AVATARS = ["🦁", "🐰", "🐼", "🦊", "🐱", "🦖", "🦄", "🐻", "🚀", "🦋"];

  const VOICES = [
    { id: "local", name: "📱 Suara HP (Gratis & Cepat)" },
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
    {
      ring: "border-emerald-300",
      softBg: "from-emerald-50 to-teal-50",
      badge: "bg-emerald-100 text-emerald-700",
      btn: "btn-3d-emerald"
    },
    {
      ring: "border-sky-300",
      softBg: "from-sky-50 to-blue-50",
      badge: "bg-sky-100 text-sky-700",
      btn: "btn-3d-sky"
    },
    {
      ring: "border-violet-300",
      softBg: "from-violet-50 to-purple-50",
      badge: "bg-violet-100 text-violet-700",
      btn: "btn-3d-violet"
    },
    {
      ring: "border-rose-300",
      softBg: "from-rose-50 to-pink-50",
      badge: "bg-rose-100 text-rose-700",
      btn: "btn-3d-amber"
    },
    {
      ring: "border-amber-300",
      softBg: "from-amber-50 to-yellow-50",
      badge: "bg-amber-100 text-amber-800",
      btn: "btn-3d-amber"
    }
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
  // HELPER ILUSTRASI VEKTOR KARTUN HD (STIKER BESAR RAMAH ANAK)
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
        box: "w-12 h-12 rounded-2xl border-2 border-white shadow-sm bg-white/90 p-1.5",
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
    const numChannels = 1;
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const byteRate = sampleRate * blockAlign;
    const dataSize = pcmData.byteLength;

    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeString = (v, offset, str) => {
      for (let i = 0; i < str.length; i++) {
        v.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(view, 8, "WAVE");
    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bytesPerSample * 8, true);
    writeString(view, 36, "data");
    view.setUint32(40, dataSize, true);

    const pcmArray = new Uint8Array(pcmData);
    const outArray = new Uint8Array(buffer, 44);
    outArray.set(pcmArray);

    return buffer;
  }

  // Kode Warna Montessori: Vokal = Biru, Konsonan = Merah
  function isVowelSound(str) {
    const clean = String(str || "").trim().toLowerCase();
    return ["a", "i", "u", "e", "o", "ai", "au", "oi"].includes(clean);
  }

  function getMontessoriCardStyle(text) {
    if (isVowelSound(text)) {
      return {
        label: "Vokal (Biru)",
        card: "from-sky-50 to-blue-100 border-sky-400",
        text: "text-blue-600",
        subText: "text-blue-600/45",
        block: "bg-sky-100 border-sky-500 text-blue-700"
      };
    }
    return {
      label: "Konsonan (Merah)",
      card: "from-rose-50 to-red-100 border-rose-400",
      text: "text-rose-600",
      subText: "text-rose-600/45",
      block: "bg-rose-100 border-rose-500 text-rose-700"
    };
  }

  function getVoicePromptPrefix(voiceId) {
    const aturanFonik = "Penting: saat melafalkan bunyi huruf (fonem), ucapkan bunyi konsonan secara murni, singkat, dan lembut tanpa menambahkan vokal 'e' atau 'eh' di belakangnya. ";
    switch (voiceId) {
      case "Fenrir": return aturanFonik + "Bacakan dengan suara paman beruang yang ramah, hangat, dan lucu untuk anak: ";
      case "Puck": return aturanFonik + "Bacakan dengan suara robot pintar yang ceria dan seru untuk anak: ";
      case "Kore": return aturanFonik + "Bacakan dengan suara kakak perempuan yang ceria, lembut, dan semangat untuk anak: ";
      case "Aoede": return aturanFonik + "Bacakan dengan suara ibu peri yang lembut dan ajaib untuk anak: ";
      case "Leda": return aturanFonik + "Bacakan dengan intonasi bunda pendongeng yang ramah dan menyenangkan: ";
      case "Orus": return aturanFonik + "Bacakan dengan suara kakak petualang yang enerjik dan ramah anak: ";
      case "Zephyr": return aturanFonik + "Bacakan dengan suara kakek bijak yang sabar dan hangat: ";
      case "Charon": return aturanFonik + "Bacakan dengan suara ksatria yang gagah namun ramah untuk anak: ";
      default: return aturanFonik + "Bacakan dengan suara ramah dan jelas untuk anak belajar membaca: ";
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
      starCount: 0
    };
  }

  function loadInitialProfiles() {
    const saved = storage.get(PROFILES_KEY, null);
    if (Array.isArray(saved) && saved.length === 5) {
      return saved.map((p, i) => ({
        ...createEmptySlot(i + 1),
        ...p,
        id: i + 1,
        completedDays: Array.isArray(p.completedDays) ? p.completedDays : [],
        starCount: Number(p.starCount) || 0,
        currentDayIndex: Number(p.currentDayIndex) || 0
      }));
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
      title: "Pulau Vokal & Bunyi Awal",
      subtitle: "Minggu 1 • Hari 1–7",
      icon: "🏝️",
      start: 1,
      end: 7,
      headerBg: "from-emerald-400 to-teal-500",
      panelBg: "bg-emerald-50/75 border-emerald-200",
      badgeBg: "bg-emerald-600 text-white"
    },
    {
      title: "Hutan Konsonan Seru",
      subtitle: "Minggu 2 • Hari 8–14",
      icon: "🌳",
      start: 8,
      end: 14,
      headerBg: "from-sky-400 to-blue-500",
      panelBg: "bg-sky-50/75 border-sky-200",
      badgeBg: "bg-sky-600 text-white"
    },
    {
      title: "Taman Rangkai Kata",
      subtitle: "Minggu 3 • Hari 15–21",
      icon: "🎈",
      start: 15,
      end: 21,
      headerBg: "from-violet-400 to-purple-500",
      panelBg: "bg-violet-50/75 border-violet-200",
      badgeBg: "bg-violet-600 text-white"
    },
    {
      title: "Istana Bintang & Wisuda",
      subtitle: "Minggu 4 • Hari 22–30",
      icon: "🚀",
      start: 22,
      end: 30,
      headerBg: "from-amber-400 to-orange-500",
      panelBg: "bg-amber-50/75 border-amber-200",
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
    isSpeaking: false,
    isTtsLoading: false,
    freeMode: storage.get("bolo_free_mode", false),
    sfxEnabled: storage.get("bolo_sfx", true),
    screen: "profiles", // "profiles" | "home" | "mission" | "day_complete" | "certificate"
    currentActivityIndex: 0,
    mascotMood: "idle",
    mascotLine: "Halo Bolo! Ayo main dan belajar bunyi huruf bareng aku!",
    wrongOptions: [],
    quizSolved: false,
    lastWrongIdx: null,
    hasDrawn: false,
    penColor: "#2563eb",
    toastMessage: "",
    blendedRevealed: false,
    lastEarnedBonus: 50,
    showParentTips: false,
    // State Metode Fonik Lengkap (Taktil 3 Tahap, Deteksi, Segmenting, Susun Suku, Cerita Mini)
    writingStage: 1, // 1: Jiplak, 2: Baki Pasir, 3: Mandiri (Kosong)
    detectAnswered: false,
    detectCorrect: false,
    segmentSolved: false,
    pickedSyllables: [],
    syllableSolved: false,
    syllableWrongFlash: false,
    activeStoryWordIdx: -1,
    // Modal Profil
    editingSlotId: null,
    formName: "",
    formParentName: "",
    formAvatar: "🦁",
    openHomeAfterSave: false,
    // Modal Pengaturan Orang Tua & API Key
    isSettingsModalOpen: false,
    isKeyModalOpen: false,
    tempKeyInput: ""
  };

  let toastTimer = null;
  let canvasCleanup = null;
  let blendingTimers = [];
  let tileHighlightTimer = null;
  let speechReqId = 0;
  let ttsAbortController = null;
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
  // ENGINE SUARA (GEMINI AI TTS + FALLBACK SUARA HP NATURAL)
  // ============================================================
  function clearBlendingTimers() {
    blendingTimers.forEach((id) => clearTimeout(id));
    blendingTimers = [];
  }

  function updateVoiceControlsUI() {
    const playBtn = document.getElementById("btn-voice-bar-play");
    if (playBtn) {
      if (state.isSpeaking) {
        playBtn.className = "btn-3d bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer animate-pulse shrink-0";
        playBtn.innerHTML = `<i class="fa-solid fa-stop-circle"></i> Berhenti`;
      } else if (state.isTtsLoading) {
        playBtn.className = "btn-3d bg-sky-500 text-white px-4 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 opacity-75 shrink-0";
        playBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Memuat Suara...`;
      } else {
        playBtn.className = "btn-3d btn-3d-emerald px-4 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0";
        playBtn.innerHTML = `<i class="fa-solid fa-volume-high"></i> Dengarkan`;
      }
    }
  }

  function stopSpeech() {
    speechReqId++;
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
      window.speechSynthesis.cancel();
    }
    state.isSpeaking = false;
    state.isTtsLoading = false;
    updateVoiceControlsUI();
  }

  function speakLocal(text, rate = 0.88) {
    if (!text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text));
    utterance.lang = "id-ID";
    utterance.rate = rate;
    utterance.pitch = 1.06;

    // Pilih suara Bahasa Indonesia terbaik (utamakan Google Bahasa Indonesia)
    const voices = window.speechSynthesis.getVoices();
    const bestIdVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("id") && /google/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("id"));
    if (bestIdVoice) utterance.voice = bestIdVoice;

    state.isSpeaking = true;
    updateVoiceControlsUI();
    utterance.onend = () => {
      state.isSpeaking = false;
      updateVoiceControlsUI();
    };
    utterance.onerror = () => {
      state.isSpeaking = false;
      updateVoiceControlsUI();
    };
    window.speechSynthesis.speak(utterance);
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
    const { rate = 0.88, forceLocal = false } = options;
    if (!text) return;

    stopSpeech();

    const useGemini = !forceLocal && state.voice !== "local" && state.apiKey.trim() !== "";
    if (!useGemini) {
      speakLocal(text, rate);
      return;
    }

    const strictAi = window.BoloVoiceManager?.isStrictAiMode?.() || false;
    const cacheKey = `${state.voice}::${text}`;

    // 1. Cek cache memori sesi
    if (audioCache[cacheKey]) {
      audioPlayer.src = audioCache[cacheKey];
      state.isSpeaking = true;
      updateVoiceControlsUI();
      audioPlayer.play().catch(() => { if (!strictAi) speakLocal(text, rate); });
      return;
    }

    // 2. Cek penyimpanan permanen IndexedDB (hasil pre-download)
    if (window.BoloVoiceManager) {
      const offlineUrl = await window.BoloVoiceManager.getAudioUrl(state.voice, text);
      if (offlineUrl) {
        audioCache[cacheKey] = offlineUrl;
        audioPlayer.src = offlineUrl;
        state.isSpeaking = true;
        updateVoiceControlsUI();
        audioPlayer.play().catch(() => { if (!strictAi) speakLocal(text, rate); });
        return;
      }
    }

    // 3. Ambil dari Gemini lalu simpan permanen ke IndexedDB
    state.isTtsLoading = true;
    updateVoiceControlsUI();
    ttsAbortController = new AbortController();
    const currentSignal = ttsAbortController.signal;

    try {
      const audioUrl = await fetchGeminiAudio(text, state.voice, currentSignal);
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
      audioPlayer.play().catch(() => { if (!strictAi) speakLocal(text, rate); });
    } catch (err) {
      state.isTtsLoading = false;
      updateVoiceControlsUI();
      if (err.name === "AbortError") return;
      if (strictAi) {
        showToast("⚠️ Suara AI belum diunduh / kuota penuh. Unduh dulu di menu ☁️ Unduh Suara.");
      } else {
        if (err.message && err.message.includes("429")) {
          showToast("⚠️ Kuota suara AI penuh. Dialihkan ke Suara HP.");
        }
        speakLocal(text, rate);
      }
    }
  }

  const PHONEME_SET = new Set([
    "a", "i", "u", "e", "o",
    "b", "c", "d", "f", "g", "h", "j", "k", "l", "m",
    "n", "p", "r", "s", "t", "v", "w", "y", "z",
    "ng", "ny", "kh", "sy"
  ]);

  function playAudioSrcOnce(src) {
    return new Promise((resolve, reject) => {
      audioPlayer.src = src;
      state.isSpeaking = true;
      updateVoiceControlsUI();
      const onErr = () => {
        cleanup();
        reject(new Error("AUDIO_LOAD_FAILED"));
      };
      const onPlay = () => {
        cleanup();
        resolve();
      };
      const cleanup = () => {
        audioPlayer.removeEventListener("error", onErr);
        audioPlayer.removeEventListener("playing", onPlay);
      };
      audioPlayer.addEventListener("error", onErr, { once: true });
      audioPlayer.addEventListener("playing", onPlay, { once: true });
      audioPlayer.play().catch((err) => {
        cleanup();
        reject(err);
      });
    });
  }

  async function playPhonemeOrSpeak(letter, fallbackText, explicitAudioFile = "") {
    const clean = String(letter || "").trim().toLowerCase();
    stopSpeech();
    const myReqId = speechReqId;

    // 1. Cek audio hasil upload di IndexedDB (instan)
    if (clean && window.BoloVoiceManager?.getPhonemeAudioUrl) {
      const localUrl = await window.BoloVoiceManager.getPhonemeAudioUrl(clean);
      if (myReqId !== speechReqId) return;
      if (localUrl) {
        try {
          await playAudioSrcOnce(localUrl);
          return;
        } catch {}
      }
    }

    if (myReqId !== speechReqId) return;

    // 2. Cek file ./audio/<huruf>.mp3 di GitHub/cache
    const staticFile = explicitAudioFile || (PHONEME_SET.has(clean) ? `./audio/${clean}.mp3` : "");
    if (staticFile) {
      try {
        await playAudioSrcOnce(staticFile);
        return;
      } catch {
        if (myReqId !== speechReqId) return;
        state.isSpeaking = false;
        updateVoiceControlsUI();
      }
    }

    if (myReqId !== speechReqId) return;

    // 3. Fallback otomatis ke Gemini AI / Suara HP jika file .mp3 belum di-upload
    speakText(fallbackText);
  }

  function playActivityAudio(activity) {
    if (!activity) return;
    const speech = getActivitySpeech(activity);
    if ((activity.tipe === "fonem" || activity.tipe === "suara-gambar") && (activity.audioFile || activity.huruf)) {
      playPhonemeOrSpeak(activity.huruf, speech, activity.audioFile || "");
    } else {
      speakText(speech);
    }
  }

  // ============================================================
  // HELPER PROFIL AKTIF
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
    speakText(`Halo ${profile.name}! Ayo kita belajar membaca bersama Bolo!`);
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
      showToast(`🎉 Profil ${cleanName} siap digunakan!`);
      speakText(`Halo ${cleanName}! Selamat datang di petualangan fonik Bolo!`);
    } else {
      render();
      showToast(`✅ Profil ${cleanName} berhasil diperbarui!`);
    }
  }

  function deleteProfileSlot(slotId) {
    const slot = state.profiles.find((p) => p.id === slotId);
    if (!slot || !slot.isFilled) return;

    const ok = confirm(
      `Hapus profil "${slot.name}" beserta seluruh bintang (${slot.starCount}) dan progres (${slot.completedDays.length} hari)?`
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
    if (activity.tipe === "cerita_mini") {
      return resolveStorySentence(activity.kalimat);
    }
    return "";
  }

  function setDefaultMascotLine(activity) {
    const profile = getActiveProfile();
    const childName = profile?.name || "Bolo";
    if (!activity) return;
    if (activity.tipe === "fonem" || activity.tipe === "suara-gambar") {
      state.mascotLine = `Ayo ${childName}, ketuk kartu huruf atau gambarnya dan tirukan bunyi "${activity.bunyi}" seperti "${activity.kata}"!`;
    } else if (activity.tipe === "blending") {
      state.mascotLine = `Ketuk tiap balok huruf dari kiri ke kanan, lalu tekan "Gabungkan Bunyi" ya ${childName}!`;
    } else if (activity.tipe === "tulis") {
      state.mascotLine = `Pilih warna krayon kesukaanmu, lalu tulis "${activity.huruf}" di papan tulis!`;
    } else if (activity.tipe === "tebak") {
      state.mascotLine = `Dengarkan bunyinya baik-baik ${childName}, jawaban mana yang tepat ya? 🤔`;
    } else if (activity.tipe === "deteksi_bunyi") {
      state.mascotLine = `Pasang telingamu baik-baik ${childName}! Apakah ada bunyi "${activity.bunyiTarget}" pada kata ini? 👂`;
    } else if (activity.tipe === "segmenting") {
      state.mascotLine = `Ayo tepuk tangan sambil mengucapkan "${activity.kata}", ada berapa suku kata ya ${childName}? 👏`;
    } else if (activity.tipe === "susun_suku") {
      state.mascotLine = `Ayo berburu kartu suku kata ${childName}! Ketuk kartu yang tepat untuk menyusun "${activity.kata}"! 🧩`;
    } else if (activity.tipe === "cerita_mini") {
      state.mascotLine = `Yuk baca bersama Orang Tua! Ketuk tiap kata atau tekan "Baca & Tunjuk Kata" ya ${childName}! 📖`;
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
    }, 3000);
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

  // ============================================================
  // SVG MASKOT BOLO
  // ============================================================
  function getMascotSVG(mood = "idle") {
    const isHappy = mood === "happy";
    return `
      <svg viewBox="0 0 130 130" class="w-full h-full drop-shadow-lg">
        ${isHappy ? `<text x="8" y="26" font-size="16">✨</text><text x="104" y="28" font-size="16">⭐</text>` : ""}
        <circle cx="20" cy="68" r="11" fill="#f59e0b" stroke="#ffffff" stroke-width="3.5"/>
        <circle cx="110" cy="68" r="11" fill="#f59e0b" stroke="#ffffff" stroke-width="3.5"/>
        <circle cx="65" cy="68" r="48" fill="#fbbf24" stroke="#ffffff" stroke-width="4.5"/>
        <path d="M27 46 C27 22, 103 22, 103 46 Z" fill="#0ea5e9" stroke="#ffffff" stroke-width="3"/>
        <rect x="22" y="42" width="86" height="8" rx="4" fill="#0284c7"/>
        <rect x="62" y="16" width="6" height="10" rx="3" fill="#f43f5e"/>
        <ellipse cx="65" cy="16" rx="16" ry="4.5" fill="#facc15" stroke="#ea580c" stroke-width="2"/>
        <circle cx="65" cy="16" r="4.5" fill="#ef4444"/>
        ${
          isHappy
            ? `<path d="M39 65 Q47 55 55 65" stroke="#1e293b" stroke-width="5" stroke-linecap="round" fill="none"/>
               <path d="M75 65 Q83 55 91 65" stroke="#1e293b" stroke-width="5" stroke-linecap="round" fill="none"/>`
            : `<circle cx="47" cy="63" r="7.5" fill="#1e293b"/>
               <circle cx="83" cy="63" r="7.5" fill="#1e293b"/>
               <circle cx="44" cy="60" r="2.8" fill="#ffffff"/>
               <circle cx="80" cy="60" r="2.8" fill="#ffffff"/>`
        }
        <ellipse cx="35" cy="75" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.7"/>
        <ellipse cx="95" cy="75" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.7"/>
        ${
          isHappy
            ? `<path d="M48 77 Q65 98 82 77 Z" fill="#e11d48" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
               <path d="M56 85 Q65 92 74 85" fill="#fda4af"/>`
            : `<path d="M50 78 Q65 93 80 78" stroke="#1e293b" stroke-width="5" stroke-linecap="round" fill="none"/>`
        }
      </svg>
    `;
  }

  // ============================================================
  // BLENDING INTERAKTIF
  // ============================================================
  function playSinglePhonemeTile(tileIndex) {
    const activity = getCurrentActivity();
    if (!activity || activity.tipe !== "blending") return;

    clearBlendingTimers();
    playSfx("pop");

    const tiles = document.querySelectorAll("[data-blend-tile]");
    tiles.forEach((el) => el.classList.remove("blend-block-active"));

    clearTimeout(tileHighlightTimer);
    const targetEl = document.querySelector(`[data-blend-tile="${tileIndex}"]`);
    if (targetEl) {
      targetEl.classList.add("blend-block-active");
      tileHighlightTimer = setTimeout(() => {
        targetEl.classList.remove("blend-block-active");
      }, 500);
    }

    const soundText = activity.bunyiPotongan?.[tileIndex] || activity.potongan[tileIndex];
    const part = activity.potongan[tileIndex];
    playPhonemeOrSpeak(part, soundText);
  }

  function runFullBlending() {
    const activity = getCurrentActivity();
    const profile = getActiveProfile();
    if (!activity || activity.tipe !== "blending") return;

    stopSpeech();
    const tiles = document.querySelectorAll("[data-blend-tile]");
    tiles.forEach((el) => el.classList.remove("blend-block-active"));

    const usingAiVoice = state.voice !== "local" && state.apiKey.trim() !== "";
    const slowStepMs = usingAiVoice ? 480 : 650;
    const fastStepMs = 230;
    const n = activity.potongan.length;

    // Pass 1: Perlahan (bunyi satu per satu)
    activity.potongan.forEach((part, idx) => {
      const t = setTimeout(() => {
        tiles.forEach((el) => el.classList.remove("blend-block-active"));
        const tileEl = document.querySelector(`[data-blend-tile="${idx}"]`);
        if (tileEl) tileEl.classList.add("blend-block-active");
        playSfx("pop");
        if (!usingAiVoice) {
          const soundText = activity.bunyiPotongan?.[idx] || part;
          speakLocal(soundText, 0.82);
        }
      }, idx * slowStepMs);
      blendingTimers.push(t);
    });

    // Pass 2: Lebih cepat agar bunyi terasa melebur
    const pass2Start = n * slowStepMs + 180;
    activity.potongan.forEach((_, idx) => {
      const t = setTimeout(() => {
        tiles.forEach((el) => el.classList.remove("blend-block-active"));
        const tileEl = document.querySelector(`[data-blend-tile="${idx}"]`);
        if (tileEl) tileEl.classList.add("blend-block-active");
        playSfx("pop");
      }, pass2Start + idx * fastStepMs);
      blendingTimers.push(t);
    });

    const finalDelay = pass2Start + n * fastStepMs + 180;
    const finalTimer = setTimeout(() => {
      tiles.forEach((el) => el.classList.remove("blend-block-active"));
      state.blendedRevealed = true;
      state.mascotMood = "happy";
      state.mascotLine = `Yey ${profile?.name || "Bolo"}! Bunyinya bergabung jadi "${activity.hasil}"! Keren sekali! 🎉`;

      playSfx("correct");

      const resultBox = document.getElementById("blending-result-box");
      if (resultBox) {
        resultBox.classList.remove("opacity-45", "scale-95", "border-slate-200", "bg-slate-50");
        resultBox.classList.add("opacity-100", "scale-105", "border-emerald-400", "bg-emerald-50", "shadow-lg");
        setTimeout(() => resultBox.classList.remove("scale-105"), 300);
      }

      const mascotText = document.getElementById("mascot-line-text");
      if (mascotText) mascotText.textContent = state.mascotLine;

      const mascotAvatar = document.getElementById("mission-mascot-avatar");
      if (mascotAvatar) {
        mascotAvatar.classList.remove("bolo-idle");
        mascotAvatar.classList.add("bolo-happy");
        mascotAvatar.innerHTML = getMascotSVG("happy");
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

  function resetActivityState() {
    state.wrongOptions = [];
    state.quizSolved = false;
    state.lastWrongIdx = null;
    state.hasDrawn = false;
    state.blendedRevealed = false;
    state.showParentTips = false;
    state.mascotMood = "idle";
    state.writingStage = 1;
    state.detectAnswered = false;
    state.detectCorrect = false;
    state.segmentSolved = false;
    state.pickedSyllables = [];
    state.syllableSolved = false;
    state.syllableWrongFlash = false;
    state.activeStoryWordIdx = -1;
  }

  function resolveStorySentence(raw) {
    const profile = getActiveProfile();
    const nama = (profile?.name || "Bolo").trim();
    const formatted = nama.charAt(0).toUpperCase() + nama.slice(1);
    return String(raw || "").replace(/\{NAMA\}/g, formatted);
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
    resetActivityState();
    state.screen = "mission";

    const activity = getCurrentActivity();
    setDefaultMascotLine(activity);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    playActivityAudio(activity);
  }

  function goToActivity(newIndex) {
    const day = getCurrentDay();
    if (!day || newIndex < 0 || newIndex >= day.aktivitas.length) return;

    stopSpeech();
    playSfx("pop");
    state.currentActivityIndex = newIndex;
    resetActivityState();

    const activity = getCurrentActivity();
    setDefaultMascotLine(activity);
    render();
    playActivityAudio(activity);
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

    state.lastEarnedBonus = bonus;
    playSfx("fanfare");

    if (day.hari === 30) {
      state.screen = "certificate";
      render();
      speakText(`Selamat ${profile.name}! Kamu sudah lulus misi fonik tiga puluh hari dan sekarang pintar membaca dan menulis! Hebat sekali!`);
    } else {
      state.screen = "day_complete";
      state.mascotMood = "happy";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      speakText(`Hore! Selamat ${profile.name}! Misi hari ke ${day.hari} selesai! Kamu mendapat ${bonus} bintang!`);
    }
  }

  function handleQuizAnswer(idx) {
    const activity = getCurrentActivity();
    const profile = getActiveProfile();
    if (!activity || !profile || state.quizSolved || state.wrongOptions.includes(idx)) return;

    if (idx === activity.jawaban) {
      state.quizSolved = true;
      state.lastWrongIdx = null;
      state.mascotMood = "happy";
      state.mascotLine = `Wah pintar sekali ${profile.name}! Telingamu tajam mengenali bunyinya! ⭐`;
      updateActiveProfile((p) => {
        p.starCount += 10;
      });
      playSfx("correct");
      render();
      speakText(`Hore! Jawabanmu benar ${profile.name}! Hebat!`);
    } else {
      state.wrongOptions = [...state.wrongOptions, idx];
      state.lastWrongIdx = idx;
      state.mascotMood = "idle";
      state.mascotLine = `Hampir tepat ${profile.name}! Yuk coba pilih kotak lainnya ya! 💪`;
      playSfx("wrong");
      render();
      speakText("Ayo coba lagi, pasti bisa!");
    }
  }

  function handleDetectAnswer(userSaysYes) {
    const activity = getCurrentActivity();
    const profile = getActiveProfile();
    if (!activity || !profile || state.detectCorrect) return;

    state.detectAnswered = true;
    if (userSaysYes === Boolean(activity.adaBunyi)) {
      state.detectCorrect = true;
      state.mascotMood = "happy";
      state.mascotLine = `Hebat ${profile.name}! ${activity.penjelasan || "Telingamu sangat peka!"} ⭐`;
      updateActiveProfile((p) => { p.starCount += 10; });
      playSfx("correct");
      render();
      speakText(`Betul sekali ${profile.name}! ${activity.penjelasan || ""}`);
    } else {
      state.mascotMood = "idle";
      state.mascotLine = `Yuk dengarkan sekali lagi kata "${activity.kata}" pelan-pelan ya ${profile.name}! 👂`;
      playSfx("wrong");
      render();
      speakText(`Coba dengarkan lagi ya! ${activity.kata}.`);
    }
  }

  function handleSegmentGuess(countGuess) {
    const activity = getCurrentActivity();
    const profile = getActiveProfile();
    if (!activity || !profile || state.segmentSolved) return;

    const correctCount = (activity.sukuKata || []).length;
    if (countGuess === correctCount) {
      state.segmentSolved = true;
      state.mascotMood = "happy";
      state.mascotLine = `Tepat sekali ${profile.name}! "${activity.kata}" punya ${correctCount} suku kata (${activity.sukuKata.join(" - ")})! Ketuk tiap bunyi hurufnya ya! ⭐`;
      updateActiveProfile((p) => { p.starCount += 10; });
      playSfx("correct");
      render();
      speakText(`Betul! ${activity.sukuKata.join(", ")}. Ada ${correctCount} suku kata!`);
    } else {
      state.mascotMood = "idle";
      state.mascotLine = `Hampir tepat ${profile.name}! Coba tepuk tangan sambil ucapkan "${activity.sukuKata.join(" - ")}"! 👏`;
      playSfx("wrong");
      render();
      speakText(`Ayo hitung lagi! ${activity.sukuKata.join(", ")}.`);
    }
  }

  function handlePickSyllable(optionIdx) {
    const activity = getCurrentActivity();
    const profile = getActiveProfile();
    if (!activity || !profile || state.syllableSolved) return;
    if (state.pickedSyllables.includes(optionIdx)) return;

    const nextSlot = state.pickedSyllables.length;
    const chosenText = activity.pilihan[optionIdx];
    const expectedText = activity.target[nextSlot];

    if (chosenText === expectedText) {
      state.pickedSyllables = [...state.pickedSyllables, optionIdx];
      state.syllableWrongFlash = false;
      playSfx("pop");

      if (state.pickedSyllables.length === activity.target.length) {
        state.syllableSolved = true;
        state.mascotMood = "happy";
        state.mascotLine = `Yey ${profile.name}! Kamu berhasil menyusun kata "${activity.kata}"! ⭐`;
        updateActiveProfile((p) => { p.starCount += 10; });
        playSfx("correct");
        render();
        speakText(`Hore! ${activity.target.join(", ")}, jadi ${activity.kata}!`);
      } else {
        render();
        speakText(chosenText, { rate: 0.85 });
      }
    } else {
      state.syllableWrongFlash = true;
      state.mascotLine = `Belum tepat ${profile.name}! Coba cari kartu suku kata untuk "${activity.kata}" ya! 💪`;
      playSfx("wrong");
      render();
      speakText("Coba kartu suku kata yang lain ya!");
    }
  }

  function runStoryWordPointer() {
    const activity = getCurrentActivity();
    if (!activity || activity.tipe !== "cerita_mini") return;

    stopSpeech();
    const sentence = resolveStorySentence(activity.kalimat);
    const words = sentence.split(/\s+/).filter(Boolean);
    const wordEls = document.querySelectorAll("[data-story-word]");
    const stepMs = 700;

    words.forEach((word, idx) => {
      const t = setTimeout(() => {
        wordEls.forEach((el) => el.classList.remove("story-word-active"));
        const target = document.querySelector(`[data-story-word="${idx}"]`);
        if (target) target.classList.add("story-word-active");
        playSfx("pop");
        if (state.voice === "local" || !state.apiKey.trim()) {
          speakLocal(word.replace(/[.,!?]/g, ""), 0.85);
        }
      }, idx * stepMs);
      blendingTimers.push(t);
    });

    const endTimer = setTimeout(() => {
      wordEls.forEach((el) => el.classList.remove("story-word-active"));
      speakText(sentence);
    }, words.length * stepMs + 150);
    blendingTimers.push(endTimer);
  }

  function handleVoiceChange(newVoiceId) {
    stopSpeech();
    state.voice = newVoiceId;
    storage.set("bolo_voice", newVoiceId);

    if (newVoiceId !== "local" && !state.apiKey.trim()) {
      state.isSettingsModalOpen = false;
      state.tempKeyInput = state.apiKey;
      state.isKeyModalOpen = true;
      render();
      showToast("🔑 Masukkan API Key Gemini dulu agar Suara AI bisa aktif!");
      return;
    }

    playSfx("pop");
    const chosen = VOICES.find((v) => v.id === newVoiceId);
    showToast(`🎙️ Suara diganti ke: ${chosen ? chosen.name : newVoiceId}`);
    render();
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

  function restartActiveChild() {
    const profile = getActiveProfile();
    if (!profile) return;
    const ok = confirm(
      `Ulangi progres belajar milik "${profile.name}" dari Hari ke-1?\n(Progres 4 anak lainnya tetap aman!)`
    );
    if (!ok) return;

    stopSpeech();
    updateActiveProfile((p) => {
      p.currentDayIndex = 0;
      p.completedDays = [];
      p.starCount = 0;
    });
    state.isSettingsModalOpen = false;
    state.screen = "home";
    state.mascotMood = "idle";
    render();
    showToast(`🔄 Progres ${profile.name} diulang dari Hari ke-1.`);
  }

  // ============================================================
  // CANVAS MENULIS (POINTER EVENTS + KRAYON PELANGI)
  // ============================================================
  function initCanvas() {
    if (canvasCleanup) {
      canvasCleanup();
      canvasCleanup = null;
    }

    const canvas = document.getElementById("tracing-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let drawing = false;
    let lastPos = null;
    let rainbowHue = 0;

    const setupSize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const onPointerDown = (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const pos = getPos(e);
      lastPos = pos;
      drawing = true;

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = state.penColor === "rainbow" ? `hsl(${rainbowHue}, 90%, 52%)` : state.penColor;
      ctx.fill();

      if (!state.hasDrawn) {
        state.hasDrawn = true;
        playSfx("pop");
        const statusEl = document.getElementById("draw-status");
        if (statusEl) {
          statusEl.textContent = "✨ Keren! Lanjutkan sampai hurufnya rapi ya!";
          statusEl.className = "text-center text-xs sm:text-sm text-emerald-600 font-extrabold";
        }
      }
    };

    const onPointerMove = (e) => {
      if (!drawing || !lastPos) return;
      e.preventDefault();
      const pos = getPos(e);

      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (state.penColor === "rainbow") {
        rainbowHue = (rainbowHue + 4) % 360;
        ctx.strokeStyle = `hsl(${rainbowHue}, 90%, 52%)`;
      } else {
        ctx.strokeStyle = state.penColor;
      }

      ctx.stroke();
      lastPos = pos;
    };

    const onPointerUp = () => {
      drawing = false;
      lastPos = null;
    };

    requestAnimationFrame(setupSize);

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("resize", setupSize);

    const clearBtn = document.getElementById("btn-clear-canvas");
    const onClear = () => {
      playSfx("pop");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      state.hasDrawn = false;
      const statusEl = document.getElementById("draw-status");
      if (statusEl) {
        statusEl.textContent = "✏️ Sentuh atau seret jarimu di papan untuk menulis";
        statusEl.className = "text-center text-xs sm:text-sm text-slate-400 font-bold";
      }
    };
    if (clearBtn) clearBtn.addEventListener("click", onClear);

    document.querySelectorAll("[data-pen-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("pop");
        state.penColor = btn.getAttribute("data-pen-color");
        document.querySelectorAll("[data-pen-color]").forEach((b) => {
          b.classList.remove("ring-4", "ring-amber-300", "scale-110");
        });
        btn.classList.add("ring-4", "ring-amber-300", "scale-110");
      });
    });

    canvasCleanup = () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("resize", setupSize);
      if (clearBtn) clearBtn.removeEventListener("click", onClear);
    };
  }

  function renderHeader() {
    const profile = getActiveProfile();
    const onProfilesScreen = state.screen === "profiles";
    const filledCount = state.profiles.filter((p) => p.isFilled).length;

    return `
      <header class="no-print flex items-center justify-between gap-2.5 mb-6 bg-white/95 backdrop-blur-md rounded-[2rem] px-4 py-3 shadow-lg border-[3px] border-white">
        <button
          id="btn-logo-home"
          type="button"
          class="flex items-center gap-3 text-left group cursor-pointer min-w-0"
          title="${onProfilesScreen ? "Pilih Profil Anak" : "Kembali ke Peta Petualangan"}"
        >
          <div class="w-12 h-12 rounded-2xl overflow-hidden shadow-md bg-gradient-to-br from-emerald-100 to-sky-100 p-0.5 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
            <img
              src="./icon.png"
              alt="Logo BOLO"
              class="w-full h-full object-contain rounded-xl"
              onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';"
            />
            <span style="display:none;" class="text-2xl">🎈</span>
          </div>
          <div class="min-w-0">
            <h1 class="font-fredoka text-lg sm:text-2xl font-bold text-emerald-600 leading-none group-hover:text-emerald-500 transition truncate">
              BOLO Sinau
            </h1>
            <p class="text-[11px] sm:text-xs text-slate-400 font-extrabold mt-0.5 truncate">
              Petualangan Fonik 30 Hari
            </p>
          </div>
        </button>

        <div class="flex items-center gap-2 shrink-0">
          ${
            onProfilesScreen || !profile
              ? `
            <div class="bg-sky-50 border-2 border-sky-200 text-sky-700 px-3 py-1.5 rounded-2xl font-extrabold text-xs hidden sm:flex items-center gap-1.5">
              <span>👨‍👩‍👧‍👦</span>
              <span>${filledCount}/5 Profil</span>
            </div>
          `
              : `
            <button
              id="btn-switch-profile"
              type="button"
              class="btn-3d bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 text-emerald-900 px-3 py-1.5 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
              title="Ganti Profil Anak"
            >
              <span class="text-lg leading-none">${profile.avatar}</span>
              <span class="max-w-[75px] sm:max-w-[120px] truncate">${escapeHtml(profile.name)}</span>
              <i class="fa-solid fa-repeat text-[10px] text-emerald-600"></i>
            </button>

            <div class="bg-gradient-to-r from-amber-100 to-yellow-100 border-2 border-amber-300 text-amber-800 px-3 py-1.5 rounded-2xl font-fredoka font-bold text-sm sm:text-base flex items-center gap-1 shadow-sm">
              <span class="star-wiggle text-base">⭐</span>
              <span>${profile.starCount}</span>
            </div>
          `
          }

          <!-- 1 Tombol Pengaturan Orang Tua Tersendiri -->
          <button
            id="btn-open-settings"
            type="button"
            class="btn-3d bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-700 h-10 px-3 sm:px-3.5 rounded-2xl font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
            title="Pengaturan Orang Tua (Suara, GitHub, Mode Belajar)"
          >
            <i class="fa-solid fa-gear text-sm text-slate-600"></i>
            <span class="hidden sm:inline">Pengaturan</span>
          </button>
        </div>
      </header>
    `;
  }

  // ============================================================
  // RENDER SCREEN 0: PILIH PROFIL 5 ANAK
  // ============================================================
  function renderProfilesScreen() {
    const totalMissions = (window.MISI_30_HARI || []).length || 30;

    const cardsHtml = state.profiles
      .map((slot, idx) => {
        const theme = SLOT_THEMES[idx % SLOT_THEMES.length];

        if (!slot.isFilled) {
          return `
            <button
              type="button"
              data-add-slot="${slot.id}"
              class="day-card group bg-white/75 hover:bg-white border-[3px] border-dashed ${theme.ring} rounded-[2rem] p-5 flex flex-col items-center justify-center text-center min-h-[250px] gap-3 cursor-pointer"
            >
              <span class="text-[11px] font-black px-3 py-0.5 rounded-full ${theme.badge}">
                SLOT ANAK ${slot.id}
              </span>
              <div class="w-20 h-20 rounded-full bg-gradient-to-br ${theme.softBg} border-2 border-white shadow-inner flex items-center justify-center text-4xl group-hover:scale-110 transition">
                ➕
              </div>
              <div>
                <h3 class="font-fredoka text-lg font-bold text-slate-700">Buat Profil Baru</h3>
                <p class="text-xs font-bold text-slate-400 mt-0.5">Isi nama anak & orang tua</p>
              </div>
            </button>
          `;
        }

        const doneCount = slot.completedDays.length;
        const pct = Math.round((doneCount / totalMissions) * 100);
        const isLastActive = state.activeProfileId === slot.id;

        return `
          <div class="toy-card bg-gradient-to-b ${theme.softBg} border-[3px] ${theme.ring} rounded-[2rem] p-5 flex flex-col justify-between min-h-[250px] relative">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-black px-2.5 py-1 rounded-full ${theme.badge}">
                ANAK ${slot.id} ${isLastActive ? "• AKTIF" : ""}
              </span>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  data-edit-slot="${slot.id}"
                  class="w-8 h-8 rounded-xl bg-white/90 hover:bg-white border border-slate-200 text-slate-600 hover:text-emerald-600 flex items-center justify-center text-xs shadow-sm cursor-pointer"
                  title="Edit Profil"
                >
                  <i class="fa-solid fa-pen"></i>
                </button>
                <button
                  type="button"
                  data-delete-slot="${slot.id}"
                  class="w-8 h-8 rounded-xl bg-white/90 hover:bg-rose-50 border border-slate-200 text-slate-400 hover:text-rose-500 flex items-center justify-center text-xs shadow-sm cursor-pointer"
                  title="Hapus Profil"
                >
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
                <span>📚 ${doneCount}/${totalMissions} Hari</span>
                <span class="text-amber-600">⭐ ${slot.starCount}</span>
              </div>
              <div class="w-full bg-white/90 rounded-full h-2.5 overflow-hidden border border-slate-200/70">
                <div class="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all" style="width: ${Math.max(pct, doneCount > 0 ? 6 : 0)}%"></div>
              </div>
            </div>

            <button
              type="button"
              data-select-slot="${slot.id}"
              class="btn-3d ${theme.btn} w-full py-2.5 rounded-2xl font-fredoka font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              ▶ Mulai Belajar
            </button>
          </div>
        `;
      })
      .join("");

    return `
      <div class="space-y-6 card-enter">
        <div class="bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 rounded-[2rem] p-5 sm:p-7 text-white shadow-xl border-4 border-white/80 flex flex-col sm:flex-row items-center gap-5 relative overflow-hidden">
          <div class="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full pointer-events-none"></div>
          <div class="w-24 h-24 sm:w-28 sm:h-28 shrink-0 bolo-idle relative z-10">
            ${getMascotSVG("happy")}
          </div>
          <div class="text-center sm:text-left space-y-1.5 relative z-10">
            <span class="inline-block bg-amber-400 text-amber-950 font-black text-[11px] px-3 py-1 rounded-full uppercase tracking-wider">
              5 Profil Anak Mandiri
            </span>
            <h2 class="font-fredoka text-2xl sm:text-3xl font-bold leading-tight">
              Siapa yang Mau Belajar Hari Ini?
            </h2>
            <p class="text-xs sm:text-sm font-semibold opacity-95 max-w-xl">
              Pilih profil anak di bawah ini, atau buat profil baru lengkap dengan nama Orang Tua / Pendamping. Progres & bintang setiap anak tersimpan sendiri-sendiri!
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
  // RENDER MODAL TAMBAH / EDIT PROFIL & MODAL API KEY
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
              <input
                id="modal-child-name"
                type="text"
                maxlength="30"
                required
                placeholder="Contoh: Arka / Zahra"
                value="${escapeHtml(state.formName)}"
                class="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 focus:outline-none font-bold text-slate-800"
              />
            </div>

            <div class="space-y-1.5">
              <label for="modal-parent-name" class="block text-xs font-black text-slate-600 uppercase tracking-wider">Nama Orang Tua / Pendamping</label>
              <input
                id="modal-parent-name"
                type="text"
                maxlength="40"
                placeholder="Contoh: Ayah Budi & Ibu Sari"
                value="${escapeHtml(state.formParentName)}"
                class="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-sky-400 focus:ring-4 focus:ring-sky-100 focus:outline-none font-bold text-slate-800"
              />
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

  function renderApiKeyModal() {
    if (!state.isKeyModalOpen) return "";

    return `
      <div class="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="toy-card bg-white rounded-[2rem] p-6 w-full max-w-md space-y-4 card-enter border-sky-300">
          <div class="flex items-center justify-between">
            <h3 class="font-fredoka text-xl font-bold text-slate-800">🔑 API Key Suara AI (Gemini)</h3>
            <button id="btn-close-keymodal" type="button" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 font-black flex items-center justify-center cursor-pointer">
              ✕
            </button>
          </div>
          <p class="text-xs text-slate-600 font-semibold leading-relaxed">
            Tempel <strong>API Key Gemini</strong> agar BOLO bisa memakai 8 pilihan suara AI yang ekspresif (Kakak Ceria, Robot Pintar, Bunda Pendongeng, dll.). Key disimpan aman hanya di perangkat ini.
          </p>
          <input
            id="input-gemini-key"
            type="password"
            placeholder="AIzaSy..."
            value="${escapeHtml(state.tempKeyInput)}"
            class="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-sky-400 focus:outline-none font-mono text-sm"
          />
          <div class="flex gap-2.5 pt-1">
            <button id="btn-delete-key" type="button" class="btn-3d bg-slate-100 text-slate-600 font-extrabold text-xs px-4 py-3 rounded-2xl flex-1 cursor-pointer">
              Hapus Key
            </button>
            <button id="btn-save-key" type="button" class="btn-3d btn-3d-sky font-fredoka font-bold text-sm px-5 py-3 rounded-2xl flex-[2] cursor-pointer">
              💾 Simpan Kunci
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderSettingsModal() {
    if (!state.isSettingsModalOpen) return "";
    const profile = getActiveProfile();
    const hasKey = state.apiKey.trim() !== "";

    return `
      <div class="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="toy-card bg-white rounded-[2rem] p-5 sm:p-6 w-full max-w-md space-y-4 card-enter border-emerald-300 max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-[10px] font-black text-emerald-700 bg-emerald-100 px-3 py-0.5 rounded-full uppercase">
                Khusus Orang Tua / Pendamping
              </span>
              <h3 class="font-fredoka text-2xl font-bold text-slate-800 mt-0.5">
                ⚙️ Pengaturan BOLO
              </h3>
            </div>
            <button id="btn-close-settings" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center cursor-pointer">
              ✕
            </button>
          </div>

          <!-- 1. Pengaturan Suara & Audio -->
          <div class="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-3.5 space-y-3">
            <div class="text-xs font-black text-emerald-800 uppercase tracking-wider">
              🎙️ Suara & Rekaman Huruf
            </div>

            <div class="space-y-1">
              <label for="select-voice-settings" class="text-[11px] font-bold text-slate-600 block">
                Karakter Suara Pembaca:
              </label>
              <select
                id="select-voice-settings"
                class="w-full bg-white border-2 border-emerald-200 focus:border-emerald-400 focus:outline-none rounded-xl px-3 py-2 text-xs sm:text-sm font-extrabold text-slate-700 cursor-pointer"
              >
                ${VOICES.map((v) => `<option value="${v.id}" ${state.voice === v.id ? "selected" : ""}>${escapeHtml(v.name)}</option>`).join("")}
              </select>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                id="btn-open-voicemanager"
                type="button"
                class="btn-3d btn-3d-sky px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <i class="fa-solid fa-cloud-arrow-up"></i>
                <span>Audio Huruf & Offline</span>
              </button>

              <button
                id="btn-open-apikey"
                type="button"
                class="btn-3d px-3 py-2.5 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                  hasKey
                    ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                    : "bg-amber-100 border-amber-300 text-amber-900"
                }"
              >
                <i class="fa-solid fa-key"></i>
                <span>${hasKey ? "API AI: Aktif ✓" : "Isi API Suara AI"}</span>
              </button>
            </div>
          </div>

          <!-- 2. Pengaturan Permainan -->
          <div class="bg-sky-50/75 border-2 border-sky-200 rounded-2xl p-3.5 space-y-2.5">
            <div class="text-xs font-black text-sky-800 uppercase tracking-wider">
              🎮 Pengaturan Bermain
            </div>

            <button
              id="btn-toggle-sfx"
              type="button"
              class="w-full flex items-center justify-between bg-white border-2 border-sky-200 hover:border-sky-300 rounded-xl px-3.5 py-2.5 text-left cursor-pointer"
            >
              <span class="text-xs sm:text-sm font-extrabold text-slate-700">
                ${state.sfxEnabled ? "🔔 Efek Suara Tombol" : "🔕 Efek Suara Tombol"}
              </span>
              <span class="text-[11px] font-black px-2.5 py-0.5 rounded-full ${
                state.sfxEnabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"
              }">
                ${state.sfxEnabled ? "NYALA" : "MATI"}
              </span>
            </button>

            ${
              profile
                ? `
              <button
                id="btn-toggle-freemode"
                type="button"
                class="w-full flex items-center justify-between bg-white border-2 border-sky-200 hover:border-sky-300 rounded-xl px-3.5 py-2.5 text-left cursor-pointer"
              >
                <div>
                  <div class="text-xs sm:text-sm font-extrabold text-slate-700">
                    ${state.freeMode ? "🔓 Mode Pilih Hari Bebas" : "🔒 Mode Runtut Harian"}
                  </div>
                  <div class="text-[11px] font-semibold text-slate-400">
                    ${state.freeMode ? "Semua 30 hari bisa dibuka langsung" : "Hari terbuka urut setelah tuntas"}
                  </div>
                </div>
                <span class="text-[11px] font-black px-2.5 py-0.5 rounded-full shrink-0 ${
                  state.freeMode ? "bg-violet-100 text-violet-700" : "bg-slate-200 text-slate-600"
                }">
                  ${state.freeMode ? "BEBAS" : "RUNTUT"}
                </span>
              </button>
            `
                : ""
            }
          </div>

          <!-- 3. Reset Progres Profil Aktif -->
          ${
            profile
              ? `
            <div class="bg-rose-50/75 border-2 border-rose-200 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-xs font-black text-rose-700 uppercase">🔄 Ulangi Progres</div>
                <div class="text-[11px] font-bold text-slate-600 truncate">
                  Profil aktif: ${escapeHtml(profile.name)}
                </div>
              </div>
              <button
                id="btn-restart"
                type="button"
                class="btn-3d bg-rose-500 hover:bg-rose-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer shrink-0"
              >
                Reset Hari 1
              </button>
            </div>
          `
              : ""
          }
        </div>
      </div>
    `;
  }

  // ============================================================
  // RENDER SCREEN 1: BERANDA PETUALANGAN 4 PULAU
  // ============================================================
  function renderHome() {
    const profile = getActiveProfile();
    if (!profile) return renderProfilesScreen();

    const missions = window.MISI_30_HARI || [];
    const totalDone = profile.completedDays.length;
    const progressPercent = Math.round((totalDone / missions.length) * 100) || 0;
    const nextIdx = getNextPlayableDayIndex(profile);
    const nextDay = missions[nextIdx];

    const worldsHtml = WORLDS.map((world) => {
      const worldDays = missions
        .map((item, idx) => ({ item, idx }))
        .filter(({ item }) => item.hari >= world.start && item.hari <= world.end);

      const doneInWorld = worldDays.filter(({ item }) => profile.completedDays.includes(item.hari)).length;

      const cardsHtml = worldDays
        .map(({ item, idx }) => {
          const isCompleted = profile.completedDays.includes(item.hari);
          const isCurrent = idx === nextIdx && !isCompleted;
          const isAccessible = state.freeMode || isCompleted || idx <= totalDone;

          let cardClass = "bg-white/70 border-slate-200 text-slate-400 opacity-65 cursor-not-allowed day-locked";
          let statusBadge = `<span class="text-xs">🔒</span>`;
          let pillClass = "bg-slate-200 text-slate-500";

          if (isCompleted) {
            cardClass = "bg-white border-emerald-400 text-emerald-950 cursor-pointer";
            statusBadge = `<span class="bg-emerald-500 text-white w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-black shadow-sm">✓</span>`;
            pillClass = "bg-emerald-100 text-emerald-700";
          } else if (isCurrent) {
            cardClass = "bg-gradient-to-b from-amber-50 to-yellow-100 border-amber-400 text-slate-900 cursor-pointer day-pulse";
            statusBadge = `<span class="bg-amber-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black">MAIN!</span>`;
            pillClass = "bg-amber-400 text-amber-950";
          } else if (isAccessible) {
            cardClass = "bg-white border-sky-300 text-slate-800 cursor-pointer";
            statusBadge = `<span class="text-sky-500 text-xs font-black">▶</span>`;
            pillClass = "bg-sky-100 text-sky-700";
          }

          return `
            <div
              data-day-idx="${idx}"
              data-accessible="${isAccessible}"
              class="day-card border-[3px] p-3 rounded-3xl flex flex-col justify-between items-center text-center min-h-[155px] ${cardClass}"
            >
              <div class="flex justify-between items-center gap-1 w-full">
                <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${pillClass}">
                  HARI ${item.hari}
                </span>
                ${statusBadge}
              </div>

              <div class="my-2 flex flex-col items-center gap-1.5">
                ${renderIllustration(item.icon, item.judul, "sm")}
                <h4 class="font-fredoka text-xs sm:text-[13px] line-clamp-2 font-semibold leading-snug">
                  ${escapeHtml(item.judul)}
                </h4>
              </div>

              <div class="text-[10px] font-extrabold opacity-75">
                ${isCompleted ? "⭐⭐⭐ Tuntas" : escapeHtml(item.kategori)}
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <section class="rounded-[2rem] border-[3px] ${world.panelBg} p-4 sm:p-5 shadow-sm space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br ${world.headerBg} p-2 flex items-center justify-center shadow-md">
                <img src="${emojiToVectorUrl(world.icon)}" alt="${world.title}" class="w-full h-full object-contain" onerror="this.replaceWith(document.createTextNode('${world.icon}'))" />
              </div>
              <div>
                <h3 class="font-fredoka text-base sm:text-lg font-bold text-slate-800 leading-tight">${world.title}</h3>
                <p class="text-xs font-bold text-slate-500">${world.subtitle}</p>
              </div>
            </div>
            <span class="text-xs font-black px-3 py-1 rounded-full ${world.badgeBg} shadow-sm">
              ${doneInWorld} / ${worldDays.length} Selesai
            </span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            ${cardsHtml}
          </div>
        </section>
      `;
    }).join("");

    return `
      <div class="space-y-6 card-enter">
        <div class="bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500 rounded-[2rem] p-5 sm:p-7 text-white shadow-xl border-4 border-white/80 relative overflow-hidden flex flex-col md:flex-row items-center gap-5">
          <div class="absolute -right-10 -top-10 w-44 h-44 bg-white/10 rounded-full pointer-events-none"></div>
          <div class="absolute -left-10 -bottom-12 w-36 h-36 bg-amber-300/20 rounded-full pointer-events-none"></div>

          <div class="relative z-10 shrink-0">
            <div class="w-28 h-28 sm:w-36 sm:h-36 ${state.mascotMood === "happy" ? "bolo-happy" : "bolo-idle"}">
              ${getMascotSVG(state.mascotMood)}
            </div>
            <div class="absolute -bottom-1 -right-1 w-12 h-12 rounded-full bg-white border-4 border-amber-300 shadow-md p-1.5 flex items-center justify-center">
              <img src="${emojiToVectorUrl(profile.avatar)}" alt="${escapeHtml(profile.name)}" class="w-full h-full object-contain" onerror="this.replaceWith(document.createTextNode('${profile.avatar}'))" />
            </div>
          </div>

          <div class="space-y-3 text-center md:text-left flex-1 w-full relative z-10">
            <div class="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span class="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-extrabold">
                🔊 Metode Fonik
              </span>
              <button
                id="btn-edit-active-profile"
                type="button"
                class="inline-flex items-center gap-1.5 bg-black/15 hover:bg-black/25 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-extrabold transition cursor-pointer"
              >
                👨‍👩‍👧 ${profile.parentName ? `Orang Tua: ${escapeHtml(profile.parentName)}` : "Isi Nama Orang Tua"} ✏️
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

            <div class="pt-2 flex flex-wrap gap-3 justify-center md:justify-start">
              ${
                nextDay
                  ? `
                <button
                  id="btn-play-next-day"
                  data-next-idx="${nextIdx}"
                  type="button"
                  class="btn-3d btn-3d-amber px-6 py-3 rounded-2xl font-fredoka font-bold text-base sm:text-lg flex items-center gap-2 cursor-pointer"
                >
                  <span>▶</span> Mainkan Hari ke-${nextDay.hari}
                </button>
              `
                  : ""
              }
              ${
                totalDone >= 30
                  ? `
                <button id="btn-open-cert" type="button" class="btn-3d bg-white text-emerald-700 px-5 py-3 rounded-2xl font-fredoka font-bold text-sm sm:text-base flex items-center gap-2 cursor-pointer">
                  🎓 Sertifikat Wisuda
                </button>
              `
                  : ""
              }
            </div>
          </div>
        </div>

        <!-- Kartu Kontekstual: Kenal Huruf Awal Nama Anak Sendiri -->
        ${(() => {
          const cleanName = (profile.name || "Bolo").trim();
          const firstChar = cleanName.charAt(0).toLowerCase();
          const capChar = cleanName.charAt(0).toUpperCase();
          const restName = cleanName.slice(1);
          const mStyle = getMontessoriCardStyle(firstChar);
          return `
            <div class="toy-card rounded-[2rem] p-4 sm:p-5 border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-2xl bg-gradient-to-b ${mStyle.card} border-[3px] flex items-center justify-center shrink-0">
                  <span class="font-fredoka text-4xl font-bold ${mStyle.text}">${escapeHtml(capChar)}</span>
                </div>
                <div class="text-left">
                  <span class="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                    ✨ Huruf Namamu
                  </span>
                  <h3 class="font-fredoka text-lg sm:text-xl font-bold text-slate-800 mt-0.5">
                    <span class="${mStyle.text}">${escapeHtml(capChar)}</span>${escapeHtml(restName)}
                  </h3>
                  <p class="text-xs font-bold text-slate-500">
                    Nama orang diawali huruf besar <strong>"${escapeHtml(capChar)}"</strong> dengan bunyi huruf <strong>"${escapeHtml(firstChar)}"</strong>!
                  </p>
                </div>
              </div>
              <button
                id="btn-play-myname-letter"
                data-first-letter="${escapeHtml(firstChar)}"
                type="button"
                class="btn-3d btn-3d-emerald px-4 py-2.5 rounded-2xl font-fredoka font-bold text-xs sm:text-sm shrink-0 cursor-pointer"
              >
                🔊 Dengar Bunyi "${escapeHtml(firstChar)}"
              </button>
            </div>
          `;
        })()}

        <div class="space-y-5">${worldsHtml}</div>
      </div>
    `;
  }

  // ============================================================
  // RENDER KONTEN TIAP AKTIVITAS (ILUSTRASI STIKER BESAR)
  // ============================================================
  function renderActivityContent(activity) {
    // TIPE 1: FONEM (KODE WARNA MONTESSORI: VOKAL BIRU, KONSONAN MERAH)
    if (activity.tipe === "fonem" || activity.tipe === "suara-gambar") {
      const mStyle = getMontessoriCardStyle(activity.huruf);
      return `
        <div class="text-center space-y-5 flex-1 flex flex-col justify-center items-center py-2 card-enter">
          <span class="text-xs font-black text-emerald-700 bg-emerald-100 border-2 border-emerald-200 px-4 py-1 rounded-full uppercase tracking-wider">
            🔊 Kenal Bunyi Huruf • ${mStyle.label}
          </span>

          <!-- Kartu Huruf Montessori + Ilustrasi Stiker Besar -->
          <div class="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7 py-1">
            <button
              id="btn-flashcard-tap"
              type="button"
              class="relative bg-gradient-to-b ${mStyle.card} border-4 rounded-[2.2rem] w-40 h-40 sm:w-44 sm:h-44 shadow-lg btn-3d cursor-pointer flex items-center justify-center gap-2"
              title="Ketuk untuk mendengar bunyi huruf!"
            >
              <span class="text-8xl sm:text-[108px] font-fredoka font-bold ${mStyle.text} leading-none drop-shadow-sm">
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

            <button
              id="btn-picture-tap"
              type="button"
              class="btn-3d cursor-pointer rounded-[2.2rem]"
              title="Ketuk gambarnya!"
            >
              ${renderIllustration(activity.gambar, activity.kata, "xl")}
            </button>
          </div>

          <!-- Kata & Bunyi -->
          <div class="space-y-1.5">
            <div class="text-3xl sm:text-4xl font-fredoka font-bold text-slate-800 tracking-wide">
              ${highlightTargetSound(activity.kata, activity.huruf)}
            </div>
            <p class="text-sm sm:text-base text-slate-600 font-bold">
              Ucapkan bunyi:
              <span class="bg-emerald-100 text-emerald-700 px-3 py-0.5 rounded-xl font-black text-base sm:text-lg">
                "${escapeHtml(activity.bunyi)}"
              </span>
            </p>
            <div class="inline-flex flex-wrap items-center justify-center gap-2 text-[11px] font-extrabold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
              ${
                isVowelSound(activity.huruf)
                  ? `<span>💡 Vokal: Nama huruf & bunyinya sama ("${escapeHtml(activity.huruf)}")</span>`
                  : `<span>🐱 Ingat: Nama huruf <strong>"${escapeHtml(activity.huruf.toUpperCase())}"</strong> berbeda dengan bunyinya <strong>"${escapeHtml(activity.bunyi)}"</strong></span>`
              }
            </div>
          </div>

          ${
            activity.gerakan
              ? `
            <div class="w-full max-w-lg bg-sky-50 border-2 border-sky-200 rounded-2xl p-3.5 text-left flex items-start gap-3">
              <span class="text-2xl shrink-0">🤸</span>
              <div class="text-xs sm:text-sm text-sky-900 font-bold leading-relaxed">
                <span class="text-sky-600 font-black block text-[11px] uppercase tracking-wider">Ayo Ikuti Gerakannya!</span>
                ${escapeHtml(activity.gerakan)}
              </div>
            </div>
          `
              : ""
          }

          <div class="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              id="btn-play-activity-audio"
              type="button"
              class="btn-3d btn-3d-emerald px-7 py-3 rounded-2xl font-fredoka font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              🔊 Dengarkan "${escapeHtml(activity.bunyi)}"
            </button>

            ${
              activity.tips
                ? `
              <button id="btn-toggle-tips" type="button" class="text-xs font-extrabold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-2xl transition cursor-pointer">
                💡 ${state.showParentTips ? "Tutup Tips" : "Tips Orang Tua"}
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

    // TIPE 2: BLENDING (BALOK MONTESSORI: VOKAL BIRU, KONSONAN MERAH)
    if (activity.tipe === "blending") {
      const tilesHtml = activity.potongan
        .map((part, idx) => {
          const isSingleOrDigraph = part.length <= 2 && (isVowelSound(part) || /^[bcdfghjklmnpqrstvwxyz]+$/i.test(part));
          const colorCls = isSingleOrDigraph
            ? getMontessoriCardStyle(part).block
            : "bg-amber-100 border-amber-400 text-amber-950";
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
        <div class="text-center space-y-6 flex-1 flex flex-col justify-center items-center py-3 card-enter">
          <div>
            <span class="text-xs font-black text-amber-800 bg-amber-100 border-2 border-amber-300 px-4 py-1 rounded-full uppercase tracking-wider">
              🧩 Main Gabung Bunyi (Blending)
            </span>
            <p class="text-xs sm:text-sm text-slate-500 font-bold mt-2">
              Ketuk balok huruf satu per satu, lalu tekan tombol hijau!
            </p>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 px-2 py-1">
            ${tilesHtml}
          </div>

          <button
            id="btn-blend-all"
            type="button"
            class="btn-3d btn-3d-emerald px-8 py-3.5 rounded-2xl font-fredoka font-bold text-base sm:text-lg flex items-center gap-2 cursor-pointer"
          >
            ✨ Gabungkan Bunyi!
          </button>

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
                ${escapeHtml(activity.kataContoh)}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // TIPE 3: MENULIS
    if (activity.tipe === "tulis") {
      const len = activity.huruf.length;
      const guideSize =
        len > 10
          ? "text-4xl sm:text-5xl"
          : len > 3
            ? "text-6xl sm:text-7xl"
            : "text-[148px] sm:text-[190px]";

      const crayons = [
        { val: "#2563eb", label: "Biru", cls: "bg-blue-500" },
        { val: "#e11d48", label: "Merah", cls: "bg-rose-500" },
        { val: "#059669", label: "Hijau", cls: "bg-emerald-500" },
        { val: "#9333ea", label: "Ungu", cls: "bg-purple-500" },
        { val: "rainbow", label: "Pelangi!", cls: "rainbow-swatch" }
      ];

      return `
        <div class="space-y-4 flex-1 flex flex-col justify-between card-enter">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span class="text-xs font-black text-indigo-700 bg-indigo-100 px-3 py-1 rounded-full uppercase">
                ✏️ Papan Tulis Ajaib
              </span>
              <p class="text-xs sm:text-sm text-slate-600 font-bold mt-1.5">
                ${escapeHtml(activity.panduan)}
              </p>
            </div>

            <div class="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <div class="flex items-center gap-2 px-1">
                ${crayons
                  .map(
                    (c) => `
                  <button
                    type="button"
                    data-pen-color="${c.val}"
                    title="Krayon ${c.label}"
                    class="w-7 h-7 rounded-full border-2 border-white shadow-sm ${c.cls} cursor-pointer transition ${
                      state.penColor === c.val ? "ring-4 ring-amber-300 scale-110" : "hover:scale-110"
                    }"
                  ></button>
                `
                  )
                  .join("")}
              </div>

              <button id="btn-clear-canvas" type="button" class="text-xs font-extrabold text-rose-600 bg-white border-2 border-rose-200 px-3 py-1.5 rounded-xl hover:bg-rose-50 btn-3d cursor-pointer">
                🧹 Hapus
              </button>
            </div>
          </div>

          <!-- Switcher 3 Tahap Stimulasi Taktil -->
       <div class="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl">
         <button type="button" data-write-stage="1" class="py-1.5 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold cursor-pointer transition ${state.writingStage === 1 ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500"}">
           1️⃣ Jiplak
         </button>
         <button type="button" data-write-stage="2" class="py-1.5 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold cursor-pointer transition ${state.writingStage === 2 ? "bg-amber-100 text-amber-900 shadow-sm" : "text-slate-500"}">
           2️⃣ Baki Pasir
         </button>
         <button type="button" data-write-stage="3" class="py-1.5 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold cursor-pointer transition ${state.writingStage === 3 ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"}">
           3️⃣ Mandiri
         </button>
       </div>

       <div class="relative border-4 ${state.writingStage === 2 ? "border-amber-400 sand-tray-canvas" : "border-sky-200 writing-canvas-container"} rounded-3xl overflow-hidden min-h-[250px] sm:min-h-[290px] flex-1 shadow-inner">
         ${
           state.writingStage === 1
             ? `<div class="absolute left-0 right-0 top-[22%] border-b-2 border-sky-200/70 pointer-events-none"></div>
                <div class="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-b-2 border-dashed border-rose-300/75 pointer-events-none"></div>
                <div class="absolute left-0 right-0 bottom-[22%] border-b-2 border-sky-300/80 pointer-events-none"></div>`
             : ""
         }

         ${
           state.writingStage !== 3
             ? `<div class="absolute inset-0 flex items-center justify-center select-none pointer-events-none ${state.writingStage === 2 ? "opacity-15" : "opacity-25"} px-4 text-center">
                  <span class="font-fredoka ${guideSize} font-bold ${state.writingStage === 2 ? "text-amber-800" : "text-slate-600"} leading-none tracking-wider">
                    ${escapeHtml(activity.huruf)}
                  </span>
                </div>`
             : ""
         }

         <canvas id="tracing-canvas" class="absolute inset-0 w-full h-full cursor-crosshair"></canvas>
       </div>

          <div id="draw-status" class="text-center text-xs sm:text-sm ${
            state.hasDrawn ? "text-emerald-600 font-extrabold" : "text-slate-400 font-bold"
          }">
            ${
              state.hasDrawn
                ? "✨ Keren! Lanjutkan sampai hurufnya rapi ya!"
                : "✏️ Sentuh atau seret jarimu di papan untuk menulis"
            }
          </div>
        </div>
      `;
    }

    // TIPE 4: KUIS TEBAK BUNYI (DENGAN STIKER BESAR DI PILIHAN)
    if (activity.tipe === "tebak") {
      const optionLabels = ["A", "B", "C", "D"];
      const pastelBorders = [
        "border-sky-300 bg-sky-50/70 hover:bg-sky-100",
        "border-violet-300 bg-violet-50/70 hover:bg-violet-100",
        "border-amber-300 bg-amber-50/70 hover:bg-amber-100"
      ];

      // Pisahkan emoji awal pada pilihan (jika ada, misal "🍎 apel") agar bisa dirender jadi stiker vektor besar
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
              🎯 Tebak Bunyi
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

    // TIPE 5: DETEKSI BUNYI (ASESMEN FORMATIF "ADA / TIDAK ADA")
    if (activity.tipe === "deteksi_bunyi") {
      return `
        <div class="space-y-6 flex-1 flex flex-col justify-center items-center text-center py-3 card-enter">
          <span class="text-xs font-black text-sky-700 bg-sky-100 border-2 border-sky-200 px-4 py-1 rounded-full uppercase tracking-wider">
            👂 Tes Telinga • Ada Bunyinya?
          </span>

          <div class="space-y-2">
            <h3 class="font-fredoka text-xl sm:text-2xl font-bold text-slate-800">
              Apakah ada bunyi
              <span class="bg-amber-100 text-amber-800 px-3 py-0.5 rounded-xl">"${escapeHtml(activity.bunyiTarget)}"</span>
              pada kata ini?
            </h3>
            <p class="text-xs sm:text-sm font-bold text-slate-500">
              Dengarkan suaranya baik-baik sebelum menjawab ya!
            </p>
          </div>

          <button id="btn-play-activity-audio" type="button" class="btn-3d rounded-[2.2rem] cursor-pointer flex flex-col items-center gap-2 p-2">
            ${renderIllustration(activity.gambar, activity.kata, "xl")}
            <span class="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-4 py-1 rounded-full">
              🔊 Ketuk untuk Dengarkan Kata
            </span>
          </button>

          <div class="grid grid-cols-2 gap-4 w-full max-w-md pt-1">
            <button
              type="button"
              data-detect-ans="true"
              ${state.detectCorrect ? "disabled" : ""}
              class="btn-3d py-4 px-5 rounded-3xl border-[3px] font-fredoka font-bold text-lg cursor-pointer ${
                state.detectCorrect && activity.adaBunyi
                  ? "bg-emerald-500 border-emerald-600 text-white scale-105"
                  : "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
              }"
            >
              ✅ ADA
            </button>
            <button
              type="button"
              data-detect-ans="false"
              ${state.detectCorrect ? "disabled" : ""}
              class="btn-3d py-4 px-5 rounded-3xl border-[3px] font-fredoka font-bold text-lg cursor-pointer ${
                state.detectCorrect && !activity.adaBunyi
                  ? "bg-emerald-500 border-emerald-600 text-white scale-105"
                  : "bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100"
              }"
            >
              ❌ TIDAK ADA
            </button>
          </div>

          ${
            state.detectCorrect
              ? `<div class="bg-emerald-100 border-2 border-emerald-300 text-emerald-900 rounded-2xl py-3 px-5 font-bold text-sm max-w-md card-enter">
                  <div class="font-fredoka text-2xl mb-1">${highlightTargetSound(activity.kata, activity.hurufTarget)}</div>
                  🎉 ${escapeHtml(activity.penjelasan || "Jawabanmu tepat! +10 Bintang ⭐")}
                </div>`
              : ""
          }
        </div>
      `;
    }

    // TIPE 6: SEGMENTING (HITUNG SUKU KATA & PECAH BUNYI HURUF)
    if (activity.tipe === "segmenting") {
      const counts = [1, 2, 3];
      return `
        <div class="space-y-5 flex-1 flex flex-col justify-center items-center text-center py-3 card-enter">
          <span class="text-xs font-black text-violet-700 bg-violet-100 border-2 border-violet-200 px-4 py-1 rounded-full uppercase tracking-wider">
            👏 Pecah Suku Kata (Segmenting)
          </span>

          <div class="flex flex-col sm:flex-row items-center gap-4">
            ${renderIllustration(activity.gambar, activity.kata, "lg")}
            <div class="text-center sm:text-left">
              <div class="font-fredoka text-4xl font-bold text-slate-800">${escapeHtml(activity.kata)}</div>
              <button id="btn-segment-clap" type="button" class="mt-2 btn-3d btn-3d-sky px-4 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer">
                👏 Dengarkan Tepukan Suku Kata
              </button>
            </div>
          </div>

          ${
            !state.segmentSolved
              ? `
            <p class="text-sm font-extrabold text-slate-600">Ada berapa suku kata pada kata "${escapeHtml(activity.kata)}"?</p>
            <div class="grid grid-cols-3 gap-3 w-full max-w-md">
              ${counts
                .map(
                  (num) => `
                <button type="button" data-segment-count="${num}" class="btn-3d bg-violet-50 hover:bg-violet-100 border-[3px] border-violet-300 text-violet-900 rounded-3xl py-4 font-fredoka font-bold text-2xl cursor-pointer">
                  ${num}
                  <span class="block text-[11px] font-extrabold text-violet-600">Suku Kata</span>
                </button>
              `
                )
                .join("")}
            </div>
          `
              : `
            <div class="space-y-4 w-full max-w-lg bg-emerald-50 border-2 border-emerald-300 rounded-3xl p-4 card-enter">
              <div class="text-xs font-black text-emerald-700 uppercase">🎉 Benar! Ini pecahan suku katanya:</div>
              <div class="flex flex-wrap justify-center gap-2">
                ${activity.sukuKata
                  .map(
                    (sk) => `<span class="px-4 py-2 rounded-2xl bg-white border-2 border-emerald-400 font-fredoka text-2xl font-bold text-emerald-800">${escapeHtml(sk)}</span>`
                  )
                  .join(`<span class="self-center font-black text-emerald-400">•</span>`)}
              </div>

              ${
                Array.isArray(activity.hurufBunyi) && activity.hurufBunyi.length
                  ? `
                <div class="pt-2 border-t border-emerald-200 space-y-2">
                  <div class="text-[11px] font-extrabold text-slate-600">Ketuk tiap huruf untuk mendengar bunyi satuannya:</div>
                  <div class="flex flex-wrap justify-center gap-2">
                    ${activity.hurufBunyi
                      .map((hb) => {
                        const cls = getMontessoriCardStyle(hb).block;
                        return `<button type="button" data-seg-phoneme="${escapeHtml(hb)}" class="btn-3d min-w-[46px] px-3 py-2 rounded-xl border-2 ${cls} font-fredoka text-xl font-bold cursor-pointer">${escapeHtml(hb)}</button>`;
                      })
                      .join("")}
                  </div>
                </div>
              `
                  : ""
              }
            </div>
          `
          }
        </div>
      `;
    }

    // TIPE 7: BERBURU & SUSUN KARTU SUKU KATA
    if (activity.tipe === "susun_suku") {
      const slotsHtml = activity.target
        .map((_, idx) => {
          const pickedOptIdx = state.pickedSyllables[idx];
          const filledText = pickedOptIdx !== undefined ? activity.pilihan[pickedOptIdx] : "?";
          return `
            <div class="min-w-[78px] h-16 px-4 rounded-2xl border-[3px] flex items-center justify-center font-fredoka text-3xl font-bold transition ${
              pickedOptIdx !== undefined
                ? "bg-emerald-100 border-emerald-500 text-emerald-800 scale-105"
                : "bg-slate-50 border-dashed border-slate-300 text-slate-300"
            }">
              ${escapeHtml(filledText)}
            </div>
          `;
        })
        .join(`<span class="text-amber-400 font-black text-2xl">+</span>`);

      const cardsHtml = activity.pilihan
        .map((syl, idx) => {
          const used = state.pickedSyllables.includes(idx);
          return `
            <button
              type="button"
              data-pick-syl="${idx}"
              ${used || state.syllableSolved ? "disabled" : ""}
              class="btn-3d px-5 py-3.5 rounded-2xl border-[3px] font-fredoka text-2xl font-bold cursor-pointer ${
                used
                  ? "bg-slate-100 border-slate-200 text-slate-300 opacity-50 cursor-not-allowed"
                  : "bg-amber-50 hover:bg-amber-100 border-amber-400 text-amber-950"
              }"
            >
              ${escapeHtml(syl)}
            </button>
          `;
        })
        .join("");

      return `
        <div class="space-y-5 flex-1 flex flex-col justify-center items-center text-center py-3 card-enter">
          <span class="text-xs font-black text-orange-700 bg-orange-100 border-2 border-orange-200 px-4 py-1 rounded-full uppercase tracking-wider">
            🔎 Berburu & Susun Suku Kata
          </span>

          <button id="btn-play-activity-audio" type="button" class="btn-3d rounded-[2rem] cursor-pointer">
            ${renderIllustration(activity.gambar, activity.kata, "lg")}
          </button>

          <div class="flex flex-wrap items-center justify-center gap-2.5 ${state.syllableWrongFlash ? "animate-shake" : ""}">
            ${slotsHtml}
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3 pt-2 max-w-md">
            ${cardsHtml}
          </div>

          ${
            state.syllableSolved
              ? `<div class="bg-emerald-100 border-2 border-emerald-300 text-emerald-800 rounded-2xl py-2.5 px-5 font-fredoka font-bold text-base card-enter">
                  🎉 Hebat! Kata "${escapeHtml(activity.kata)}" tersusun sempurna! +10 ⭐
                </div>`
              : state.pickedSyllables.length > 0
                ? `<button id="btn-reset-syllables" type="button" class="text-xs font-extrabold text-rose-500 hover:underline cursor-pointer">🔄 Ulangi Susunan</button>`
                : ""
          }
        </div>
      `;
    }

    // TIPE 8: BUKU CERITA MINI & POSTER CERITA (BACA BERSAMA ORANG TUA)
    if (activity.tipe === "cerita_mini") {
      const sentence = resolveStorySentence(activity.kalimat);
      const words = sentence.split(/\s+/).filter(Boolean);
      const focus = (activity.hurufFokus || "").toLowerCase();

      const wordsHtml = words
        .map((w, idx) => {
          const displayWord = focus ? highlightTargetSound(w, focus) : escapeHtml(w);
          return `
            <button
              type="button"
              data-story-word="${idx}"
              class="px-3 py-1.5 rounded-2xl bg-slate-50 hover:bg-amber-100 border-2 border-slate-200 font-fredoka text-2xl sm:text-4xl font-bold text-slate-800 transition cursor-pointer"
            >
              ${displayWord}
            </button>
          `;
        })
        .join("");

      return `
        <div class="space-y-5 flex-1 flex flex-col justify-center items-center text-center py-2 card-enter">
          <span class="text-xs font-black text-teal-700 bg-teal-100 border-2 border-teal-200 px-4 py-1 rounded-full uppercase tracking-wider">
            📖 Buku Cerita Mini • ${escapeHtml(activity.judul || "Baca Bersama")}
          </span>

          <!-- Ilustrasi Dominan (Standar Buku Pembaca Dini) -->
          <div class="py-1">
            ${renderIllustration(activity.gambar, activity.judul || "Cerita", "xl")}
          </div>

          <!-- 1 Kalimat Pendek Huruf Besar Kontras Tinggi (Ketuk per Kata) -->
          <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-2">
            ${wordsHtml}
          </div>

          <button id="btn-story-pointer" type="button" class="btn-3d btn-3d-emerald px-6 py-3 rounded-2xl font-fredoka font-bold text-sm sm:text-base cursor-pointer">
            👆 Baca & Tunjuk Kata Satu per Satu
          </button>

          ${
            activity.pertanyaanOrtu
              ? `
            <div class="w-full max-w-lg bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5 text-left space-y-1">
              <div class="text-[11px] font-black text-amber-700 uppercase">💬 Obrolan Orang Tua & Anak:</div>
              <p class="text-xs sm:text-sm font-bold text-amber-950">${escapeHtml(activity.pertanyaanOrtu)}</p>
              ${
                activity.tipsOrtu
                  ? `<p class="text-[11px] font-semibold text-amber-800/80 pt-1">💡 ${escapeHtml(activity.tipsOrtu)}</p>`
                  : ""
              }
            </div>
          `
              : ""
          }
        </div>
      `;
    }

    return "";
  }

  // ============================================================
  // RENDER SCREEN 2: MISI HARIAN (+ BAR PILIH SUARA SEPERTI KUIS)
  // ============================================================
  function renderMission() {
    const day = getCurrentDay();
    const activity = getCurrentActivity();
    if (!day || !activity) return "";

    const totalSteps = day.aktivitas.length;
    const isLast = state.currentActivityIndex === totalSteps - 1;
    const isNextDisabled =
      (activity.tipe === "tebak" && !state.quizSolved) ||
      (activity.tipe === "deteksi_bunyi" && !state.detectCorrect) ||
      (activity.tipe === "segmenting" && !state.segmentSolved) ||
      (activity.tipe === "susun_suku" && !state.syllableSolved);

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

    const voiceOptionsHtml = VOICES.map(
      (v) => `<option value="${v.id}" ${state.voice === v.id ? "selected" : ""}>${escapeHtml(v.name)}</option>`
    ).join("");

    return `
      <div class="space-y-4">
        <!-- TOP BAR MISI + STEP DOTS -->
        <div class="bg-white/95 rounded-3xl p-3.5 shadow-sm border-2 border-white space-y-3">
          <div class="flex items-center justify-between gap-2">
            <button id="btn-back-home" type="button" class="btn-3d bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs px-3.5 py-2 rounded-2xl flex items-center gap-1.5 cursor-pointer">
              ← Peta
            </button>

            <div class="text-center flex-1 px-2">
              <span class="text-[11px] font-black text-amber-600 uppercase tracking-wider block">
                Hari ke-${day.hari}
              </span>
              <span class="font-fredoka text-sm sm:text-base text-slate-800 font-bold line-clamp-1">
                ${escapeHtml(day.judul)}
              </span>
            </div>

            <div class="text-xs font-black bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-2xl shrink-0">
              ${state.currentActivityIndex + 1} / ${totalSteps}
            </div>
          </div>

          <div class="flex items-center gap-1.5 px-1">${stepDotsHtml}</div>
        </div>

        <!-- BAR AUDIO RINGKAS RAMAH ANAK -->
        <div class="flex items-center justify-between gap-2 bg-white/90 rounded-2xl px-3.5 py-2 shadow-sm border-2 border-white">
          <span class="text-xs font-extrabold text-slate-500 truncate">
            🎙️ ${escapeHtml((VOICES.find((v) => v.id === state.voice)?.name || "Suara HP").replace(/\s*\(.*?\)/g, ""))}
          </span>
          <button
            id="btn-voice-bar-play"
            type="button"
            class="btn-3d ${
              state.isSpeaking
                ? "bg-rose-500 hover:bg-rose-600 text-white animate-pulse"
                : state.isTtsLoading
                  ? "bg-sky-500 text-white opacity-75"
                  : "btn-3d-emerald"
            } px-4 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            ${
              state.isSpeaking
                ? `<i class="fa-solid fa-stop-circle"></i> Berhenti`
                : state.isTtsLoading
                  ? `<i class="fa-solid fa-spinner fa-spin"></i> Memuat Suara...`
                  : `<i class="fa-solid fa-volume-high"></i> Dengarkan`
            }
          </button>
        </div>

        <!-- MASKOT BOLO PEMANDU -->
        <div class="bg-gradient-to-r from-amber-100 to-yellow-50 border-[3px] border-amber-300 rounded-3xl p-3.5 flex gap-3.5 items-center shadow-sm">
          <button id="btn-mascot-voice" type="button" class="w-16 h-16 sm:w-20 sm:h-20 shrink-0 cursor-pointer" title="Ketuk Bolo untuk mengulang suara">
            <div id="mission-mascot-avatar" class="w-full h-full ${state.mascotMood === "happy" ? "bolo-happy" : "bolo-idle"}">
              ${getMascotSVG(state.mascotMood)}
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

        <!-- KARTU AKTIVITAS UTAMA -->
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
          <div class="w-32 h-32 mx-auto bolo-happy">${getMascotSVG("happy")}</div>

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

          <div class="bg-gradient-to-r from-amber-50 to-yellow-100 border-[3px] border-amber-300 rounded-3xl p-4 inline-flex items-center gap-3 shadow-sm">
            <span class="text-4xl animate-bounce">⭐</span>
            <div class="text-left">
              <div class="font-fredoka text-2xl font-bold text-amber-700">+${state.lastEarnedBonus} Bintang!</div>
              <div class="text-xs font-extrabold text-amber-800/70">Total bintang ${escapeHtml(profile?.name || "")}: ${profile?.starCount || 0}</div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
            ${
              hasNextDay
                ? `<button id="btn-go-next-day" type="button" class="btn-3d btn-3d-emerald px-7 py-3.5 rounded-2xl font-fredoka font-bold text-base flex items-center gap-2 cursor-pointer">🚀 Lanjut Hari ke-${day.hari + 1}</button>`
                : ""
            }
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
              LULUS FONIK
            </div>
          </div>

          <div class="flex flex-col items-center space-y-2 pt-2">
            <div class="w-24 h-24 bolo-happy">${getMascotSVG("happy")}</div>
            <span class="bg-emerald-100 text-emerald-700 font-black text-xs px-4 py-1.5 rounded-full uppercase tracking-wider">
              🎓 Sertifikat Kelulusan Metode Fonik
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
            Telah menuntaskan seluruh <strong>Petualangan 30 Hari BOLO Sinau Moco Tulis (Metode Fonik)</strong> dan menguasai bunyi huruf, <em>blending</em>, membaca, serta menulis dengan luar biasa!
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

    const openSettingsBtn = document.getElementById("btn-open-settings");
    if (openSettingsBtn) {
      openSettingsBtn.addEventListener("click", () => {
        playSfx("pop");
        state.isSettingsModalOpen = true;
        render();
      });
    }

    const closeSettingsBtn = document.getElementById("btn-close-settings");
    if (closeSettingsBtn) {
      closeSettingsBtn.addEventListener("click", () => {
        playSfx("pop");
        state.isSettingsModalOpen = false;
        render();
      });
    }

    const settingsVoiceSelect = document.getElementById("select-voice-settings");
    if (settingsVoiceSelect) {
      settingsVoiceSelect.addEventListener("change", (e) => handleVoiceChange(e.target.value));
    }

    const voiceMgrBtn = document.getElementById("btn-open-voicemanager");
    if (voiceMgrBtn && window.BoloVoiceManager) {
      voiceMgrBtn.addEventListener("click", () => {
        playSfx("pop");
        state.isSettingsModalOpen = false;
        render();
        window.BoloVoiceManager.openModal(state.voice, (pickedVoice) => {
          handleVoiceChange(pickedVoice);
        });
      });
    }

    const openKeyBtn = document.getElementById("btn-open-apikey");
    if (openKeyBtn) {
      openKeyBtn.addEventListener("click", () => {
        playSfx("pop");
        state.isSettingsModalOpen = false;
        state.tempKeyInput = state.apiKey;
        state.isKeyModalOpen = true;
        render();
      });
    }

    const switchBtn = document.getElementById("btn-switch-profile");
    if (switchBtn) switchBtn.addEventListener("click", goProfiles);

    const sfxBtn = document.getElementById("btn-toggle-sfx");
    if (sfxBtn) sfxBtn.addEventListener("click", toggleSfx);

    const freeBtn = document.getElementById("btn-toggle-freemode");
    if (freeBtn) freeBtn.addEventListener("click", toggleFreeMode);

    const restartBtn = document.getElementById("btn-restart");
    if (restartBtn) restartBtn.addEventListener("click", restartActiveChild);

    // Event Modal API Key
    if (state.isKeyModalOpen) {
      const closeKeyBtn = document.getElementById("btn-close-keymodal");
      if (closeKeyBtn) {
        closeKeyBtn.addEventListener("click", () => {
          state.isKeyModalOpen = false;
          render();
        });
      }

      const keyInput = document.getElementById("input-gemini-key");
      if (keyInput) {
        keyInput.addEventListener("input", (e) => {
          state.tempKeyInput = e.target.value;
        });
      }

      const delKeyBtn = document.getElementById("btn-delete-key");
      if (delKeyBtn) {
        delKeyBtn.addEventListener("click", () => {
          storage.remove(GEMINI_KEY_STORAGE);
          state.apiKey = "";
          state.tempKeyInput = "";
          state.voice = "local";
          storage.set("bolo_voice", "local");
          state.isKeyModalOpen = false;
          render();
          showToast("🗑️ API Key dihapus. Beralih ke Suara HP.");
        });
      }

      const saveKeyBtn = document.getElementById("btn-save-key");
      if (saveKeyBtn) {
        saveKeyBtn.addEventListener("click", () => {
          const cleanKey = state.tempKeyInput.trim();
          state.apiKey = cleanKey;
          storage.setRaw(GEMINI_KEY_STORAGE, cleanKey);
          state.isKeyModalOpen = false;
          playSfx("correct");
          render();
          showToast(cleanKey ? "✅ API Key tersimpan! Suara AI siap digunakan." : "ℹ️ API Key kosong.");
        });
      }
    }

    // Event Modal Profil
    if (state.editingSlotId !== null) {
      const closeModalBtn = document.getElementById("btn-close-modal");
      const cancelModalBtn = document.getElementById("btn-cancel-modal");
      if (closeModalBtn) closeModalBtn.addEventListener("click", closeProfileModal);
      if (cancelModalBtn) cancelModalBtn.addEventListener("click", closeProfileModal);

      const childInput = document.getElementById("modal-child-name");
      if (childInput) {
        childInput.addEventListener("input", (e) => {
          state.formName = e.target.value;
        });
      }

      const parentInput = document.getElementById("modal-parent-name");
      if (parentInput) {
        parentInput.addEventListener("input", (e) => {
          state.formParentName = e.target.value;
        });
      }

      document.querySelectorAll("[data-pick-avatar]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playSfx("pop");
          state.formAvatar = btn.getAttribute("data-pick-avatar");
          render();
        });
      });

      const form = document.getElementById("profile-modal-form");
      if (form) form.addEventListener("submit", saveProfileModal);
    }

    // Event Layar Pilih Profil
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

    // Event Beranda
    if (state.screen === "home") {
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
            showToast("🔒 Selesaikan hari sebelumnya dulu, atau aktifkan Mode Bebas di atas!");
          }
        });
      });

      const myNameLetterBtn = document.getElementById("btn-play-myname-letter");
      if (myNameLetterBtn) {
        myNameLetterBtn.addEventListener("click", () => {
          const letter = myNameLetterBtn.getAttribute("data-first-letter");
          const p = getActiveProfile();
          playSfx("pop");
          playPhonemeOrSpeak(letter, `Huruf awal namamu ${p?.name || ""} berbunyi ${letter}!`);
        });
      }

      const openCertBtn = document.getElementById("btn-open-cert");
      if (openCertBtn) {
        openCertBtn.addEventListener("click", () => {
          playSfx("fanfare");
          state.screen = "certificate";
          render();
        });
      }
    }

    // Event Misi
    if (state.screen === "mission") {
      const activity = getCurrentActivity();

      const backBtn = document.getElementById("btn-back-home");
      if (backBtn) backBtn.addEventListener("click", goHome);

      const voiceSelect = document.getElementById("select-voice-mission");
      if (voiceSelect) {
        voiceSelect.addEventListener("change", (e) => handleVoiceChange(e.target.value));
      }

      const voiceBarPlayBtn = document.getElementById("btn-voice-bar-play");
      if (voiceBarPlayBtn) {
        voiceBarPlayBtn.addEventListener("click", () => {
          if (state.isSpeaking || state.isTtsLoading) {
            stopSpeech();
          } else {
            playSfx("pop");
            playActivityAudio(activity);
          }
        });
      }

      const repeatVoice = () => {
        playSfx("pop");
        playActivityAudio(activity);
      };

      const mascotBtn = document.getElementById("btn-mascot-voice");
      const repeatBtn = document.getElementById("btn-repeat-voice");
      const playAudioBtn = document.getElementById("btn-play-activity-audio");
      const flashcardBtn = document.getElementById("btn-flashcard-tap");
      const pictureBtn = document.getElementById("btn-picture-tap");

      if (mascotBtn) mascotBtn.addEventListener("click", repeatVoice);
      if (repeatBtn) repeatBtn.addEventListener("click", repeatVoice);
      if (playAudioBtn) playAudioBtn.addEventListener("click", repeatVoice);

      const bounceAndSpeak = (el) => {
        el.classList.remove("animate-boing");
        void el.offsetWidth;
        el.classList.add("animate-boing");
        repeatVoice();
      };
      if (flashcardBtn) flashcardBtn.addEventListener("click", () => bounceAndSpeak(flashcardBtn));
      if (pictureBtn) pictureBtn.addEventListener("click", () => bounceAndSpeak(pictureBtn));

      const tipsBtn = document.getElementById("btn-toggle-tips");
      if (tipsBtn) {
        tipsBtn.addEventListener("click", () => {
          playSfx("pop");
          state.showParentTips = !state.showParentTips;
          render();
        });
      }

      document.querySelectorAll("[data-blend-tile]").forEach((tile) => {
        tile.addEventListener("click", () => {
          playSinglePhonemeTile(parseInt(tile.getAttribute("data-blend-tile"), 10));
        });
      });

      const blendAllBtn = document.getElementById("btn-blend-all");
      if (blendAllBtn) blendAllBtn.addEventListener("click", runFullBlending);

      document.querySelectorAll("[data-quiz-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          handleQuizAnswer(parseInt(btn.getAttribute("data-quiz-idx"), 10));
        });
      });

      const prevBtn = document.getElementById("btn-prev-activity");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => goToActivity(state.currentActivityIndex - 1));
      }

      const nextBtn = document.getElementById("btn-next-activity");
      if (nextBtn) nextBtn.addEventListener("click", nextActivity);

      // Switcher 3 Tahap Taktil (Jiplak / Baki Pasir / Mandiri)
      document.querySelectorAll("[data-write-stage]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playSfx("pop");
          state.writingStage = parseInt(btn.getAttribute("data-write-stage"), 10);
          if (state.writingStage === 2) state.penColor = "#92400e"; // Warna coretan jari di pasir
          else if (state.penColor === "#92400e") state.penColor = "#2563eb";
          state.hasDrawn = false;
          render();
        });
      });

      // Deteksi Bunyi (Ada / Tidak Ada)
      document.querySelectorAll("[data-detect-ans]").forEach((btn) => {
        btn.addEventListener("click", () => {
          handleDetectAnswer(btn.getAttribute("data-detect-ans") === "true");
        });
      });

      // Segmenting (Hitung Suku Kata + Ketuk Bunyi Satuan)
      const clapBtn = document.getElementById("btn-segment-clap");
      if (clapBtn && activity?.sukuKata) {
        clapBtn.addEventListener("click", () => {
          playSfx("pop");
          speakText(activity.sukuKata.join(", "), { rate: 0.78 });
        });
      }
      document.querySelectorAll("[data-segment-count]").forEach((btn) => {
        btn.addEventListener("click", () => {
          handleSegmentGuess(parseInt(btn.getAttribute("data-segment-count"), 10));
        });
      });
      document.querySelectorAll("[data-seg-phoneme]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ph = btn.getAttribute("data-seg-phoneme");
          playSfx("pop");
          playPhonemeOrSpeak(ph, ph);
        });
      });

      // Berburu & Susun Suku Kata
      document.querySelectorAll("[data-pick-syl]").forEach((btn) => {
        btn.addEventListener("click", () => {
          handlePickSyllable(parseInt(btn.getAttribute("data-pick-syl"), 10));
        });
      });
      const resetSylBtn = document.getElementById("btn-reset-syllables");
      if (resetSylBtn) {
        resetSylBtn.addEventListener("click", () => {
          playSfx("pop");
          state.pickedSyllables = [];
          state.syllableWrongFlash = false;
          render();
        });
      }

      // Buku Cerita Mini (Ketuk per Kata + Penunjuk Kata Otomatis)
      document.querySelectorAll("[data-story-word]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playSfx("pop");
          document.querySelectorAll("[data-story-word]").forEach((b) => b.classList.remove("story-word-active"));
          btn.classList.add("story-word-active");
          const cleanWord = btn.textContent.trim().replace(/[.,!?]/g, "");
          speakText(cleanWord, { rate: 0.85 });
        });
      });
      const storyPointerBtn = document.getElementById("btn-story-pointer");
      if (storyPointerBtn) {
        storyPointerBtn.addEventListener("click", runStoryWordPointer);
      }

      if (activity && activity.tipe === "tulis") {
        initCanvas();
      }
    }

    // Event Perayaan Harian
    if (state.screen === "day_complete") {
      const profile = getActiveProfile();
      const goNextBtn = document.getElementById("btn-go-next-day");
      if (goNextBtn && profile) {
        goNextBtn.addEventListener("click", () => startDay(profile.currentDayIndex + 1));
      }
      const homeBtn = document.getElementById("btn-complete-home");
      if (homeBtn) homeBtn.addEventListener("click", goHome);
    }

    // Event Sertifikat
    if (state.screen === "certificate") {
      const nameInput = document.getElementById("input-student-name");
      if (nameInput) {
        nameInput.addEventListener("input", (e) => {
          updateActiveProfile((p) => {
            p.name = e.target.value;
          });
        });
      }

      const parentInput = document.getElementById("input-parent-name");
      if (parentInput) {
        parentInput.addEventListener("input", (e) => {
          const val = e.target.value;
          updateActiveProfile((p) => {
            p.parentName = val;
          });
          const signEl = document.getElementById("cert-parent-sign");
          if (signEl) signEl.textContent = val.trim() || "Orang Tua Hebat";
        });
      }

      const certVoiceBtn = document.getElementById("btn-cert-voice");
      if (certVoiceBtn) {
        certVoiceBtn.addEventListener("click", () => {
          const p = getActiveProfile();
          const nama = p?.name?.trim() || "Bolo";
          const ortu = p?.parentName?.trim() ? `, kebanggaan ${p.parentName.trim()}` : "";
          speakText(`Selamat ${nama}${ortu}! Kamu sudah lulus petualangan fonik tiga puluh hari dan sekarang juara membaca! Hebat sekali!`);
        });
      }

      const certPrintBtn = document.getElementById("btn-cert-print");
      if (certPrintBtn) certPrintBtn.addEventListener("click", () => window.print());

      const certHomeBtn = document.getElementById("btn-cert-home");
      if (certHomeBtn) certHomeBtn.addEventListener("click", goHome);
    }
  }

  function render() {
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

    if (canvasCleanup) {
      canvasCleanup();
      canvasCleanup = null;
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
          class="no-print ${state.toastMessage ? "" : "hidden"} fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 text-white text-xs sm:text-sm font-extrabold px-5 py-3 rounded-2xl shadow-xl text-center max-w-[90vw] border-2 border-amber-400"
        >
          ${escapeHtml(state.toastMessage)}
        </div>

        ${screenHtml}
        ${renderProfileModal()}
        ${renderSettingsModal()}
        ${renderApiKeyModal()}
      </div>
    `;

    bindEvents();
  }

  // Muat daftar suara browser lebih awal agar voice id-ID langsung siap
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
  }

  render();
})();