// Mama Mochi & Pookie Baby Bunnies Squad Controller
(function () {
  const bunnyEl = document.getElementById("roaming-bunny");
  const bubbleEl = document.getElementById("bunny-bubble");
  const babiesLayer = document.getElementById("baby-bunnies-layer");
  if (!bunnyEl) return;

  const QUOTES = [
    "P(You passing SEE) = 1.0! 🎓",
    "Complete 1 Tutorial = 1 Pookie Baby Bunny! 🎀",
    "Show Formula → Substitution → Result! ✨",
    "Don't forget ∫ f(x)dx = 1! 📐",
    "Chebyshev loves σ²/k²! 💙",
    "Geometric = First success on k-th trial! 🎯",
    "Bayes flips P(A|B) → P(B|A)! 🔄",
    "Feed us 🍓 or 🥕 when you study! 💕",
    "Attempt all 5 questions on Dec 8! 💪",
    "Cov(X,Y) = E[XY] − E[X]E[Y]! 🧠"
  ];

  const state = {
    mode: "roam", // 'roam' | 'follow' | 'corner'
    x: 60,
    y: Math.max(120, window.innerHeight - 135),
    targetX: Math.min(window.innerWidth - 135, 320),
    targetY: Math.max(120, window.innerHeight - 135),
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight - 135,
    hopping: false,
    pauseUntil: performance.now() + 900,
    bubbleTimer: null,
    celebrateTimer: null,
    lastFrame: performance.now(),
    babies: [] // { id, name, el, x, y, targetX, targetY, pauseUntil, hopping, frock }
  };

  function clampPosition(x, y, sizeW = 115, sizeH = 128) {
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
      tx = 24 + Math.random() * Math.max(80, w - 160);
      ty = h - 135 - Math.random() * 45;
    } else if (zone < 0.8) {
      tx = Math.random() < 0.5 ? 18 + Math.random() * 55 : Math.max(20, w - 145 - Math.random() * 50);
      ty = 130 + Math.random() * Math.max(100, h - 270);
    } else {
      tx = 50 + Math.random() * Math.max(100, w - 200);
      ty = 160 + Math.random() * Math.max(100, h - 300);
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
    spawnPop(state.x + 48, state.y + 8, "💖");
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
    bunnyEl.querySelectorAll(".frock-dress").forEach((el) => el.setAttribute("fill", theme.dress));
    bunnyEl.querySelectorAll(".frock-trim").forEach((el) => el.setAttribute("fill", theme.trim));
    bunnyEl.querySelectorAll(".frock-bow").forEach((el) => el.setAttribute("fill", theme.bow));
    bunnyEl.querySelectorAll(".frock-bow-stroke").forEach((el) => el.setAttribute("stroke", theme.bow));
    bunnyEl.querySelectorAll(".frock-dots").forEach((el) => el.setAttribute("fill", theme.dots));
  }

  function createBabySvg(baby) {
    return `
      <div class="bunny-sprite">
        <svg class="bunny-svg" viewBox="0 0 130 140" width="66" height="72">
          <ellipse cx="65" cy="128" rx="28" ry="6" fill="rgba(236,72,153,0.16)" />
          <circle class="b-tail" cx="32" cy="103" r="9" fill="#ffffff" stroke="#e2d9f3" stroke-width="2" />
          <ellipse cx="52" cy="121" rx="10" ry="5.5" fill="#fff8fb" stroke="#d8c8ec" stroke-width="2" />
          <ellipse cx="77" cy="121" rx="10" ry="5.5" fill="#ffffff" stroke="#d8c8ec" stroke-width="2" />
          <ellipse cx="64" cy="84" rx="21" ry="17" fill="#ffffff" stroke="#d8c8ec" stroke-width="2" />

          <!-- Baby Pookie Frock -->
          <path d="M36 112 Q43 119 50 112 Q57 119 64 112 Q71 119 78 112 Q85 119 92 112 L87 104 L41 104 Z" fill="${baby.trim}" stroke="${baby.bow}" stroke-width="1.3" />
          <path d="M47 76 Q64 79 81 76 L93 111 Q64 117 35 111 Z" fill="${baby.dress}" stroke="${baby.bow}" stroke-width="2" stroke-linejoin="round" />
          <path d="M49 74 Q56 83 64 76 Q72 83 79 74 Z" fill="${baby.trim}" stroke="${baby.bow}" stroke-width="1.2" />
          <circle cx="52" cy="96" r="2.7" fill="${baby.dots}" />
          <circle cx="64" cy="103" r="2.8" fill="${baby.dots}" />
          <circle cx="76" cy="95" r="2.7" fill="${baby.dots}" />
          <path d="M45 84 Q64 88 83 84" fill="none" stroke="${baby.bow}" stroke-width="3.2" stroke-linecap="round" />
          <polygon points="64,85 56,80 56,90" fill="${baby.bow}" />
          <polygon points="64,85 72,80 72,90" fill="${baby.bow}" />
          <circle cx="64" cy="85" r="2.5" fill="#fff" />

          <!-- Cute Floppy Baby Ears + Bow -->
          <g class="b-ear-left">
            <ellipse cx="50" cy="33" rx="9" ry="20" transform="rotate(-12 50 33)" fill="#ffffff" stroke="#d8c8ec" stroke-width="2.4" />
            <ellipse cx="50" cy="35" rx="4.5" ry="12" transform="rotate(-12 50 35)" fill="#fbcfe8" />
          </g>
          <g class="b-ear-right">
            <ellipse cx="78" cy="32" rx="9" ry="20" transform="rotate(12 78 32)" fill="#ffffff" stroke="#d8c8ec" stroke-width="2.4" />
            <ellipse cx="78" cy="34" rx="4.5" ry="12" transform="rotate(12 78 34)" fill="#fbcfe8" />
            <g transform="translate(83, 40) rotate(16)">
              <polygon points="0,0 -8,-5 -8,5" fill="${baby.bow}" />
              <polygon points="0,0 8,-5 8,5" fill="${baby.bow}" />
              <circle cx="0" cy="0" r="2.4" fill="#fff" />
            </g>
          </g>

          <ellipse cx="64" cy="58" rx="25" ry="21" fill="#ffffff" stroke="#d8c8ec" stroke-width="2.4" />
          <ellipse cx="47" cy="63" rx="5.5" ry="3.5" fill="#fda4af" opacity="0.8" />
          <ellipse cx="81" cy="63" rx="5.5" ry="3.5" fill="#fda4af" opacity="0.8" />

          <g class="b-eyes-open">
            <circle cx="54" cy="56" r="4.4" fill="#1e1b4b" />
            <circle cx="55.6" cy="54.2" r="1.6" fill="#ffffff" />
            <circle cx="74" cy="56" r="4.4" fill="#1e1b4b" />
            <circle cx="75.6" cy="54.2" r="1.6" fill="#ffffff" />
          </g>
          <g class="b-eyes-happy" opacity="0">
            <path d="M49 57 Q54 51 59 57" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round" />
            <path d="M69 57 Q74 51 79 57" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round" />
          </g>

          <ellipse cx="64" cy="61" rx="2.8" ry="2" fill="#f472b6" />
          <path d="M60 65 Q64 68 64 63.5 Q64 68 68 65" fill="none" stroke="#4c1d95" stroke-width="1.8" stroke-linecap="round" />
          <ellipse cx="45" cy="87" rx="5.5" ry="4.2" fill="#ffffff" stroke="#d8c8ec" stroke-width="2" />
          <ellipse cx="83" cy="87" rx="5.5" ry="4.2" fill="#ffffff" stroke="#d8c8ec" stroke-width="2" />
        </svg>
      </div>
      <div class="baby-name-tag">🎀 ${baby.name}</div>
    `;
  }

  function syncBabies(unlockedList) {
    if (!babiesLayer) return;
    const wantedIds = new Set(unlockedList.map((u) => u.id));

    // Remove babies no longer unlocked (e.g. unchecked)
    state.babies = state.babies.filter((b) => {
      if (!wantedIds.has(b.id)) {
        b.el.remove();
        return false;
      }
      return true;
    });

    // Add newly unlocked babies near Mama Mochi
    for (const item of unlockedList) {
      if (state.babies.some((b) => b.id === item.id)) continue;
      const el = document.createElement("div");
      el.className = "baby-bunny is-celebrating happy-eyes";
      el.title = `${item.baby.name} (${item.baby.frockName}) — Click to pet!`;
      el.innerHTML = createBabySvg(item.baby);

      const offset = (state.babies.length % 2 === 0 ? -1 : 1) * (45 + state.babies.length * 14);
      const pos = clampPosition(state.x + offset, state.y + 26, 75, 85);
      el.style.left = `${pos.x}px`;
      el.style.top = `${pos.y}px`;

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        el.classList.add("is-celebrating", "happy-eyes");
        setTimeout(() => el.classList.remove("is-celebrating", "happy-eyes"), 850);
        spawnPop(e.clientX, e.clientY - 10, "🎀💕");
        say(`${item.baby.name} loves her ${item.baby.frockName}! 💕`, 2600);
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
    const fly = document.createElement("div");
    fly.className = "flying-snack";
    fly.textContent = snack.emoji;
    fly.style.left = `${originX}px`;
    fly.style.top = `${originY}px`;
    document.body.appendChild(fly);

    const destX = state.x + 40;
    const destY = state.y + 38;
    requestAnimationFrame(() => {
      fly.style.left = `${destX}px`;
      fly.style.top = `${destY}px`;
      fly.style.transform = "scale(1.35) rotate(20deg)";
    });

    setTimeout(() => {
      fly.remove();
      celebrate(`${snack.emoji} ${snack.mood}`);
      spawnPop(destX, destY - 12, `${snack.emoji}💕`);
      // Babies also hop closer for a bite!
      state.babies.forEach((b, idx) => {
        const p = clampPosition(state.x + (idx % 2 === 0 ? -55 : 75), state.y + 30, 75, 85);
        b.targetX = p.x;
        b.targetY = p.y;
        b.pauseUntil = performance.now();
      });
    }, 520);
  }

  function setMode(mode) {
    state.mode = mode;
    if (mode === "corner") {
      const c = clampPosition(window.innerWidth - 135, window.innerHeight - 135);
      state.targetX = c.x;
      state.targetY = c.y;
      say("Squad chilling in the cozy corner! 🛋️", 2400);
    } else if (mode === "follow") {
      say("Follow mode! Babies in tow! ✨", 2400);
    } else {
      pickNextRoamTarget();
      say("Pookie squad exploring! Hop hop! 🌿", 2400);
    }
  }

  function updateLevelVisuals(pct) {
    bunnyEl.classList.toggle("has-glasses", pct >= 25);
    bunnyEl.classList.toggle("has-cape", pct >= 75);
    bunnyEl.classList.toggle("has-gradcap", pct >= 100);
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - state.lastFrame) / 1000);
    state.lastFrame = now;

    if (state.mode === "follow") {
      const c = clampPosition(state.mouseX - 50, state.mouseY - 58);
      state.targetX = c.x;
      state.targetY = c.y;
    } else if (state.mode === "corner") {
      const c = clampPosition(window.innerWidth - 135, window.innerHeight - 135);
      state.targetX = c.x;
      state.targetY = c.y;
    }

    // Move Mama Mochi
    const dx = state.targetX - state.x;
    const dy = state.targetY - state.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 6 && now >= state.pauseUntil) {
      const speed = state.mode === "follow" ? 210 : 128;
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
        state.pauseUntil = now + 1500 + Math.random() * 2300;
        setTimeout(() => {
          if (state.mode === "roam") pickNextRoamTarget();
        }, 1200 + Math.random() * 1400);
        if (Math.random() < 0.25) say(QUOTES[Math.floor(Math.random() * QUOTES.length)], 3000);
      }
    }

    const cm = clampPosition(state.x, state.y);
    state.x = cm.x;
    state.y = cm.y;
    bunnyEl.style.left = `${state.x}px`;
    bunnyEl.style.top = `${state.y}px`;

    // Move Baby Bunnies in cute playful arcs / follow formation
    state.babies.forEach((b, idx) => {
      if (state.mode === "follow" || state.mode === "corner") {
        const spacing = 46 + idx * 36;
        const side = bunnyEl.classList.contains("facing-left") ? 1 : -1;
        const rowY = state.y + 32 + (idx % 2 === 0 ? 4 : -6);
        const c = clampPosition(state.x + side * spacing, rowY, 75, 85);
        b.targetX = c.x;
        b.targetY = c.y;
      } else if (now >= b.pauseUntil && Math.hypot(b.targetX - b.x, b.targetY - b.y) <= 6) {
        b.pauseUntil = now + 1200 + Math.random() * 2400;
        // Roam playfully near Mama Mochi or around the meadow
        const nearMama = Math.random() < 0.65;
        const tx = nearMama
          ? state.x + (Math.random() - 0.5) * 260
          : 25 + Math.random() * Math.max(80, window.innerWidth - 110);
        const ty = nearMama
          ? state.y + (Math.random() - 0.5) * 110
          : window.innerHeight - 105 - Math.random() * 65;
        const c = clampPosition(tx, ty, 75, 85);
        b.targetX = c.x;
        b.targetY = c.y;
      }

      const bdx = b.targetX - b.x;
      const bdy = b.targetY - b.y;
      const bdist = Math.hypot(bdx, bdy);
      if (bdist > 5 && (state.mode !== "roam" || now >= b.pauseUntil)) {
        const bspeed = state.mode === "follow" ? 195 : 105;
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

      const cb = clampPosition(b.x, b.y, 75, 85);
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
    celebrate(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  });

  bunnyEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      celebrate(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    }
  });

  window.BunnyCompanion = {
    setMode,
    celebrate,
    say,
    setFrockTheme,
    syncBabies,
    feedSnack,
    updateLevelVisuals,
    getRandomQuote: () => QUOTES[Math.floor(Math.random() * QUOTES.length)]
  };

  setTimeout(() => say("Finish 1 Tutorial to unlock a Pookie Baby Bunny! 🎀", 3800), 650);
  requestAnimationFrame(tick);
})();
