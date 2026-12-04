// Realistic Cute Princess Bunny Mochi & Royal Baby Squad Controller
(function () {
  const bunnyEl = document.getElementById("roaming-bunny");
  const bubbleEl = document.getElementById("bunny-bubble");
  const babiesLayer = document.getElementById("baby-bunnies-layer");
  if (!bunnyEl) return;

  const QUOTES = [
    "P(You passing SEE) = 1.0! 👑",
    "Complete 1 Tutorial = 1 Princess Baby! 🎀",
    "Show Formula → Substitution → Result! ✨",
    "Don't forget ∫ f(x)dx = 1! 📐",
    "Chebyshev loves σ²/k²! 💙",
    "Geometric = First success on k-th trial! 🎯",
    "Bayes flips P(A|B) → P(B|A)! 🔄",
    "Feed us snacks or give us a bubble bath! 🫧",
    "Attempt all 5 questions on Dec 8! 💪",
    "Cov(X,Y) = E[XY] − E[X]E[Y]! 🧠"
  ];

  const state = {
    mode: "roam", // 'roam' | 'follow' | 'corner'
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
    babies: []
  };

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

  function setFrockTheme(theme) {
    if (!theme) return;
    bunnyEl.querySelectorAll(".gown-stop-top").forEach((el) => el.setAttribute("stop-color", theme.tulle));
    bunnyEl.querySelectorAll(".gown-stop-mid").forEach((el) => el.setAttribute("stop-color", theme.dress));
    bunnyEl.querySelectorAll(".gown-stop-bot").forEach((el) => el.setAttribute("stop-color", theme.dressDark));
    bunnyEl.querySelectorAll(".frock-dress").forEach((el) => el.setAttribute("fill", theme.dress));
    bunnyEl.querySelectorAll(".frock-tulle").forEach((el) => el.setAttribute("fill", theme.tulle));
    bunnyEl.querySelectorAll(".frock-trim").forEach((el) => el.setAttribute("fill", theme.trim));
    bunnyEl.querySelectorAll(".frock-trim-stroke").forEach((el) => el.setAttribute("stroke", theme.trim));
    bunnyEl.querySelectorAll(".frock-bow").forEach((el) => el.setAttribute("fill", theme.bow));
    bunnyEl.querySelectorAll(".frock-bow-stroke").forEach((el) => el.setAttribute("stroke", theme.bow));
    bunnyEl.querySelectorAll(".frock-gem").forEach((el) => el.setAttribute("fill", theme.gem));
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
      celebrate("Good morning! Refreshed & ready to study! ☀️👑");
    }
  }

  function doWashroom(isBath = false) {
    if (state.sleeping) setSleeping(false);
    bunnyEl.classList.add("is-washroom", "happy-eyes");
    clearTimeout(state.washroomTimer);
    say(isBath ? "Splish splash! Princess bubble bath! 🫧👑" : "Washroom break done! Squeaky clean paws! 🚽✨", 3400);
    spawnPop(state.x + 56, state.y + 10, "🫧✨");
    state.washroomTimer = setTimeout(() => {
      bunnyEl.classList.remove("is-washroom", "happy-eyes");
    }, 3400);
  }

  function createBabySvg(id, baby) {
    const gradId = `babyGown_${id}`;
    return `
      <div class="bunny-sprite">
        <svg class="bunny-svg" viewBox="0 0 160 175" width="78" height="86">
          <defs>
            <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${baby.tulle}" />
              <stop offset="55%" stop-color="${baby.dress}" />
              <stop offset="100%" stop-color="${baby.dressDark}" />
            </linearGradient>
          </defs>

          <g class="b-sleep-bed" opacity="0">
            <ellipse cx="80" cy="148" rx="60" ry="17" fill="#fbcfe8" stroke="#f472b6" stroke-width="2.4" />
            <ellipse cx="80" cy="143" rx="50" ry="12" fill="#fff1f2" />
          </g>

          <ellipse cx="80" cy="156" rx="38" ry="8" fill="rgba(190,24,93,0.14)" />
          <circle class="b-tail" cx="35" cy="124" r="11" fill="url(#furBodyGrad)" stroke="#dfc9e6" stroke-width="1.8" />
          <ellipse cx="62" cy="148" rx="12" ry="6.5" fill="url(#furBodyGrad)" stroke="#d8c4e0" stroke-width="1.8" />
          <ellipse cx="98" cy="148" rx="12" ry="6.5" fill="url(#furBodyGrad)" stroke="#d8c4e0" stroke-width="1.8" />

          <!-- Baby Princess Ballgown -->
          <path d="M48 94 Q80 86 112 94 L132 142 Q80 156 28 142 Z" fill="${baby.tulle}" stroke="${baby.bow}" stroke-width="1.5" opacity="0.94" />
          <path d="M27 140 Q36 149 45 141 Q54 150 63 142 Q72 151 80 142 Q88 151 97 142 Q106 150 115 141 Q124 149 133 140 L127 132 L33 132 Z" fill="${baby.trim}" stroke="${baby.tulle}" stroke-width="1.4" />
          <path d="M56 91 Q80 96 104 91 L126 136 Q80 148 34 136 Z" fill="url(#${gradId})" stroke="${baby.bow}" stroke-width="1.8" stroke-linejoin="round" />
          <path d="M56 93 Q68 118 80 107 Q92 118 104 93" fill="#ffffff" opacity="0.28" />
          <polygon points="56,120 58,124 62,124 59,127 60,131 56,128 52,131 53,127 50,124 54,124" fill="${baby.gem}" />
          <polygon points="104,120 106,124 110,124 107,127 108,131 104,128 100,131 101,127 98,124 102,124" fill="${baby.gem}" />
          <ellipse cx="48" cy="87" rx="11" ry="9" fill="${baby.tulle}" stroke="${baby.bow}" stroke-width="1.6" />
          <ellipse cx="112" cy="87" rx="11" ry="9" fill="${baby.tulle}" stroke="${baby.bow}" stroke-width="1.6" />
          <path d="M57 82 Q80 88 103 82 L104 95 Q80 99 56 95 Z" fill="${baby.dress}" stroke="${baby.bow}" stroke-width="1.6" />
          <path d="M55 94 Q80 100 105 94" fill="none" stroke="${baby.bow}" stroke-width="4" stroke-linecap="round" />
          <polygon points="80,96 68,89 68,103" fill="${baby.bow}" />
          <polygon points="80,96 92,89 92,103" fill="${baby.bow}" />
          <circle cx="80" cy="96" r="3.4" fill="${baby.gem}" />

          <!-- Ears + Bow -->
          <g class="b-ear-left">
            <path d="M62 48 C50 20, 52 8, 62 9 C71 10, 74 28, 71 48 Z" fill="url(#furHeadGrad)" stroke="#d8c4e0" stroke-width="2" />
            <path d="M62 44 C56 24, 57 14, 62 14 C67 15, 68 26, 67 44 Z" fill="url(#earInnerGrad)" />
          </g>
          <g class="b-ear-right">
            <path d="M98 48 C110 20, 108 8, 98 9 C89 10, 86 28, 89 48 Z" fill="url(#furHeadGrad)" stroke="#d8c4e0" stroke-width="2" />
            <path d="M98 44 C104 24, 103 14, 98 14 C93 15, 92 26, 93 44 Z" fill="url(#earInnerGrad)" />
            <g transform="translate(103, 37) rotate(18)">
              <polygon points="0,0 -9,-5.5 -9,5.5" fill="${baby.bow}" />
              <polygon points="0,0 9,-5.5 9,5.5" fill="${baby.bow}" />
              <circle cx="0" cy="0" r="2.8" fill="#fff" />
            </g>
          </g>

          <!-- Realistic Baby Head & Mini Tiara -->
          <path d="M46 61 C44 43, 60 35, 80 35 C100 35, 116 43, 114 61 C116 74, 104 84, 80 84 C56 84, 44 74, 46 61 Z"
                fill="url(#furHeadGrad)" stroke="#d8c4e0" stroke-width="2" />
          <path d="M66 38 L70 28 L75 34 L80 24 L85 34 L90 28 L94 38 Z" fill="url(#goldTiaraGrad)" stroke="#b45309" stroke-width="1.3" stroke-linejoin="round" />
          <circle cx="80" cy="32" r="2.5" fill="${baby.gem}" />

          <ellipse cx="56" cy="68" rx="9" ry="5.5" fill="url(#blushGrad)" />
          <ellipse cx="104" cy="68" rx="9" ry="5.5" fill="url(#blushGrad)" />

          <g class="b-eyes-open">
            <ellipse cx="66" cy="59" rx="6.5" ry="7.4" fill="url(#irisGrad)" />
            <circle cx="64" cy="56" r="2.5" fill="#ffffff" />
            <circle cx="68.5" cy="61.5" r="1.2" fill="#ffffff" />
            <ellipse cx="94" cy="59" rx="6.5" ry="7.4" fill="url(#irisGrad)" />
            <circle cx="92" cy="56" r="2.5" fill="#ffffff" />
            <circle cx="96.5" cy="61.5" r="1.2" fill="#ffffff" />
          </g>
          <g class="b-eyes-happy" opacity="0">
            <path d="M59 60 Q66 53 73 60" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round" />
            <path d="M87 60 Q94 53 101 60" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round" />
          </g>
          <g class="b-eyes-sleep" opacity="0">
            <path d="M59 59 Q66 64 73 59" fill="none" stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round" />
            <path d="M87 59 Q94 64 101 59" fill="none" stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round" />
          </g>

          <path d="M76 64 Q80 62 84 64 Q82 68.5 80 68.5 Q78 68.5 76 64 Z" fill="#f472b6" />
          <path d="M75 72 Q78 75.5 80 70.5 Q82 75.5 85 72" fill="none" stroke="#6b21a8" stroke-width="1.8" stroke-linecap="round" />
          <ellipse cx="55" cy="99" rx="6.5" ry="4.5" fill="url(#furHeadGrad)" stroke="#d8c4e0" stroke-width="1.5" />
          <ellipse cx="105" cy="99" rx="6.5" ry="4.5" fill="url(#furHeadGrad)" stroke="#d8c4e0" stroke-width="1.5" />
        </svg>
      </div>
      <div class="baby-name-tag">👑 ${baby.name}</div>
    `;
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

    for (const item of unlockedList) {
      if (state.babies.some((b) => b.id === item.id)) continue;
      const el = document.createElement("div");
      el.className = "baby-bunny is-celebrating happy-eyes";
      if (state.sleeping) el.classList.add("is-sleeping");
      el.title = `Princess ${item.baby.name} (${item.baby.frockName}) — Click to pet!`;
      el.innerHTML = createBabySvg(item.id, item.baby);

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
        el,
        x: pos.x,
        y: pos.y,
        targetX: pos.x,
        targetY: pos.y,
        pauseUntil: performance.now() + 500,
        hopping: false
      });
    }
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
          if (Math.random() < 0.24) say(QUOTES[Math.floor(Math.random() * QUOTES.length)], 3000);
        }
      }
    }

    const cm = clampPosition(state.x, state.y);
    state.x = cm.x;
    state.y = cm.y;
    bunnyEl.style.left = `${state.x}px`;
    bunnyEl.style.top = `${state.y}px`;

    // Move Princess Baby Bunnies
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

  window.BunnyCompanion = {
    setMode,
    celebrate,
    say,
    setFrockTheme,
    syncBabies,
    feedSnack,
    setSleeping,
    doWashroom,
    isSleeping: () => state.sleeping,
    updateLevelVisuals,
    getRandomQuote: () => QUOTES[Math.floor(Math.random() * QUOTES.length)]
  };

  setTimeout(() => say("Welcome! Care for Mochi & finish 1 Tutorial for a Princess Baby! 👑", 4000), 650);
  requestAnimationFrame(tick);
})();
