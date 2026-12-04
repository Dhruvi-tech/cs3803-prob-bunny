(function () {
  const STORAGE_KEY = "cs3803_pookie_bunny_v2";
  const DATA = window.PROB_DATA;

  let state = loadState();
  let activeTab = "tutorials";
  let activeRoom = "closet"; // 'kitchen' | 'washroom' | 'bedroom' | 'closet'
  let roomBathActive = false;
  let activeFilter = "all";
  let searchQuery = "";
  let displayedOverallPct = 0;
  let lastMilestone = 0;
  let knownUnlockedTutIds = new Set();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("cs3803_bunny_tracker_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          done: parsed.done || {},
          quizSolved: parsed.quizSolved || {},
          bonusCarrots: Number(parsed.bonusCarrots || 0),
          health: Number(parsed.health ?? 92),
          hunger: Number(parsed.hunger ?? 78),
          washroom: Number(parsed.washroom ?? 86),
          sleep: Number(parsed.sleep ?? 88),
          sleeping: Boolean(parsed.sleeping || false),
          frockIdx: Number(parsed.frockIdx || 0),
          outfit: parsed.outfit || {
            furId: "snow",
            gownId: "rose",
            shoeId: "glass",
            headpiece: "tiara",
            accessory: "pearls"
          },
          focusSessions: Number(parsed.focusSessions || 0)
        };
      }
    } catch (_) {}
    return {
      done: {},
      quizSolved: {},
      bonusCarrots: 0,
      health: 92,
      hunger: 78,
      washroom: 86,
      sleep: 88,
      sleeping: false,
      frockIdx: 0,
      outfit: {
        furId: "snow",
        gownId: "rose",
        shoeId: "glass",
        headpiece: "tiara",
        accessory: "pearls"
      },
      focusSessions: 0
    };
  }

  function getResolvedOutfit() {
    const w = DATA.wardrobe;
    return {
      fur: w.furColors.find((x) => x.id === state.outfit.furId) || w.furColors[0],
      gown: w.gowns.find((x) => x.id === state.outfit.gownId) || w.gowns[0],
      shoe: w.shoes.find((x) => x.id === state.outfit.shoeId) || w.shoes[0],
      headpiece: state.outfit.headpiece || "tiara",
      accessory: state.outfit.accessory || "pearls"
    };
  }

  function syncOutfitToBunny() {
    if (window.BunnyCompanion) {
      window.BunnyCompanion.applyOutfit(getResolvedOutfit());
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  // Confetti Particle System
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animRunning = false;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function launchConfetti(count = 65, originX = window.innerWidth / 2, originY = window.innerHeight * 0.35) {
    const colors = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#f472b6"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8.5;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 14,
        life: 1
      });
    }
    if (!animRunning) {
      animRunning = true;
      requestAnimationFrame(stepConfetti);
    }
  }

  function stepConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0.02);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.life -= 0.015;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }
    if (particles.length > 0) requestAnimationFrame(stepConfetti);
    else {
      animRunning = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // KaTeX Safe Renderer
  function renderMathIn(container) {
    const nodes = container.querySelectorAll("[data-latex]");
    nodes.forEach((node) => {
      const tex = node.getAttribute("data-latex");
      if (!tex) return;
      if (window.katex && typeof window.katex.render === "function") {
        try {
          window.katex.render(tex, node, {
            throwOnError: false,
            displayMode: node.hasAttribute("data-display")
          });
        } catch (_) {
          node.textContent = tex;
        }
      } else {
        node.textContent = tex;
      }
    });
  }

  function getUnlockedTutorials() {
    return DATA.tutorials.filter((tut) => tut.items.every((it) => state.done[it.id]));
  }

  function showBabyToast(tut) {
    const toast = document.getElementById("baby-toast");
    document.getElementById("baby-toast-title").textContent = `🎀 New Baby Bunny Born: ${tut.baby.name}!`;
    document.getElementById("baby-toast-sub").textContent = `${tut.num} 100% complete! ${tut.baby.name} joined in her ${tut.baby.frockName}!`;
    toast.hidden = false;
    setTimeout(() => {
      toast.hidden = true;
    }, 4600);
  }

  function getMetrics() {
    const tutItems = DATA.tutorials.flatMap((t) => t.items);
    const tutItemsDone = tutItems.filter((i) => state.done[i.id]).length;
    const unlockedTuts = getUnlockedTutorials();

    const planTopics = DATA.days.flatMap((d) => d.topics);
    const planDone = planTopics.filter((t) => state.done[t.id]).length;

    const syllabusTopics = DATA.modules.flatMap((m) => m.subtopics);
    const syllabusDone = syllabusTopics.filter((s) => state.done[s.id]).length;

    const filesTotal = DATA.filesChecklist.length;
    const filesDone = DATA.filesChecklist.filter((f) => state.done[f.id]).length;

    const totalItems = tutItems.length + planTopics.length + syllabusTopics.length + filesTotal;
    const totalDone = tutItemsDone + planDone + syllabusDone + filesDone;
    const overallPct = totalItems ? Math.round((totalDone / totalItems) * 100) : 0;

    return {
      tutCompletedCount: unlockedTuts.length,
      tutTotalCount: DATA.tutorials.length,
      tutPct: Math.round((unlockedTuts.length / DATA.tutorials.length) * 100),
      unlockedTuts,
      planDone,
      planTotal: planTopics.length,
      planPct: planTopics.length ? Math.round((planDone / planTopics.length) * 100) : 0,
      syllabusDone,
      syllabusTotal: syllabusTopics.length,
      syllabusPct: syllabusTopics.length ? Math.round((syllabusDone / syllabusTopics.length) * 100) : 0,
      filesDone,
      filesTotal,
      filesPct: filesTotal ? Math.round((filesDone / filesTotal) * 100) : 0,
      totalDone,
      totalItems,
      overallPct,
      treats: totalDone + state.bonusCarrots
    };
  }

  function getBunnyLevel(pct) {
    if (pct >= 100) return { emoji: "🎓", label: "Level 6: Graduated Pookie Queen!" };
    if (pct >= 75) return { emoji: "🦸‍♀️", label: "Level 5: Hero Cape Pookie" };
    if (pct >= 50) return { emoji: "🌟", label: "Level 4: Star Princess Mochi" };
    if (pct >= 25) return { emoji: "🤓", label: "Level 3: Smart Glasses Pookie" };
    if (pct >= 1) return { emoji: "🎀", label: "Level 2: Hopping Pookie Mochi" };
    return { emoji: "🐰", label: "Level 1: Pookie Mochi" };
  }

  function renderNursery(unlockedTuts) {
    const unlockedIds = new Set(unlockedTuts.map((t) => t.id));
    const row = document.getElementById("nursery-row");
    row.innerHTML = DATA.tutorials
      .map((tut) => {
        const isUnlocked = unlockedIds.has(tut.id);
        return `
          <div class="nursery-slot ${isUnlocked ? "unlocked" : "locked"}" title="${
          isUnlocked
            ? `${tut.baby.name} (${tut.baby.frockName}) — Unlocked!`
            : `Complete ${tut.num} to hatch ${tut.baby.name} (${tut.baby.frockName})`
        }">
            <span class="slot-icon">${isUnlocked ? "🐇🎀" : "🥚"}</span>
            <span>${isUnlocked ? tut.baby.name : tut.num.replace("Tutorial ", "Tut ")}</span>
            <span style="font-size:0.56rem;opacity:0.85;">${isUnlocked ? "Pookie!" : "Locked"}</span>
          </div>
        `;
      })
      .join("");
    document.getElementById("nursery-sub").textContent = `${unlockedTuts.length}/${DATA.tutorials.length} roaming`;
    document.getElementById("baby-counter-pill").textContent = `🍼 ${unlockedTuts.length} / ${DATA.tutorials.length} Baby Bunnies`;
  }

  function updateDashboard(triggerEffects = false) {
    const m = getMetrics();

    const pctEl = document.getElementById("overall-pct");
    const startPct = displayedOverallPct;
    const endPct = m.overallPct;
    const startTime = performance.now();
    function stepNum(now) {
      const p = Math.min(1, (now - startTime) / 500);
      const eased = 1 - Math.pow(1 - p, 3);
      pctEl.textContent = `${Math.round(startPct + (endPct - startPct) * eased)}%`;
      if (p < 1) requestAnimationFrame(stepNum);
      else displayedOverallPct = endPct;
    }
    requestAnimationFrame(stepNum);

    const circ = 364.42;
    document.getElementById("main-ring-circle").style.strokeDashoffset = `${circ - (circ * m.overallPct) / 100}`;
    document.getElementById("overall-fraction").textContent = `${m.totalDone} / ${m.totalItems} checkpoints`;

    document.getElementById("tut-stat").textContent = `${m.tutCompletedCount} / ${m.tutTotalCount}`;
    document.getElementById("tut-bar").style.width = `${m.tutPct}%`;

    document.getElementById("plan-stat").textContent = `${m.planDone} / ${m.planTotal}`;
    document.getElementById("plan-bar").style.width = `${m.planPct}%`;

    document.getElementById("syllabus-stat").textContent = `${m.syllabusDone} / ${m.syllabusTotal}`;
    document.getElementById("syllabus-bar").style.width = `${m.syllabusPct}%`;

    document.getElementById("pdfs-stat").textContent = `${m.filesDone} / ${m.filesTotal}`;
    document.getElementById("pdfs-bar").style.width = `${m.filesPct}%`;

    document.getElementById("meadow-fill").style.width = `${m.overallPct}%`;
    document.getElementById("track-runner").style.left = `${Math.min(97, Math.max(3, m.overallPct))}%`;
    document.getElementById("carrot-count").textContent = `🥕 ${m.treats} Treats • 👑 ${m.tutCompletedCount} Babies`;

    updateCareUI();

    const lvl = getBunnyLevel(m.overallPct);
    document.getElementById("bunny-level-emoji").textContent = lvl.emoji;
    document.getElementById("bunny-level-text").textContent = lvl.label;

    renderNursery(m.unlockedTuts);

    // Check newly unlocked baby bunnies!
    const currentUnlockedIds = new Set(m.unlockedTuts.map((t) => t.id));
    if (triggerEffects) {
      for (const tut of m.unlockedTuts) {
        if (!knownUnlockedTutIds.has(tut.id)) {
          showBabyToast(tut);
          launchConfetti(110);
          if (window.BunnyCompanion) {
            window.BunnyCompanion.celebrate(`🎀 Baby ${tut.baby.name} hatched in her ${tut.baby.frockName}!`);
          }
          break;
        }
      }
    }
    knownUnlockedTutIds = currentUnlockedIds;

    if (window.BunnyCompanion) {
      window.BunnyCompanion.updateLevelVisuals(m.overallPct);
      window.BunnyCompanion.syncBabies(m.unlockedTuts);
    }

    if (triggerEffects) {
      const milestones = [25, 50, 75, 100];
      for (const ms of milestones) {
        if (m.overallPct >= ms && lastMilestone < ms) {
          launchConfetti(ms === 100 ? 150 : 85);
          if (window.BunnyCompanion) {
            window.BunnyCompanion.celebrate(
              ms === 100 ? "100% DONE!! SEE EXAM READY! 🎓🏆" : `Woohoo! ${ms}% Complete! Keep hopping! 🌟`
            );
          }
          break;
        }
      }
    }
    lastMilestone = m.overallPct;
  }

  function spawnPopText(x, y, text) {
    const el = document.createElement("div");
    el.className = "floating-pop";
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = "#db2777";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function toggleItem(id, clickEvent, labelForBunny) {
    const becomingDone = !state.done[id];
    if (becomingDone) state.done[id] = true;
    else delete state.done[id];
    saveState();

    if (becomingDone && clickEvent) {
      const cx = clickEvent.clientX || window.innerWidth / 2;
      const cy = clickEvent.clientY || window.innerHeight / 2;
      spawnPopText(cx - 12, cy - 16, "+1 🥕");
      launchConfetti(18, cx, cy);
      if (window.BunnyCompanion) {
        window.BunnyCompanion.celebrate(labelForBunny ? `Yay! Finished "${labelForBunny.slice(0, 26)}..." 🎀` : undefined);
      }
    }

    updateDashboard(becomingDone);
    renderActiveTab(id);
  }

  function matchesFilter(item, isDone) {
    if (activeFilter === "todo" && isDone) return false;
    if (activeFilter === "done" && !isDone) return false;
    if (activeFilter === "highyield" && !item.highYield && !item.gap) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const hay = `${item.title || item.name || ""} ${item.notes || item.note || item.desc || ""} ${item.tag || ""} ${item.source || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  // Render Tabs
  function renderActiveTab(justCheckedId = null) {
    const container = document.getElementById("main-content");
    const filterBar = document.getElementById("filter-bar");
    filterBar.style.display = activeTab === "quiz" || activeTab === "palace" ? "none" : "flex";

    if (activeTab === "tutorials") renderTutorialsView(container, justCheckedId);
    else if (activeTab === "palace") renderPalaceView(container);
    else if (activeTab === "plan") renderPlanView(container, justCheckedId);
    else if (activeTab === "syllabus") renderSyllabusView(container, justCheckedId);
    else if (activeTab === "pdfs") renderPdfsView(container, justCheckedId);
    else if (activeTab === "formulas") renderFormulasView(container);
    else if (activeTab === "quiz") renderQuizView(container);

    renderMathIn(container);
  }

  function renderRoomBackdropSVG(room) {
    if (room === "kitchen") {
      return `<svg viewBox="0 0 600 380" preserveAspectRatio="none" width="100%" height="100%">
        <rect x="35" y="24" width="130" height="110" rx="65" fill="#bae6fd" stroke="#f59e0b" stroke-width="5" />
        <line x1="100" y1="24" x2="100" y2="134" stroke="#fff" stroke-width="3" />
        <line x1="35" y1="84" x2="165" y2="84" stroke="#fff" stroke-width="3" />
        <rect x="410" y="34" width="150" height="80" rx="14" fill="#fffbeb" stroke="#fbbf24" stroke-width="3" />
        <circle cx="445" cy="74" r="16" fill="#fda4af" /><circle cx="485" cy="74" r="16" fill="#a78bfa" /><circle cx="525" cy="74" r="16" fill="#34d399" />
        <ellipse cx="300" cy="318" rx="215" ry="38" fill="#ffffff" stroke="#f472b6" stroke-width="3" />
        <path d="M120 315 Q300 355 480 315" fill="none" stroke="#fbcfe8" stroke-width="6" stroke-dasharray="10 8" />
      </svg>`;
    }
    if (room === "washroom") {
      return `<svg viewBox="0 0 600 380" preserveAspectRatio="none" width="100%" height="100%">
        <ellipse cx="115" cy="110" rx="58" ry="74" fill="#e0f2fe" stroke="#f9a8d4" stroke-width="6" />
        <ellipse cx="115" cy="110" rx="46" ry="62" fill="#f0f9ff" opacity="0.8" />
        <rect x="430" y="160" width="115" height="65" rx="22" fill="#ffffff" stroke="#7dd3fc" stroke-width="4" />
        <circle cx="487" cy="148" r="18" fill="#fde047" stroke="#f59e0b" stroke-width="2" />
        <ellipse cx="300" cy="325" rx="200" ry="32" fill="#e0f2fe" opacity="0.7" />
      </svg>`;
    }
    if (room === "bedroom") {
      const night = state.sleeping;
      return `<svg viewBox="0 0 600 380" preserveAspectRatio="none" width="100%" height="100%">
        <rect x="235" y="18" width="130" height="115" rx="65" fill="${night ? "#0f172a" : "#dbeafe"}" stroke="#f9a8d4" stroke-width="5" />
        ${night ? `<circle cx="310" cy="60" r="18" fill="#fef08a" /><circle cx="270" cy="52" r="2.5" fill="#fff" /><circle cx="340" cy="84" r="2.5" fill="#fff" />` : `<circle cx="300" cy="64" r="20" fill="#fde047" />`}
        <!-- Canopy Bed Headboard & Curtains -->
        <path d="M135 280 L135 120 Q300 85 465 120 L465 280 Z" fill="${night ? "#4c1d95" : "#fbcfe8"}" opacity="0.55" />
        <rect x="145" y="230" width="310" height="90" rx="26" fill="#fff1f2" stroke="#f472b6" stroke-width="4" />
        <ellipse cx="220" cy="240" rx="46" ry="18" fill="#ffffff" stroke="#f9a8d4" stroke-width="2" />
        <ellipse cx="380" cy="240" rx="46" ry="18" fill="#ffffff" stroke="#f9a8d4" stroke-width="2" />
      </svg>`;
    }
    // Dressing Room / Closet
    return `<svg viewBox="0 0 600 380" preserveAspectRatio="none" width="100%" height="100%">
      <ellipse cx="300" cy="145" rx="95" ry="120" fill="#fff1f2" stroke="#fbbf24" stroke-width="7" />
      <ellipse cx="300" cy="145" rx="83" ry="108" fill="rgba(224,242,254,0.45)" />
      <rect x="30" y="65" width="110" height="170" rx="14" fill="#ffffff" stroke="#f9a8d4" stroke-width="3" />
      <line x1="42" y1="90" x2="128" y2="90" stroke="#fbbf24" stroke-width="4" />
      <path d="M60 95 L45 160 L75 160 Z" fill="#f472b6" /><path d="M98 95 L83 160 L113 160 Z" fill="#a78bfa" />
      <rect x="460" y="65" width="110" height="170" rx="14" fill="#ffffff" stroke="#f9a8d4" stroke-width="3" />
      <line x1="472" y1="130" x2="558" y2="130" stroke="#f9a8d4" stroke-width="3" />
      <line x1="472" y1="185" x2="558" y2="185" stroke="#f9a8d4" stroke-width="3" />
      <text x="480" y="118" font-size="24">👠</text><text x="518" y="118" font-size="24">🩰</text>
      <text x="480" y="174" font-size="24">👑</text><text x="518" y="174" font-size="24">👜</text>
    </svg>`;
  }

  function renderPalaceView(container) {
    const outfit = getResolvedOutfit();
    const unlockedTuts = getUnlockedTutorials();
    const shoeChoices = DATA.wardrobe.shoes;
    const headChoices = ["tiara", "rosecrown", "coquette", "sakura", "starcrown", "sleepbow"];

    const mamaCfg = {
      ...outfit,
      showBed: activeRoom === "bedroom" && state.sleeping,
      showTub: activeRoom === "washroom" && roomBathActive
    };

    const mamaSVG = window.BunnyCompanion
      ? window.BunnyCompanion.renderBunnySVG(mamaCfg, 200, 218, "palace_mama")
      : "";

    const babiesHtml = unlockedTuts
      .map((tut, idx) => {
        const babyCfg = {
          fur: { main: tut.baby.furMain, mid: tut.baby.furMain, shade: tut.baby.furShade, ear: "#f9a8d4" },
          gown: tut.baby,
          shoe: shoeChoices[idx % shoeChoices.length],
          headpiece: headChoices[idx % headChoices.length],
          accessory: idx % 2 === 0 ? "pearls" : "wings"
        };
        const svg = window.BunnyCompanion ? window.BunnyCompanion.renderBunnySVG(babyCfg, 84, 92, `palace_${tut.id}`) : "";
        return `<div class="palace-baby-mini" data-palace-baby="${tut.baby.name}">${svg}<span>👑 ${tut.baby.name}</span></div>`;
      })
      .join("");

    let controlsHtml = "";
    let roomTitle = "";
    if (activeRoom === "kitchen") {
      roomTitle = "🍓 Royal Dining Kitchen";
      controlsHtml = DATA.snacks
        .map((s) => `<button class="room-action-btn" data-palace-snack="${s.id}">${s.emoji} Feed ${s.name.split(" ")[1] || s.name}</button>`)
        .join("") + `<button class="room-action-btn" data-palace-action="vitamins">💊 Give Vitamins</button>`;
    } else if (activeRoom === "washroom") {
      roomTitle = "🛁 Porcelain Washroom & Spa";
      controlsHtml = `
        <button class="room-action-btn" data-palace-action="potty">🚽 Use Bunny Washroom</button>
        <button class="room-action-btn" data-palace-action="bath">🫧 Bubble Bath Scrub</button>
        <button class="room-action-btn" data-palace-action="dry">✨ Sparkle Dry & Perfume</button>
      `;
    } else if (activeRoom === "bedroom") {
      roomTitle = state.sleeping ? "🌙 Cozy Bedroom (Sleeping Zzz)" : "🛏️ Royal Canopy Bedroom";
      controlsHtml = `
        <button class="room-action-btn" data-palace-action="toggle-sleep">${state.sleeping ? "☀️ Lights On & Wake Up" : "🌙 Lights Off & Sleep (Zzz)"}</button>
        <button class="room-action-btn" data-palace-action="story">📖 Read Probability Bedtime Story</button>
      `;
    } else {
      roomTitle = `👗 Dressing Room • ${outfit.gown.name}`;
      controlsHtml = `
        <button class="room-action-btn" data-palace-action="randomize">🎲 Randomize Royal Look!</button>
        <button class="room-action-btn" data-palace-action="twirl">✨ Princess Twirl!</button>
      `;
    }

    const w = DATA.wardrobe;
    const closetHtml = `
      <aside class="closet-panel">
        <div class="closet-head">
          <h3>👗 Princess Boutique & Shoes</h3>
          <span class="meta-chip fire">${unlockedTuts.length}/9 Babies</span>
        </div>

        <div>
          <div class="closet-cat-title">👗 Princess Ballgowns (6)</div>
          <div class="closet-options-grid">
            ${w.gowns
              .map(
                (g) => `
              <button class="closet-item-btn ${state.outfit.gownId === g.id ? "selected" : ""}" data-pick-gown="${g.id}">
                <span class="closet-swatch" style="background:linear-gradient(135deg,${g.tulle},${g.dress})"></span>
                <span>${g.name.replace(" Ballgown", "").replace(" Gown", "")}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="closet-cat-title">👠 Princess Shoes (6)</div>
          <div class="closet-options-grid">
            ${w.shoes
              .map(
                (s) => `
              <button class="closet-item-btn ${state.outfit.shoeId === s.id ? "selected" : ""}" data-pick-shoe="${s.id}">
                <span style="font-size:1.15rem">${s.emoji}</span>
                <span>${s.name}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="closet-cat-title">👑 Tiaras &amp; Bows (6)</div>
          <div class="closet-options-grid">
            ${w.headpieces
              .map(
                (h) => `
              <button class="closet-item-btn ${state.outfit.headpiece === h.id ? "selected" : ""}" data-pick-head="${h.id}">
                <span style="font-size:1.15rem">${h.emoji}</span>
                <span>${h.name}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="closet-cat-title">🧚‍♀️ Wings, Wands &amp; Accessories (6)</div>
          <div class="closet-options-grid">
            ${w.accessories
              .map(
                (a) => `
              <button class="closet-item-btn ${state.outfit.accessory === a.id ? "selected" : ""}" data-pick-acc="${a.id}">
                <span style="font-size:1.15rem">${a.emoji}</span>
                <span>${a.name}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="closet-cat-title">🎨 Mochi's Fur Color (5)</div>
          <div class="closet-options-grid">
            ${w.furColors
              .map(
                (f) => `
              <button class="closet-item-btn ${state.outfit.furId === f.id ? "selected" : ""}" data-pick-fur="${f.id}">
                <span class="closet-swatch" style="background:${f.mid};border-color:${f.shade}"></span>
                <span>${f.name}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>
      </aside>
    `;

    container.innerHTML = `
      <section class="palace-shell">
        <div class="palace-room-tabs">
          <button class="room-tab-btn ${activeRoom === "closet" ? "active" : ""}" data-room="closet">👗 Dressing Room &amp; Shoes</button>
          <button class="room-tab-btn ${activeRoom === "kitchen" ? "active" : ""}" data-room="kitchen">🍓 Dining Kitchen</button>
          <button class="room-tab-btn ${activeRoom === "washroom" ? "active" : ""}" data-room="washroom">🛁 Washroom &amp; Spa</button>
          <button class="room-tab-btn ${activeRoom === "bedroom" ? "active" : ""}" data-room="bedroom">🛏️ Princess Bedroom</button>
        </div>

        <div class="palace-grid">
          <div class="room-stage room-${activeRoom} ${activeRoom === "bedroom" && state.sleeping ? "lights-off" : ""}">
            <div class="room-bg-art">${renderRoomBackdropSVG(activeRoom)}</div>
            <div class="room-top-hud">
              <span class="room-title-badge">${roomTitle}</span>
              <span class="room-title-badge">❤️ ${state.health}% • 🍓 ${state.hunger}% • 🫧 ${state.washroom}% • 😴 ${state.sleep}%</span>
            </div>

            <div class="room-characters-stage">
              <div class="palace-mama-wrap ${state.sleeping ? "is-sleeping" : ""} ${roomBathActive ? "is-washroom" : ""}" id="palace-mama-stage" title="Click Princess Mochi!">
                ${mamaSVG}
              </div>
              ${
                unlockedTuts.length > 0
                  ? `<div class="palace-babies-cluster">${babiesHtml}</div>`
                  : `<div class="room-title-badge" style="font-size:0.78rem;">🥚 Complete any 1 Tutorial to bring a multi-colored Princess Baby Bunny into the rooms!</div>`
              }
            </div>

            <div class="room-controls-tray">${controlsHtml}</div>
          </div>

          ${closetHtml}
        </div>
      </section>
    `;
  }

  function renderTutorialsView(container, justCheckedId) {
    const html = DATA.tutorials
      .map((tut) => {
        const doneCount = tut.items.filter((i) => state.done[i.id]).length;
        const pct = Math.round((doneCount / tut.items.length) * 100);
        const unlocked = pct === 100;
        const visibleItems = tut.items.filter((i) => matchesFilter(i, !!state.done[i.id]));
        if (visibleItems.length === 0 && (searchQuery || activeFilter !== "all")) return "";

        return `
          <section class="day-card">
            <div class="day-header">
              <div class="day-badge-group">
                <div class="day-pill" style="background:${tut.color}">
                  <span class="d-date">${tut.num}</span>
                  <span class="d-time">${tut.dayTag.split("•")[0].trim()}</span>
                </div>
                <div class="day-title-wrap">
                  <h2>${tut.title}</h2>
                  <p>${tut.dayTag} • Planned: <strong>${tut.plannedStatus}</strong></p>
                </div>
              </div>
              <div class="day-progress-area">
                <button class="focus-tut-btn" data-focus-tut="${tut.id}">⏱ Focus ${tut.focusMinutes}m</button>
                <span class="day-pct-badge" style="color:${tut.color}">${doneCount}/${tut.items.length} (${pct}%)</span>
                <button class="day-complete-btn" data-toggle-tut="${tut.id}">
                  ${unlocked ? "✅ Completed" : "Mark Tut Done"}
                </button>
              </div>
            </div>

            <div class="day-bar-wrap">
              <div class="day-bar-fill" style="width:${pct}%;background:${tut.color}"></div>
            </div>

            <div class="baby-reward-banner ${unlocked ? "unlocked" : ""}">
              <span>${
                unlocked
                  ? `🎉 Unlocked! Baby Bunny <strong>${tut.baby.name}</strong> is roaming in her <strong>${tut.baby.frockName}</strong>! 🎀`
                  : `🍼 Complete ${tut.num} (100%) to hatch Baby Bunny <strong>${tut.baby.name}</strong> in a <strong>${tut.baby.frockName}</strong>!`
              }</span>
              <span>${unlocked ? "🐇🎀 Roaming!" : "🥚 Waiting..."}</span>
            </div>

            <div class="pdf-chip-row">
              ${tut.pdfs.map((p) => `<span class="pdf-chip">📄 ${p}</span>`).join("")}
            </div>

            <div class="topics-list">
              ${visibleItems
                .map((item) => {
                  const isDone = !!state.done[item.id];
                  const popClass = justCheckedId === item.id && isDone ? "just-checked" : "";
                  return `
                    <div class="topic-item ${isDone ? "is-done" : ""} ${popClass}" data-toggle-id="${item.id}" data-title="${escapeHtml(item.title)}">
                      <div class="topic-left">
                        <div class="custom-check">${isDone ? "✓" : ""}</div>
                        <div class="topic-body">
                          <div class="topic-title">${item.title}</div>
                          <div class="topic-meta">
                            <span class="meta-chip">⏱ ${item.minutes} min</span>
                            <span class="meta-chip">${item.tag}</span>
                            ${item.highYield ? '<span class="meta-chip fire">🔥 High-Yield</span>' : ""}
                          </div>
                          <div class="topic-formula-preview"><span data-latex="${escapeHtml(item.formula)}"></span></div>
                        </div>
                      </div>
                      <button class="inspect-btn" data-inspect-tut="${item.id}">📐 Formula & Example</button>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </section>
        `;
      })
      .join("");

    container.innerHTML = `<div class="section-stack">${html || emptyStateHtml()}</div>`;
  }

  function renderPlanView(container, justCheckedId) {
    const html = DATA.days
      .map((day) => {
        const doneCount = day.topics.filter((t) => state.done[t.id]).length;
        const pct = Math.round((doneCount / day.topics.length) * 100);
        const visibleTopics = day.topics.filter((t) => matchesFilter(t, !!state.done[t.id]));
        if (visibleTopics.length === 0 && (searchQuery || activeFilter !== "all")) return "";

        return `
          <section class="day-card">
            <div class="day-header">
              <div class="day-badge-group">
                <div class="day-pill" style="background:${day.color}">
                  <span class="d-date">${day.dateLabel}</span>
                  <span class="d-time">${day.timeSlot}</span>
                </div>
                <div class="day-title-wrap">
                  <h2>Day ${day.dayNum}: ${day.title}</h2>
                  <p>${day.subtitle}</p>
                </div>
              </div>
              <div class="day-progress-area">
                <span class="day-pct-badge" style="color:${day.color}">${doneCount}/${day.topics.length} (${pct}%)</span>
                <button class="day-complete-btn" data-toggle-day="${day.id}">${pct === 100 ? "✅ Day Done" : "Mark Day Done"}</button>
              </div>
            </div>

            <div class="day-bar-wrap"><div class="day-bar-fill" style="width:${pct}%;background:${day.color}"></div></div>

            <div class="pdf-chip-row">
              ${day.pdfs.map((p) => `<span class="pdf-chip">📄 ${p.name} <span class="status-tag status-${p.status}">${p.status}</span></span>`).join("")}
            </div>
            <div class="day-note">💡 ${day.note}</div>

            <div class="topics-list">
              ${visibleTopics
                .map((t) => {
                  const isDone = !!state.done[t.id];
                  const popClass = justCheckedId === t.id && isDone ? "just-checked" : "";
                  return `
                    <div class="topic-item ${isDone ? "is-done" : ""} ${popClass}" data-toggle-id="${t.id}" data-title="${escapeHtml(t.title)}">
                      <div class="topic-left">
                        <div class="custom-check">${isDone ? "✓" : ""}</div>
                        <div class="topic-body">
                          <div class="topic-title">${t.title}</div>
                          <div class="topic-meta">
                            <span class="meta-chip">⏱ ${t.minutes} min</span>
                            <span class="meta-chip">${t.tag}</span>
                            ${t.highYield ? '<span class="meta-chip fire">🔥 High-Yield</span>' : ""}
                            <span class="meta-chip">📖 ${t.source}</span>
                          </div>
                          <div class="topic-formula-preview"><span data-latex="${escapeHtml(t.formula)}"></span></div>
                        </div>
                      </div>
                      <button class="inspect-btn" data-inspect-plan="${t.id}">📐 Formula & Example</button>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </section>
        `;
      })
      .join("");

    container.innerHTML = `<div class="section-stack">${html || emptyStateHtml()}</div>`;
  }

  function renderSyllabusView(container, justCheckedId) {
    const html = DATA.modules
      .map((mod) => {
        const doneCount = mod.subtopics.filter((s) => state.done[s.id]).length;
        const pct = Math.round((doneCount / mod.subtopics.length) * 100);
        const visible = mod.subtopics.filter((s) =>
          matchesFilter({ title: s.name, notes: s.note, gap: s.gap, highYield: !s.gap }, !!state.done[s.id])
        );
        if (visible.length === 0 && (searchQuery || activeFilter !== "all")) return "";

        return `
          <section class="module-card">
            <div class="day-header">
              <div class="day-badge-group">
                <div class="day-pill" style="background:${mod.color}">
                  <span class="d-date">MOD ${mod.num}</span>
                  <span class="d-time">${mod.hours}</span>
                </div>
                <div class="day-title-wrap">
                  <h2>${mod.title}</h2>
                  <p>${mod.description}</p>
                </div>
              </div>
              <div class="day-progress-area">
                <span class="day-pct-badge" style="color:${mod.color}">${doneCount}/${mod.subtopics.length} (${pct}%)</span>
                <button class="day-complete-btn" data-toggle-mod="${mod.id}">${pct === 100 ? "✅ Module Done" : "Mark Mod Done"}</button>
              </div>
            </div>
            <div class="day-bar-wrap"><div class="day-bar-fill" style="width:${pct}%;background:${mod.color}"></div></div>
            <div class="topics-list">
              ${visible
                .map((s) => {
                  const isDone = !!state.done[s.id];
                  const popClass = justCheckedId === s.id && isDone ? "just-checked" : "";
                  return `
                    <div class="topic-item ${isDone ? "is-done" : ""} ${popClass}" data-toggle-id="${s.id}" data-title="${escapeHtml(s.name)}">
                      <div class="topic-left">
                        <div class="custom-check">${isDone ? "✓" : ""}</div>
                        <div class="topic-body">
                          <div class="topic-title">${s.name}</div>
                          <div class="topic-meta">
                            ${s.gap ? '<span class="meta-chip gap">⚠️ Syllabus Gap Topic</span>' : '<span class="meta-chip fire">🔥 Covered in Tutorials</span>'}
                          </div>
                          <div class="topic-formula-preview"><span data-latex="${escapeHtml(s.formula)}"></span></div>
                          <div style="margin-top:6px;font-size:0.83rem;color:#475569;font-weight:700;">${s.note}</div>
                        </div>
                      </div>
                      <button class="inspect-btn" data-inspect-syl="${s.id}">📐 View</button>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </section>
        `;
      })
      .join("");

    container.innerHTML = `<div class="section-stack">${html || emptyStateHtml()}</div>`;
  }

  function renderPdfsView(container, justCheckedId) {
    const visible = DATA.filesChecklist.filter((f) =>
      matchesFilter({ title: f.name, notes: f.desc, highYield: f.plannedStatus.includes("FULL") }, !!state.done[f.id])
    );

    container.innerHTML = `
      <section class="day-card">
        <div class="day-header">
          <div class="day-title-wrap">
            <h2>📄 All 17 Study Files, Tutorials & CIE Papers</h2>
            <p>From your Probability_Theory.zip — organized with their Tutorial & Study Plan mapping!</p>
          </div>
        </div>
        <div class="topics-list">
          ${visible
            .map((f) => {
              const isDone = !!state.done[f.id];
              const popClass = justCheckedId === f.id && isDone ? "just-checked" : "";
              return `
                <div class="topic-item ${isDone ? "is-done" : ""} ${popClass}" data-toggle-id="${f.id}" data-title="${escapeHtml(f.name)}">
                  <div class="topic-left">
                    <div class="custom-check">${isDone ? "✓" : ""}</div>
                    <div class="topic-body">
                      <div class="topic-title">${f.name}</div>
                      <div class="topic-meta">
                        <span class="meta-chip">📅 ${f.day}</span>
                        <span class="meta-chip">${f.category}</span>
                        <span class="status-tag status-${f.plannedStatus}">Planned: ${f.plannedStatus}</span>
                      </div>
                      <div style="margin-top:5px;font-size:0.83rem;color:#475569;font-weight:700;">${f.desc}</div>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("") || emptyStateHtml()}
        </div>
      </section>
    `;
  }

  function renderFormulasView(container) {
    const cards = DATA.modules.flatMap((mod) =>
      mod.subtopics
        .filter((s) => matchesFilter({ title: s.name, notes: s.note, gap: s.gap, highYield: !s.gap }, !!state.done[s.id]))
        .map((s) => ({ ...s, modColor: mod.color, modNum: mod.num }))
    );

    container.innerHTML = `
      <div class="formula-grid">
        ${cards
          .map(
            (c) => `
            <article class="formula-card" style="border-top: 4px solid ${c.modColor}">
              <div class="topic-meta" style="margin-top:0;margin-bottom:6px;">
                <span class="meta-chip" style="color:${c.modColor}">Module ${c.modNum}</span>
                ${c.gap ? '<span class="meta-chip gap">Gap Topic</span>' : ""}
              </div>
              <h3>${c.name}</h3>
              <div class="formula-box"><span data-latex="${escapeHtml(c.formula)}" data-display="true"></span></div>
              <p class="formula-note">${c.note}</p>
            </article>
          `
          )
          .join("") || emptyStateHtml()}
      </div>
    `;
  }

  function renderQuizView(container) {
    const solvedCount = Object.keys(state.quizSolved).length;
    container.innerHTML = `
      <div class="day-card" style="margin-bottom:16px;">
        <div class="day-header" style="margin-bottom:0;">
          <div class="day-title-wrap">
            <h2>⚡ CIE 1, CIE 2 & Tutorial Rapid-Fire Practice</h2>
            <p>Solve questions to earn <strong>+2 🥕</strong> bonus treats each! (${solvedCount}/${DATA.practiceQuestions.length} solved)</p>
          </div>
        </div>
      </div>
      <div class="quiz-grid">
        ${DATA.practiceQuestions
          .map((q, idx) => {
            const picked = state.quizSolved[q.id];
            const isAnswered = picked !== undefined;
            return `
              <article class="quiz-card">
                <div class="topic-meta" style="margin-top:0;">
                  <span class="meta-chip">${q.source}</span>
                  <span class="meta-chip fire">${q.topic}</span>
                </div>
                <div class="quiz-q">${idx + 1}. ${q.question}</div>
                <div class="quiz-options">
                  ${q.options
                    .map((opt, oi) => {
                      let cls = "quiz-opt";
                      if (isAnswered) {
                        if (oi === q.answerIndex) cls += " correct";
                        else if (oi === picked) cls += " wrong";
                      }
                      return `<button class="${cls}" data-quiz-id="${q.id}" data-opt="${oi}">${opt}</button>`;
                    })
                    .join("")}
                </div>
                ${isAnswered ? `<div class="quiz-solution">✅ <strong>Solution:</strong> ${q.solution}</div>` : ""}
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function emptyStateHtml() {
    return `<div class="day-card" style="text-align:center;padding:34px;"><h3>🐰 Nothing matches this filter!</h3><p style="color:#64748b;font-weight:700;">Try switching back to "All" or clearing your search.</p></div>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ===================================================
  // STUDY FOCUS TIMER CONTROLLER
  // ===================================================
  const focus = {
    totalSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
    running: false,
    intervalId: null,
    soundOn: true,
    topicLabel: "Ready to focus on CS3803!"
  };

  function playChime() {
    if (!focus.soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ac.currentTime + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.16, ac.currentTime + i * 0.14 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + i * 0.14 + 0.45);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(ac.currentTime + i * 0.14);
        osc.stop(ac.currentTime + i * 0.14 + 0.48);
      });
    } catch (_) {}
  }

  function renderFocusTimer() {
    const mins = Math.floor(focus.remainingSeconds / 60);
    const secs = focus.remainingSeconds % 60;
    document.getElementById("focus-clock").textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    document.getElementById("focus-topic-label").textContent = focus.topicLabel;
    document.getElementById("focus-state-tag").textContent = focus.running ? "FOCUSING ✨" : "READY";
    document.getElementById("focus-start-btn").textContent = focus.running ? "⏸ Pause" : "▶ Start";
    document.getElementById("focus-panel").classList.toggle("is-running", focus.running);
    document.getElementById("focus-sessions-pill").textContent = `🌟 ${state.focusSessions} Focus Sessions (+3 🥕/session)`;

    const circ = 314.16;
    const ratio = focus.totalSeconds > 0 ? focus.remainingSeconds / focus.totalSeconds : 0;
    document.getElementById("focus-ring-circle").style.strokeDashoffset = `${circ * (1 - ratio)}`;
  }

  function setFocusDuration(minutes, label) {
    stopFocus();
    focus.totalSeconds = minutes * 60;
    focus.remainingSeconds = minutes * 60;
    if (label) focus.topicLabel = label;
    document.querySelectorAll(".preset-btn").forEach((b) => {
      b.classList.toggle("active", Number(b.getAttribute("data-mins")) === minutes);
    });
    renderFocusTimer();
  }

  function stopFocus() {
    focus.running = false;
    clearInterval(focus.intervalId);
    focus.intervalId = null;
    renderFocusTimer();
  }

  function startFocus() {
    if (focus.running) {
      stopFocus();
      return;
    }
    focus.running = true;
    renderFocusTimer();
    if (window.BunnyCompanion) window.BunnyCompanion.say(`Focus timer started! You got this! ⏱️`, 2500);
    focus.intervalId = setInterval(() => {
      focus.remainingSeconds -= 1;
      if (focus.remainingSeconds <= 0) {
        focus.remainingSeconds = 0;
        stopFocus();
        playChime();
        state.focusSessions += 1;
        state.bonusCarrots += 3;
        saveState();
        updateDashboard(false);
        launchConfetti(90);
        if (window.BunnyCompanion) {
          window.BunnyCompanion.celebrate("Focus Session Complete! +3 🥕 Treats! 🎉");
        }
        focus.remainingSeconds = focus.totalSeconds;
      }
      renderFocusTimer();
    }, 1000);
  }

  document.getElementById("focus-start-btn").addEventListener("click", startFocus);
  document.getElementById("focus-reset-btn").addEventListener("click", () => {
    stopFocus();
    focus.remainingSeconds = focus.totalSeconds;
    renderFocusTimer();
  });
  document.getElementById("sound-toggle").addEventListener("click", (e) => {
    focus.soundOn = !focus.soundOn;
    e.currentTarget.textContent = focus.soundOn ? "🔔" : "🔕";
  });
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setFocusDuration(Number(btn.getAttribute("data-mins")), "Ready to focus on CS3803!");
    });
  });

  // ===================================================
  // PRINCESS BUNNY CARE: HEALTH, HUNGER, WASHROOM, SLEEP
  // ===================================================
  function clampCare(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function updateCareUI() {
    state.health = clampCare(state.health);
    state.hunger = clampCare(state.hunger);
    state.washroom = clampCare(state.washroom);
    state.sleep = clampCare(state.sleep);

    document.getElementById("health-pct").textContent = `${state.health}%`;
    document.getElementById("health-fill").style.width = `${state.health}%`;

    document.getElementById("hunger-pct").textContent = `${state.hunger}%`;
    document.getElementById("hunger-fill").style.width = `${state.hunger}%`;

    document.getElementById("washroom-pct").textContent = `${state.washroom}%`;
    document.getElementById("washroom-fill").style.width = `${state.washroom}%`;

    document.getElementById("sleep-pct").textContent = `${state.sleep}%`;
    document.getElementById("sleep-fill").style.width = `${state.sleep}%`;

    const sleepBtn = document.getElementById("sleep-btn");
    if (sleepBtn) {
      sleepBtn.classList.toggle("is-active", state.sleeping);
      sleepBtn.textContent = state.sleeping ? "☀️ Wake Up" : "🛏️ Sleep / Nap";
    }

    const moodEl = document.getElementById("care-mood-pill");
    if (state.sleeping) moodEl.textContent = "💤 Napping peacefully in princess bed...";
    else if (state.health < 45) moodEl.textContent = "💊 Needs Vitamins & Care!";
    else if (state.washroom < 40) moodEl.textContent = "🚽 Needs Washroom Break!";
    else if (state.hunger < 40) moodEl.textContent = "🍓 Tummy rumbles! Feed Mochi!";
    else if (state.sleep < 40) moodEl.textContent = "😴 Getting sleepy! Time for a nap!";
    else moodEl.textContent = "✨ Feeling Royal & Happy!";
  }

  function renderPantry() {
    const wrap = document.getElementById("snack-buttons");
    wrap.innerHTML = DATA.snacks
      .map(
        (s) => `<button class="snack-btn" data-snack-id="${s.id}" title="Feed ${s.name} (+${s.hunger}% Hunger, +${s.health}% Health)">${s.emoji} ${s.name.split(" ")[1] || s.name}</button>`
      )
      .join("");
  }

  document.getElementById("snack-buttons").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-snack-id]");
    if (!btn) return;
    const snack = DATA.snacks.find((s) => s.id === btn.getAttribute("data-snack-id"));
    if (!snack) return;
    state.sleeping = false;
    state.hunger = clampCare(state.hunger + snack.hunger);
    state.health = clampCare(state.health + snack.health);
    state.washroom = clampCare(state.washroom - 6); // Eating increases washroom need slightly!
    state.bonusCarrots += 1;
    saveState();
    updateDashboard(false);
    if (window.BunnyCompanion) {
      window.BunnyCompanion.feedSnack(snack, e.clientX, e.clientY);
    }
  });

  document.getElementById("washroom-btn").addEventListener("click", () => {
    state.sleeping = false;
    state.washroom = 100;
    state.health = clampCare(state.health + 6);
    roomBathActive = true;
    saveState();
    updateCareUI();
    if (activeTab === "palace") renderActiveTab();
    if (window.BunnyCompanion) window.BunnyCompanion.doWashroom(false);
    setTimeout(() => {
      roomBathActive = false;
      if (activeTab === "palace") renderActiveTab();
    }, 3400);
  });

  document.getElementById("bath-btn").addEventListener("click", () => {
    state.sleeping = false;
    state.washroom = 100;
    state.health = clampCare(state.health + 12);
    roomBathActive = true;
    saveState();
    updateCareUI();
    if (activeTab === "palace") renderActiveTab();
    if (window.BunnyCompanion) window.BunnyCompanion.doWashroom(true);
    setTimeout(() => {
      roomBathActive = false;
      if (activeTab === "palace") renderActiveTab();
    }, 3400);
  });

  document.getElementById("vitamin-btn").addEventListener("click", (e) => {
    state.sleeping = false;
    state.health = 100;
    saveState();
    updateCareUI();
    spawnPopText(e.clientX, e.clientY - 12, "❤️ Health 100%!");
    if (window.BunnyCompanion) window.BunnyCompanion.celebrate("💊 Royal vitamins taken! Health 100%! ❤️👑");
  });

  document.getElementById("sleep-btn").addEventListener("click", () => {
    state.sleeping = !state.sleeping;
    saveState();
    updateCareUI();
    if (activeTab === "palace") renderActiveTab();
    if (window.BunnyCompanion) window.BunnyCompanion.setSleeping(state.sleeping);
  });

  document.getElementById("palace-jump-btn").addEventListener("click", () => {
    activeTab = "palace";
    document.querySelectorAll(".nav-tab").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === "palace");
    });
    renderActiveTab();
    document.getElementById("main-content").scrollIntoView({ behavior: "smooth" });
  });

  // Gentle real-time wellness loop (every 12s)
  setInterval(() => {
    if (state.sleeping) {
      state.sleep = clampCare(state.sleep + 6);
      state.health = clampCare(state.health + 2);
      if (state.sleep >= 100) {
        state.sleeping = false;
        if (window.BunnyCompanion) window.BunnyCompanion.setSleeping(false);
      }
    } else {
      state.hunger = clampCare(state.hunger - 1);
      state.sleep = clampCare(state.sleep - 1);
      state.washroom = clampCare(state.washroom - 1);
      if (state.hunger < 25 || state.washroom < 25 || state.sleep < 25) {
        state.health = clampCare(state.health - 1);
      }
    }
    saveState();
    updateCareUI();
  }, 12000);

  document.getElementById("cycle-frock-btn").addEventListener("click", () => {
    const gowns = DATA.wardrobe.gowns;
    const idx = (gowns.findIndex((g) => g.id === state.outfit.gownId) + 1) % gowns.length;
    state.outfit.gownId = gowns[idx].id;
    saveState();
    syncOutfitToBunny();
    if (activeTab === "palace") renderActiveTab();
    if (window.BunnyCompanion) {
      window.BunnyCompanion.celebrate(`👑 Mochi changed into ${gowns[idx].name}! ✨`);
    }
  });

  // Modal Logic
  const modal = document.getElementById("topic-modal");
  let modalTargetId = null;

  function openTopicModal(item, badgeText) {
    modalTargetId = item.id;
    document.getElementById("modal-badge").textContent = badgeText;
    document.getElementById("modal-title").textContent = item.title || item.name;
    document.getElementById("modal-formula").innerHTML = `<span data-latex="${escapeHtml(item.formula)}" data-display="true"></span>`;
    document.getElementById("modal-notes").textContent = item.notes || item.note || "";
    document.getElementById("modal-example").textContent =
      item.example || "Practice solving 1 representative numerical from your tutorial PDF using this formula!";
    document.getElementById("modal-toggle-done").textContent = state.done[modalTargetId] ? "↩ Mark as Not Done" : "✅ Mark as Done (+1 🥕)";
    modal.hidden = false;
    renderMathIn(modal);
  }

  document.getElementById("modal-close").addEventListener("click", () => (modal.hidden = true));
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
  document.getElementById("modal-toggle-done").addEventListener("click", (e) => {
    if (!modalTargetId) return;
    toggleItem(modalTargetId, e);
    document.getElementById("modal-toggle-done").textContent = state.done[modalTargetId]
      ? "↩ Mark as Not Done"
      : "✅ Mark as Done (+1 🥕)";
  });

  // Main Content Click Delegation
  document.getElementById("main-content").addEventListener("click", (e) => {
    // Palace Room Switching & Dress-Up Controls
    const roomBtn = e.target.closest("[data-room]");
    if (roomBtn) {
      activeRoom = roomBtn.getAttribute("data-room");
      renderActiveTab();
      return;
    }

    const pickGown = e.target.closest("[data-pick-gown]");
    if (pickGown) {
      state.outfit.gownId = pickGown.getAttribute("data-pick-gown");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate("👗 Gorgeous new princess ballgown! ✨");
      return;
    }

    const pickShoe = e.target.closest("[data-pick-shoe]");
    if (pickShoe) {
      state.outfit.shoeId = pickShoe.getAttribute("data-pick-shoe");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate("👠 Cute princess shoes equipped! 💕");
      return;
    }

    const pickHead = e.target.closest("[data-pick-head]");
    if (pickHead) {
      state.outfit.headpiece = pickHead.getAttribute("data-pick-head");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate("👑 Royal headpiece sparkles! ✨");
      return;
    }

    const pickAcc = e.target.closest("[data-pick-acc]");
    if (pickAcc) {
      state.outfit.accessory = pickAcc.getAttribute("data-pick-acc");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      return;
    }

    const pickFur = e.target.closest("[data-pick-fur]");
    if (pickFur) {
      state.outfit.furId = pickFur.getAttribute("data-pick-fur");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      return;
    }

    const palaceSnack = e.target.closest("[data-palace-snack]");
    if (palaceSnack) {
      const snack = DATA.snacks.find((x) => x.id === palaceSnack.getAttribute("data-palace-snack"));
      if (snack) {
        state.sleeping = false;
        state.hunger = clampCare(state.hunger + snack.hunger);
        state.health = clampCare(state.health + snack.health);
        state.washroom = clampCare(state.washroom - 6);
        state.bonusCarrots += 1;
        saveState();
        updateDashboard(false);
        renderActiveTab();
        if (window.BunnyCompanion) window.BunnyCompanion.feedSnack(snack, e.clientX, e.clientY);
      }
      return;
    }

    const palaceAction = e.target.closest("[data-palace-action]");
    if (palaceAction) {
      const act = palaceAction.getAttribute("data-palace-action");
      if (act === "potty" || act === "bath") {
        state.sleeping = false;
        state.washroom = 100;
        state.health = clampCare(state.health + (act === "bath" ? 12 : 6));
        roomBathActive = true;
        saveState();
        updateCareUI();
        renderActiveTab();
        if (window.BunnyCompanion) window.BunnyCompanion.doWashroom(act === "bath");
        setTimeout(() => { roomBathActive = false; if (activeTab === "palace") renderActiveTab(); }, 3400);
      } else if (act === "dry") {
        spawnPopText(e.clientX, e.clientY - 12, "✨ Fresh & Sparkly!");
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate("Blow-dried fluffy fur & rose perfume! 🌸✨");
      } else if (act === "vitamins") {
        state.health = 100;
        saveState();
        updateCareUI();
        renderActiveTab();
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate("💊 Health 100%! ❤️");
      } else if (act === "toggle-sleep") {
        state.sleeping = !state.sleeping;
        saveState();
        updateCareUI();
        renderActiveTab();
        if (window.BunnyCompanion) window.BunnyCompanion.setSleeping(state.sleeping);
      } else if (act === "story") {
        if (window.BunnyCompanion) window.BunnyCompanion.say("Once upon a time, ∫ f(x)dx always equaled 1... Zzz 📖✨", 3600);
      } else if (act === "randomize") {
        const w = DATA.wardrobe;
        state.outfit = {
          furId: w.furColors[Math.floor(Math.random() * w.furColors.length)].id,
          gownId: w.gowns[Math.floor(Math.random() * w.gowns.length)].id,
          shoeId: w.shoes[Math.floor(Math.random() * w.shoes.length)].id,
          headpiece: w.headpieces[Math.floor(Math.random() * w.headpieces.length)].id,
          accessory: w.accessories[Math.floor(Math.random() * w.accessories.length)].id
        };
        saveState();
        syncOutfitToBunny();
        renderActiveTab();
        launchConfetti(45, e.clientX, e.clientY);
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate("✨ Ta-da! Brand new Royal Makeover! 👑");
      } else if (act === "twirl") {
        launchConfetti(40, e.clientX, e.clientY);
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate("💃 Spin twirl! Looking fabulous! 🎀");
      }
      return;
    }

    if (e.target.closest("#palace-mama-stage")) {
      launchConfetti(24, e.clientX, e.clientY);
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate(window.BunnyCompanion.getRandomQuote());
      return;
    }

    const focusTutBtn = e.target.closest("[data-focus-tut]");
    if (focusTutBtn) {
      e.stopPropagation();
      const tut = DATA.tutorials.find((t) => t.id === focusTutBtn.getAttribute("data-focus-tut"));
      if (tut) {
        setFocusDuration(tut.focusMinutes, `Focusing: ${tut.num}`);
        startFocus();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const inspectTutBtn = e.target.closest("[data-inspect-tut]");
    if (inspectTutBtn) {
      e.stopPropagation();
      const id = inspectTutBtn.getAttribute("data-inspect-tut");
      for (const t of DATA.tutorials) {
        const found = t.items.find((i) => i.id === id);
        if (found) return openTopicModal(found, `${t.num} • ${found.tag}`);
      }
      return;
    }

    const inspectPlanBtn = e.target.closest("[data-inspect-plan]");
    if (inspectPlanBtn) {
      e.stopPropagation();
      const id = inspectPlanBtn.getAttribute("data-inspect-plan");
      for (const d of DATA.days) {
        const found = d.topics.find((t) => t.id === id);
        if (found) return openTopicModal(found, `Day ${d.dayNum} • ${found.tag}`);
      }
      return;
    }

    const inspectSylBtn = e.target.closest("[data-inspect-syl]");
    if (inspectSylBtn) {
      e.stopPropagation();
      const id = inspectSylBtn.getAttribute("data-inspect-syl");
      for (const m of DATA.modules) {
        const found = m.subtopics.find((s) => s.id === id);
        if (found) return openTopicModal(found, `Module ${m.num} • ${m.hours}`);
      }
      return;
    }

    const tutBtn = e.target.closest("[data-toggle-tut]");
    if (tutBtn) {
      const tut = DATA.tutorials.find((t) => t.id === tutBtn.getAttribute("data-toggle-tut"));
      if (!tut) return;
      const allDone = tut.items.every((i) => state.done[i.id]);
      tut.items.forEach((i) => {
        if (allDone) delete state.done[i.id];
        else state.done[i.id] = true;
      });
      saveState();
      if (!allDone) launchConfetti(95, e.clientX, e.clientY);
      updateDashboard(!allDone);
      renderActiveTab();
      return;
    }

    const dayBtn = e.target.closest("[data-toggle-day]");
    if (dayBtn) {
      const day = DATA.days.find((d) => d.id === dayBtn.getAttribute("data-toggle-day"));
      if (!day) return;
      const allDone = day.topics.every((t) => state.done[t.id]);
      day.topics.forEach((t) => {
        if (allDone) delete state.done[t.id];
        else state.done[t.id] = true;
      });
      saveState();
      if (!allDone) {
        launchConfetti(85, e.clientX, e.clientY);
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate(`Day ${day.dayNum} CRUSHED! 🎉`);
      }
      updateDashboard(!allDone);
      renderActiveTab();
      return;
    }

    const modBtn = e.target.closest("[data-toggle-mod]");
    if (modBtn) {
      const mod = DATA.modules.find((m) => m.id === modBtn.getAttribute("data-toggle-mod"));
      if (!mod) return;
      const allDone = mod.subtopics.every((s) => state.done[s.id]);
      mod.subtopics.forEach((s) => {
        if (allDone) delete state.done[s.id];
        else state.done[s.id] = true;
      });
      saveState();
      if (!allDone) {
        launchConfetti(85, e.clientX, e.clientY);
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate(`Module ${mod.num} 100% mastered! 🌟`);
      }
      updateDashboard(!allDone);
      renderActiveTab();
      return;
    }

    const quizBtn = e.target.closest("[data-quiz-id]");
    if (quizBtn) {
      const qId = quizBtn.getAttribute("data-quiz-id");
      const opt = Number(quizBtn.getAttribute("data-opt"));
      const q = DATA.practiceQuestions.find((x) => x.id === qId);
      const already = state.quizSolved[qId] !== undefined;
      state.quizSolved[qId] = opt;
      if (!already && q && opt === q.answerIndex) {
        state.bonusCarrots += 2;
        launchConfetti(45, e.clientX, e.clientY);
        spawnPopText(e.clientX, e.clientY - 10, "+2 🥕 Correct!");
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate("Nailed it! +2 Treats! 🎯");
      }
      saveState();
      updateDashboard(false);
      renderActiveTab();
      return;
    }

    const row = e.target.closest("[data-toggle-id]");
    if (row) {
      toggleItem(row.getAttribute("data-toggle-id"), e, row.getAttribute("data-title"));
    }
  });

  // Tabs & Filters
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTab = btn.getAttribute("data-tab");
      renderActiveTab();
    });
  });

  document.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter");
      renderActiveTab();
    });
  });

  document.getElementById("search-input").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderActiveTab();
  });

  document.querySelectorAll("[data-bunny-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-bunny-mode]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (window.BunnyCompanion) window.BunnyCompanion.setMode(btn.getAttribute("data-bunny-mode"));
    });
  });

  document.getElementById("pet-bunny-btn").addEventListener("click", () => {
    if (window.BunnyCompanion) window.BunnyCompanion.celebrate(window.BunnyCompanion.getRandomQuote());
  });

  document.getElementById("export-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cs3803-pookie-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (!confirm("Reset all checked topics, princess babies, and treats back to 0?")) return;
    state = {
      done: {},
      quizSolved: {},
      bonusCarrots: 0,
      health: 92,
      hunger: 78,
      washroom: 86,
      sleep: 88,
      sleeping: false,
      frockIdx: state.frockIdx,
      outfit: state.outfit,
      focusSessions: 0
    };
    lastMilestone = 0;
    knownUnlockedTutIds = new Set();
    saveState();
    if (window.BunnyCompanion) window.BunnyCompanion.setSleeping(false);
    updateDashboard(false);
    renderActiveTab();
    if (window.BunnyCompanion) window.BunnyCompanion.say("Fresh start! Complete 1 Tutorial to welcome Princess Boba! 👑", 3000);
  });

  // Live Exam Countdown
  function updateCountdown() {
    const target = new Date(DATA.meta.examDateISO).getTime();
    const diff = target - Date.now();
    const el = document.getElementById("countdown-timer");
    if (diff <= 0) {
      el.textContent = "EXAM DAY! Good Luck! 🎓";
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    el.textContent = `${d}d ${h}h ${m}m left`;
  }
  updateCountdown();
  setInterval(updateCountdown, 30000);

  // Initial Setup
  knownUnlockedTutIds = new Set(getUnlockedTutorials().map((t) => t.id));
  renderPantry();
  renderFocusTimer();
  syncOutfitToBunny();
  if (window.BunnyCompanion && state.sleeping) {
    window.BunnyCompanion.setSleeping(true);
  }
  updateDashboard(false);
  renderActiveTab();

  window.addEventListener("load", () => {
    renderMathIn(document.body);
  });
})();
