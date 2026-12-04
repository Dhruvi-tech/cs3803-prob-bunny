// Chibi-Anime Princess Bunny Mochi & Multi-Color Baby Squad Renderer
(function () {
  const bunnyEl = document.getElementById("roaming-bunny");
  const spriteEl = document.getElementById("bunny-sprite");
  const bubbleEl = document.getElementById("bunny-bubble");
  const babiesLayer = document.getElementById("baby-bunnies-layer");
  if (!bunnyEl) return;

  const QUOTES = [
    "Visit 🏰 Bunny Palace to pick my anime hair, skirt, dress & shoes! 💇‍♀️",
    "Complete 1 Tutorial = 1 Anime Princess Baby! 👑",
    "Show Formula → Substitution → Result! ✨",
    "Don't forget ∫ f(x)dx = 1! 📐",
    "Chebyshev loves σ²/k²! 💙",
    "Try mixing Sailor Blouse + Pleated Skirt or a Princess Gown! 🎀",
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
      fur: { main: "#ffffff", mid: "#fff8fb", shade: "#efe2f2", ear: "#f9a8d4" },
      hairStyle: "waves",
      hairColor: { main: "#f9a8d4", mid: "#f472b6", dark: "#be185d", shine: "#fdf2f8" },
      gown: { dress: "#f472b6", dressDark: "#db2777", tulle: "#fbcfe8", trim: "#fff1f2", bow: "#be185d", gem: "#fde047" },
      top: { id: "sailor", main: "#ffffff", dark: "#3b82f6", trim: "#dbeafe" },
      skirt: { id: "pleated", main: "#60a5fa", dark: "#1d4ed8", tulle: "#dbeafe", style: "pleated" },
      shoe: { id: "glass", color: "#bae6fd", accent: "#e0f2fe", sole: "#38bdf8", style: "heel" },
      headpiece: "tiara",
      accessory: "pearls"
    },
    babies: []
  };

  function renderBackHairSVG(style, hc, uid) {
    if (style === "classic") return "";
    if (style === "twintails") {
      return `
        <g class="anime-hair-back">
          <!-- Left Bouncy Twin Tail -->
          <path d="M46 58 C24 58, 12 90, 24 126 C32 118, 38 106, 44 92 C48 80, 50 68, 48 58 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.6" />
          <!-- Right Bouncy Twin Tail -->
          <path d="M114 58 C136 58, 148 90, 136 126 C128 118, 122 106, 116 92 C112 80, 110 68, 112 58 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.6" />
          <circle cx="44" cy="59" r="5" fill="${hc.dark}" />
          <circle cx="116" cy="59" r="5" fill="${hc.dark}" />
        </g>`;
    }
    if (style === "bob") {
      return `
        <g class="anime-hair-back">
          <path d="M42 54 C36 74, 42 92, 56 90 L104 90 C118 92, 124 74, 118 54 C110 38, 50 38, 42 54 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.6" />
        </g>`;
    }
    if (style === "braids") {
      return `
        <g class="anime-hair-back">
          <path d="M46 52 C40 68, 40 84, 48 106 C53 96, 56 80, 54 62 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.5" />
          <path d="M114 52 C120 68, 120 84, 112 106 C107 96, 104 80, 106 62 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.5" />
          <circle cx="46" cy="76" r="6" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.3" />
          <circle cx="47" cy="88" r="5.5" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.3" />
          <circle cx="114" cy="76" r="6" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.3" />
          <circle cx="113" cy="88" r="5.5" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.3" />
        </g>`;
    }
    if (style === "hime") {
      return `
        <g class="anime-hair-back">
          <path d="M42 50 C34 84, 34 118, 44 138 Q80 144 116 138 C126 118, 126 84, 118 50 C108 32, 52 32, 42 50 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.6" />
        </g>`;
    }
    // Default: Flowing Princess Waves
    return `
      <g class="anime-hair-back">
        <path d="M44 50 C30 78, 28 114, 38 134 C46 126, 52 132, 56 138 L104 138 C108 132, 114 126, 122 134 C132 114, 130 78, 116 50 C106 32, 54 32, 44 50 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.6" />
      </g>`;
  }

  function renderFrontBangsSVG(style, hc, uid) {
    if (style === "classic") {
      return `<path d="M74 36 Q78 29 81 36 Q84 30 87 36" fill="url(#furH_${uid})" stroke="#d8c4e0" stroke-width="1.2" stroke-linecap="round" />`;
    }
    return `
      <g class="anime-hair-front">
        <!-- Side Face-Framing Anime Locks -->
        <path d="M46 50 C41 64, 43 79, 49 88 C51 77, 51 64, 52 54 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.4" />
        <path d="M114 50 C119 64, 117 79, 111 88 C109 77, 109 64, 108 54 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.4" />
        <!-- Soft Wispy Anime Bangs -->
        <path d="M46 53 C49 36, 65 32, 80 32 C95 32, 111 36, 114 53 C106 47, 101 47, 96 54 C91 45, 86 45, 80 55 C74 45, 69 45, 64 54 C59 47, 54 47, 46 53 Z" fill="url(#hair_${uid})" stroke="${hc.dark}" stroke-width="1.5" stroke-linejoin="round" />
        <!-- Glossy Anime Hair Shine Halo -->
        <path d="M58 43 Q70 38 80 41 Q90 38 102 43" fill="none" stroke="${hc.shine}" stroke-width="2.6" stroke-linecap="round" opacity="0.82" />
      </g>`;
  }

  function renderSeparatesSVG(top, skirt, gownBow, uid) {
    const t = top || state.outfit.top;
    const sk = skirt || state.outfit.skirt;
    const bow = t.dark || gownBow;

    // Skirt shapes
    let skirtPath = "";
    if (sk.style === "pleated") {
      skirtPath = `
        <path d="M55 95 L105 95 L122 135 Q80 142 38 135 Z" fill="${sk.main}" stroke="${sk.dark}" stroke-width="1.7" />
        <line x1="65" y1="96" x2="54" y2="136" stroke="${sk.dark}" stroke-width="1.3" opacity="0.7" />
        <line x1="80" y1="96" x2="80" y2="138" stroke="${sk.dark}" stroke-width="1.3" opacity="0.7" />
        <line x1="95" y1="96" x2="106" y2="136" stroke="${sk.dark}" stroke-width="1.3" opacity="0.7" />
        <path d="M41 131 Q80 137 119 131" fill="none" stroke="#ffffff" stroke-width="2" />
      `;
    } else if (sk.style === "tutu") {
      skirtPath = `
        <path d="M52 94 L108 94 L128 128 Q80 138 32 128 Z" fill="${sk.tulle}" stroke="${sk.dark}" stroke-width="1.5" />
        <path d="M55 95 L105 95 L120 120 Q80 128 40 120 Z" fill="${sk.main}" stroke="${sk.dark}" stroke-width="1.5" opacity="0.9" />
      `;
    } else if (sk.style === "ball") {
      skirtPath = `
        <path d="M54 94 L106 94 L132 142 Q80 154 28 142 Z" fill="${sk.tulle}" stroke="${sk.dark}" stroke-width="1.6" />
        <path d="M56 94 L104 94 L124 136 Q80 146 36 136 Z" fill="${sk.main}" stroke="${sk.dark}" stroke-width="1.6" />
      `;
    } else {
      skirtPath = `
        <path d="M55 95 L105 95 L124 134 Q80 143 36 134 Z" fill="${sk.main}" stroke="${sk.dark}" stroke-width="1.6" />
        ${sk.style === "polka" ? `<circle cx="62" cy="116" r="3" fill="#fff"/><circle cx="80" cy="122" r="3.2" fill="#fff"/><circle cx="98" cy="116" r="3" fill="#fff"/>` : ""}
      `;
    }

    // Top shapes
    const topHtml = `
      <ellipse cx="48" cy="87" rx="10" ry="8" fill="${t.trim}" stroke="${t.dark}" stroke-width="1.5" />
      <ellipse cx="112" cy="87" rx="10" ry="8" fill="${t.trim}" stroke="${t.dark}" stroke-width="1.5" />
      <path d="M57 81 Q80 86 103 81 L105 96 Q80 99 55 96 Z" fill="${t.main}" stroke="${t.dark}" stroke-width="1.6" />
      ${t.id === "sailor" ? `
        <path d="M57 81 L80 93 L103 81 L97 79 L80 87 L63 79 Z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1.2" />
        <polygon points="80,91 71,86 71,96" fill="#ec4899" />
        <polygon points="80,91 89,86 89,96" fill="#ec4899" />
      ` : `
        <path d="M55 95 Q80 99 105 95" fill="none" stroke="${bow}" stroke-width="3.5" stroke-linecap="round" />
        <polygon points="80,96 71,90 71,101" fill="${bow}" />
        <polygon points="80,96 89,90 89,101" fill="${bow}" />
      `}
    `;

    return `<g class="anime-separates">${skirtPath}${topHtml}</g>`;
  }

  function renderShoesSVG(shoe) {
    const s = shoe || { color: "#f472b6", accent: "#fbcfe8", sole: "#db2777", style: "heel" };
    if (s.style === "fluff") {
      return `
        <g class="bunny-shoes">
          <ellipse cx="62" cy="149" rx="14" ry="7.5" fill="${s.color}" stroke="${s.sole}" stroke-width="1.6" />
          <ellipse cx="98" cy="149" rx="14" ry="7.5" fill="${s.color}" stroke="${s.sole}" stroke-width="1.6" />
          <circle cx="57" cy="145" r="3" fill="${s.accent}" /><circle cx="103" cy="145" r="3" fill="${s.accent}" />
        </g>`;
    }
    return `
      <g class="bunny-shoes">
        <!-- Frilly Anime Socks -->
        <rect x="57" y="136" width="10" height="12" rx="3" fill="#ffffff" stroke="#fbcfe8" stroke-width="1.2" />
        <rect x="93" y="136" width="10" height="12" rx="3" fill="#ffffff" stroke="#fbcfe8" stroke-width="1.2" />
        <!-- Shoes -->
        <path d="M49 149 Q62 142 75 149 Q73 155 61 155 Q50 155 49 149 Z" fill="${s.color}" stroke="${s.sole}" stroke-width="1.6" />
        <path d="M85 149 Q98 142 111 149 Q110 155 99 155 Q87 155 85 149 Z" fill="${s.color}" stroke="${s.sole}" stroke-width="1.6" />
        ${s.style === "ribbon" ? `
          <path d="M56 144 L62 138 L68 144 M56 140 L68 140" fill="none" stroke="${s.sole}" stroke-width="1.4" stroke-linecap="round" />
          <path d="M92 144 L98 138 L104 144 M92 140 L104 140" fill="none" stroke="${s.sole}" stroke-width="1.4" stroke-linecap="round" />
        ` : ""}
        ${s.style === "strap" ? `
          <path d="M54 147 Q62 143 70 147" fill="none" stroke="${s.sole}" stroke-width="2" />
          <path d="M90 147 Q98 143 106 147" fill="none" stroke="${s.sole}" stroke-width="2" />
        ` : ""}
        <circle cx="62" cy="147" r="2.6" fill="${s.accent}" stroke="${s.sole}" stroke-width="0.9" />
        <circle cx="98" cy="147" r="2.6" fill="${s.accent}" stroke="${s.sole}" stroke-width="0.9" />
      </g>`;
  }

  function renderHeadpieceSVG(type, gem, bowColor, uid) {
    if (type === "coquette") {
      return `
        <g transform="translate(80, 29)">
          <polygon points="0,0 -18,-10 -15,8" fill="${bowColor}" stroke="#fff" stroke-width="1.2" />
          <polygon points="0,0 18,-10 15,8" fill="${bowColor}" stroke="#fff" stroke-width="1.2" />
          <path d="M-4 3 L-11 15 M4 3 L11 15" stroke="${bowColor}" stroke-width="3" stroke-linecap="round" />
          <circle cx="0" cy="0" r="4.5" fill="#fff1f2" stroke="${bowColor}" stroke-width="1.2" />
        </g>`;
    }
    if (type === "rosecrown") {
      return `
        <g>
          <path d="M60 36 Q80 28 100 36" fill="none" stroke="#10b981" stroke-width="2.5" />
          <circle cx="66" cy="33" r="5" fill="#fb7185" stroke="#be123c" stroke-width="1" />
          <circle cx="80" cy="30" r="6" fill="#f43f5e" stroke="#be123c" stroke-width="1" />
          <circle cx="94" cy="33" r="5" fill="#fb7185" stroke="#be123c" stroke-width="1" />
        </g>`;
    }
    if (type === "sakura") {
      return `
        <g>
          <circle cx="65" cy="33" r="5.2" fill="#fbcfe8" stroke="#f472b6" stroke-width="1" />
          <circle cx="80" cy="29" r="6" fill="#f9a8d4" stroke="#ec4899" stroke-width="1" />
          <circle cx="95" cy="33" r="5.2" fill="#fbcfe8" stroke="#f472b6" stroke-width="1" />
          <circle cx="80" cy="29" r="2" fill="#fde047" />
        </g>`;
    }
    if (type === "starcrown") {
      return `
        <g>
          <path d="M64 35 Q80 30 96 35" fill="none" stroke="#fbbf24" stroke-width="2.5" />
          <polygon points="80,16 82.5,23 90,23 84,27.5 86,34 80,30 74,34 76,27.5 70,23 77.5,23" fill="#fde047" stroke="#d97706" stroke-width="1.2" />
        </g>`;
    }
    if (type === "sleepbow") {
      return `
        <g>
          <path d="M55 37 Q80 28 105 37" fill="none" stroke="#c084fc" stroke-width="5" stroke-linecap="round" />
          <polygon points="80,31 70,24 70,37" fill="#a855f7" />
          <polygon points="80,31 90,24 90,37" fill="#a855f7" />
          <circle cx="80" cy="31" r="3" fill="#fff" />
        </g>`;
    }
    return `
      <g class="princess-tiara">
        <path d="M64 35 L68 22 L75 30 L80 17 L85 30 L92 22 L96 35 Z" fill="url(#gold_${uid})" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round" />
        <circle cx="80" cy="27" r="3" fill="${gem}" />
        <circle cx="70" cy="31" r="1.8" fill="#ffffff" />
        <circle cx="90" cy="31" r="1.8" fill="#ffffff" />
      </g>`;
  }

  function renderBunnySVG(cfg, sizeW = 124, sizeH = 136, uid = "mama") {
    const fur = cfg.fur || state.outfit.fur;
    const hairStyle = cfg.hairStyle || state.outfit.hairStyle || "waves";
    const hc = cfg.hairColor || state.outfit.hairColor;
    const outfitMode = cfg.outfitMode || "dress";
    const gown = cfg.gown || state.outfit.gown;
    const shoe = cfg.shoe || state.outfit.shoe;
    const headpiece = cfg.headpiece || "tiara";
    const acc = cfg.accessory || "pearls";
    const showBed = cfg.showBed || false;
    const showTub = cfg.showTub || false;

    return `
      <svg class="bunny-svg" viewBox="0 0 160 175" width="${sizeW}" height="${sizeH}">
        <defs>
          <radialGradient id="furH_${uid}" cx="44%" cy="34%" r="65%">
            <stop offset="0%" stop-color="${fur.main}" />
            <stop offset="70%" stop-color="${fur.mid || fur.main}" />
            <stop offset="100%" stop-color="${fur.shade}" />
          </radialGradient>
          <linearGradient id="earI_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fbcfe8" />
            <stop offset="70%" stop-color="${fur.ear || "#f9a8d4"}" />
          </linearGradient>
          <linearGradient id="hair_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${hc.main}" />
            <stop offset="55%" stop-color="${hc.mid}" />
            <stop offset="100%" stop-color="${hc.dark}" />
          </linearGradient>
          <radialGradient id="blush_${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fb7185" stop-opacity="0.58" />
            <stop offset="100%" stop-color="#fb7185" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="animeIris_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e1b4b" />
            <stop offset="50%" stop-color="#6d28d9" />
            <stop offset="100%" stop-color="#f472b6" />
          </linearGradient>
          <linearGradient id="gown_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${gown.tulle}" />
            <stop offset="55%" stop-color="${gown.dress}" />
            <stop offset="100%" stop-color="${gown.dressDark}" />
          </linearGradient>
          <linearGradient id="gold_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a" />
            <stop offset="50%" stop-color="#fbbf24" />
            <stop offset="100%" stop-color="#d97706" />
          </linearGradient>
        </defs>

        <!-- Sleep Bed -->
        <g class="b-sleep-bed" opacity="${showBed ? 1 : 0}">
          <ellipse cx="80" cy="148" rx="64" ry="18" fill="#fbcfe8" stroke="#f472b6" stroke-width="2.5" />
          <ellipse cx="80" cy="143" rx="54" ry="13" fill="#fff1f2" />
        </g>

        <!-- Washroom Bubble Tub -->
        <g class="b-washroom-tub" opacity="${showTub ? 1 : 0}">
          <path d="M32 126 Q32 154 80 154 Q128 154 128 126 Z" fill="#ffffff" stroke="#7dd3fc" stroke-width="2.6" />
          <ellipse cx="80" cy="126" rx="48" ry="10" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2" />
          <circle cx="44" cy="123" r="8" fill="#ffffff" stroke="#bae6fd" stroke-width="1.4" />
          <circle cx="57" cy="120" r="10" fill="#ffffff" stroke="#bae6fd" stroke-width="1.4" />
          <circle cx="104" cy="122" r="9" fill="#ffffff" stroke="#bae6fd" stroke-width="1.4" />
        </g>

        <ellipse class="b-shadow" cx="80" cy="157" rx="42" ry="8" fill="rgba(190, 24, 93, 0.14)" />

        <!-- Fairy Wings -->
        ${acc === "wings" ? `
          <g class="fairy-wings" opacity="0.9">
            <path d="M55 88 C18 58, 10 88, 35 106 C18 118, 30 134, 54 114 Z" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.6" />
            <path d="M105 88 C142 58, 150 88, 125 106 C142 118, 130 134, 106 114 Z" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.6" />
          </g>` : ""}

        <!-- Back Anime Hair (behind head & dress) -->
        ${renderBackHairSVG(hairStyle, hc, uid)}

        <!-- Shoes + Socks -->
        ${renderShoesSVG(shoe)}

        <!-- Dress OR Mix-and-Match Top + Skirt -->
        ${outfitMode === "separates"
          ? renderSeparatesSVG(cfg.top, cfg.skirt, gown.bow, uid)
          : `
            <g class="princess-gown">
              <path d="M48 94 Q80 86 112 94 L132 142 Q80 156 28 142 Z" fill="${gown.tulle}" stroke="${gown.bow}" stroke-width="1.5" opacity="0.93" />
              <path d="M27 140 Q36 149 45 141 Q54 150 63 142 Q72 151 80 142 Q88 151 97 142 Q106 150 115 141 Q124 149 133 140 L127 132 L33 132 Z" fill="${gown.trim}" stroke="${gown.tulle}" stroke-width="1.4" />
              <path d="M56 91 Q80 96 104 91 L126 136 Q80 148 34 136 Z" fill="url(#gown_${uid})" stroke="${gown.bow}" stroke-width="1.8" stroke-linejoin="round" />
              <path d="M56 93 Q68 118 80 107 Q92 118 104 93" fill="#ffffff" opacity="0.28" />
              <polygon points="56,120 58,124 62,124 59,127 60,131 56,128 52,131 53,127 50,124 54,124" fill="${gown.gem}" />
              <polygon points="104,120 106,124 110,124 107,127 108,131 104,128 100,131 101,127 98,124 102,124" fill="${gown.gem}" />
              <ellipse cx="48" cy="87" rx="11" ry="9" fill="${gown.tulle}" stroke="${gown.bow}" stroke-width="1.6" />
              <ellipse cx="112" cy="87" rx="11" ry="9" fill="${gown.tulle}" stroke="${gown.bow}" stroke-width="1.6" />
              <path d="M57 82 Q80 88 103 82 L104 95 Q80 99 56 95 Z" fill="${gown.dress}" stroke="${gown.bow}" stroke-width="1.6" />
              <path d="M55 94 Q80 100 105 94" fill="none" stroke="${gown.bow}" stroke-width="4" stroke-linecap="round" />
              <polygon points="80,96 68,89 68,103" fill="${gown.bow}" />
              <polygon points="80,96 92,89 92,103" fill="${gown.bow}" />
              <circle cx="80" cy="96" r="3.4" fill="${gown.gem}" stroke="${gown.bow}" stroke-width="1" />
            </g>`
        }

        <!-- Pearl Necklace -->
        ${acc === "pearls" || acc === "wings" ? `
          <g>
            <circle cx="67" cy="81" r="2.1" fill="#fff" stroke="#cbd5e1" stroke-width="0.7" />
            <circle cx="72" cy="83" r="2.1" fill="#fff" stroke="#cbd5e1" stroke-width="0.7" />
            <circle cx="77" cy="84" r="2.2" fill="#fff" stroke="#cbd5e1" stroke-width="0.7" />
            <circle cx="83" cy="84" r="2.2" fill="#fff" stroke="#cbd5e1" stroke-width="0.7" />
            <circle cx="88" cy="83" r="2.1" fill="#fff" stroke="#cbd5e1" stroke-width="0.7" />
            <circle cx="93" cy="81" r="2.1" fill="#fff" stroke="#cbd5e1" stroke-width="0.7" />
          </g>` : ""}

        <!-- Bunny Ears -->
        <g class="b-ear-left">
          <path d="M60 44 C49 16, 51 4, 61 5 C70 6, 72 24, 69 44 Z" fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="1.9" />
          <path d="M60 40 C55 21, 56 11, 61 11 C66 12, 67 23, 66 40 Z" fill="url(#earI_${uid})" />
        </g>
        <g class="b-ear-right">
          <path d="M100 44 C111 16, 109 4, 99 5 C90 6, 88 24, 91 44 Z" fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="1.9" />
          <path d="M100 40 C105 21, 104 11, 99 11 C94 12, 93 23, 94 40 Z" fill="url(#earI_${uid})" />
          <g transform="translate(105, 32) rotate(18)">
            <polygon points="0,0 -9,-5.5 -9,5.5" fill="${gown.bow}" />
            <polygon points="0,0 9,-5.5 9,5.5" fill="${gown.bow}" />
            <circle cx="0" cy="0" r="2.8" fill="#fff" />
          </g>
        </g>

        <!-- Chibi-Anime Face Contour -->
        <path d="M47 59 C46 40, 61 33, 80 33 C99 33, 114 40, 113 59 C113 76, 98 85, 80 85 C62 85, 47 76, 47 59 Z"
              fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="1.9" />

        <!-- Anime Front Bangs & Side Locks -->
        ${renderFrontBangsSVG(hairStyle, hc, uid)}

        <!-- Headpiece -->
        ${renderHeadpieceSVG(headpiece, gown.gem, gown.bow, uid)}

        <!-- Grad Cap at 100% -->
        <g class="b-gradcap" opacity="0">
          <polygon points="80,12 54,21 80,29 106,21" fill="#312e81" stroke="#1e1b4b" stroke-width="1.5" />
          <rect x="68" y="24" width="24" height="6" rx="2" fill="#312e81" />
        </g>

        <!-- Anime Blush Glow + Diagonal Lines -->
        <ellipse cx="57" cy="69" rx="9.5" ry="5.2" fill="url(#blush_${uid})" />
        <ellipse cx="103" cy="69" rx="9.5" ry="5.2" fill="url(#blush_${uid})" />
        <path d="M53 68 L55 71 M56 68 L58 71 M102 68 L104 71 M105 68 L107 71" stroke="#fb7185" stroke-width="1.1" stroke-linecap="round" opacity="0.65" />

        <!-- Huge Sparkling Chibi-Anime Eyes -->
        <g class="b-eyes-open">
          <!-- Left Eye -->
          <ellipse cx="66" cy="60" rx="7.2" ry="8.6" fill="url(#animeIris_${uid})" />
          <ellipse cx="66" cy="64" rx="4.5" ry="2.5" fill="#f9a8d4" opacity="0.55" />
          <ellipse cx="63.5" cy="56.5" rx="2.9" ry="3.3" fill="#ffffff" />
          <circle cx="69" cy="64" r="1.4" fill="#ffffff" opacity="0.95" />
          <path d="M57.5 55 C61 49, 70 49, 73.5 55" fill="none" stroke="#1e1b4b" stroke-width="2.5" stroke-linecap="round" />
          <path d="M57 56 L54 53" stroke="#1e1b4b" stroke-width="1.7" stroke-linecap="round" />
          <!-- Right Eye -->
          <ellipse cx="94" cy="60" rx="7.2" ry="8.6" fill="url(#animeIris_${uid})" />
          <ellipse cx="94" cy="64" rx="4.5" ry="2.5" fill="#f9a8d4" opacity="0.55" />
          <ellipse cx="91.5" cy="56.5" rx="2.9" ry="3.3" fill="#ffffff" />
          <circle cx="97" cy="64" r="1.4" fill="#ffffff" opacity="0.95" />
          <path d="M86.5 55 C90 49, 99 49, 102.5 55" fill="none" stroke="#1e1b4b" stroke-width="2.5" stroke-linecap="round" />
          <path d="M103 56 L106 53" stroke="#1e1b4b" stroke-width="1.7" stroke-linecap="round" />
        </g>

        <g class="b-eyes-happy" opacity="0">
          <path d="M58 60 Q66 52 74 60" fill="none" stroke="#1e1b4b" stroke-width="2.7" stroke-linecap="round" />
          <path d="M86 60 Q94 52 102 60" fill="none" stroke="#1e1b4b" stroke-width="2.7" stroke-linecap="round" />
        </g>
        <g class="b-eyes-sleep" opacity="0">
          <path d="M58 60 Q66 65 74 60" fill="none" stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round" />
          <path d="M86 60 Q94 65 102 60" fill="none" stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round" />
        </g>

        <g class="b-glasses" opacity="${acc === "glasses" ? 1 : 0}">
          <circle cx="66" cy="60" r="9.5" fill="none" stroke="#a855f7" stroke-width="1.8" />
          <circle cx="94" cy="60" r="9.5" fill="none" stroke="#a855f7" stroke-width="1.8" />
          <line x1="75.5" y1="60" x2="84.5" y2="60" stroke="#a855f7" stroke-width="1.8" />
        </g>

        <!-- Cute Anime Nose & :3 Smile -->
        <ellipse cx="80" cy="68" rx="2.1" ry="1.5" fill="#f472b6" />
        <path d="M75.5 72.5 Q78 75.5 80 71.5 Q82 75.5 84.5 72.5" fill="none" stroke="#6b21a8" stroke-width="1.7" stroke-linecap="round" />

        <!-- Paws -->
        <ellipse cx="55" cy="99" rx="6.5" ry="4.5" fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="1.5" />
        <ellipse cx="105" cy="99" rx="6.5" ry="4.5" fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="1.5" />

        ${acc === "wand" ? `
          <g transform="translate(111, 74) rotate(22)">
            <line x1="0" y1="0" x2="0" y2="30" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" />
            <polygon points="0,-10 3,-3 10,-3 4.5,1.5 6.5,8 0,4 -6.5,8 -4.5,1.5 -10,-3 -3,-3" fill="#fde047" stroke="#d97706" stroke-width="1.2" />
          </g>` : ""}
        ${acc === "purse" ? `
          <g transform="translate(107, 98)">
            <path d="M-4 0 Q2 -9 8 0" fill="none" stroke="#be185d" stroke-width="2" />
            <path d="M-7 1 C-7 -3, 2 -1, 2 3 C2 -1, 11 -3, 11 1 C11 8, 2 14, 2 14 C2 14, -7 8, -7 1 Z" fill="#f472b6" stroke="#be185d" stroke-width="1.4" />
          </g>` : ""}
      </svg>
    `;
  }

  function refreshMamaSprite() {
    if (!spriteEl) return;
    spriteEl.innerHTML = renderBunnySVG(state.outfit, 124, 136, "mama");
  }

  function applyOutfit(outfit) {
    state.outfit = { ...state.outfit, ...outfit };
    refreshMamaSprite();
  }

  function clampPosition(x, y, sizeW = 135, sizeH = 152) {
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
      say("Sweet anime princess dreams... Zzz 💤", 3200);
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
    const hairStyleChoices = ["twintails", "waves", "hime", "braids", "bob"];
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
        fur: { main: item.baby.furMain, mid: item.baby.furMain, shade: item.baby.furShade, ear: "#f9a8d4" },
        hairStyle: hairStyleChoices[idx % hairStyleChoices.length],
        hairColor: hairColorChoices[idx % hairColorChoices.length] || state.outfit.hairColor,
        gown: item.baby,
        shoe: shoeChoices[idx % shoeChoices.length] || { color: item.baby.shoeColor, accent: "#fff", sole: item.baby.bow, style: "bow" },
        headpiece: headChoices[idx % headChoices.length],
        accessory: idx % 2 === 0 ? "pearls" : "wings"
      };

      el.innerHTML = `<div class="bunny-sprite">${renderBunnySVG(babyCfg, 84, 92, item.id)}</div><div class="baby-name-tag">👑 ${item.baby.name}</div>`;

      const offset = (state.babies.length % 2 === 0 ? -1 : 1) * (50 + state.babies.length * 16);
      const pos = clampPosition(state.x + offset, state.y + 34, 88, 98);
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
        const p = clampPosition(state.x + (idx % 2 === 0 ? -62 : 84), state.y + 38, 88, 98);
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
          const c = clampPosition(state.x + side * spacing, rowY, 88, 98);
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
          const c = clampPosition(tx, ty, 88, 98);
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

      const cb = clampPosition(b.x, b.y, 88, 98);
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

  setTimeout(() => say("Open 🏰 Bunny Palace for Anime Hair, Tops, Skirts & Shoes! 👑", 4000), 650);
  requestAnimationFrame(tick);
})();
