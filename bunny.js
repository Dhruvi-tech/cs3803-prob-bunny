// Realistic Cute Princess Bunny Mochi & Multi-Color Baby Squad Controller
(function () {
  const bunnyEl = document.getElementById("roaming-bunny");
  const spriteEl = document.getElementById("bunny-sprite");
  const bubbleEl = document.getElementById("bunny-bubble");
  const babiesLayer = document.getElementById("baby-bunnies-layer");
  if (!bunnyEl) return;

  const QUOTES = [
    "Visit the 🏰 Bunny Palace to change my shoes & gown! 👠",
    "Complete 1 Tutorial = 1 Princess Baby in her own color! 👑",
    "Show Formula → Substitution → Result! ✨",
    "Don't forget ∫ f(x)dx = 1! 📐",
    "Chebyshev loves σ²/k²! 💙",
    "Geometric = First success on k-th trial! 🎯",
    "Feed us snacks or tuck us into our royal bed! 🛏️",
    "Attempt all 5 questions on Dec 8! 💪"
  ];

  const state = {
    mode: "roam",
    sleeping: false,
    washroomTimer: null,
    x: 65,
    y: Math.max(120, window.innerHeight - 165),
    targetX: Math.min(window.innerWidth - 155, 320),
    targetY: Math.max(120, window.innerHeight - 165),
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight - 165,
    hopping: false,
    pauseUntil: performance.now() + 900,
    bubbleTimer: null,
    celebrateTimer: null,
    lastFrame: performance.now(),
    outfit: {
      fur: { main: "#ffffff", mid: "#fff8fb", shade: "#efe2f2", ear: "#f9a8d4" },
      gown: { dress: "#f472b6", dressDark: "#db2777", tulle: "#fbcfe8", trim: "#fff1f2", bow: "#be185d", gem: "#fde047" },
      shoe: { id: "glass", color: "#bae6fd", accent: "#e0f2fe", sole: "#38bdf8", style: "heel" },
      headpiece: "tiara",
      accessory: "pearls"
    },
    babies: []
  };

  function renderShoesSVG(shoe, furShade) {
    const s = shoe || { color: "#f472b6", accent: "#fbcfe8", sole: "#db2777", style: "heel" };
    if (s.style === "fluff") {
      return `
        <g class="bunny-shoes">
          <ellipse cx="62" cy="149" rx="14" ry="7.5" fill="${s.color}" stroke="${s.sole}" stroke-width="1.6" />
          <ellipse cx="98" cy="149" rx="14" ry="7.5" fill="${s.color}" stroke="${s.sole}" stroke-width="1.6" />
          <circle cx="57" cy="145" r="3" fill="${s.accent}" />
          <circle cx="103" cy="145" r="3" fill="${s.accent}" />
        </g>`;
    }
    return `
      <g class="bunny-shoes">
        <!-- Left & Right Princess Shoes -->
        <path d="M49 149 Q62 142 75 149 Q73 155 61 155 Q50 155 49 149 Z" fill="${s.color}" stroke="${s.sole}" stroke-width="1.6" />
        <path d="M85 149 Q98 142 111 149 Q110 155 99 155 Q87 155 85 149 Z" fill="${s.color}" stroke="${s.sole}" stroke-width="1.6" />
        ${s.style === "ribbon" ? `
          <path d="M56 144 L62 139 L68 144 M56 141 L68 141" fill="none" stroke="${s.sole}" stroke-width="1.4" stroke-linecap="round" />
          <path d="M92 144 L98 139 L104 144 M92 141 L104 141" fill="none" stroke="${s.sole}" stroke-width="1.4" stroke-linecap="round" />
        ` : ""}
        ${s.style === "strap" ? `
          <path d="M54 147 Q62 143 70 147" fill="none" stroke="${s.sole}" stroke-width="2" />
          <path d="M90 147 Q98 143 106 147" fill="none" stroke="${s.sole}" stroke-width="2" />
        ` : ""}
        <!-- Shoe Bows / Gems -->
        <circle cx="62" cy="147" r="2.6" fill="${s.accent}" stroke="${s.sole}" stroke-width="0.9" />
        <circle cx="98" cy="147" r="2.6" fill="${s.accent}" stroke="${s.sole}" stroke-width="0.9" />
      </g>`;
  }

  function renderHeadpieceSVG(type, gem, bowColor, uid) {
    if (type === "coquette") {
      return `
        <g transform="translate(80, 31)">
          <polygon points="0,0 -18,-10 -15,8" fill="${bowColor}" stroke="#fff" stroke-width="1.2" />
          <polygon points="0,0 18,-10 15,8" fill="${bowColor}" stroke="#fff" stroke-width="1.2" />
          <path d="M-4 3 L-11 15 M4 3 L11 15" stroke="${bowColor}" stroke-width="3" stroke-linecap="round" />
          <circle cx="0" cy="0" r="4.5" fill="#fff1f2" stroke="${bowColor}" stroke-width="1.2" />
        </g>`;
    }
    if (type === "rosecrown") {
      return `
        <g>
          <path d="M60 39 Q80 31 100 39" fill="none" stroke="#10b981" stroke-width="2.5" />
          <circle cx="66" cy="36" r="5" fill="#fb7185" stroke="#be123c" stroke-width="1" />
          <circle cx="80" cy="33" r="6" fill="#f43f5e" stroke="#be123c" stroke-width="1" />
          <circle cx="94" cy="36" r="5" fill="#fb7185" stroke="#be123c" stroke-width="1" />
          <circle cx="73" cy="34" r="2" fill="#fff" />
          <circle cx="87" cy="34" r="2" fill="#fff" />
        </g>`;
    }
    if (type === "sakura") {
      return `
        <g>
          <circle cx="65" cy="36" r="5.2" fill="#fbcfe8" stroke="#f472b6" stroke-width="1" />
          <circle cx="80" cy="32" r="6" fill="#f9a8d4" stroke="#ec4899" stroke-width="1" />
          <circle cx="95" cy="36" r="5.2" fill="#fbcfe8" stroke="#f472b6" stroke-width="1" />
          <circle cx="80" cy="32" r="2" fill="#fde047" />
          <circle cx="65" cy="36" r="1.6" fill="#fde047" />
          <circle cx="95" cy="36" r="1.6" fill="#fde047" />
        </g>`;
    }
    if (type === "starcrown") {
      return `
        <g>
          <path d="M64 38 Q80 33 96 38" fill="none" stroke="#fbbf24" stroke-width="2.5" />
          <polygon points="80,19 82.5,26 90,26 84,30.5 86,37 80,33 74,37 76,30.5 70,26 77.5,26" fill="#fde047" stroke="#d97706" stroke-width="1.2" />
          <circle cx="68" cy="34" r="2.2" fill="#fde047" />
          <circle cx="92" cy="34" r="2.2" fill="#fde047" />
        </g>`;
    }
    if (type === "sleepbow") {
      return `
        <g>
          <path d="M55 41 Q80 32 105 41" fill="none" stroke="#c084fc" stroke-width="5" stroke-linecap="round" />
          <polygon points="80,35 70,28 70,41" fill="#a855f7" />
          <polygon points="80,35 90,28 90,41" fill="#a855f7" />
          <circle cx="80" cy="35" r="3" fill="#fff" />
        </g>`;
    }
    // Default Diamond Tiara
    return `
      <g class="princess-tiara">
        <path d="M64 38 L68 25 L75 33 L80 20 L85 33 L92 25 L96 38 Z" fill="url(#gold_${uid})" stroke="#b45309" stroke-width="1.4" stroke-linejoin="round" />
        <circle cx="80" cy="30" r="3" fill="${gem}" />
        <circle cx="70" cy="34" r="1.8" fill="#ffffff" />
        <circle cx="90" cy="34" r="1.8" fill="#ffffff" />
      </g>`;
  }

  function renderBunnySVG(cfg, sizeW = 122, sizeH = 134, uid = "mama") {
    const fur = cfg.fur || state.outfit.fur;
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
            <stop offset="68%" stop-color="${fur.mid || fur.main}" />
            <stop offset="100%" stop-color="${fur.shade}" />
          </radialGradient>
          <radialGradient id="furB_${uid}" cx="45%" cy="30%" r="70%">
            <stop offset="0%" stop-color="${fur.main}" />
            <stop offset="72%" stop-color="${fur.mid || fur.main}" />
            <stop offset="100%" stop-color="${fur.shade}" />
          </radialGradient>
          <linearGradient id="earI_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fbcfe8" />
            <stop offset="65%" stop-color="${fur.ear || "#f9a8d4"}" />
            <stop offset="100%" stop-color="#f472b6" stop-opacity="0.7" />
          </linearGradient>
          <radialGradient id="blush_${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fb7185" stop-opacity="0.62" />
            <stop offset="100%" stop-color="#fb7185" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="iris_${uid}" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#4c1d95" />
            <stop offset="60%" stop-color="#1e1b4b" />
            <stop offset="100%" stop-color="#09071a" />
          </radialGradient>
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
          <ellipse cx="80" cy="143" rx="54" ry="13" fill="#fff1f2" stroke="#f9a8d4" stroke-width="1.5" />
          <path d="M26 142 Q80 128 134 142 Q128 162 80 163 Q32 162 26 142 Z" fill="#f9a8d4" opacity="0.6" />
        </g>

        <!-- Washroom Tub -->
        <g class="b-washroom-tub" opacity="${showTub ? 1 : 0}">
          <ellipse cx="80" cy="153" rx="54" ry="12" fill="#bae6fd" opacity="0.55" />
          <path d="M32 126 Q32 154 80 154 Q128 154 128 126 Z" fill="#ffffff" stroke="#7dd3fc" stroke-width="2.6" />
          <ellipse cx="80" cy="126" rx="48" ry="10" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2" />
          <circle cx="44" cy="123" r="8" fill="#ffffff" stroke="#bae6fd" stroke-width="1.4" />
          <circle cx="57" cy="120" r="10" fill="#ffffff" stroke="#bae6fd" stroke-width="1.4" />
          <circle cx="104" cy="122" r="9" fill="#ffffff" stroke="#bae6fd" stroke-width="1.4" />
          <circle cx="116" cy="125" r="7" fill="#ffffff" stroke="#bae6fd" stroke-width="1.4" />
        </g>

        <ellipse class="b-shadow" cx="80" cy="157" rx="42" ry="8" fill="rgba(190, 24, 93, 0.14)" />

        <!-- Fairy Wings (behind dress if selected) -->
        ${acc === "wings" ? `
          <g class="fairy-wings" opacity="0.88">
            <path d="M55 88 C20 62, 12 88, 35 106 C18 116, 30 132, 54 114 Z" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.6" />
            <path d="M105 88 C140 62, 148 88, 125 106 C142 116, 130 132, 106 114 Z" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.6" />
          </g>
        ` : ""}

        <!-- Fluffy Tail -->
        <g class="b-tail">
          <circle cx="34" cy="124" r="12" fill="url(#furB_${uid})" stroke="${fur.shade}" stroke-width="1.8" />
          <circle cx="31" cy="120" r="6" fill="#ffffff" opacity="0.65" />
        </g>

        <!-- Shoes -->
        ${renderShoesSVG(shoe, fur.shade)}

        <!-- Princess Ballgown -->
        <g class="princess-gown">
          <path d="M48 94 Q80 86 112 94 L132 142 Q80 156 28 142 Z" fill="${gown.tulle}" stroke="${gown.bow}" stroke-width="1.5" opacity="0.93" />
          <path d="M27 140 Q36 149 45 141 Q54 150 63 142 Q72 151 80 142 Q88 151 97 142 Q106 150 115 141 Q124 149 133 140 L127 132 L33 132 Z" fill="${gown.trim}" stroke="${gown.tulle}" stroke-width="1.4" />
          <path d="M56 91 Q80 96 104 91 L126 136 Q80 148 34 136 Z" fill="url(#gown_${uid})" stroke="${gown.bow}" stroke-width="1.8" stroke-linejoin="round" />
          <path d="M56 93 Q68 118 80 107 Q92 118 104 93" fill="#ffffff" opacity="0.28" />
          <path d="M44 114 Q62 128 80 116 Q98 128 116 114" fill="none" stroke="${gown.trim}" stroke-width="2" stroke-dasharray="3 3" opacity="0.85" />
          <polygon points="56,120 58,124 62,124 59,127 60,131 56,128 52,131 53,127 50,124 54,124" fill="${gown.gem}" />
          <polygon points="104,120 106,124 110,124 107,127 108,131 104,128 100,131 101,127 98,124 102,124" fill="${gown.gem}" />
          <circle cx="80" cy="126" r="2.8" fill="${gown.gem}" />
          <ellipse cx="48" cy="87" rx="11" ry="9" fill="${gown.tulle}" stroke="${gown.bow}" stroke-width="1.6" />
          <ellipse cx="112" cy="87" rx="11" ry="9" fill="${gown.tulle}" stroke="${gown.bow}" stroke-width="1.6" />
          <path d="M57 82 Q80 88 103 82 L104 95 Q80 99 56 95 Z" fill="${gown.dress}" stroke="${gown.bow}" stroke-width="1.6" />
          ${acc === "pearls" || acc === "wings" ? `
            <circle cx="67" cy="81" r="2.1" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.7" />
            <circle cx="72" cy="83" r="2.1" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.7" />
            <circle cx="77" cy="84" r="2.2" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.7" />
            <circle cx="83" cy="84" r="2.2" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.7" />
            <circle cx="88" cy="83" r="2.1" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.7" />
            <circle cx="93" cy="81" r="2.1" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.7" />
          ` : ""}
          <path d="M55 94 Q80 100 105 94" fill="none" stroke="${gown.bow}" stroke-width="4" stroke-linecap="round" />
          <polygon points="80,96 68,89 68,103" fill="${gown.bow}" />
          <polygon points="80,96 92,89 92,103" fill="${gown.bow}" />
          <circle cx="80" cy="96" r="3.4" fill="${gown.gem}" stroke="${gown.bow}" stroke-width="1" />
        </g>

        <!-- Ears -->
        <g class="b-ear-left">
          <path d="M62 48 C50 18, 52 5, 62 6 C71 7, 74 26, 71 48 Z" fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="2" />
          <path d="M62 44 C56 23, 57 12, 62 12 C67 13, 68 25, 67 44 Z" fill="url(#earI_${uid})" />
        </g>
        <g class="b-ear-right">
          <path d="M98 48 C110 18, 108 5, 98 6 C89 7, 86 26, 89 48 Z" fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="2" />
          <path d="M98 44 C104 23, 103 12, 98 12 C93 13, 92 25, 93 44 Z" fill="url(#earI_${uid})" />
          <g transform="translate(103, 35) rotate(18)">
            <polygon points="0,0 -10,-6 -10,6" fill="${gown.bow}" />
            <polygon points="0,0 10,-6 10,6" fill="${gown.bow}" />
            <circle cx="0" cy="0" r="3" fill="#fff1f2" />
          </g>
        </g>

        <!-- Head -->
        <path d="M46 61 C44 43, 60 35, 80 35 C100 35, 116 43, 114 61 C116 74, 104 84, 80 84 C56 84, 44 74, 46 61 Z"
              fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="2" />
        <path d="M75 36 Q78 30 81 36 Q84 31 86 36" fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="1.3" stroke-linecap="round" />

        <!-- Headpiece -->
        ${renderHeadpieceSVG(headpiece, gown.gem, gown.bow, uid)}

        <!-- Grad Cap at 100% -->
        <g class="b-gradcap" opacity="0">
          <polygon points="80,14 54,23 80,31 106,23" fill="#312e81" stroke="#1e1b4b" stroke-width="1.5" />
          <rect x="68" y="26" width="24" height="6" rx="2" fill="#312e81" />
          <line x1="104" y1="23" x2="106" y2="37" stroke="#fbbf24" stroke-width="2.4" />
          <circle cx="106" cy="38" r="3" fill="#fbbf24" />
        </g>

        <!-- Blush -->
        <ellipse cx="56" cy="68" rx="9" ry="5.5" fill="url(#blush_${uid})" />
        <ellipse cx="104" cy="68" rx="9" ry="5.5" fill="url(#blush_${uid})" />

        <!-- Glossy Eyes -->
        <g class="b-eyes-open">
          <ellipse cx="66" cy="59" rx="6.2" ry="7.2" fill="url(#iris_${uid})" />
          <circle cx="64" cy="56" r="2.4" fill="#ffffff" />
          <circle cx="68.2" cy="61.5" r="1.2" fill="#ffffff" opacity="0.9" />
          <path d="M59 56 Q61 51 64 52" fill="none" stroke="#1e1b4b" stroke-width="1.7" stroke-linecap="round" />
          <path d="M58 58 L60 56" stroke="#1e1b4b" stroke-width="1.5" stroke-linecap="round" />
          <ellipse cx="94" cy="59" rx="6.2" ry="7.2" fill="url(#iris_${uid})" />
          <circle cx="92" cy="56" r="2.4" fill="#ffffff" />
          <circle cx="96.2" cy="61.5" r="1.2" fill="#ffffff" opacity="0.9" />
          <path d="M101 56 Q99 51 96 52" fill="none" stroke="#1e1b4b" stroke-width="1.7" stroke-linecap="round" />
          <path d="M102 58 L100 56" stroke="#1e1b4b" stroke-width="1.5" stroke-linecap="round" />
        </g>

        <g class="b-eyes-happy" opacity="0">
          <path d="M59 60 Q66 53 73 60" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round" />
          <path d="M87 60 Q94 53 101 60" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round" />
        </g>
        <g class="b-eyes-sleep" opacity="0">
          <path d="M59 59 Q66 64 73 59" fill="none" stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round" />
          <path d="M58 60 L56 62" stroke="#1e1b4b" stroke-width="1.4" stroke-linecap="round" />
          <path d="M87 59 Q94 64 101 59" fill="none" stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round" />
          <path d="M102 60 L104 62" stroke="#1e1b4b" stroke-width="1.4" stroke-linecap="round" />
        </g>

        <!-- Glasses (either from study milestone OR chosen accessory) -->
        <g class="b-glasses" opacity="${acc === "glasses" ? 1 : 0}">
          <circle cx="66" cy="59" r="9" fill="none" stroke="#a855f7" stroke-width="1.8" />
          <circle cx="94" cy="59" r="9" fill="none" stroke="#a855f7" stroke-width="1.8" />
          <line x1="75" y1="59" x2="85" y2="59" stroke="#a855f7" stroke-width="1.8" />
        </g>

        <!-- Muzzle & Nose -->
        <ellipse cx="75.5" cy="70" rx="5.5" ry="4" fill="${fur.main}" opacity="0.88" />
        <ellipse cx="84.5" cy="70" rx="5.5" ry="4" fill="${fur.main}" opacity="0.88" />
        <path d="M76 64 Q80 62 84 64 Q82 68.5 80 68.5 Q78 68.5 76 64 Z" fill="#f472b6" stroke="#db2777" stroke-width="0.8" />
        <circle cx="78.8" cy="64.8" r="1.1" fill="#ffffff" opacity="0.85" />
        <path d="M75 72 Q78 75.5 80 70.5 Q82 75.5 85 72" fill="none" stroke="#6b21a8" stroke-width="1.8" stroke-linecap="round" />

        <line x1="40" y1="64" x2="54" y2="66" stroke="#d8b4fe" stroke-width="1.3" stroke-linecap="round" />
        <line x1="39" y1="70" x2="54" y2="69" stroke="#d8b4fe" stroke-width="1.3" stroke-linecap="round" />
        <line x1="120" y1="64" x2="106" y2="66" stroke="#d8b4fe" stroke-width="1.3" stroke-linecap="round" />
        <line x1="121" y1="70" x2="106" y2="69" stroke="#d8b4fe" stroke-width="1.3" stroke-linecap="round" />

        <!-- Paws -->
        <ellipse cx="55" cy="99" rx="7" ry="5" fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="1.6" />
        <ellipse cx="105" cy="99" rx="7" ry="5" fill="url(#furH_${uid})" stroke="${fur.shade}" stroke-width="1.6" />

        <!-- Held Accessories: Starry Wand or Heart Purse -->
        ${acc === "wand" ? `
          <g transform="translate(110, 74) rotate(22)">
            <line x1="0" y1="0" x2="0" y2="30" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" />
            <polygon points="0,-10 3,-3 10,-3 4.5,1.5 6.5,8 0,4 -6.5,8 -4.5,1.5 -10,-3 -3,-3" fill="#fde047" stroke="#d97706" stroke-width="1.2" />
          </g>
        ` : ""}
        ${acc === "purse" ? `
          <g transform="translate(107, 98)">
            <path d="M-4 0 Q2 -9 8 0" fill="none" stroke="#be185d" stroke-width="2" />
            <path d="M-7 1 C-7 -3, 2 -1, 2 3 C2 -1, 11 -3, 11 1 C11 8, 2 14, 2 14 C2 14, -7 8, -7 1 Z" fill="#f472b6" stroke="#be185d" stroke-width="1.4" />
          </g>
        ` : ""}
      </svg>
    `;
  }

  function refreshMamaSprite() {
    if (!spriteEl) return;
    spriteEl.innerHTML = renderBunnySVG(state.outfit, 122, 134, "mama");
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

    const shoeChoices = (window.PROB_DATA && window.PROB_DATA.wardrobe.shoes) || [];
    const headChoices = ["tiara", "rosecrown", "coquette", "sakura", "starcrown", "sleepbow"];

    unlockedList.forEach((item, idx) => {
      if (state.babies.some((b) => b.id === item.id)) return;
      const el = document.createElement("div");
      el.className = "baby-bunny is-celebrating happy-eyes";
      if (state.sleeping) el.classList.add("is-sleeping");
      el.title = `Princess ${item.baby.name} (${item.baby.frockName}) — Click to pet!`;

      const babyCfg = {
        fur: { main: item.baby.furMain, mid: item.baby.furMain, shade: item.baby.furShade, ear: "#f9a8d4" },
        gown: item.baby,
        shoe: shoeChoices[idx % shoeChoices.length] || { color: item.baby.shoeColor, accent: "#fff", sole: item.baby.bow, style: "bow" },
        headpiece: headChoices[idx % headChoices.length],
        accessory: idx % 2 === 0 ? "pearls" : "wings"
      };

      el.innerHTML = `<div class="bunny-sprite">${renderBunnySVG(babyCfg, 82, 90, item.id)}</div><div class="baby-name-tag">👑 ${item.baby.name}</div>`;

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

    state.babies.forEach((b, idx) => {
      if (!state.sleeping) {
        if (state.mode === "follow" || state.mode === "corner") {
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

  setTimeout(() => say("Open 🏰 Bunny Palace to play in rooms & pick shoes/gowns! 👑", 4000), 650);
  requestAnimationFrame(tick);
})();
