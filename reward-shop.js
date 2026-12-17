// ============================================================
// BOLO Reward Shop - Toko Aksesoris Maskot & Buku Stiker Anak
// Progres & koleksi tersimpan mandiri untuk tiap profil anak
// ============================================================

(function () {
  "use strict";

  const ACCESSORIES = [
    // --- TOPI / KEPALA ---
    { id: "hat_default", slot: "hat", name: "Topi Baling-Baling", icon: "🧢", price: 0, desc: "Topi biru klasik milik Bolo" },
    { id: "hat_ribbon", slot: "hat", name: "Pita Pink Lucu", icon: "🎀", price: 35, desc: "Pita besar menggemaskan" },
    { id: "hat_crown", slot: "hat", name: "Mahkota Juara", icon: "👑", price: 45, desc: "Mahkota emas untuk anak hebat" },
    { id: "hat_pirate", slot: "hat", name: "Topi Bajak Laut", icon: "🏴‍☠️", price: 55, desc: "Siap berlayar mencari harta!" },
    { id: "hat_grad", slot: "hat", name: "Topi Wisuda", icon: "🎓", price: 65, desc: "Topi sarjana pintar membaca" },
    { id: "hat_wizard", slot: "hat", name: "Topi Penyihir", icon: "🧙‍♂️", price: 75, desc: "Topi ajaib bertabur bintang" },

    // --- KACAMATA ---
    { id: "eyes_none", slot: "eyes", name: "Tanpa Kacamata", icon: "👀", price: 0, desc: "Tampilan mata asli Bolo" },
    { id: "eyes_smart", slot: "eyes", name: "Kacamata Pintar", icon: "🤓", price: 25, desc: "Gaya kutu buku rajin baca" },
    { id: "eyes_cool", slot: "eyes", name: "Kacamata Keren", icon: "😎", price: 35, desc: "Kacamata hitam super keren" },
    { id: "eyes_star", slot: "eyes", name: "Kacamata Bintang", icon: "🌟", price: 50, desc: "Kacamata berbentuk bintang ceria" },

    // --- GAYA / JUBAH ---
    { id: "outfit_none", slot: "outfit", name: "Tanpa Jubah", icon: "👕", price: 0, desc: "Gaya santai sehari-hari" },
    { id: "outfit_scarf", slot: "outfit", name: "Syal Petualang", icon: "🧣", price: 40, desc: "Syal hijau hangat & gagah" },
    { id: "outfit_cape", slot: "outfit", name: "Jubah Superhero", icon: "🦸", price: 80, desc: "Jubah merah pahlawan baca!" },
    { id: "outfit_wings", slot: "outfit", name: "Sayap Peri Ajaib", icon: "🦋", price: 90, desc: "Sayap berkilau bisa terbang" }
  ];

  const STICKERS = [
    { id: "st_dino", name: "Dinosaurus", emoji: "🦖", price: 20, bg: "from-emerald-100 to-lime-100" },
    { id: "st_rocket", name: "Roket Luar Angkasa", emoji: "🚀", price: 25, bg: "from-indigo-100 to-sky-100" },
    { id: "st_unicorn", name: "Unicorn Ajaib", emoji: "🦄", price: 30, bg: "from-pink-100 to-purple-100" },
    { id: "st_robot", name: "Robot Pintar", emoji: "🤖", price: 25, bg: "from-cyan-100 to-blue-100" },
    { id: "st_lion", name: "Singa Pemberani", emoji: "🦁", price: 20, bg: "from-amber-100 to-orange-100" },
    { id: "st_cat", name: "Kucing Lucu", emoji: "🐱", price: 15, bg: "from-yellow-100 to-amber-100" },
    { id: "st_dolphin", name: "Lumba-Lumba", emoji: "🐬", price: 25, bg: "from-sky-100 to-cyan-100" },
    { id: "st_butterfly", name: "Kupu-Kupu", emoji: "🦋", price: 20, bg: "from-violet-100 to-sky-100" },
    { id: "st_rainbow", name: "Pelangi Ceria", emoji: "🌈", price: 30, bg: "from-rose-100 to-amber-100" },
    { id: "st_cake", name: "Kue Ulang Tahun", emoji: "🎂", price: 20, bg: "from-rose-100 to-pink-100" },
    { id: "st_crown", name: "Mahkota Emas", emoji: "👑", price: 35, bg: "from-amber-100 to-yellow-100" },
    { id: "st_trophy", name: "Piala Juara", emoji: "🏆", price: 45, bg: "from-yellow-100 to-orange-100" }
  ];

  const MYSTERY_BOX_PRICE = 20;

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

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

  function getDefaultOwned() {
    return ["hat_default", "eyes_none", "outfit_none"];
  }

  function getDefaultGear() {
    return { hat: "hat_default", eyes: "eyes_none", outfit: "outfit_none" };
  }

  function normalizeProfileRewards(profile) {
    if (!profile) return;
    if (!Array.isArray(profile.ownedItems)) {
      profile.ownedItems = getDefaultOwned();
    } else {
      getDefaultOwned().forEach((id) => {
        if (!profile.ownedItems.includes(id)) profile.ownedItems.push(id);
      });
    }
    profile.equippedGear = {
      ...getDefaultGear(),
      ...(profile.equippedGear || {})
    };
    if (!Array.isArray(profile.stickers)) {
      profile.stickers = [];
    }
  }

  // ============================================================
  // LAYER SVG AKSESORIS UNTUK MASKOT BOLO (viewBox 0 0 130 130)
  // ============================================================
  function getBackLayerSVG(gear) {
    const outfit = gear?.outfit || "outfit_none";
    if (outfit === "outfit_cape") {
      return `
        <path d="M26 78 Q8 106 16 124 L114 124 Q122 106 104 78 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="3" stroke-linejoin="round"/>
        <path d="M35 84 Q24 106 28 122 L102 122 Q106 106 95 84 Z" fill="#dc2626" opacity="0.45"/>
      `;
    }
    if (outfit === "outfit_wings") {
      return `
        <g opacity="0.92">
          <ellipse cx="18" cy="56" rx="16" ry="22" transform="rotate(-24 18 56)" fill="#67e8f9" stroke="#ffffff" stroke-width="2.5"/>
          <ellipse cx="112" cy="56" rx="16" ry="22" transform="rotate(24 112 56)" fill="#67e8f9" stroke="#ffffff" stroke-width="2.5"/>
          <ellipse cx="22" cy="86" rx="13" ry="15" transform="rotate(20 22 86)" fill="#f9a8d4" stroke="#ffffff" stroke-width="2.5"/>
          <ellipse cx="108" cy="86" rx="13" ry="15" transform="rotate(-20 108 86)" fill="#f9a8d4" stroke="#ffffff" stroke-width="2.5"/>
        </g>
      `;
    }
    return "";
  }

  function getHatSVG(gear) {
    const hat = gear?.hat || "hat_default";

    if (hat === "hat_crown") {
      return `
        <path d="M34 38 L39 14 L53 27 L65 10 L77 27 L91 14 L96 38 Z" fill="#facc15" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/>
        <rect x="33" y="34" width="64" height="8" rx="4" fill="#eab308" stroke="#b45309" stroke-width="2.5"/>
        <circle cx="65" cy="27" r="4" fill="#ef4444" stroke="#ffffff" stroke-width="1.5"/>
        <circle cx="48" cy="31" r="3" fill="#0ea5e9" stroke="#ffffff" stroke-width="1.2"/>
        <circle cx="82" cy="31" r="3" fill="#10b981" stroke="#ffffff" stroke-width="1.2"/>
      `;
    }

    if (hat === "hat_pirate") {
      return `
        <path d="M16 42 Q65 26 114 42 Q105 14 65 12 Q25 14 16 42 Z" fill="#1e293b" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
        <path d="M22 40 Q65 30 108 40" stroke="#facc15" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <circle cx="65" cy="25" r="6" fill="#ffffff"/>
        <circle cx="63" cy="24" r="1.4" fill="#1e293b"/>
        <circle cx="67" cy="24" r="1.4" fill="#1e293b"/>
      `;
    }

    if (hat === "hat_grad") {
      return `
        <rect x="40" y="28" width="50" height="14" rx="4" fill="#1e3a8a" stroke="#ffffff" stroke-width="2"/>
        <polygon points="65,10 112,26 65,40 18,26" fill="#1d4ed8" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>
        <line x1="98" y1="30" x2="105" y2="50" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
        <circle cx="105" cy="52" r="4" fill="#f59e0b"/>
      `;
    }

    if (hat === "hat_ribbon") {
      return `
        <g transform="translate(65 24)">
          <ellipse cx="-18" cy="0" rx="16" ry="11" transform="rotate(-14 -18 0)" fill="#f43f5e" stroke="#ffffff" stroke-width="2.5"/>
          <ellipse cx="18" cy="0" rx="16" ry="11" transform="rotate(14 18 0)" fill="#f43f5e" stroke="#ffffff" stroke-width="2.5"/>
          <circle cx="0" cy="0" r="8" fill="#fb7185" stroke="#ffffff" stroke-width="2.5"/>
        </g>
      `;
    }

    if (hat === "hat_wizard") {
      return `
        <ellipse cx="65" cy="40" rx="46" ry="9" fill="#6d28d9" stroke="#ffffff" stroke-width="2.5"/>
        <path d="M34 39 L65 4 L96 39 Z" fill="#7c3aed" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M38 35 Q65 30 92 35" stroke="#facc15" stroke-width="4" fill="none"/>
        <text x="58" y="26" font-size="11">⭐</text>
      `;
    }

    // Default: Topi Baling-Baling Biru
    return `
      <path d="M27 46 C27 22, 103 22, 103 46 Z" fill="#0ea5e9" stroke="#ffffff" stroke-width="3"/>
      <rect x="22" y="42" width="86" height="8" rx="4" fill="#0284c7"/>
      <rect x="62" y="16" width="6" height="10" rx="3" fill="#f43f5e"/>
      <ellipse cx="65" cy="16" rx="16" ry="4.5" fill="#facc15" stroke="#ea580c" stroke-width="2"/>
      <circle cx="65" cy="16" r="4.5" fill="#ef4444"/>
    `;
  }

  function getEyesSVG(gear) {
    const eyes = gear?.eyes || "eyes_none";

    if (eyes === "eyes_cool") {
      return `
        <g>
          <rect x="30" y="53" width="30" height="19" rx="6" fill="#0f172a" stroke="#ffffff" stroke-width="2.2"/>
          <rect x="70" y="53" width="30" height="19" rx="6" fill="#0f172a" stroke="#ffffff" stroke-width="2.2"/>
          <line x1="60" y1="60" x2="70" y2="60" stroke="#0f172a" stroke-width="4"/>
          <line x1="36" y1="66" x2="45" y2="57" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
          <line x1="76" y1="66" x2="85" y2="57" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
        </g>
      `;
    }

    if (eyes === "eyes_smart") {
      return `
        <g>
          <circle cx="47" cy="63" r="13.5" fill="rgba(224,242,254,0.32)" stroke="#0284c7" stroke-width="3.5"/>
          <circle cx="83" cy="63" r="13.5" fill="rgba(224,242,254,0.32)" stroke="#0284c7" stroke-width="3.5"/>
          <line x1="60.5" y1="63" x2="69.5" y2="63" stroke="#0284c7" stroke-width="3.5"/>
        </g>
      `;
    }

    if (eyes === "eyes_star") {
      return `
        <g>
          <polygon points="47,48 51,57 61,58 53,65 55,75 47,70 39,75 41,65 33,58 43,57" fill="rgba(250,204,21,0.45)" stroke="#ec4899" stroke-width="2.8" stroke-linejoin="round"/>
          <polygon points="83,48 87,57 97,58 89,65 91,75 83,70 75,75 77,65 69,58 79,57" fill="rgba(250,204,21,0.45)" stroke="#ec4899" stroke-width="2.8" stroke-linejoin="round"/>
          <line x1="58" y1="62" x2="72" y2="62" stroke="#ec4899" stroke-width="3"/>
        </g>
      `;
    }

    return "";
  }

  function getFrontOutfitSVG(gear) {
    const outfit = gear?.outfit || "outfit_none";
    if (outfit === "outfit_scarf") {
      return `
        <path d="M30 102 Q65 117 100 102 L97 114 Q65 128 33 114 Z" fill="#10b981" stroke="#ffffff" stroke-width="2.2"/>
        <rect x="78" y="106" width="13" height="20" rx="4" fill="#059669" stroke="#ffffff" stroke-width="2"/>
        <line x1="48" y1="108" x2="48" y2="118" stroke="#fde047" stroke-width="3"/>
        <line x1="65" y1="112" x2="65" y2="122" stroke="#fde047" stroke-width="3"/>
      `;
    }
    if (outfit === "outfit_cape") {
      return `
        <path d="M38 106 Q65 116 92 106" stroke="#b91c1c" stroke-width="5" fill="none" stroke-linecap="round"/>
        <circle cx="65" cy="112" r="6" fill="#facc15" stroke="#b45309" stroke-width="2"/>
      `;
    }
    return "";
  }

  // ============================================================
  // STATE MODAL TOKO HADIAH & BUKU STIKER
  // ============================================================
  let modalOpen = false;
  let activeTab = "accessories"; // "accessories" | "stickers"
  let activeCategory = "hat"; // "hat" | "eyes" | "outfit"
  let currentProfile = null;
  let statusBanner = "";
  let callbacks = {};

  function ensureContainer() {
    let el = document.getElementById("bolo-shop-root");
    if (!el) {
      el = document.createElement("div");
      el.id = "bolo-shop-root";
      document.body.appendChild(el);
    }
    return el;
  }

  function buyOrEquipAccessory(itemId, clickEvent) {
    if (!currentProfile) return;
    normalizeProfileRewards(currentProfile);
    const item = ACCESSORIES.find((a) => a.id === itemId);
    if (!item) return;

    const isOwned = currentProfile.ownedItems.includes(item.id);
    if (isOwned) {
      currentProfile.equippedGear[item.slot] = item.id;
      callbacks.onSfx?.("pop");
      statusBanner = `✨ "${item.name}" sekarang dipakai oleh BOLO!`;
      callbacks.onUpdateProfile?.();
      renderModal();
      return;
    }

    if (currentProfile.starCount < item.price) {
      callbacks.onSfx?.("wrong");
      const kurang = item.price - currentProfile.starCount;
      statusBanner = `⭐ Bintang belum cukup! Kumpulkan ${kurang} bintang lagi dari misi atau latihan baca ya!`;
      renderModal();
      return;
    }

    currentProfile.starCount -= item.price;
    currentProfile.ownedItems.push(item.id);
    currentProfile.equippedGear[item.slot] = item.id;
    callbacks.onSfx?.("fanfare");
    callbacks.onStarBurst?.(clickEvent?.clientX || null, clickEvent?.clientY || null, 16);
    statusBanner = `🎉 Yeay! "${item.name}" berhasil dibeli dan langsung dipakai BOLO!`;
    callbacks.onUpdateProfile?.();
    renderModal();
  }

  function buyOrTapSticker(stickerId, clickEvent) {
    if (!currentProfile) return;
    normalizeProfileRewards(currentProfile);
    const st = STICKERS.find((s) => s.id === stickerId);
    if (!st) return;

    const isOwned = currentProfile.stickers.includes(st.id);
    if (isOwned) {
      callbacks.onSfx?.("pop");
      callbacks.onSpeak?.(`Stiker ${st.name}!`, { allowFallback: true });
      const card = document.querySelector(`[data-shop-sticker="${st.id}"]`);
      if (card) {
        card.classList.remove("animate-boing");
        void card.offsetWidth;
        card.classList.add("animate-boing");
      }
      return;
    }

    if (currentProfile.starCount < st.price) {
      callbacks.onSfx?.("wrong");
      const kurang = st.price - currentProfile.starCount;
      statusBanner = `⭐ Bintang belum cukup untuk stiker "${st.name}" (kurang ${kurang} ⭐).`;
      renderModal();
      return;
    }

    currentProfile.starCount -= st.price;
    currentProfile.stickers.push(st.id);
    callbacks.onSfx?.("fanfare");
    callbacks.onStarBurst?.(clickEvent?.clientX || null, clickEvent?.clientY || null, 14);
    statusBanner = `🎉 Stiker "${st.name}" masuk ke Buku Stiker ${currentProfile.name}!`;
    callbacks.onUpdateProfile?.();
    renderModal();
    callbacks.onSpeak?.(`Hore! Kamu mendapat stiker ${st.name}!`, { allowFallback: true });
  }

  function openMysteryBox(clickEvent) {
    if (!currentProfile) return;
    normalizeProfileRewards(currentProfile);
    const locked = STICKERS.filter((s) => !currentProfile.stickers.includes(s.id));

    if (locked.length === 0) {
      callbacks.onSfx?.("correct");
      statusBanner = "🏆 Keren! Semua 12 stiker sudah lengkap dikoleksi!";
      renderModal();
      return;
    }

    if (currentProfile.starCount < MYSTERY_BOX_PRICE) {
      callbacks.onSfx?.("wrong");
      statusBanner = `⭐ Butuh ${MYSTERY_BOX_PRICE} bintang untuk membuka Kotak Kejutan!`;
      renderModal();
      return;
    }

    const picked = locked[Math.floor(Math.random() * locked.length)];
    currentProfile.starCount -= MYSTERY_BOX_PRICE;
    currentProfile.stickers.push(picked.id);
    callbacks.onSfx?.("fanfare");
    callbacks.onStarBurst?.(clickEvent?.clientX || null, clickEvent?.clientY || null, 20);
    statusBanner = `🎁 KEJUTAN! Kamu dapat stiker ${picked.emoji} "${picked.name}"!`;
    callbacks.onUpdateProfile?.();
    renderModal();
    callbacks.onSpeak?.(`Kejutan! Kamu mendapat stiker ${picked.name}!`, { allowFallback: true });
  }

  // ============================================================
  // RENDER MODAL TOKO & BUKU STIKER
  // ============================================================
  function renderModal() {
    const container = ensureContainer();
    if (!modalOpen || !currentProfile) {
      container.innerHTML = "";
      return;
    }

    normalizeProfileRewards(currentProfile);
    const prevScroll = document.getElementById("shop-scroll-body")?.scrollTop || 0;

    const previewSvg = callbacks.getMascotPreviewHtml
      ? callbacks.getMascotPreviewHtml(currentProfile.equippedGear)
      : "";

    let bodyHtml = "";

    if (activeTab === "accessories") {
      const catTabs = [
        { id: "hat", label: "👑 Topi" },
        { id: "eyes", label: "😎 Kacamata" },
        { id: "outfit", label: "🦸 Jubah & Syal" }
      ];

      const filteredItems = ACCESSORIES.filter((a) => a.slot === activeCategory);

      const itemsHtml = filteredItems
        .map((item) => {
          const isOwned = currentProfile.ownedItems.includes(item.id);
          const isEquipped = currentProfile.equippedGear[item.slot] === item.id;
          const canAfford = currentProfile.starCount >= item.price;

          return `
            <div class="rounded-2xl border-2 p-3 flex flex-col justify-between gap-2.5 text-center transition ${
              isEquipped
                ? "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-200"
                : isOwned
                  ? "bg-white border-sky-200"
                  : "bg-slate-50 border-slate-200"
            }">
              <div class="space-y-1">
                <div class="text-3xl leading-none">${item.icon}</div>
                <div class="font-fredoka text-sm font-bold text-slate-800 leading-tight">${escapeHtml(item.name)}</div>
                <div class="text-[10px] font-bold text-slate-500 leading-snug">${escapeHtml(item.desc)}</div>
              </div>

              <button
                type="button"
                data-shop-acc="${item.id}"
                class="btn-3d w-full py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  isEquipped
                    ? "bg-emerald-500 text-white"
                    : isOwned
                      ? "btn-3d-sky"
                      : canAfford
                        ? "btn-3d-amber"
                        : "bg-slate-200 text-slate-500"
                }"
              >
                ${isEquipped ? "✓ Dipakai" : isOwned ? "Pasang" : `⭐ ${item.price}`}
              </button>
            </div>
          `;
        })
        .join("");

      bodyHtml = `
        <!-- Preview Maskot BOLO Live -->
        <div class="bg-gradient-to-br from-sky-100 via-white to-amber-100 border-[3px] border-amber-300 rounded-3xl p-4 flex items-center gap-4">
          <div class="w-24 h-24 sm:w-28 sm:h-28 shrink-0 bolo-idle">
            ${previewSvg}
          </div>
          <div class="min-w-0 flex-1 space-y-1">
            <span class="inline-block text-[10px] font-black bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full uppercase">
              Ruang Ganti Bolo
            </span>
            <h4 class="font-fredoka text-base sm:text-lg font-bold text-slate-800 leading-tight">
              Hias Maskot ${escapeHtml(currentProfile.name)}!
            </h4>
            <p class="text-[11px] font-bold text-slate-500 leading-snug">
              Tukar bintang ⭐ untuk membuka topi, kacamata, dan jubah keren!
            </p>
          </div>
        </div>

        <!-- Sub-Tab Kategori Aksesoris -->
        <div class="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-2xl">
          ${catTabs
            .map(
              (c) => `
            <button type="button" data-shop-cat="${c.id}" class="py-2 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              activeCategory === c.id ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"
            }">${c.label}</button>
          `
            )
            .join("")}
        </div>

        <!-- Grid Aksesoris -->
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          ${itemsHtml}
        </div>
      `;
    } else {
      const ownedCount = currentProfile.stickers.length;
      const allDone = ownedCount >= STICKERS.length;

      const stickersHtml = STICKERS.map((st) => {
        const isOwned = currentProfile.stickers.includes(st.id);
        const url = emojiToVectorUrl(st.emoji);
        return `
          <button
            type="button"
            data-shop-sticker="${st.id}"
            class="rounded-2xl border-2 p-3 flex flex-col items-center justify-between gap-2 text-center transition cursor-pointer ${
              isOwned
                ? `bg-gradient-to-br ${st.bg} border-amber-300 shadow-sm hover:scale-105`
                : "bg-slate-50 border-dashed border-slate-300 hover:bg-white"
            }"
          >
            <div class="w-14 h-14 flex items-center justify-center ${isOwned ? "" : "opacity-30 grayscale"}">
              ${
                url
                  ? `<img src="${url}" alt="${escapeHtml(st.name)}" class="w-full h-full object-contain drop-shadow-sm" onerror="this.replaceWith(document.createTextNode('${st.emoji}'))" />`
                  : `<span class="text-4xl">${st.emoji}</span>`
              }
            </div>
            <div class="font-fredoka text-xs font-bold text-slate-700 leading-tight line-clamp-1">
              ${escapeHtml(st.name)}
            </div>
            <span class="text-[10px] font-black px-2.5 py-0.5 rounded-full ${
              isOwned
                ? "bg-emerald-500 text-white"
                : currentProfile.starCount >= st.price
                  ? "bg-amber-400 text-amber-950"
                  : "bg-slate-200 text-slate-500"
            }">
              ${isOwned ? "🔊 Ketuk!" : `⭐ ${st.price}`}
            </span>
          </button>
        `;
      }).join("");

      bodyHtml = `
        <!-- Banner Buku Stiker & Kotak Kejutan -->
        <div class="bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-3xl p-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div>
            <div class="text-[11px] font-black uppercase opacity-90">
              Koleksi Stiker ${escapeHtml(currentProfile.name)}
            </div>
            <div class="font-fredoka text-xl font-bold">
              📚 ${ownedCount} / ${STICKERS.length} Stiker Terkumpul
            </div>
            <p class="text-[11px] font-semibold opacity-90">
              Ketuk stiker yang sudah dimiliki untuk mendengar bunyinya!
            </p>
          </div>
          ${
            allDone
              ? `<span class="bg-amber-300 text-amber-950 px-3.5 py-2 rounded-2xl text-xs font-black shrink-0 text-center">🏆 LENGKAP!</span>`
              : `<button id="shop-btn-mystery" type="button" class="btn-3d btn-3d-amber px-4 py-2.5 rounded-2xl text-xs font-extrabold shrink-0 cursor-pointer">
                  🎁 Kotak Kejutan (⭐ ${MYSTERY_BOX_PRICE})
                </button>`
          }
        </div>

        <!-- Grid Buku Stiker -->
        <div class="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          ${stickersHtml}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="fixed inset-0 z-[68] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div class="toy-card bg-white rounded-[2rem] w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden card-enter border-amber-300">
          <!-- Header -->
          <div class="p-4 sm:p-5 pb-3 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0 bg-white">
            <div class="min-w-0">
              <span class="inline-block text-[10px] font-black text-amber-800 bg-amber-100 px-3 py-0.5 rounded-full uppercase">
                Hadiah Belajar ${escapeHtml(currentProfile.name)}
              </span>
              <h3 class="font-fredoka text-lg sm:text-2xl font-bold text-slate-800 mt-0.5 truncate">
                🛍️ Toko Hadiah BOLO
              </h3>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <div class="bg-amber-100 border-2 border-amber-300 text-amber-900 px-3 py-1.5 rounded-2xl text-xs sm:text-sm font-black">
                ⭐ ${currentProfile.starCount}
              </div>
              <button id="shop-btn-close" type="button" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black flex items-center justify-center cursor-pointer">
                ✕
              </button>
            </div>
          </div>

          <!-- Body Scrollable -->
          <div id="shop-scroll-body" class="p-4 sm:p-5 pt-3.5 overflow-y-auto flex-1 space-y-3.5">
            <!-- 2 Tab Utama -->
            <div class="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
              <button type="button" data-shop-tab="accessories" class="py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === "accessories" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"
              }">
                👑 Aksesoris BOLO
              </button>
              <button type="button" data-shop-tab="stickers" class="py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === "stickers" ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"
              }">
                📚 Buku Stiker (${currentProfile.stickers.length}/${STICKERS.length})
              </button>
            </div>

            ${
              statusBanner
                ? `<div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-2.5 px-3 text-xs font-extrabold text-amber-900 card-enter">
                    ${escapeHtml(statusBanner)}
                  </div>`
                : ""
            }

            ${bodyHtml}
          </div>
        </div>
      </div>
    `;

    const newScroll = document.getElementById("shop-scroll-body");
    if (newScroll && prevScroll > 0) newScroll.scrollTop = prevScroll;

    // Bind Events
    document.getElementById("shop-btn-close")?.addEventListener("click", () => {
      callbacks.onSfx?.("pop");
      modalOpen = false;
      renderModal();
    });

    container.querySelectorAll("[data-shop-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        activeTab = btn.getAttribute("data-shop-tab");
        statusBanner = "";
        const sc = document.getElementById("shop-scroll-body");
        if (sc) sc.scrollTop = 0;
        renderModal();
      });
    });

    container.querySelectorAll("[data-shop-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        callbacks.onSfx?.("pop");
        activeCategory = btn.getAttribute("data-shop-cat");
        statusBanner = "";
        renderModal();
      });
    });

    container.querySelectorAll("[data-shop-acc]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        buyOrEquipAccessory(btn.getAttribute("data-shop-acc"), e);
      });
    });

    container.querySelectorAll("[data-shop-sticker]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        buyOrTapSticker(btn.getAttribute("data-shop-sticker"), e);
      });
    });

    document.getElementById("shop-btn-mystery")?.addEventListener("click", (e) => {
      openMysteryBox(e);
    });
  }

  window.BoloShop = {
    openModal(opts) {
      currentProfile = opts.profile;
      callbacks = opts;
      normalizeProfileRewards(currentProfile);
      statusBanner = "";
      modalOpen = true;
      renderModal();
    },
    normalizeProfileRewards,
    getDefaultOwned,
    getDefaultGear,
    getBackLayerSVG,
    getHatSVG,
    getEyesSVG,
    getFrontOutfitSVG,
    TOTAL_STICKERS: STICKERS.length
  };
})();