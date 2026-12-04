// Mochi the Cute Roaming Study Bunny Controller
(function () {
  const bunnyEl = document.getElementById("roaming-bunny");
  const bubbleEl = document.getElementById("bunny-bubble");
  if (!bunnyEl) return;

  const QUOTES = [
    "P(You passing SEE) = 1.0! 🎓",
    "Show Formula → Substitution → Result! ✨",
    "Hop by hop, 100% done! 🥕",
    "Don't forget ∫ f(x)dx = 1! 📐",
    "Chebyshev loves σ²/k²! 💙",
    "Geometric = First success on k-th trial! 🎯",
    "Bayes flips P(A|B) → P(B|A)! 🔄",
    "Poisson approx: λ = np! 🌟",
    "Attempt all 5 questions on Dec 8! 💪",
    "Cov(X,Y) = E[XY] − E[X]E[Y]! 🧠"
  ];

  const state = {
    mode: "roam", // 'roam' | 'follow' | 'corner'
    x: 60,
    y: Math.max(120, window.innerHeight - 130),
    targetX: Math.min(window.innerWidth - 130, 320),
    targetY: Math.max(120, window.innerHeight - 130),
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight - 130,
    hopping: false,
    pauseUntil: performance.now() + 900,
    bubbleTimer: null,
    celebrateTimer: null,
    lastFrame: performance.now()
  };

  function clampPosition(x, y) {
    const padX = 18;
    const maxX = Math.max(padX, window.innerWidth - 115);
    const minY = 90;
    const maxY = Math.max(minY, window.innerHeight - 118);
    return {
      x: Math.min(Math.max(x, padX), maxX),
      y: Math.min(Math.max(y, minY), maxY)
    };
  }

  function pickNextRoamTarget() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Roam mostly around the lower half & edges so Mochi feels lively all around the page without blocking text
    const zone = Math.random();
    let tx, ty;
    if (zone < 0.55) {
      // Bottom meadow stroll
      tx = 24 + Math.random() * Math.max(80, w - 150);
      ty = h - 125 - Math.random() * 45;
    } else if (zone < 0.8) {
      // Side margins roam (left or right side)
      tx = Math.random() < 0.5 ? 20 + Math.random() * 60 : Math.max(20, w - 140 - Math.random() * 50);
      ty = 130 + Math.random() * Math.max(100, h - 260);
    } else {
      // Occasional middle hop
      tx = 50 + Math.random() * Math.max(100, w - 190);
      ty = 160 + Math.random() * Math.max(100, h - 290);
    }
    const clamped = clampPosition(tx, ty);
    state.targetX = clamped.x;
    state.targetY = clamped.y;
  }

  function say(text, duration = 3000) {
    if (!bubbleEl) return;
    bubbleEl.textContent = text;
    bubbleEl.hidden = false;
    // Re-trigger pop animation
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
    if (msg) say(msg, 3200);
    spawnHeartPop(state.x + 48, state.y + 10, "💖");
  }

  function spawnHeartPop(x, y, symbol = "🥕") {
    const el = document.createElement("div");
    el.className = "floating-pop";
    el.textContent = symbol;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function setMode(mode) {
    state.mode = mode;
    if (mode === "corner") {
      const c = clampPosition(window.innerWidth - 125, window.innerHeight - 125);
      state.targetX = c.x;
      state.targetY = c.y;
      say("Chilling in the cozy corner! 🛋️", 2400);
    } else if (mode === "follow") {
      say("Yay! Follow mode on! ✨", 2400);
    } else {
      pickNextRoamTarget();
      say("Off to explore! Hop hop! 🌿", 2400);
    }
  }

  function updateLevelVisuals(pct) {
    bunnyEl.classList.toggle("has-glasses", pct >= 25);
    bunnyEl.classList.toggle("has-cape", pct >= 75);
    bunnyEl.classList.toggle("has-gradcap", pct >= 100);
  }

  function hopTo(x, y, msg) {
    const c = clampPosition(x - 45, y - 55);
    state.targetX = c.x;
    state.targetY = c.y;
    state.pauseUntil = performance.now();
    if (msg) say(msg, 2800);
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - state.lastFrame) / 1000);
    state.lastFrame = now;

    if (state.mode === "follow") {
      const c = clampPosition(state.mouseX - 48, state.mouseY - 52);
      state.targetX = c.x;
      state.targetY = c.y;
    } else if (state.mode === "corner") {
      const c = clampPosition(window.innerWidth - 125, window.innerHeight - 125);
      state.targetX = c.x;
      state.targetY = c.y;
    }

    const dx = state.targetX - state.x;
    const dy = state.targetY - state.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 6 && now >= state.pauseUntil) {
      const speed = state.mode === "follow" ? 210 : 125;
      const step = Math.min(dist, speed * dt);
      state.x += (dx / dist) * step;
      state.y += (dy / dist) * step;

      if (Math.abs(dx) > 2) {
        bunnyEl.classList.toggle("facing-left", dx < 0);
      }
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
        state.pauseUntil = now + 1500 + Math.random() * 2400;
        setTimeout(() => {
          if (state.mode === "roam") pickNextRoamTarget();
        }, 1200 + Math.random() * 1600);
        if (Math.random() < 0.28) {
          say(QUOTES[Math.floor(Math.random() * QUOTES.length)], 3200);
        }
      }
    }

    const clamped = clampPosition(state.x, state.y);
    state.x = clamped.x;
    state.y = clamped.y;

    bunnyEl.style.left = `${state.x}px`;
    bunnyEl.style.top = `${state.y}px`;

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
    const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    celebrate(quote);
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
    hopTo,
    spawnHeartPop,
    updateLevelVisuals,
    getRandomQuote: () => QUOTES[Math.floor(Math.random() * QUOTES.length)]
  };

  setTimeout(() => say("Hi! Click topics to help me hop! 🐰", 3600), 700);
  requestAnimationFrame(tick);
})();
