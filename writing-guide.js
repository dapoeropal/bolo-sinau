// ============================================================
// BOLO Writing Guide - Panduan Urutan Menulis Angka & Lampu LED
// Mendukung huruf A-Z (otomatis per huruf untuk kata/kalimat)
// Fix: Deteksi garis akurat hingga menyentuh bintang ★ di ujung
// ============================================================

(function () {
  "use strict";

  // Helper pembentuk kurva halus pada bidang 0..100
  function arc(cx, cy, rx, ry, startDeg, endDeg, steps = 22) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const deg = startDeg + ((endDeg - startDeg) * i) / steps;
      const rad = (deg * Math.PI) / 180;
      pts.push([cx + rx * Math.cos(rad), cy + ry * Math.sin(rad)]);
    }
    return pts;
  }

  function chain(...segments) {
    const out = [];
    segments.forEach((seg) => {
      seg.forEach((pt) => {
        const prev = out[out.length - 1];
        if (!prev || Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) > 0.4) {
          out.push(pt);
        }
      });
    });
    return out;
  }

  // Database Urutan Garis Huruf A - Z (sesuai panduan menulis anak)
  const LETTER_STROKES = {
    A: [
      [[50, 15], [22, 85]],
      [[50, 15], [78, 85]],
      [[31, 61], [69, 61]]
    ],
    B: [
      [[28, 15], [28, 85]],
      chain([[28, 15], [52, 15]], arc(52, 32.5, 22, 17.5, -90, 90, 20), [[52, 50], [28, 50]]),
      chain([[28, 50], [54, 50]], arc(54, 67.5, 24, 17.5, -90, 90, 20), [[54, 85], [28, 85]])
    ],
    C: [
      arc(54, 50, 28, 35, -42, -318, 28)
    ],
    D: [
      [[26, 15], [26, 85]],
      chain([[26, 15], [44, 15]], arc(44, 50, 32, 35, -90, 90, 26), [[44, 85], [26, 85]])
    ],
    E: [
      [[28, 15], [28, 85]],
      [[28, 15], [72, 15]],
      [[28, 50], [66, 50]],
      [[28, 85], [72, 85]]
    ],
    F: [
      [[28, 15], [28, 85]],
      [[28, 15], [72, 15]],
      [[28, 50], [64, 50]]
    ],
    G: [
      arc(53, 50, 27, 35, -38, -352, 30),
      [[79, 54], [52, 54]]
    ],
    H: [
      [[26, 15], [26, 85]],
      [[74, 15], [74, 85]],
      [[26, 50], [74, 50]]
    ],
    I: [
      [[50, 15], [50, 85]]
    ],
    J: [
      chain([[62, 15], [62, 66]], arc(45, 66, 17, 19, 0, 175, 18))
    ],
    K: [
      [[28, 15], [28, 85]],
      [[72, 15], [28, 52]],
      [[38, 44], [74, 85]]
    ],
    L: [
      [[28, 15], [28, 85], [72, 85]]
    ],
    M: [
      [[20, 85], [20, 15]],
      [[20, 15], [50, 62]],
      [[50, 62], [80, 15]],
      [[80, 15], [80, 85]]
    ],
    N: [
      [[24, 85], [24, 15]],
      [[24, 15], [76, 85]],
      [[76, 85], [76, 15]]
    ],
    O: [
      arc(50, 50, 27, 35, -90, -450, 34)
    ],
    P: [
      [[28, 15], [28, 85]],
      chain([[28, 15], [52, 15]], arc(52, 34, 22, 19, -90, 90, 20), [[52, 53], [28, 53]])
    ],
    Q: [
      arc(50, 48, 27, 33, -90, -450, 34),
      [[58, 66], [78, 86]]
    ],
    R: [
      [[28, 15], [28, 85]],
      chain([[28, 15], [52, 15]], arc(52, 33, 22, 18, -90, 90, 20), [[52, 51], [28, 51]]),
      [[48, 51], [74, 85]]
    ],
    S: [
      chain(
        arc(50, 32, 20, 17, -30, -270, 20),
        arc(50, 67, 22, 18, -90, 155, 22)
      )
    ],
    T: [
      [[20, 15], [80, 15]],
      [[50, 15], [50, 85]]
    ],
    U: [
      chain([[26, 15], [26, 60]], arc(50, 60, 24, 25, 180, 0, 20), [[74, 60], [74, 15]])
    ],
    V: [
      [[22, 15], [50, 85]],
      [[50, 85], [78, 15]]
    ],
    W: [
      [[16, 15], [32, 85]],
      [[32, 85], [50, 42]],
      [[50, 42], [68, 85]],
      [[68, 85], [84, 15]]
    ],
    X: [
      [[24, 15], [76, 85]],
      [[76, 15], [24, 85]]
    ],
    Y: [
      [[24, 15], [50, 50]],
      [[76, 15], [50, 50]],
      [[50, 50], [50, 85]]
    ],
    Z: [
      [[24, 15], [76, 15]],
      [[76, 15], [24, 85]],
      [[24, 85], [76, 85]]
    ]
  };

  // Resample polyline menjadi titik-titik berjarak seragam
  function resamplePolyline(pts, count = 26) {
    if (!pts || pts.length < 2) return pts || [];
    const cumLen = [0];
    for (let i = 1; i < pts.length; i++) {
      cumLen.push(cumLen[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    const total = cumLen[cumLen.length - 1];
    if (total < 0.001) return [pts[0]];

    const res = [];
    for (let k = 0; k < count; k++) {
      const target = (total * k) / (count - 1);
      let segIdx = 0;
      while (segIdx < cumLen.length - 2 && cumLen[segIdx + 1] < target) {
        segIdx++;
      }
      const segLen = cumLen[segIdx + 1] - cumLen[segIdx] || 1;
      const frac = (target - cumLen[segIdx]) / segLen;
      res.push([
        pts[segIdx][0] + (pts[segIdx + 1][0] - pts[segIdx][0]) * frac,
        pts[segIdx][1] + (pts[segIdx + 1][1] - pts[segIdx][1]) * frac
      ]);
    }
    return res;
  }

  function getPointAtFraction(pts, frac) {
    if (!pts || pts.length === 0) return { x: 0, y: 0, angle: 0 };
    if (pts.length === 1) return { x: pts[0][0], y: pts[0][1], angle: 0 };
    const clamped = Math.max(0, Math.min(1, frac));
    const exact = clamped * (pts.length - 1);
    const i = Math.min(Math.floor(exact), pts.length - 2);
    const t = exact - i;
    const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t;
    const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
    const angle = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
    return { x, y, angle };
  }

  function extractLetters(targetText) {
    const letters = String(targetText || "")
      .toUpperCase()
      .split("")
      .filter((ch) => Boolean(LETTER_STROKES[ch]));
    return letters.length > 0 ? letters : ["A"];
  }

  function drawStar(ctx, cx, cy, outerR, innerR, color) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.shadowColor = "rgba(245, 158, 11, 0.75)";
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.restore();
  }

  function drawArrowHead(ctx, x, y, angle, size, fillColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(size * 0.9, 0);
    ctx.lineTo(-size * 0.65, -size * 0.65);
    ctx.lineTo(-size * 0.35, 0);
    ctx.lineTo(-size * 0.65, size * 0.65);
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.shadowColor = fillColor;
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.restore();
  }

  function drawNumberBadge(ctx, x, y, label, radius, bg, textColor, glow = false) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    if (glow) {
      ctx.shadowColor = bg;
      ctx.shadowBlur = 16;
    }
    ctx.fill();
    ctx.lineWidth = Math.max(2.2, radius * 0.16);
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = textColor;
    ctx.font = `900 ${Math.round(radius * 1.15)}px Fredoka, Nunito, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(label), x, y + 1);
    ctx.restore();
  }

  // ============================================================
  // MOUNT INTERACTIVE LED WRITING BOARD
  // ============================================================
  function mount(config) {
    const {
      guideCanvas,
      drawCanvas,
      targetText,
      boardMode = "sand",
      penColor = "#2563eb",
      guideEnabled = true,
      onSfx = () => {},
      onStatusUpdate = () => {},
      onLetterListUpdate = () => {},
      onAllComplete = () => {}
    } = config;

    if (!guideCanvas || !drawCanvas) return null;

    const gCtx = guideCanvas.getContext("2d");
    const dCtx = drawCanvas.getContext("2d");

    const letters = extractLetters(targetText);
    const completedLetters = new Set();

    let currentLetterIdx = 0;
    let activeStrokeIdx = 0;
    let currentPenColor = penColor;
    let isGuideOn = guideEnabled;
    let hasDrawn = false;
    let letterDone = false;
    let wordDone = false;

    // Resampled strokes dalam koordinat canvas aktual
    let mappedStrokes = [];
    let checkpointReached = 0;

    // Drawing state
    let drawing = false;
    let lastPos = null;
    let lastMid = null;
    let rainbowHue = 0;
    let lastWidth = 0;
    let lastTouchTime = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let rafId = null;
    let autoNextTimer = null;
    let destroyed = false;

    function getActiveLetter() {
      return letters[currentLetterIdx] || "A";
    }

    function rebuildMappedStrokes() {
      const ch = getActiveLetter();
      const rawStrokes = LETTER_STROKES[ch] || LETTER_STROKES.A;
      const w = guideCanvas.width;
      const h = guideCanvas.height;
      const boxSize = Math.min(w * 0.76, h * 0.82);
      const offsetX = (w - boxSize) / 2;
      const offsetY = (h - boxSize) / 2;

      mappedStrokes = rawStrokes.map((raw) => {
        const dense = resamplePolyline(raw, 26);
        return dense.map(([nx, ny]) => [
          offsetX + (nx / 100) * boxSize,
          offsetY + (ny / 100) * boxSize
        ]);
      });
    }

    function notifyUI(customMsg = null) {
      const ch = getActiveLetter();
      const totalStrokes = mappedStrokes.length || 1;
      onLetterListUpdate({
        letters,
        currentLetterIdx,
        completedLetters: Array.from(completedLetters),
        activeStrokeIdx,
        totalStrokes,
        letterDone,
        wordDone
      });

      if (customMsg) {
        onStatusUpdate(customMsg, true);
        return;
      }

      if (!isGuideOn) {
        onStatusUpdate(
          hasDrawn
            ? "✨ Keren! Tulis terus dengan rapi ya!"
            : boardMode === "sand"
              ? "🏖️ Usap jarimu di baki pasir untuk menulis bebas!"
              : "✏️ Sentuh atau seret jarimu di papan untuk menulis bebas!",
          hasDrawn
        );
        return;
      }

      if (wordDone) {
        onStatusUpdate(`🏆 Hebat sekali! Semua huruf "${targetText}" berhasil ditulis sesuai urutan!`, true);
      } else if (letterDone) {
        onStatusUpdate(`🎉 Yey! Huruf "${ch}" selesai dengan rapi!`, true);
      } else {
        onStatusUpdate(
          `💡 Langkah ${activeStrokeIdx + 1} dari ${totalStrokes}: Mulai dari angka ${activeStrokeIdx + 1}, ikuti lampu LED ke ★!`,
          activeStrokeIdx > 0
        );
      }
    }

    function clearDrawCanvas() {
      dCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      hasDrawn = false;
    }

    function resetCurrentLetter() {
      clearTimeout(autoNextTimer);
      activeStrokeIdx = 0;
      checkpointReached = 0;
      letterDone = false;
      wordDone = false;
      clearDrawCanvas();
      rebuildMappedStrokes();
      notifyUI();
    }

    function selectLetter(idx) {
      if (idx < 0 || idx >= letters.length) return;
      clearTimeout(autoNextTimer);
      currentLetterIdx = idx;
      activeStrokeIdx = 0;
      checkpointReached = 0;
      letterDone = false;
      clearDrawCanvas();
      rebuildMappedStrokes();
      notifyUI();
    }

    function setupSize(force = false) {
      const parent = drawCanvas.parentElement;
      if (!parent) return;
      const w = Math.floor(parent.clientWidth);
      const h = Math.floor(parent.clientHeight);
      if (!w || !h) return;
      if (!force && Math.abs(w - lastWidth) < 16) return;

      let snapshot = null;
      if (hasDrawn && drawCanvas.width > 0 && drawCanvas.height > 0) {
        snapshot = document.createElement("canvas");
        snapshot.width = drawCanvas.width;
        snapshot.height = drawCanvas.height;
        snapshot.getContext("2d").drawImage(drawCanvas, 0, 0);
      }

      lastWidth = w;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.floor(w * dpr);
      const ch = Math.floor(h * dpr);

      guideCanvas.width = cw;
      guideCanvas.height = ch;
      drawCanvas.width = cw;
      drawCanvas.height = ch;

      dCtx.lineCap = "round";
      dCtx.lineJoin = "round";

      if (snapshot) {
        dCtx.drawImage(snapshot, 0, 0, cw, ch);
      }

      rebuildMappedStrokes();
      notifyUI();
    }

    // ============================================================
    // RENDER ANIMASI LAMPU LED & URUTAN ANGKA (60 FPS)
    // ============================================================
    function drawPolyline(ctx, pts) {
      if (!pts || pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
    }

    function renderGuideFrame(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(renderGuideFrame);

      const w = guideCanvas.width;
      const h = guideCanvas.height;
      if (!w || !h) return;

      gCtx.clearRect(0, 0, w, h);

      const minDim = Math.min(w, h);
      const baseStrokeW = Math.max(26 * dpr, minDim * 0.125);
      const isSand = boardMode === "sand";

      // 1. Bayangan penuh huruf di latar
      gCtx.save();
      gCtx.lineCap = "round";
      gCtx.lineJoin = "round";
      gCtx.lineWidth = baseStrokeW;
      gCtx.strokeStyle = isSand ? "rgba(180, 120, 45, 0.24)" : "rgba(148, 163, 184, 0.26)";
      mappedStrokes.forEach((pts) => drawPolyline(gCtx, pts));
      gCtx.restore();

      if (!isGuideOn) return;

      // 2. Garis yang SUDAH selesai digambar (Hijau ceria + centang)
      mappedStrokes.forEach((pts, idx) => {
        if (idx >= activeStrokeIdx && !letterDone) return;
        gCtx.save();
        gCtx.lineCap = "round";
        gCtx.lineJoin = "round";
        gCtx.lineWidth = baseStrokeW * 0.42;
        gCtx.strokeStyle = "rgba(16, 185, 129, 0.45)";
        drawPolyline(gCtx, pts);
        gCtx.restore();

        const startPt = pts[0];
        drawNumberBadge(gCtx, startPt[0], startPt[1], "✓", 12 * dpr, "#10b981", "#ffffff", false);
      });

      // 3. Garis yang BELUM dikerjakan (Jalur tipis + angka redup)
      mappedStrokes.forEach((pts, idx) => {
        if (idx <= activeStrokeIdx || letterDone) return;
        gCtx.save();
        gCtx.lineCap = "round";
        gCtx.lineJoin = "round";
        gCtx.setLineDash([6 * dpr, 9 * dpr]);
        gCtx.lineWidth = 3.5 * dpr;
        gCtx.strokeStyle = "rgba(100, 116, 139, 0.35)";
        drawPolyline(gCtx, pts);
        gCtx.restore();

        const startPt = pts[0];
        drawNumberBadge(gCtx, startPt[0], startPt[1], idx + 1, 11 * dpr, "#94a3b8", "#ffffff", false);
      });

      // 4. GARIS AKTIF: DERETAN LAMPU LED BERGERAK + ANGKA + PANAH + BINTANG TARGET
      if (!letterDone && mappedStrokes[activeStrokeIdx]) {
        const pts = mappedStrokes[activeStrokeIdx];

        // 4a. Rel titik LED redup
        gCtx.save();
        gCtx.lineCap = "round";
        gCtx.setLineDash([2 * dpr, 11 * dpr]);
        gCtx.lineWidth = 6 * dpr;
        gCtx.strokeStyle = isSand ? "rgba(217, 119, 6, 0.35)" : "rgba(14, 165, 233, 0.3)";
        drawPolyline(gCtx, pts);
        gCtx.restore();

        // 4b. Bagian yang sudah dilalui jari anak (menyala hijau)
        if (checkpointReached > 0) {
          const passed = pts.slice(0, Math.min(checkpointReached + 1, pts.length));
          gCtx.save();
          gCtx.lineCap = "round";
          gCtx.lineJoin = "round";
          gCtx.lineWidth = 9 * dpr;
          gCtx.strokeStyle = "rgba(16, 185, 129, 0.72)";
          gCtx.shadowColor = "#10b981";
          gCtx.shadowBlur = 10;
          drawPolyline(gCtx, passed);
          gCtx.restore();
        }

        // 4c. Efek lampu LED berjalan (running chase LEDs)
        const cycle = (now % 1650) / 1650;
        const trailCount = 7;
        for (let k = trailCount - 1; k >= 0; k--) {
          const frac = cycle - k * 0.055;
          if (frac < 0.02 || frac > 0.98) continue;
          const p = getPointAtFraction(pts, frac);
          const alpha = Math.max(0.18, 1 - k / trailCount);
          const dotR = (k === 0 ? 8.5 : 6.2 - k * 0.45) * dpr;

          gCtx.save();
          gCtx.beginPath();
          gCtx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
          gCtx.fillStyle = k === 0 ? "#fef08a" : `rgba(250, 204, 21, ${alpha})`;
          gCtx.shadowColor = k === 0 ? "#f59e0b" : "#fbbf24";
          gCtx.shadowBlur = (k === 0 ? 18 : 10) * dpr;
          gCtx.fill();
          if (k === 0) {
            gCtx.lineWidth = 2 * dpr;
            gCtx.strokeStyle = "#ea580c";
            gCtx.stroke();
          }
          gCtx.restore();
        }

        // 4d. Panah arah LED di titik kepala
        const headFrac = Math.max(0.08, Math.min(0.95, cycle));
        const head = getPointAtFraction(pts, headFrac);
        drawArrowHead(gCtx, head.x, head.y, head.angle, 11 * dpr, "#f97316");

        // 4e. Bintang target di ujung akhir garis
        const endPt = pts[pts.length - 1];
        const starPulse = 1 + Math.sin(now / 260) * 0.12;
        drawStar(gCtx, endPt[0], endPt[1], 11.5 * dpr * starPulse, 5.5 * dpr * starPulse, "#facc15");

        // 4f. Lencana Angka Start yang berdenyut (1, 2, 3...)
        const startPt = pts[0];
        const badgePulse = 1 + Math.sin(now / 220) * 0.1;
        drawNumberBadge(
          gCtx,
          startPt[0],
          startPt[1],
          activeStrokeIdx + 1,
          15 * dpr * badgePulse,
          "#10b981",
          "#ffffff",
          true
        );
      }
    }

    // ============================================================
    // DETEKSI PROGRES MENGIKUTI LAMPU LED (SAMPAI UJUNG BINTANG ★)
    // ============================================================
    function checkStrokeProgress(x, y) {
      if (!isGuideOn || letterDone || !mappedStrokes[activeStrokeIdx]) return;

      const pts = mappedStrokes[activeStrokeIdx];
      const minDim = Math.min(guideCanvas.width, guideCanvas.height);
      const tolerance = Math.max(30 * dpr, minDim * 0.12);
      const endTolerance = Math.max(22 * dpr, minDim * 0.085);

      // Cari titik TERDEKAT dengan jari agar progres tidak loncat ke depan
      const lookAhead = Math.min(pts.length - 1, checkpointReached + 6);
      let bestIdx = -1;
      let bestDist = Infinity;

      for (let i = checkpointReached; i <= lookAhead; i++) {
        const dist = Math.hypot(x - pts[i][0], y - pts[i][1]);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }

      if (bestIdx !== -1 && bestDist <= tolerance) {
        checkpointReached = Math.max(checkpointReached, bestIdx);
      }

      // Selesai hanya jika jari benar-benar sudah menyentuh bintang ★ di ujung
      const endPt = pts[pts.length - 1];
      const distToEnd = Math.hypot(x - endPt[0], y - endPt[1]);
      if (checkpointReached >= pts.length - 4 && distToEnd <= endTolerance) {
        completeCurrentStroke();
      }
    }

    function finishStrokeSegment() {
      if (!drawing || !lastMid || !lastPos) return;
      const isSand = boardMode === "sand";
      const width = (isSand ? 20 : 14) * dpr;

      dCtx.beginPath();
      dCtx.moveTo(lastMid.x, lastMid.y);
      dCtx.lineTo(lastPos.x, lastPos.y);
      dCtx.lineWidth = width;
      dCtx.lineCap = "round";
      dCtx.lineJoin = "round";
      dCtx.strokeStyle = getStrokeColor();
      dCtx.stroke();
    }

    function completeCurrentStroke() {
      finishStrokeSegment();
      const totalStrokes = mappedStrokes.length;
      if (activeStrokeIdx < totalStrokes - 1) {
        activeStrokeIdx++;
        checkpointReached = 0;
        drawing = false;
        lastPos = null;
        lastMid = null;
        onSfx("pop");
        notifyUI(`✨ Keren! Sekarang mulai dari angka ${activeStrokeIdx + 1}, ikuti lampu LED!`);
      } else {
        letterDone = true;
        drawing = false;
        lastPos = null;
        lastMid = null;
        completedLetters.add(currentLetterIdx);
        onSfx("correct");

        const allDone = completedLetters.size >= letters.length;
        if (allDone) {
          wordDone = true;
          notifyUI();
          onAllComplete(targetText);
        } else {
          notifyUI(`🎉 Hebat! Huruf "${getActiveLetter()}" selesai! Lanjut huruf berikutnya...`);
          const nextIdx = letters.findIndex((_, i) => !completedLetters.has(i));
          if (nextIdx !== -1) {
            clearTimeout(autoNextTimer);
            autoNextTimer = setTimeout(() => {
              if (!destroyed) selectLetter(nextIdx);
            }, 950);
          }
        }
      }
    }

    // ============================================================
    // ENGINE CORETAN HALUS (TOUCH & MOUSE ANTI-MACET)
    // ============================================================
    function getCoords(clientX, clientY) {
      const rect = drawCanvas.getBoundingClientRect();
      const scaleX = rect.width ? drawCanvas.width / rect.width : 1;
      const scaleY = rect.height ? drawCanvas.height / rect.height : 1;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
      };
    }

    function getStrokeColor() {
      if (boardMode === "sand" && currentPenColor === "sand") return "#b45309";
      if (currentPenColor === "rainbow") {
        rainbowHue = (rainbowHue + 4) % 360;
        return `hsl(${rainbowHue}, 90%, 50%)`;
      }
      return currentPenColor;
    }

    function beginStroke(clientX, clientY) {
      const pos = getCoords(clientX, clientY);
      drawing = true;
      lastPos = pos;
      lastMid = pos;

      const color = getStrokeColor();
      const radius = (boardMode === "sand" ? 10 : 7) * dpr;

      dCtx.beginPath();
      dCtx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      dCtx.fillStyle = color;
      dCtx.fill();

      if (!hasDrawn) {
        hasDrawn = true;
        onSfx("pop");
        if (!isGuideOn) notifyUI();
      }
      checkStrokeProgress(pos.x, pos.y);
    }

    function moveStroke(clientX, clientY) {
      if (!drawing || !lastPos || !lastMid) return;
      const pos = getCoords(clientX, clientY);
      const mid = {
        x: (lastPos.x + pos.x) / 2,
        y: (lastPos.y + pos.y) / 2
      };

      const isSand = boardMode === "sand";
      const width = (isSand ? 20 : 14) * dpr;

      if (isSand) {
        dCtx.beginPath();
        dCtx.moveTo(lastMid.x, lastMid.y);
        dCtx.quadraticCurveTo(lastPos.x, lastPos.y, mid.x, mid.y);
        dCtx.lineWidth = width + 4 * dpr;
        dCtx.lineCap = "round";
        dCtx.lineJoin = "round";
        dCtx.strokeStyle = "rgba(255, 251, 235, 0.7)";
        dCtx.stroke();
      }

      dCtx.beginPath();
      dCtx.moveTo(lastMid.x, lastMid.y);
      dCtx.quadraticCurveTo(lastPos.x, lastPos.y, mid.x, mid.y);
      dCtx.lineWidth = width;
      dCtx.lineCap = "round";
      dCtx.lineJoin = "round";
      dCtx.strokeStyle = getStrokeColor();
      dCtx.stroke();

      lastPos = pos;
      lastMid = mid;
      checkStrokeProgress(pos.x, pos.y);
    }

    function endStroke() {
      finishStrokeSegment();
      drawing = false;
      lastPos = null;
      lastMid = null;
    }

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      e.preventDefault();
      lastTouchTime = Date.now();
      beginStroke(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchMove = (e) => {
      if (!drawing || e.touches.length !== 1) return;
      e.preventDefault();
      lastTouchTime = Date.now();
      moveStroke(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchEnd = (e) => {
      if (!drawing) return;
      e.preventDefault();
      endStroke();
    };
    const onMouseDown = (e) => {
      if (Date.now() - lastTouchTime < 500) return;
      beginStroke(e.clientX, e.clientY);
    };
    const onMouseMove = (e) => {
      if (!drawing || Date.now() - lastTouchTime < 500) return;
      moveStroke(e.clientX, e.clientY);
    };
    const onMouseUp = () => endStroke();
    const onResize = () => setupSize(false);

    setupSize(true);
    const initTimer = setTimeout(() => setupSize(true), 220);

    drawCanvas.addEventListener("touchstart", onTouchStart, { passive: false });
    drawCanvas.addEventListener("touchmove", onTouchMove, { passive: false });
    drawCanvas.addEventListener("touchend", onTouchEnd, { passive: false });
    drawCanvas.addEventListener("touchcancel", onTouchEnd, { passive: false });
    drawCanvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("resize", onResize);

    rafId = requestAnimationFrame(renderGuideFrame);

    return {
      clear() {
        onSfx("pop");
        resetCurrentLetter();
      },
      setPenColor(color) {
        currentPenColor = color;
      },
      setGuideEnabled(val) {
        isGuideOn = val;
        notifyUI();
      },
      selectLetter(idx) {
        onSfx("pop");
        selectLetter(idx);
      },
      cleanup() {
        destroyed = true;
        clearTimeout(initTimer);
        clearTimeout(autoNextTimer);
        if (rafId) cancelAnimationFrame(rafId);
        drawCanvas.removeEventListener("touchstart", onTouchStart);
        drawCanvas.removeEventListener("touchmove", onTouchMove);
        drawCanvas.removeEventListener("touchend", onTouchEnd);
        drawCanvas.removeEventListener("touchcancel", onTouchEnd);
        drawCanvas.removeEventListener("mousedown", onMouseDown);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        window.removeEventListener("resize", onResize);
      }
    };
  }

  window.BoloWritingBoard = {
    mount,
    extractLetters
  };
})();
