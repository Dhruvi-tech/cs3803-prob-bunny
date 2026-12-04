// Realistic Watercolor Princess Bunny Mochi & Multi-Color Baby Squad Renderer
// Powered by the user's exact watercolor bunny artwork + Canvas garment/fur tint compositor
(function () {
  const bunnyEl = document.getElementById("roaming-bunny");
  const spriteEl = document.getElementById("bunny-sprite");
  const bubbleEl = document.getElementById("bunny-bubble");
  const babiesLayer = document.getElementById("baby-bunnies-layer");
  if (!bunnyEl) return;

  const REAL_SRC = "assets/bunny-real.png?v=20261204c";
  const MASK_SRC = "assets/bunny-masks.png?v=20261204c";

  const QUOTES = [
    "Visit 🏰 Bunny Palace to pick my dress, skirt, top, shoes & hair! 👗",
    "Complete 1 Tutorial = 1 Multi-Colored Princess Baby Bunny! 👑",
    "Show Formula → Substitution → Result! ✨",
    "Don't forget ∫ f(x)dx = 1! 📐",
    "Chebyshev loves σ²/k²! 💙",
    "Try mixing Sailor Top + Sky Skirt or Golden Gown! 🎀",
    "Feed us snacks or tuck us into our canopy bed! 🛏️"
  ];

  const state = {
    mode: "roam",
    sleeping: false,
    washroomTimer: null,
    x: 65,
    y: Math.max(120, window.innerHeight - 170),
    targetX: Math.min(window.innerWidth - 155, 320),
    targetY: Math.max(120, window.innerHeight - 170),
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight - 170,
    hopping: false,
    pauseUntil: performance.now() + 900,
    bubbleTimer: null,
    celebrateTimer: null,
    lastFrame: performance.now(),
    outfit: {
      outfitMode: "dress", // 'dress' | 'separates'
      fur: { id: "natural", name: "Natural Silver", main: "#e5e7eb", mid: "#cbd5e1", shade: "#94a3b8", ear: "#f9a8d4", tint: null },
      hairStyle: "classic",
      hairColor: { id: "sakura", name: "Sakura Pink", main: "#f9a8d4", mid: "#f472b6", dark: "#be185d", shine: "#fdf2f8" },
      gown: { id: "rose", name: "Rose Quartz Ballgown", dress: "#f472b6", dressDark: "#db2777", tulle: "#fbcfe8", trim: "#fff1f2", bow: "#be185d", gem: "#fde047" },
      top: { id: "corset", name: "Rose Corset Bow", main: "#ec4899", dark: "#be185d", trim: "#fff1f2" },
      skirt: { id: "tutu", name: "Sakura Rose Tutu", main: "#f472b6", dark: "#db2777", tulle: "#fbcfe8", style: "tutu" },
      shoe: { id: "glass", name: "Glass Slippers", color: "#bae6fd", accent: "#e0f2fe", sole: "#38bdf8", style: "heel" },
      headpiece: "tiara",
      accessory: "pearls"
    },
    babies: []
  };

  // Offscreen Canvas Watercolor Recolor Compositor
  const compositor = {
    ready: false,
    disabled: false,
    w: 520,
    h: 520,
    baseData: null,
    maskData: null,
    cache: new Map()
  };

  function hexToRgb(hex) {
    if (!hex || typeof hex !== "string") return null;
    const h = hex.replace("#", "").trim();
    if (h.length === 3) {
      return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    }
    if (h.length !== 6) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  function initCompositor() {
    const baseImg = new Image();
    const maskImg = new Image();
    let loaded = 0;

    function onPartLoad() {
      loaded += 1;
      if (loaded < 2) return;
      try {
        const w = baseImg.naturalWidth || 520;
        const h = baseImg.naturalHeight || 520;
        const c1 = document.createElement("canvas");
        c1.width = w;
        c1.height = h;
        const ctx1 = c1.getContext("2d");
        ctx1.drawImage(baseImg, 0, 0, w, h);

        const c2 = document.createElement("canvas");
        c2.width = w;
        c2.height = h;
        const ctx2 = c2.getContext("2d");
        ctx2.drawImage(maskImg, 0, 0, w, h);

        compositor.w = w;
        compositor.h = h;
        compositor.baseData = ctx1.getImageData(0, 0, w, h).data;
        compositor.maskData = ctx2.getImageData(0, 0, w, h).data;
        compositor.ready = true;
        refreshMamaSprite();
        refreshAllBabySprites();
        window.dispatchEvent(new CustomEvent("bunny-assets-ready"));
      } catch (_) {
        compositor.disabled = true;
      }
    }

    baseImg.onload = onPartLoad;
    maskImg.onload = onPartLoad;
    baseImg.src = REAL_SRC;
    maskImg.src = MASK_SRC;
  }

  function tintPixelChannel(r, g, b, tr, tg, tb) {
    const L = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;
    const hl = Math.max(0, Math.min(1, (L - 0.80) / 0.20)) * 0.72;
    const shade = Math.max(0.42, Math.min(1.05, L / 0.86));
    return [
      tr * shade * (1 - hl) + 255 * hl,
      tg * shade * (1 - hl) + 255 * hl,
      tb * shade * (1 - hl) + 255 * hl
    ];
  }

  function getTintedBunnyUrl(cfg) {
    const outfitMode = cfg.outfitMode || "dress";
    const fur = cfg.fur || state.outfit.fur;
    const gown = cfg.gown || state.outfit.gown;
    const top = cfg.top || state.outfit.top;
    const skirt = cfg.skirt || state.outfit.skirt;

    const isDefaultRose =
      outfitMode === "dress" &&
      (gown.id === "rose" || gown.dress === "#f472b6") &&
      (!fur || fur.id === "natural" || !fur.tint);

    if (isDefaultRose || compositor.disabled || !compositor.ready) {
      return REAL_SRC;
    }

    const furTintHex = fur && fur.tint !== undefined ? fur.tint : (fur && fur.id !== "natural" ? fur.mid : "");
    const topHex = outfitMode === "separates" ? top.main : gown.dress;
    const skirtHex = outfitMode === "separates" ? skirt.main : gown.dress;
    const key = `${furTintHex || "nat"}|${topHex}|${skirtHex}`;

    if (compositor.cache.has(key)) {
      return compositor.cache.get(key);
    }

    const w = compositor.w;
    const h = compositor.h;
    const base = compositor.baseData;
    const mask = compositor.maskData;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext("2d");
    const outImg = outCtx.createImageData(w, h);
    const dst = outImg.data;

    const sRgb = hexToRgb(skirtHex);
    const tRgb = hexToRgb(topHex);
    const fRgb = hexToRgb(furTintHex);
    const recolorSkirt = Boolean(sRgb && skirtHex.toLowerCase() !== "#f472b6");
    const recolorTop = Boolean(tRgb && topHex.toLowerCase() !== "#f472b6");
    const recolorFur = Boolean(fRgb);

    for (let i = 0; i < base.length; i += 4) {
      const a = base[i + 3];
      if (a < 4) {
        dst[i + 3] = 0;
        continue;
      }
      const r = base[i];
      const g = base[i + 1];
      const b = base[i + 2];

      const ms = recolorSkirt ? mask[i] / 255.0 : 0;
      const mt = recolorTop ? mask[i + 1] / 255.0 : 0;
      const mf = recolorFur ? (mask[i + 2] / 255.0) * 0.56 : 0;

      let nr = r;
      let ng = g;
      let nb = b;

      if (ms > 0.02 || mt > 0.02 || mf > 0.02) {
        let sr = r, sg = g, sb = b;
        let tr = r, tg = g, tb = b;
        let fr = r, fg = g, fb = b;

        if (ms > 0.02) {
          [sr, sg, sb] = tintPixelChannel(r, g, b, sRgb[0], sRgb[1], sRgb[2]);
        }
        if (mt > 0.02) {
          [tr, tg, tb] = tintPixelChannel(r, g, b, tRgb[0], tRgb[1], tRgb[2]);
        }
        if (mf > 0.02) {
          fr = r * (fRgb[0] / 236.0);
          fg = g * (fRgb[1] / 236.0);
          fb = b * (fRgb[2] / 236.0);
        }

        const keep = Math.max(0, 1 - ms - mt - mf);
        nr = r * keep + sr * ms + tr * mt + fr * mf;
        ng = g * keep + sg * ms + tg * mt + fg * mf;
        nb = b * keep + sb * ms + tb * mt + fb * mf;
      }

      dst[i] = Math.min(255, Math.max(0, Math.round(nr)));
      dst[i + 1] = Math.min(255, Math.max(0, Math.round(ng)));
      dst[i + 2] = Math.min(255, Math.max(0, Math.round(nb)));
      dst[i + 3] = a;
    }

    outCtx.putImageData(outImg, 0, 0);
    const dataUrl = outCanvas.toDataURL("image/png");
    compositor.cache.set(key, dataUrl);
    return dataUrl;
  }

  // Soft Watercolor Silk Hair — tucked smoothly behind cheeks/neck (y: 53..114) so it flows behind her ears/head cleanly!
  function renderBackHairSVG(style, hc, uid) {
    if (!style || style === "classic") return "";
    if (style === "twintails") {
      return `
        <g class="anime-hair-back" filter="url(#softHair_${uid})">
          <!-- Left Flowing Curl behind cheek & shoulder -->
          <path d="M62 56 C52 55, 42 63, 40 78 C38 92, 33 102, 40 110 C48 108, 52 97, 55 85 C58 74, 62 64, 64 56 Z" fill="url(#hair_${uid})" opacity="0.93" />
          <path d="M55 62 C47 72, 44 86, 42 101" fill="none" stroke="${hc.shine}" stroke-width="2" stroke-linecap="round" opacity="0.75" />
          <!-- Right Flowing Curl behind cheek & shoulder -->
          <path d="M94 56 C104 55, 114 63, 116 78 C118 92, 123 102, 116 110 C108 108, 104 97, 101 85 C98 74, 94 64, 92 56 Z" fill="url(#hair_${uid})" opacity="0.93" />
          <path d="M101 62 C109 72, 112 86, 114 101" fill="none" stroke="${hc.shine}" stroke-width="2" stroke-linecap="round" opacity="0.75" />
        </g>`;
    }
    if (style === "bob") {
      return `
        <g class="anime-hair-back" filter="url(#softHair_${uid})">
          <path d="M58 53 C46 60, 44 76, 53 84 Q78 89 103 84 C112 76, 110 60, 98 53 Z" fill="url(#hair_${uid})" opacity="0.90" />
          <path d="M51 61 C48 69, 50 76, 55 80" fill="none" stroke="${hc.shine}" stroke-width="1.8" stroke-linecap="round" opacity="0.72" />
          <path d="M105 61 C108 69, 106 76, 101 80" fill="none" stroke="${hc.shine}" stroke-width="1.8" stroke-linecap="round" opacity="0.72" />
        </g>`;
    }
    if (style === "braids") {
      return `
        <g class="anime-hair-back" filter="url(#softHair_${uid})">
          <!-- Left Pastel Braid tucked smoothly behind shoulder -->
          <ellipse cx="56" cy="62" rx="5.2" ry="6" fill="url(#hair_${uid})" />
          <ellipse cx="53" cy="72" rx="5" ry="5.8" fill="url(#hair_${uid})" />
          <ellipse cx="52" cy="82" rx="4.6" ry="5.2" fill="url(#hair_${uid})" />
          <ellipse cx="53" cy="91" rx="4" ry="4.8" fill="url(#hair_${uid})" />
          <path d="M53 96 Q50 102 54 107" fill="none" stroke="${hc.mid}" stroke-width="2.8" stroke-linecap="round" />
          <!-- Right Pastel Braid tucked smoothly behind shoulder -->
          <ellipse cx="100" cy="62" rx="5.2" ry="6" fill="url(#hair_${uid})" />
          <ellipse cx="103" cy="72" rx="5" ry="5.8" fill="url(#hair_${uid})" />
          <ellipse cx="104" cy="82" rx="4.6" ry="5.2" fill="url(#hair_${uid})" />
          <ellipse cx="103" cy="91" rx="4" ry="4.8" fill="url(#hair_${uid})" />
          <path d="M103 96 Q106 102 102 107" fill="none" stroke="${hc.mid}" stroke-width="2.8" stroke-linecap="round" />
          <circle cx="53" cy="94" r="2.2" fill="#fff" stroke="${hc.dark}" stroke-width="0.6" />
          <circle cx="103" cy="94" r="2.2" fill="#fff" stroke="${hc.dark}" stroke-width="0.6" />
        </g>`;
    }
    if (style === "hime") {
      return `
        <g class="anime-hair-back" filter="url(#softHair_${uid})">
          <path d="M58 53 C46 66, 42 94, 48 112 Q78 120 108 112 C114 94, 110 66, 98 53 Z" fill="url(#hair_${uid})" opacity="0.90" />
          <path d="M50 62 C47 78, 47 95, 51 106" fill="none" stroke="${hc.shine}" stroke-width="2" stroke-linecap="round" opacity="0.72" />
          <path d="M106 62 C109 78, 109 95, 105 106" fill="none" stroke="${hc.shine}" stroke-width="2" stroke-linecap="round" opacity="0.72" />
        </g>`;
    }
    // Soft Flowing Princess Waves
    return `
      <g class="anime-hair-back" filter="url(#softHair_${uid})">
        <path d="M58 53 C42 64, 36 86, 41 106 C46 112, 53 111, 59 115 L97 115 C103 111, 110 112, 115 106 C120 86, 114 64, 98 53 Z" fill="url(#hair_${uid})" opacity="0.90" />
        <path d="M48 62 C43 77, 43 92, 48 104" fill="none" stroke="${hc.shine}" stroke-width="2" stroke-linecap="round" opacity="0.72" />
        <path d="M108 62 C113 77, 113 92, 108 104" fill="none" stroke="${hc.shine}" stroke-width="2" stroke-linecap="round" opacity="0.72" />
      </g>`;
  }

  function renderFrontBangsSVG(style, hc, uid) {
    if (!style || style === "classic") return "";
    // Dainty satin ribbon ties seated right on the top of each curl/braid behind the cheeks!
    if (style === "twintails" || style === "braids") {
      return `
        <g class="anime-hair-ribbons">
          <g transform="translate(52, 60) rotate(-18)">
            <polygon points="0,0 -6.5,-3.8 -5.5,3.8" fill="${hc.dark}" stroke="#fff" stroke-width="0.6" />
            <polygon points="0,0 6.5,-3.8 5.5,3.8" fill="${hc.dark}" stroke="#fff" stroke-width="0.6" />
            <circle cx="0" cy="0" r="1.8" fill="#fff" />
          </g>
          <g transform="translate(104, 60) rotate(18)">
            <polygon points="0,0 -6.5,-3.8 -5.5,3.8" fill="${hc.dark}" stroke="#fff" stroke-width="0.6" />
            <polygon points="0,0 6.5,-3.8 5.5,3.8" fill="${hc.dark}" stroke="#fff" stroke-width="0.6" />
            <circle cx="0" cy="0" r="1.8" fill="#fff" />
          </g>
        </g>`;
    }
    return "";
  }

  function renderSparklesSVG(uid) {
    return `
      <g class="bunny-sparkles-layer" pointer-events="none">
        <path class="b-sparkle sp-1" d="M26 38 L28 43 L33 45 L28 47 L26 52 L24 47 L19 45 L24 43 Z" fill="#fef08a" />
        <path class="b-sparkle sp-2" d="M132 32 L134 37 L139 39 L134 41 L132 46 L130 41 L125 39 L130 37 Z" fill="#fbcfe8" />
        <path class="b-sparkle sp-3" d="M22 104 L24 109 L29 111 L24 113 L22 118 L20 113 L15 111 L20 109 Z" fill="#ffffff" />
        <path class="b-sparkle sp-4" d="M136 96 L138 101 L143 103 L138 105 L136 110 L134 105 L129 103 L134 101 Z" fill="#fde047" />
        <path class="b-sparkle sp-5" d="M78 12 L79.5 16 L83.5 17.5 L79.5 19 L78 23 L76.5 19 L72.5 17.5 L76.5 16 Z" fill="#ffffff" />
        <circle class="b-sparkle sp-6" cx="38" cy="134" r="2.2" fill="#fef08a" />
        <circle class="b-sparkle sp-7" cx="122" cy="132" r="2.2" fill="#fbcfe8" />
      </g>`;
  }

  // Shoes anchored directly onto her two feet at (69, 150) & (92, 150)
  function renderShoesSVG(shoe) {
    const s = shoe || { id: "glass", color: "#bae6fd", accent: "#e0f2fe", sole: "#38bdf8", style: "heel" };
    if (s.style === "fluff") {
      return `
        <g class="bunny-shoes">
          <ellipse cx="69" cy="151" rx="12.5" ry="6.2" fill="${s.color}" stroke="${s.sole}" stroke-width="1.4" />
          <ellipse cx="92" cy="151" rx="12.5" ry="6.2" fill="${s.color}" stroke="${s.sole}" stroke-width="1.4" />
          <circle cx="64" cy="148" r="2.6" fill="${s.accent}" /><circle cx="97" cy="148" r="2.6" fill="${s.accent}" />
        </g>`;
    }
    return `
      <g class="bunny-shoes">
        <path d="M57 151 Q69 144 80 151 Q78 156 68 156 Q58 156 57 151 Z" fill="${s.color}" stroke="${s.sole}" stroke-width="1.4" opacity="0.95" />
        <path d="M81 151 Q92 144 104 151 Q103 156 93 156 Q82 156 81 151 Z" fill="${s.color}" stroke="${s.sole}" stroke-width="1.4" opacity="0.95" />
        ${s.style === "ribbon" ? `
          <path d="M63 146 L69 141 L75 146" fill="none" stroke="${s.sole}" stroke-width="1.3" stroke-linecap="round" />
          <path d="M86 146 L92 141 L98 146" fill="none" stroke="${s.sole}" stroke-width="1.3" stroke-linecap="round" />
        ` : ""}
        ${s.style === "strap" ? `
          <path d="M61 149 Q69 145 76 149" fill="none" stroke="${s.sole}" stroke-width="1.8" />
          <path d="M85 149 Q92 145 100 149" fill="none" stroke="${s.sole}" stroke-width="1.8" />
        ` : ""}
        <circle cx="68" cy="149" r="2.3" fill="${s.accent}" stroke="${s.sole}" stroke-width="0.8" />
        <circle cx="93" cy="149" r="2.3" fill="${s.accent}" stroke="${s.sole}" stroke-width="0.8" />
      </g>`;
  }

  // Headpiece perched cleanly at crown (78, 39) between her ears
  function renderHeadpieceSVG(type, gem, bowColor, uid) {
    if (type === "coquette") {
      return `
        <g transform="translate(78, 38)">
          <polygon points="0,0 -15,-8 -12,7" fill="${bowColor}" stroke="#fff" stroke-width="1.1" />
          <polygon points="0,0 15,-8 12,7" fill="${bowColor}" stroke="#fff" stroke-width="1.1" />
          <path d="M-3 3 L-9 12 M3 3 L9 12" stroke="${bowColor}" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="0" cy="0" r="3.8" fill="#fff1f2" stroke="${bowColor}" stroke-width="1.1" />
        </g>`;
    }
    if (type === "rosecrown") {
      return `
        <g>
          <path d="M62 43 Q78 36 94 43" fill="none" stroke="#10b981" stroke-width="2.2" />
          <circle cx="66" cy="40" r="4.5" fill="#fb7185" stroke="#be123c" stroke-width="0.9" />
          <circle cx="78" cy="37" r="5.3" fill="#f43f5e" stroke="#be123c" stroke-width="0.9" />
          <circle cx="90" cy="40" r="4.5" fill="#fb7185" stroke="#be123c" stroke-width="0.9" />
        </g>`;
    }
    if (type === "sakura") {
      return `
        <g>
          <circle cx="66" cy="40" r="4.6" fill="#fbcfe8" stroke="#f472b6" stroke-width="0.9" />
          <circle cx="78" cy="36" r="5.4" fill="#f9a8d4" stroke="#ec4899" stroke-width="0.9" />
          <circle cx="90" cy="40" r="4.6" fill="#fbcfe8" stroke="#f472b6" stroke-width="0.9" />
          <circle cx="78" cy="36" r="1.8" fill="#fde047" />
        </g>`;
    }
    if (type === "starcrown") {
      return `
        <g>
          <path d="M64 41 Q78 36 92 41" fill="none" stroke="#fbbf24" stroke-width="2.2" />
          <polygon points="78,24 80.5,31 87,31 82,35 84,41 78,37 72,41 74,35 69,31 75.5,31" fill="#fde047" stroke="#d97706" stroke-width="1.1" />
        </g>`;
    }
    if (type === "sleepbow") {
      return `
        <g>
          <path d="M58 43 Q78 35 98 43" fill="none" stroke="#c084fc" stroke-width="4.2" stroke-linecap="round" />
          <polygon points="78,38 70,32 70,43" fill="#a855f7" />
          <polygon points="78,38 86,32 86,43" fill="#a855f7" />
          <circle cx="78" cy="38" r="2.6" fill="#fff" />
        </g>`;
    }
    return `
      <g class="princess-tiara">
        <path d="M64 41 L68 29 L74 36 L78 24 L82 36 L88 29 L92 41 Z" fill="url(#gold_${uid})" stroke="#b45309" stroke-width="1.3" stroke-linejoin="round" />
        <circle cx="78" cy="34" r="2.6" fill="${gem}" />
        <circle cx="69" cy="37" r="1.5" fill="#ffffff" />
        <circle cx="87" cy="37" r="1.5" fill="#ffffff" />
      </g>`;
  }

  function renderBunnySVG(cfg, sizeW = 124, sizeH = 136, uid = "mama") {
    const hairStyle = cfg.hairStyle || state.outfit.hairStyle || "classic";
    const hc = cfg.hairColor || state.outfit.hairColor;
    const gown = cfg.gown || state.outfit.gown;
    const shoe = cfg.shoe || state.outfit.shoe;
    const headpiece = cfg.headpiece || "tiara";
    const acc = cfg.accessory || "pearls";
    const showBed = cfg.showBed || false;
    const showTub = cfg.showTub || false;
    const imgSrc = getTintedBunnyUrl(cfg);

    return `
      <svg class="bunny-svg" viewBox="0 0 160 165" width="${sizeW}" height="${sizeH}">
        <defs>
          <filter id="softHair_${uid}" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.55" />
          </filter>
          <linearGradient id="hair_${uid}" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stop-color="${hc.shine}" />
            <stop offset="28%" stop-color="${hc.main}" />
            <stop offset="72%" stop-color="${hc.mid}" />
            <stop offset="100%" stop-color="${hc.dark}" />
          </linearGradient>
          <linearGradient id="gold_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a" />
            <stop offset="50%" stop-color="#fbbf24" />
            <stop offset="100%" stop-color="#d97706" />
          </linearGradient>
        </defs>

        <!-- Sleep Bed -->
        <g class="b-sleep-bed" opacity="${showBed ? 1 : 0}">
          <ellipse cx="80" cy="148" rx="64" ry="16" fill="#fbcfe8" stroke="#f472b6" stroke-width="2.4" />
          <ellipse cx="80" cy="143" rx="54" ry="11" fill="#fff1f2" />
        </g>

        <!-- Washroom Bubble Tub -->
        <g class="b-washroom-tub" opacity="${showTub ? 1 : 0}">
          <path d="M32 124 Q32 152 80 152 Q128 152 128 124 Z" fill="#ffffff" stroke="#7dd3fc" stroke-width="2.5" />
          <ellipse cx="80" cy="124" rx="48" ry="9" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1.8" />
          <circle cx="44" cy="121" r="7.5" fill="#ffffff" stroke="#bae6fd" stroke-width="1.3" />
          <circle cx="57" cy="118" r="9.5" fill="#ffffff" stroke="#bae6fd" stroke-width="1.3" />
          <circle cx="104" cy="120" r="8.5" fill="#ffffff" stroke="#bae6fd" stroke-width="1.3" />
        </g>

        <ellipse class="b-shadow" cx="80" cy="155" rx="44" ry="7" fill="rgba(190, 24, 93, 0.14)" />

        <!-- Fairy Wings -->
        ${acc === "wings" ? `
          <g class="fairy-wings" opacity="0.9">
            <path d="M57 86 C20 56, 12 86, 36 104 C20 116, 32 132, 56 112 Z" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.5" />
            <path d="M103 86 C140 56, 148 86, 124 104 C140 116, 128 132, 104 112 Z" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.5" />
          </g>` : ""}

        <!-- Optional Back Hair -->
        ${renderBackHairSVG(hairStyle, hc, uid)}

        <!-- User's Realistic Watercolor Princess Bunny Art -->
        <image href="${imgSrc}" x="0" y="2" width="160" height="160" preserveAspectRatio="xMidYMid meet" />

        <!-- Shoes over her two paws/feet -->
        ${renderShoesSVG(shoe)}

        <!-- Optional Pearl Necklace -->
        ${acc === "pearls" || acc === "wings" ? `
          <g>
            <circle cx="67" cy="77" r="1.8" fill="#fff" stroke="#cbd5e1" stroke-width="0.6" />
            <circle cx="72" cy="79" r="1.8" fill="#fff" stroke="#cbd5e1" stroke-width="0.6" />
            <circle cx="78" cy="80" r="1.9" fill="#fff" stroke="#cbd5e1" stroke-width="0.6" />
            <circle cx="84" cy="79" r="1.8" fill="#fff" stroke="#cbd5e1" stroke-width="0.6" />
            <circle cx="89" cy="77" r="1.8" fill="#fff" stroke="#cbd5e1" stroke-width="0.6" />
          </g>` : ""}

        <!-- Optional Front Framing Hair -->
        ${renderFrontBangsSVG(hairStyle, hc, uid)}

        <!-- Headpiece & Grad Cap -->
        ${renderHeadpieceSVG(headpiece, gown.gem || "#fde047", gown.bow || "#be185d", uid)}

        <g class="b-gradcap" opacity="0">
          <polygon points="78,18 54,26 78,33 102,26" fill="#312e81" stroke="#1e1b4b" stroke-width="1.4" />
          <rect x="67" y="29" width="22" height="5" rx="2" fill="#312e81" />
        </g>

        <!-- Smart Glasses on actual bunny eye positions (68,61 and 93,60) -->
        <g class="b-glasses" opacity="${acc === "glasses" ? 1 : 0}">
          <circle cx="68.3" cy="61" r="7.5" fill="none" stroke="#a855f7" stroke-width="1.7" />
          <circle cx="93" cy="60" r="7.5" fill="none" stroke="#a855f7" stroke-width="1.7" />
          <line x1="75.8" y1="60.5" x2="85.5" y2="60.5" stroke="#a855f7" stroke-width="1.6" />
        </g>

        <!-- Celebrate / Sleep eye sparkles -->
        <g class="b-eyes-happy" opacity="0">
          <text x="58" y="64" font-size="9">✨</text>
          <text x="95" y="63" font-size="9">✨</text>
        </g>
        <g class="b-eyes-sleep" opacity="0">
          <path d="M62 61 Q68 65 74 61" fill="none" stroke="#4c1d95" stroke-width="2.1" stroke-linecap="round" />
          <path d="M87 60 Q93 64 99 60" fill="none" stroke="#4c1d95" stroke-width="2.1" stroke-linecap="round" />
        </g>

        <!-- Magic Wand / Heart Handbag -->
        ${acc === "wand" ? `
          <g transform="translate(103, 76) rotate(18)">
            <line x1="0" y1="0" x2="0" y2="28" stroke="#fbbf24" stroke-width="2.8" stroke-linecap="round" />
            <polygon points="0,-9 3,-3 9,-3 4,1 6,7 0,3.5 -6,7 -4,1 -9,-3 -3,-3" fill="#fde047" stroke="#d97706" stroke-width="1.1" />
          </g>` : ""}
        ${acc === "purse" ? `
          <g transform="translate(101, 99)">
            <path d="M-4 0 Q2 -8 8 0" fill="none" stroke="#be185d" stroke-width="1.8" />
            <path d="M-7 1 C-7 -3, 2 -1, 2 3 C2 -1, 11 -3, 11 1 C11 8, 2 14, 2 14 C2 14, -7 8, -7 1 Z" fill="#f472b6" stroke="#be185d" stroke-width="1.3" />
          </g>` : ""}

        <!-- Animated Fairy Sparkles around every bunny! -->
        ${renderSparklesSVG(uid)}
      </svg>
    `;
  }

  function refreshMamaSprite() {
    if (!spriteEl) return;
    spriteEl.innerHTML = renderBunnySVG(state.outfit, 124, 130, "mama");
  }

  function refreshAllBabySprites() {
    state.babies.forEach((b) => {
      const sp = b.el.querySelector(".bunny-sprite");
      if (sp) sp.innerHTML = renderBunnySVG(b.cfg, 84, 88, b.id);
    });
  }

  function applyOutfit(outfit) {
    state.outfit = { ...state.outfit, ...outfit };
    refreshMamaSprite();
  }

  function clampPosition(x, y, sizeW = 135, sizeH = 148) {
    const padX = 14;
    const maxX = Math.max(padX, window.innerWidth - sizeW);
    const minY = 85;
    const maxY = Math.max(minY, window.innerHeight - sizeH);
    return {
      x: Math.min(Math.max(x, padX), maxX),
      y: Math.min(Math.max(y, minY), maxY)
    };
  }

  function pickNextRoamTarget() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const zone = Math.random();
    let tx, ty;
    if (zone < 0.55) {
      tx = 24 + Math.random() * Math.max(80, w - 180);
      ty = h - 155 - Math.random() * 45;
    } else if (zone < 0.8) {
      tx = Math.random() < 0.5 ? 18 + Math.random() * 55 : Math.max(20, w - 165 - Math.random() * 45);
      ty = 130 + Math.random() * Math.max(100, h - 290);
    } else {
      tx = 50 + Math.random() * Math.max(100, w - 220);
      ty = 160 + Math.random() * Math.max(100, h - 320);
    }
    const c = clampPosition(tx, ty);
    state.targetX = c.x;
    state.targetY = c.y;
  }

  function say(text, duration = 3000) {
    if (!bubbleEl) return;
    bubbleEl.textContent = text;
    bubbleEl.hidden = false;
    bubbleEl.style.animation = "none";
    void bubbleEl.offsetWidth;
    bubbleEl.style.animation = "";
    clearTimeout(state.bubbleTimer);
    state.bubbleTimer = setTimeout(() => {
      bubbleEl.hidden = true;
    }, duration);
  }

  function celebrate(msg) {
    if (state.sleeping) setSleeping(false);
    bunnyEl.classList.add("is-celebrating", "happy-eyes");
    clearTimeout(state.celebrateTimer);
    state.celebrateTimer = setTimeout(() => {
      bunnyEl.classList.remove("is-celebrating", "happy-eyes");
    }, 900);
    for (const b of state.babies) {
      b.el.classList.add("is-celebrating", "happy-eyes");
      setTimeout(() => b.el.classList.remove("is-celebrating", "happy-eyes"), 900);
    }
    if (msg) say(msg, 3200);
    spawnPop(state.x + 58, state.y + 8, "💖");
  }

  function spawnPop(x, y, symbol = "🥕") {
    const el = document.createElement("div");
    el.className = "floating-pop";
    el.textContent = symbol;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function setSleeping(sleeping) {
    state.sleeping = sleeping;
    bunnyEl.classList.toggle("is-sleeping", sleeping);
    if (sleeping) {
      bunnyEl.classList.remove("is-hopping", "is-washroom");
      state.hopping = false;
      for (const b of state.babies) {
        b.el.classList.add("is-sleeping");
        b.el.classList.remove("is-hopping");
      }
      say("Sweet princess dreams... Zzz 💤", 3200);
    } else {
      for (const b of state.babies) b.el.classList.remove("is-sleeping");
      celebrate("Good morning! Refreshed & ready! ☀️👑");
    }
  }

  function doWashroom(isBath = false) {
    if (state.sleeping) setSleeping(false);
    bunnyEl.classList.add("is-washroom", "happy-eyes");
    clearTimeout(state.washroomTimer);
    say(isBath ? "Splish splash! Princess bubble bath! 🫧👑" : "Washroom break done! Squeaky clean! 🚽✨", 3400);
    spawnPop(state.x + 56, state.y + 10, "🫧✨");
    state.washroomTimer = setTimeout(() => {
      bunnyEl.classList.remove("is-washroom", "happy-eyes");
    }, 3400);
  }

  function syncBabies(unlockedList) {
    if (!babiesLayer) return;
    const wantedIds = new Set(unlockedList.map((u) => u.id));

    state.babies = state.babies.filter((b) => {
      if (!wantedIds.has(b.id)) {
        b.el.remove();
        return false;
      }
      return true;
    });

    const w = window.PROB_DATA ? window.PROB_DATA.wardrobe : null;
    const shoeChoices = w ? w.shoes : [];
    const furChoices = w ? w.furColors : [];
    const hairStyleChoices = ["classic", "twintails", "waves", "classic", "hime"];
    const hairColorChoices = w ? w.hairColors : [];
    const headChoices = ["tiara", "rosecrown", "coquette", "sakura", "starcrown", "sleepbow"];

    unlockedList.forEach((item, idx) => {
      if (state.babies.some((b) => b.id === item.id)) return;
      const el = document.createElement("div");
      el.className = "baby-bunny is-celebrating happy-eyes";
      if (state.sleeping) el.classList.add("is-sleeping");
      el.title = `Princess ${item.baby.name} (${item.baby.frockName}) — Click to pet!`;

      const babyCfg = {
        outfitMode: "dress",
        fur: furChoices[idx % furChoices.length] || { id: "blush", tint: item.baby.furMain },
        hairStyle: hairStyleChoices[idx % hairStyleChoices.length],
        hairColor: hairColorChoices[idx % hairColorChoices.length] || state.outfit.hairColor,
        gown: item.baby,
        shoe: shoeChoices[idx % shoeChoices.length] || { color: item.baby.shoeColor, accent: "#fff", sole: item.baby.bow, style: "bow" },
        headpiece: headChoices[idx % headChoices.length],
        accessory: idx % 2 === 0 ? "pearls" : "wings"
      };

      el.innerHTML = `<div class="bunny-sprite">${renderBunnySVG(babyCfg, 84, 88, item.id)}</div><div class="baby-name-tag">👑 ${item.baby.name}</div>`;

      const offset = (state.babies.length % 2 === 0 ? -1 : 1) * (50 + state.babies.length * 16);
      const pos = clampPosition(state.x + offset, state.y + 34, 88, 94);
      el.style.left = `${pos.x}px`;
      el.style.top = `${pos.y}px`;

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        el.classList.add("is-celebrating", "happy-eyes");
        setTimeout(() => el.classList.remove("is-celebrating", "happy-eyes"), 850);
        spawnPop(e.clientX, e.clientY - 10, "👑💕");
        say(`Princess ${item.baby.name} twirls in her ${item.baby.frockName}! ✨`, 2700);
      });

      babiesLayer.appendChild(el);
      setTimeout(() => el.classList.remove("is-celebrating", "happy-eyes"), 1000);

      state.babies.push({
        id: item.id,
        name: item.baby.name,
        cfg: babyCfg,
        el,
        x: pos.x,
        y: pos.y,
        targetX: pos.x,
        targetY: pos.y,
        pauseUntil: performance.now() + 500,
        hopping: false
      });
    });
  }

  function feedSnack(snack, originX, originY) {
    if (state.sleeping) setSleeping(false);
    const fly = document.createElement("div");
    fly.className = "flying-snack";
    fly.textContent = snack.emoji;
    fly.style.left = `${originX}px`;
    fly.style.top = `${originY}px`;
    document.body.appendChild(fly);

    const destX = state.x + 52;
    const destY = state.y + 46;
    requestAnimationFrame(() => {
      fly.style.left = `${destX}px`;
      fly.style.top = `${destY}px`;
      fly.style.transform = "scale(1.35) rotate(20deg)";
    });

    setTimeout(() => {
      fly.remove();
      celebrate(`${snack.emoji} ${snack.mood}`);
      spawnPop(destX, destY - 12, `${snack.emoji}💕`);
      state.babies.forEach((b, idx) => {
        const p = clampPosition(state.x + (idx % 2 === 0 ? -62 : 84), state.y + 38, 88, 94);
        b.targetX = p.x;
        b.targetY = p.y;
        b.pauseUntil = performance.now();
      });
    }, 520);
  }

  function setMode(mode) {
    state.mode = mode;
    if (state.sleeping) setSleeping(false);
    if (mode === "corner") {
      const c = clampPosition(window.innerWidth - 150, window.innerHeight - 158);
      state.targetX = c.x;
      state.targetY = c.y;
      say("Royal squad resting in the cozy corner! 🛋️", 2400);
    } else if (mode === "follow") {
      say("Royal parade following your cursor! 👑✨", 2400);
    } else {
      pickNextRoamTarget();
      say("Princess squad roaming the blossom meadow! 🌸", 2400);
    }
  }

  function updateLevelVisuals(pct) {
    bunnyEl.classList.toggle("has-glasses", pct >= 25);
    bunnyEl.classList.toggle("has-gradcap", pct >= 100);
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - state.lastFrame) / 1000);
    state.lastFrame = now;

    if (!state.sleeping) {
      if (state.mode === "follow") {
        const c = clampPosition(state.mouseX - 58, state.mouseY - 70);
        state.targetX = c.x;
        state.targetY = c.y;
      } else if (state.mode === "corner") {
        const c = clampPosition(window.innerWidth - 150, window.innerHeight - 158);
        state.targetX = c.x;
        state.targetY = c.y;
      }

      const dx = state.targetX - state.x;
      const dy = state.targetY - state.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 6 && now >= state.pauseUntil) {
        const speed = state.mode === "follow" ? 210 : 122;
        const step = Math.min(dist, speed * dt);
        state.x += (dx / dist) * step;
        state.y += (dy / dist) * step;
        if (Math.abs(dx) > 2) bunnyEl.classList.toggle("facing-left", dx < 0);
        if (!state.hopping) {
          state.hopping = true;
          bunnyEl.classList.add("is-hopping");
        }
      } else {
        if (state.hopping) {
          state.hopping = false;
          bunnyEl.classList.remove("is-hopping");
        }
        if (state.mode === "roam" && dist <= 6 && now >= state.pauseUntil) {
          state.pauseUntil = now + 1600 + Math.random() * 2400;
          setTimeout(() => {
            if (state.mode === "roam" && !state.sleeping) pickNextRoamTarget();
          }, 1200 + Math.random() * 1400);
          if (Math.random() < 0.22) say(QUOTES[Math.floor(Math.random() * QUOTES.length)], 3000);
        }
      }
    }

    const cm = clampPosition(state.x, state.y);
    state.x = cm.x;
    state.y = cm.y;
    bunnyEl.style.left = `${state.x}px`;
    bunnyEl.style.top = `${state.y}px`;

    state.babies.forEach((b) => {
      if (!state.sleeping) {
        if (state.mode === "follow" || state.mode === "corner") {
          const idx = state.babies.indexOf(b);
          const spacing = 56 + idx * 42;
          const side = bunnyEl.classList.contains("facing-left") ? 1 : -1;
          const rowY = state.y + 38 + (idx % 2 === 0 ? 4 : -6);
          const c = clampPosition(state.x + side * spacing, rowY, 88, 94);
          b.targetX = c.x;
          b.targetY = c.y;
        } else if (now >= b.pauseUntil && Math.hypot(b.targetX - b.x, b.targetY - b.y) <= 6) {
          b.pauseUntil = now + 1200 + Math.random() * 2400;
          const nearMama = Math.random() < 0.65;
          const tx = nearMama
            ? state.x + (Math.random() - 0.5) * 270
            : 25 + Math.random() * Math.max(80, window.innerWidth - 120);
          const ty = nearMama
            ? state.y + (Math.random() - 0.5) * 115
            : window.innerHeight - 120 - Math.random() * 65;
          const c = clampPosition(tx, ty, 88, 94);
          b.targetX = c.x;
          b.targetY = c.y;
        }

        const bdx = b.targetX - b.x;
        const bdy = b.targetY - b.y;
        const bdist = Math.hypot(bdx, bdy);
        if (bdist > 5 && (state.mode !== "roam" || now >= b.pauseUntil)) {
          const bspeed = state.mode === "follow" ? 190 : 102;
          const bstep = Math.min(bdist, bspeed * dt);
          b.x += (bdx / bdist) * bstep;
          b.y += (bdy / bdist) * bstep;
          if (Math.abs(bdx) > 2) b.el.classList.toggle("facing-left", bdx < 0);
          if (!b.hopping) {
            b.hopping = true;
            b.el.classList.add("is-hopping");
          }
        } else if (b.hopping) {
          b.hopping = false;
          b.el.classList.remove("is-hopping");
        }
      }

      const cb = clampPosition(b.x, b.y, 88, 94);
      b.x = cb.x;
      b.y = cb.y;
      b.el.style.left = `${b.x}px`;
      b.el.style.top = `${b.y}px`;
    });

    requestAnimationFrame(tick);
  }

  window.addEventListener("mousemove", (e) => {
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;
  });

  window.addEventListener("resize", () => {
    const c = clampPosition(state.x, state.y);
    state.x = c.x;
    state.y = c.y;
  });

  bunnyEl.addEventListener("click", () => {
    if (state.sleeping) setSleeping(false);
    else celebrate(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  });

  bunnyEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (state.sleeping) setSleeping(false);
      else celebrate(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    }
  });

  initCompositor();
  refreshMamaSprite();

  window.BunnyCompanion = {
    setMode,
    celebrate,
    say,
    applyOutfit,
    renderBunnySVG,
    syncBabies,
    feedSnack,
    setSleeping,
    doWashroom,
    isSleeping: () => state.sleeping,
    updateLevelVisuals,
    getRandomQuote: () => QUOTES[Math.floor(Math.random() * QUOTES.length)]
  };

  setTimeout(() => say("Open 🏰 Bunny Palace to dress up Princess Mochi! 👑", 4000), 650);
  requestAnimationFrame(tick);
})();
