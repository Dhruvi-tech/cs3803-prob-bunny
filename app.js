(function () {
  const STORAGE_KEY = "cs3803_pookie_bunny_v2";
  const BACKUP_STORAGE_KEY = "cs3803_pookie_bunny_backup_v2";
  const IDB_NAME = "cs3803_bunny_db";
  const IDB_STORE = "progress";
  const IDB_KEY = "state";
  const CACHE_NAME = "cs3803_bunny_state_v1";
  const CACHE_URL = "/cs3803-bunny-progress-snapshot.json";
  const VALID_TABS = new Set(["tutorials", "palace", "plan", "syllabus", "pdfs", "formulas", "quiz"]);
  const BASE_TITLE = document.title;
  const DATA = window.PROB_DATA;

  const DEFAULT_OUTFIT = {
    outfitMode: "dress",
    furId: "natural",
    hairStyle: "classic",
    hairColorId: "sakura",
    gownId: "rose",
    topId: "corset",
    skirtId: "pleated",
    shoeId: "glass",
    headpiece: "tiara",
    accessory: "pearls"
  };

  function normalizeState(parsed) {
    const p = parsed && typeof parsed === "object" ? parsed : {};
    const f = p.focus && typeof p.focus === "object" ? p.focus : {};
    const totalFocusSec = Math.max(60, Number(f.totalSeconds || 25 * 60));
    return {
      done: p.done && typeof p.done === "object" ? { ...p.done } : {},
      extraChecks: p.extraChecks && typeof p.extraChecks === "object" ? { ...p.extraChecks } : {},
      quizSolved: p.quizSolved && typeof p.quizSolved === "object" ? { ...p.quizSolved } : {},
      bonusCarrots: Number(p.bonusCarrots || 0),
      health: Number(p.health ?? 92),
      hunger: Number(p.hunger ?? 78),
      washroom: Number(p.washroom ?? 86),
      sleep: Number(p.sleep ?? 88),
      sleeping: Boolean(p.sleeping || false),
      frockIdx: Number(p.frockIdx || 0),
      outfit: { ...DEFAULT_OUTFIT, ...(p.outfit || {}) },
      focusSessions: Number(p.focusSessions || 0),
      focus: {
        totalSeconds: totalFocusSec,
        remainingSeconds: Math.max(0, Math.min(totalFocusSec, Number(f.remainingSeconds ?? totalFocusSec))),
        running: Boolean(f.running || false),
        endAt: Number(f.endAt || 0),
        soundOn: f.soundOn !== false,
        topicLabel: typeof f.topicLabel === "string" ? f.topicLabel : "Ready to focus on CS3803!"
      },
      activeTab: VALID_TABS.has(p.activeTab) ? p.activeTab : "tutorials",
      activeRoom: typeof p.activeRoom === "string" ? p.activeRoom : "closet",
      gardenCollapsed: Boolean(p.gardenCollapsed || false),
      updatedAt: Number(p.updatedAt || 0)
    };
  }

  let state = loadState();
  let activeTab = state.activeTab || "tutorials";
  let activeRoom = state.activeRoom || "closet"; // 'kitchen' | 'washroom' | 'bedroom' | 'closet'
  let roomWashroomMode = "bath"; // 'bath' | 'potty' | 'idle'
  let activeFilter = "all";
  let searchQuery = "";
  let displayedOverallPct = 0;
  let lastMilestone = 0;
  let knownUnlockedTutIds = new Set();
  let saveFlashTimer = null;

  function loadState() {
    const keys = [STORAGE_KEY, BACKUP_STORAGE_KEY, "cs3803_bunny_tracker_v1"];
    for (const k of keys) {
      try {
        const raw = localStorage.getItem(k);
        if (raw) {
          return normalizeState(JSON.parse(raw));
        }
      } catch (_) {}
    }
    return normalizeState(null);
  }

  function getResolvedOutfit() {
    const w = DATA.wardrobe;
    return {
      outfitMode: state.outfit.outfitMode || "dress",
      fur: w.furColors.find((x) => x.id === state.outfit.furId) || w.furColors[0],
      hairStyle: state.outfit.hairStyle || "classic",
      hairColor: w.hairColors.find((x) => x.id === state.outfit.hairColorId) || w.hairColors[0],
      gown: w.gowns.find((x) => x.id === state.outfit.gownId) || w.gowns[0],
      top: w.tops.find((x) => x.id === state.outfit.topId) || w.tops[0],
      skirt: w.skirts.find((x) => x.id === state.outfit.skirtId) || w.skirts[0],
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

  function openProgressDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("No IndexedDB"));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function idbWriteState(snapshot) {
    openProgressDB()
      .then((db) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(snapshot, IDB_KEY);
      })
      .catch(() => {});
  }

  function idbReadState() {
    return openProgressDB().then(
      (db) =>
        new Promise((resolve) => {
          const tx = db.transaction(IDB_STORE, "readonly");
          const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        })
    );
  }

  function cacheWriteState(serialized) {
    if (!("caches" in window)) return;
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.put(
          CACHE_URL,
          new Response(serialized, { headers: { "Content-Type": "application/json" } })
        )
      )
      .catch(() => {});
  }

  function cacheReadState() {
    if (!("caches" in window)) return Promise.resolve(null);
    return caches
      .open(CACHE_NAME)
      .then((cache) => cache.match(CACHE_URL))
      .then((res) => (res ? res.json() : null))
      .catch(() => null);
  }

  function requestPersistentStorage() {
    if (navigator.storage && typeof navigator.storage.persist === "function") {
      navigator.storage.persist().catch(() => {});
    }
  }

  function countStateProgress(s) {
    if (!s) return 0;
    return (
      Object.keys(s.done || {}).length +
      Object.keys(s.extraChecks || {}).length +
      Object.keys(s.quizSolved || {}).length +
      Number(s.focusSessions || 0) +
      Number(s.bonusCarrots || 0)
    );
  }

  function updateSaveIndicator(ok) {
    const pill = document.getElementById("save-status-pill");
    if (!pill) return;
    if (!ok) {
      pill.textContent = "⚠️ Use Export to save";
      pill.classList.remove("is-saving");
      pill.classList.add("is-warn");
      return;
    }
    pill.classList.remove("is-warn");
    pill.textContent = "💾 Saved ✓";
    pill.classList.add("is-saving");
    clearTimeout(saveFlashTimer);
    saveFlashTimer = setTimeout(() => {
      pill.classList.remove("is-saving");
      pill.textContent = "💾 Auto-saved";
    }, 1200);
  }

  function saveState(forceOverwrite = false) {
    if (!forceOverwrite) {
      try {
        const existingRaw = localStorage.getItem(STORAGE_KEY);
        if (existingRaw) {
          const remote = normalizeState(JSON.parse(existingRaw));
          if (remote.updatedAt > state.updatedAt && countStateProgress(remote) > countStateProgress(state)) {
            state.done = { ...remote.done, ...state.done };
            state.extraChecks = { ...remote.extraChecks, ...state.extraChecks };
            state.quizSolved = { ...remote.quizSolved, ...state.quizSolved };
            state.bonusCarrots = Math.max(state.bonusCarrots, remote.bonusCarrots);
            state.focusSessions = Math.max(state.focusSessions, remote.focusSessions);
          }
        }
      } catch (_) {}
    }
    state.activeTab = activeTab;
    state.activeRoom = activeRoom;
    state.updatedAt = Date.now();
    const serialized = JSON.stringify(state);
    let lsOk = false;
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
      localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
      lsOk = true;
    } catch (_) {}
    idbWriteState(state);
    cacheWriteState(serialized);
    updateSaveIndicator(lsOk);
  }

  function syncTabButtons() {
    document.querySelectorAll(".nav-tab").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === activeTab);
    });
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

    const targetIds = DATA.days.flatMap((d) => (d.targets || []).map((_, idx) => `${d.id}-target-${idx}`));
    const targetsDone = targetIds.filter((k) => state.extraChecks[k]).length;
    const treats = totalDone + state.bonusCarrots;
    const tutShare = tutItems.length ? (tutItemsDone / tutItems.length) * 30 : 0;
    const babyShare = DATA.tutorials.length ? (unlockedTuts.length / DATA.tutorials.length) * 20 : 0;
    const planDenom = planTopics.length + targetIds.length;
    const planShare = planDenom ? ((planDone + targetsDone) / planDenom) * 25 : 0;
    const refDenom = syllabusTopics.length + filesTotal;
    const refShare = refDenom ? ((syllabusDone + filesDone) / refDenom) * 15 : 0;
    const treatShare = Math.min(1, treats / 60) * 10;
    const roadPct = Math.min(100, Math.round(tutShare + babyShare + planShare + refShare + treatShare));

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
      roadPct,
      treats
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

    document.getElementById("meadow-fill").style.width = `${m.roadPct}%`;
    document.getElementById("track-runner").style.left = `${Math.min(97, Math.max(2, m.roadPct))}%`;
    const meadowPctEl = document.getElementById("meadow-pct");
    if (meadowPctEl) meadowPctEl.textContent = `${m.roadPct}%`;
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
    const prevClosetScroll = document.querySelector(".closet-panel")
      ? document.querySelector(".closet-panel").scrollTop
      : 0;
    filterBar.style.display = activeTab === "quiz" || activeTab === "palace" ? "none" : "flex";

    if (activeTab === "tutorials") renderTutorialsView(container, justCheckedId);
    else if (activeTab === "palace") renderPalaceView(container);
    else if (activeTab === "plan") renderPlanView(container, justCheckedId);
    else if (activeTab === "syllabus") renderSyllabusView(container, justCheckedId);
    else if (activeTab === "pdfs") renderPdfsView(container, justCheckedId);
    else if (activeTab === "formulas") renderFormulasView(container);
    else if (activeTab === "quiz") renderQuizView(container);

    if (activeTab === "palace" && prevClosetScroll > 0) {
      const nextCloset = document.querySelector(".closet-panel");
      if (nextCloset) nextCloset.scrollTop = prevClosetScroll;
    }

    renderMathIn(container);
  }

  function renderPalaceView(container) {
    const outfit = getResolvedOutfit();
    const unlockedTuts = getUnlockedTutorials();
    const w = DATA.wardrobe;
    const shoeChoices = w.shoes;
    const hairStyleChoices = ["classic", "twintails", "waves", "classic", "hime"];
    const hairColorChoices = w.hairColors;
    const headChoices = ["tiara", "rosecrown", "coquette", "sakura", "starcrown", "sleepbow"];

    const mamaCfg = {
      ...outfit,
      showBed: activeRoom === "bedroom",
      showTub: activeRoom === "washroom" && roomWashroomMode === "bath",
      showPotty: activeRoom === "washroom" && roomWashroomMode === "potty"
    };

    const mamaSVG = window.BunnyCompanion
      ? window.BunnyCompanion.renderBunnySVG(mamaCfg, 232, 232, "palace_mama")
      : "";

    const babiesHtml = unlockedTuts
      .map((tut, idx) => {
        const babyCfg = {
          outfitMode: "dress",
          fur: w.furColors[idx % w.furColors.length] || { id: "blush", tint: tut.baby.furMain },
          hairStyle: hairStyleChoices[idx % hairStyleChoices.length],
          hairColor: hairColorChoices[idx % hairColorChoices.length] || outfit.hairColor,
          gown: tut.baby,
          shoe: shoeChoices[idx % shoeChoices.length],
          headpiece: headChoices[idx % headChoices.length],
          accessory: idx % 2 === 0 ? "pearls" : "wings"
        };
        const svg = window.BunnyCompanion ? window.BunnyCompanion.renderBunnySVG(babyCfg, 92, 95, `palace_${tut.id}`) : "";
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
      roomTitle = outfit.outfitMode === "separates"
        ? `👗 Dressing Room • ${outfit.top.name} + ${outfit.skirt.name}`
        : `👗 Dressing Room • ${outfit.gown.name}`;
      controlsHtml = `
        <button class="room-action-btn" data-palace-action="randomize">🎲 Randomize Anime Look!</button>
        <button class="room-action-btn" data-palace-action="twirl">✨ Princess Twirl!</button>
      `;
    }

    const isSep = outfit.outfitMode === "separates";
    const closetHtml = `
      <aside class="closet-panel">
        <div class="closet-head">
          <h3>✨ Anime Princess Salon</h3>
          <span class="meta-chip fire">${unlockedTuts.length}/9 Babies</span>
        </div>

        <div class="outfit-mode-switch">
          <button class="mode-switch-btn ${!isSep ? "active" : ""}" data-outfit-mode="dress">👗 Full Princess Dress</button>
          <button class="mode-switch-btn ${isSep ? "active" : ""}" data-outfit-mode="separates">👚 Top + Skirt Mix</button>
        </div>

        <div>
          <div class="closet-cat-title">💇‍♀️ Anime Hair Style (6)</div>
          <div class="closet-options-grid">
            ${w.hairStyles
              .map(
                (h) => `
              <button class="closet-item-btn ${state.outfit.hairStyle === h.id ? "selected" : ""}" data-pick-hair="${h.id}">
                <span style="font-size:1.1rem">${h.emoji}</span>
                <span>${h.name}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="closet-cat-title">🌈 Anime Hair Color (6)</div>
          <div class="closet-options-grid">
            ${w.hairColors
              .map(
                (c) => `
              <button class="closet-item-btn ${state.outfit.hairColorId === c.id ? "selected" : ""}" data-pick-haircolor="${c.id}">
                <span class="closet-swatch" style="background:linear-gradient(135deg,${c.shine},${c.mid});border-color:${c.dark}"></span>
                <span>${c.name}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="closet-cat-title">👗 Princess Ballgowns (6)</div>
          <div class="closet-options-grid">
            ${w.gowns
              .map(
                (g) => `
              <button class="closet-item-btn ${!isSep && state.outfit.gownId === g.id ? "selected" : ""}" data-pick-gown="${g.id}">
                <span class="closet-swatch" style="background:linear-gradient(135deg,${g.tulle},${g.dress})"></span>
                <span>${g.name.replace(" Ballgown", "").replace(" Gown", "")}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="closet-cat-title">👚 Cute Anime Tops (5)</div>
          <div class="closet-options-grid">
            ${w.tops
              .map(
                (t) => `
              <button class="closet-item-btn ${isSep && state.outfit.topId === t.id ? "selected" : ""}" data-pick-top="${t.id}">
                <span class="closet-swatch" style="background:${t.main};border-color:${t.dark}"></span>
                <span>${t.name}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <div class="closet-cat-title">🩰 Mix &amp; Match Skirts (5)</div>
          <div class="closet-options-grid">
            ${w.skirts
              .map(
                (s) => `
              <button class="closet-item-btn ${isSep && state.outfit.skirtId === s.id ? "selected" : ""}" data-pick-skirt="${s.id}">
                <span class="closet-swatch" style="background:linear-gradient(135deg,${s.tulle},${s.main});border-color:${s.dark}"></span>
                <span>${s.name}</span>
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
          <div class="closet-cat-title">🎨 Mochi's Fur Color (${w.furColors.length})</div>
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
          <button class="room-tab-btn ${activeRoom === "closet" ? "active" : ""}" data-room="closet">👗 Dressing Room &amp; Salon</button>
          <button class="room-tab-btn ${activeRoom === "kitchen" ? "active" : ""}" data-room="kitchen">🍓 Dining Kitchen</button>
          <button class="room-tab-btn ${activeRoom === "washroom" ? "active" : ""}" data-room="washroom">🛁 Washroom &amp; Spa</button>
          <button class="room-tab-btn ${activeRoom === "bedroom" ? "active" : ""}" data-room="bedroom">🛏️ Princess Bedroom</button>
        </div>

        <div class="palace-grid">
          <div class="room-stage room-${activeRoom} ${activeRoom === "bedroom" && state.sleeping ? "lights-off" : ""}">
            <div class="room-sparkles" aria-hidden="true">
              <span style="left:8%;top:18%;animation-delay:0s;">✨</span>
              <span style="left:24%;top:32%;animation-delay:0.6s;">✦</span>
              <span style="left:42%;top:14%;animation-delay:1.1s;">✧</span>
              <span style="left:65%;top:22%;animation-delay:0.3s;">✨</span>
              <span style="left:86%;top:28%;animation-delay:1.5s;">✦</span>
              <span style="left:14%;top:68%;animation-delay:0.9s;">✧</span>
              <span style="left:36%;top:74%;animation-delay:1.7s;">✨</span>
              <span style="left:62%;top:72%;animation-delay:0.4s;">✦</span>
              <span style="left:82%;top:64%;animation-delay:1.2s;">✨</span>
              <span style="left:52%;top:42%;animation-delay:2.0s;">✧</span>
            </div>
            <div class="room-top-hud">
              <span class="room-title-badge">${roomTitle}</span>
              <span class="room-title-badge">❤️ ${state.health}% • 🍓 ${state.hunger}% • 🫧 ${state.washroom}% • 😴 ${state.sleep}%</span>
            </div>

            <div class="room-characters-stage">
              <div class="palace-mama-wrap ${state.sleeping ? "is-sleeping" : ""} ${activeRoom === "washroom" && roomWashroomMode === "bath" ? "is-washroom" : ""} ${activeRoom === "washroom" && roomWashroomMode === "potty" ? "is-potty" : ""}" id="palace-mama-stage" title="Click Princess Mochi!">
                <div class="sleep-zzz" aria-hidden="true"><span>Z</span><span>z</span><span>z</span><span>💤</span></div>
                <div class="washroom-bubbles" aria-hidden="true"><span>🫧</span><span>✨</span><span>🫧</span></div>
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
    const meta = DATA.meta || {};
    const bannerHtml = !searchQuery && activeFilter === "all" ? `
      <section class="day-card plan-overview-card">
        <div class="plan-strategy-grid">
          <div class="plan-info-pill">
            <span class="plan-info-label">🚀 Starting Now</span>
            <strong>${meta.currentStatus || "Day 1 Starts Now: 8:00 PM (Sun 6 Dec)"}</strong>
          </div>
          <div class="plan-info-pill">
            <span class="plan-info-label">🕒 Schedule</span>
            <strong>${meta.studyTimePerDay || "Day 1: 8:00 PM – 12:30 AM • Day 2: 9:00 AM – 1:00 PM"}</strong>
          </div>
          <div class="plan-info-pill">
            <span class="plan-info-label">📝 Strategy</span>
            <strong>${meta.strategy || "Learn concepts first, then practice questions"}</strong>
          </div>
          <div class="plan-info-pill goal-pill">
            <span class="plan-info-label">💗 Exam: Tuesday, 8 December</span>
            <strong>${meta.goal || "All the best for your SEE! 💗"}</strong>
          </div>
        </div>
      </section>
    ` : "";

    const html = DATA.days
      .map((day) => {
        const doneCount = day.topics.filter((t) => state.done[t.id]).length;
        const pct = Math.round((doneCount / day.topics.length) * 100);
        const visibleTopics = day.topics.filter((t) => matchesFilter(t, !!state.done[t.id]));
        if (visibleTopics.length === 0 && (searchQuery || activeFilter !== "all")) return "";

        const headingPrefix = day.dayLabel || `Day ${day.dayNum}`;
        const breaks = Array.isArray(day.breaks) ? day.breaks : [];
        const showBreaks = !searchQuery && activeFilter === "all";
        const targets = Array.isArray(day.targets) ? day.targets : [];
        const targetsHtml = targets.length ? `
          <div class="day-targets-card">
            <div class="plan-extra-title">${day.targetsTitle || `🎯 ${headingPrefix} Targets`}</div>
            <ul class="extra-check-list">${targets.map((tgt, idx) => {
              const key = `${day.id}-target-${idx}`;
              const checked = !!state.extraChecks[key];
              return `<li class="extra-check-item ${checked ? "is-done" : ""}" data-toggle-extra="${key}"><span class="extra-check-box">${checked ? "✓" : ""}</span><span>${tgt}</span></li>`;
            }).join("")}</ul>
          </div>
        ` : "";

        return `
          <section class="day-card">
            <div class="day-header">
              <div class="day-badge-group">
                <div class="day-pill" style="background:${day.color}">
                  <span class="d-date">${day.dateLabel}</span>
                  <span class="d-time">${day.timeSlot}</span>
                </div>
                <div class="day-title-wrap">
                  <h2>${headingPrefix} – ${day.title}</h2>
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
            <div class="day-note">🎯 ${day.note}</div>

            <div class="topics-list">
              ${visibleTopics
                .map((t) => {
                  const isDone = !!state.done[t.id];
                  const popClass = justCheckedId === t.id && isDone ? "just-checked" : "";
                  const afterBreaks = showBreaks ? breaks.filter((b) => b.afterTopicId === t.id) : [];
                  const breaksHtml = afterBreaks
                    .map((b) => {
                      const bDone = !!state.extraChecks[b.id];
                      return `
                        <div class="break-slot-row ${bDone ? "is-done" : ""}" data-toggle-extra="${b.id}">
                          <div class="break-slot-left">
                            <span class="extra-check-box">${bDone ? "✓" : ""}</span>
                            <span class="meta-chip break-time-chip">🕒 ${b.timeRange}</span>
                            <span class="break-slot-label">${b.label}</span>
                          </div>
                          <span class="break-slot-tag">☕ Short Break</span>
                        </div>
                      `;
                    })
                    .join("");

                  return `
                    <div class="topic-item ${isDone ? "is-done" : ""} ${popClass}" data-toggle-id="${t.id}" data-title="${escapeHtml(t.title)}">
                      <div class="topic-left">
                        <div class="custom-check">${isDone ? "✓" : ""}</div>
                        <div class="topic-body">
                          <div class="topic-title">${t.title}</div>
                          <div class="topic-meta">
                            ${t.timeRange ? `<span class="meta-chip time-range-chip">🕒 ${t.timeRange}</span>` : ""}
                            <span class="meta-chip">⏱ ${t.minutes} min</span>
                            ${t.highYield ? '<span class="meta-chip fire">🔥 High-Yield</span>' : ""}
                            <span class="meta-chip">📖 ${t.source}</span>
                          </div>
                          <div class="topic-formula-preview"><span data-latex="${escapeHtml(t.formula)}"></span></div>
                        </div>
                      </div>
                      <button class="inspect-btn" data-inspect-plan="${t.id}">📐 Formula & Example</button>
                    </div>
                    ${breaksHtml}
                  `;
                })
                .join("")}
            </div>

            ${targetsHtml}
          </section>
        `;
      })
      .join("");

    const keyFormulas = Array.isArray(meta.keyFormulasToRemember) ? meta.keyFormulasToRemember : [];
    const quickTips = Array.isArray(meta.quickTips) ? meta.quickTips : [];
    const bottomSummaryHtml = !searchQuery && activeFilter === "all" && (keyFormulas.length || quickTips.length || meta.rememberNote) ? `
      <section class="day-card plan-tips-card">
        <div class="plan-summary-3col">
          ${keyFormulas.length ? `
            <div class="plan-extra-box quick-rev-box">
              <div class="plan-extra-title">⭐ Key Formulas to Remember</div>
              <ul class="key-formulas-list">${keyFormulas.map((kf) => `<li><span class="kf-star">⭐</span><span class="kf-math" data-latex="${escapeHtml(kf.latex)}"></span></li>`).join("")}</ul>
            </div>
          ` : ""}
          ${quickTips.length ? `
            <div class="plan-extra-box tips-box">
              <div class="plan-extra-title">✔ Quick Tips</div>
              <ul class="quick-tips-list">${quickTips.map((tip) => `<li><span>✔</span><span>${tip}</span></li>`).join("")}</ul>
            </div>
          ` : ""}
          <div class="plan-extra-box remember-box">
            <div class="plan-extra-title">💗 You've Got This!</div>
            <p class="remember-text">Study smart, stay calm, and give your best!</p>
            <div class="theory-warning-pill">💗 All the best for your SEE!</div>
          </div>
        </div>
      </section>
    ` : "";

    container.innerHTML = `<div class="section-stack">${html ? `${bannerHtml}${html}${bottomSummaryHtml}` : emptyStateHtml()}</div>`;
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
  // STUDY FOCUS TIMER CONTROLLER (Exact Wall-Clock Sync)
  // ===================================================
  let focusIntervalId = null;

  function playChime() {
    if (!state.focus.soundOn) return;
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

  function syncFocusPresetUI() {
    const activeMins = Math.round(state.focus.totalSeconds / 60);
    document.querySelectorAll(".preset-btn").forEach((b) => {
      b.classList.toggle("active", Number(b.getAttribute("data-mins")) === activeMins);
    });
    const soundBtn = document.getElementById("sound-toggle");
    if (soundBtn) soundBtn.textContent = state.focus.soundOn ? "🔔" : "🔕";
  }

  function renderFocusTimer() {
    const f = state.focus;
    const mins = Math.floor(f.remainingSeconds / 60);
    const secs = f.remainingSeconds % 60;
    const clockText = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    document.getElementById("focus-clock").textContent = clockText;
    document.getElementById("focus-topic-label").textContent = f.topicLabel;
    document.getElementById("focus-state-tag").textContent = f.running ? "FOCUSING ✨" : "READY";
    document.getElementById("focus-start-btn").textContent = f.running ? "⏸ Pause" : "▶ Start";
    document.getElementById("focus-panel").classList.toggle("is-running", f.running);
    document.getElementById("focus-sessions-pill").textContent = `🌟 ${state.focusSessions} Focus Sessions (+3 🥕/session)`;
    document.title = f.running ? `⏱️ ${clockText} • ${BASE_TITLE}` : BASE_TITLE;

    const circ = 314.16;
    const ratio = f.totalSeconds > 0 ? f.remainingSeconds / f.totalSeconds : 0;
    document.getElementById("focus-ring-circle").style.strokeDashoffset = `${circ * (1 - ratio)}`;
  }

  function clearFocusTicker() {
    clearInterval(focusIntervalId);
    focusIntervalId = null;
  }

  function stopFocus(shouldSave = true) {
    if (state.focus.running && state.focus.endAt > 0) {
      state.focus.remainingSeconds = Math.max(0, Math.ceil((state.focus.endAt - Date.now()) / 1000));
    }
    state.focus.running = false;
    state.focus.endAt = 0;
    clearFocusTicker();
    if (shouldSave) saveState();
    renderFocusTimer();
  }

  function completeFocusSession() {
    state.focus.running = false;
    state.focus.endAt = 0;
    clearFocusTicker();
    playChime();
    state.focusSessions += 1;
    state.bonusCarrots += 3;
    state.focus.remainingSeconds = state.focus.totalSeconds;
    saveState();
    updateDashboard(false);
    launchConfetti(90);
    if (window.BunnyCompanion) {
      window.BunnyCompanion.celebrate("Focus Session Complete! +3 🥕 Treats! 🎉");
    }
    renderFocusTimer();
  }

  function tickFocus() {
    if (!state.focus.running || !state.focus.endAt) return;
    const rem = Math.ceil((state.focus.endAt - Date.now()) / 1000);
    if (rem <= 0) {
      completeFocusSession();
      return;
    }
    if (rem !== state.focus.remainingSeconds) {
      state.focus.remainingSeconds = rem;
      renderFocusTimer();
    }
  }

  function ensureFocusTicker() {
    clearFocusTicker();
    if (state.focus.running) {
      focusIntervalId = setInterval(tickFocus, 250);
    }
  }

  function resumeFocusIfNeeded() {
    clearFocusTicker();
    syncFocusPresetUI();
    if (state.focus.running && state.focus.endAt > 0) {
      tickFocus();
      if (state.focus.running) ensureFocusTicker();
    } else {
      state.focus.running = false;
      renderFocusTimer();
    }
  }

  function setFocusDuration(minutes, label) {
    stopFocus(false);
    state.focus.totalSeconds = minutes * 60;
    state.focus.remainingSeconds = minutes * 60;
    state.focus.endAt = 0;
    if (label) state.focus.topicLabel = label;
    saveState();
    syncFocusPresetUI();
    renderFocusTimer();
  }

  function startFocus() {
    if (state.focus.running) {
      stopFocus(true);
      return;
    }
    if (state.focus.remainingSeconds <= 0) {
      state.focus.remainingSeconds = state.focus.totalSeconds;
    }
    state.focus.running = true;
    state.focus.endAt = Date.now() + state.focus.remainingSeconds * 1000;
    saveState();
    renderFocusTimer();
    if (window.BunnyCompanion) window.BunnyCompanion.say(`Focus timer started! You got this! ⏱️`, 2500);
    ensureFocusTicker();
  }

  document.getElementById("focus-start-btn").addEventListener("click", startFocus);
  document.getElementById("focus-reset-btn").addEventListener("click", () => {
    stopFocus(false);
    state.focus.remainingSeconds = state.focus.totalSeconds;
    state.focus.endAt = 0;
    saveState();
    renderFocusTimer();
  });
  document.getElementById("sound-toggle").addEventListener("click", () => {
    state.focus.soundOn = !state.focus.soundOn;
    saveState();
    syncFocusPresetUI();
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
    roomWashroomMode = "potty";
    saveState();
    updateCareUI();
    if (activeTab === "palace") renderActiveTab();
    if (window.BunnyCompanion) window.BunnyCompanion.doWashroom("potty");
  });

  document.getElementById("bath-btn").addEventListener("click", () => {
    state.sleeping = false;
    state.washroom = 100;
    state.health = clampCare(state.health + 12);
    roomWashroomMode = "bath";
    saveState();
    updateCareUI();
    if (activeTab === "palace") renderActiveTab();
    if (window.BunnyCompanion) window.BunnyCompanion.doWashroom("bath");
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
    syncTabButtons();
    saveState();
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
    state.outfit.outfitMode = "dress";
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
      saveState();
      renderActiveTab();
      return;
    }

    const outfitModeBtn = e.target.closest("[data-outfit-mode]");
    if (outfitModeBtn) {
      state.outfit.outfitMode = outfitModeBtn.getAttribute("data-outfit-mode");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      return;
    }

    const pickHair = e.target.closest("[data-pick-hair]");
    if (pickHair) {
      state.outfit.hairStyle = pickHair.getAttribute("data-pick-hair");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate("💇‍♀️ Kawaii anime hairstyle equipped! ✨");
      return;
    }

    const pickHairColor = e.target.closest("[data-pick-haircolor]");
    if (pickHairColor) {
      state.outfit.hairColorId = pickHairColor.getAttribute("data-pick-haircolor");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate("🌈 Silky anime hair color looks dreamy! 💕");
      return;
    }

    const pickGown = e.target.closest("[data-pick-gown]");
    if (pickGown) {
      state.outfit.outfitMode = "dress";
      state.outfit.gownId = pickGown.getAttribute("data-pick-gown");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate("👗 Gorgeous new princess ballgown! ✨");
      return;
    }

    const pickTop = e.target.closest("[data-pick-top]");
    if (pickTop) {
      state.outfit.outfitMode = "separates";
      state.outfit.topId = pickTop.getAttribute("data-pick-top");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate("👚 Cute anime top equipped! Mix & match with any skirt! ✨");
      return;
    }

    const pickSkirt = e.target.closest("[data-pick-skirt]");
    if (pickSkirt) {
      state.outfit.outfitMode = "separates";
      state.outfit.skirtId = pickSkirt.getAttribute("data-pick-skirt");
      saveState();
      syncOutfitToBunny();
      renderActiveTab();
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate("🩰 Stylish skirt equipped! 💕");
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
        roomWashroomMode = act;
        saveState();
        updateCareUI();
        renderActiveTab();
        if (window.BunnyCompanion) window.BunnyCompanion.doWashroom(act);
      } else if (act === "dry") {
        roomWashroomMode = "idle";
        renderActiveTab();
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
          outfitMode: Math.random() > 0.45 ? "separates" : "dress",
          furId: w.furColors[Math.floor(Math.random() * w.furColors.length)].id,
          hairStyle: w.hairStyles[Math.floor(Math.random() * w.hairStyles.length)].id,
          hairColorId: w.hairColors[Math.floor(Math.random() * w.hairColors.length)].id,
          gownId: w.gowns[Math.floor(Math.random() * w.gowns.length)].id,
          topId: w.tops[Math.floor(Math.random() * w.tops.length)].id,
          skirtId: w.skirts[Math.floor(Math.random() * w.skirts.length)].id,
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

    const palaceBabyEl = e.target.closest("[data-palace-baby]");
    if (palaceBabyEl) {
      const babyName = palaceBabyEl.getAttribute("data-palace-baby");
      launchConfetti(18, e.clientX, e.clientY);
      if (window.BunnyCompanion) window.BunnyCompanion.celebrate(`🎀 Princess ${babyName} twirls happily! ✨`);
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
        if (found) return openTopicModal(found, `${d.dayLabel || `Day ${d.dayNum}`} • ${found.tag}`);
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
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate(`${day.dayLabel || `Day ${day.dayNum}`} CRUSHED! 🎉`);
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

    const extraEl = e.target.closest("[data-toggle-extra]");
    if (extraEl) {
      const key = extraEl.getAttribute("data-toggle-extra");
      if (state.extraChecks[key]) delete state.extraChecks[key];
      else state.extraChecks[key] = true;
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
      activeTab = btn.getAttribute("data-tab");
      syncTabButtons();
      saveState();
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

  const importFileInput = document.getElementById("import-file-input");
  document.getElementById("import-btn").addEventListener("click", () => {
    importFileInput.value = "";
    importFileInput.click();
  });
  importFileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = normalizeState(JSON.parse(String(reader.result || "{}")));
        state = imported;
        activeTab = state.activeTab || activeTab;
        activeRoom = state.activeRoom || activeRoom;
        knownUnlockedTutIds = new Set(getUnlockedTutorials().map((t) => t.id));
        saveState(true);
        syncTabButtons();
        syncOutfitToBunny();
        resumeFocusIfNeeded();
        updateDashboard(false);
        renderActiveTab();
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate("💾 Progress restored from backup! 🌸");
      } catch (_) {
        alert("Could not read that JSON backup file. Please select a valid exported cs3803-pookie-progress.json file.");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (!confirm("Reset all checked topics, princess babies, and treats back to 0?")) return;
    clearFocusTicker();
    state = {
      done: {},
      extraChecks: {},
      quizSolved: {},
      bonusCarrots: 0,
      health: 92,
      hunger: 78,
      washroom: 86,
      sleep: 88,
      sleeping: false,
      frockIdx: state.frockIdx,
      outfit: state.outfit,
      focusSessions: 0,
      focus: {
        totalSeconds: state.focus.totalSeconds,
        remainingSeconds: state.focus.totalSeconds,
        running: false,
        endAt: 0,
        soundOn: state.focus.soundOn,
        topicLabel: "Ready to focus on CS3803!"
      },
      activeTab,
      activeRoom,
      updatedAt: Date.now()
    };
    lastMilestone = 0;
    knownUnlockedTutIds = new Set();
    saveState(true);
    if (window.BunnyCompanion) window.BunnyCompanion.setSleeping(false);
    resumeFocusIfNeeded();
    updateDashboard(false);
    renderActiveTab();
    if (window.BunnyCompanion) window.BunnyCompanion.say("Fresh start! Complete 1 Tutorial to welcome Princess Boba! 👑", 3000);
  });

  // Live Exam Countdown & Exact Local Clock (ticks every second)
  function updateCountdown() {
    const now = new Date();
    const target = new Date(DATA.meta.examDateISO).getTime();
    const diff = target - now.getTime();
    const el = document.getElementById("countdown-timer");
    if (diff <= 0) {
      el.textContent = "EXAM DAY! Good Luck! 🎓";
    } else {
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      el.textContent = `${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s left`;
    }
    const clockEl = document.getElementById("live-clock-pill");
    if (clockEl) {
      const dateStr = now.toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        day: "numeric",
        month: "short"
      });
      const timeStr = now
        .toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true
        })
        .toUpperCase();
      clockEl.textContent = `🇮🇳 ${dateStr} • ${timeStr} IST`;
    }
  }
  updateCountdown();
  setInterval(updateCountdown, 250);

  function applyGardenCollapsedUI() {
    const bar = document.getElementById("bunny-garden-bar");
    const btn = document.getElementById("garden-toggle-btn");
    const collapsed = Boolean(state.gardenCollapsed);
    document.body.classList.toggle("garden-collapsed", collapsed);
    if (bar) bar.classList.toggle("is-minimized", collapsed);
    if (btn) btn.textContent = collapsed ? "🌸 Show Garden" : "▼ Hide Garden";
  }

  const gardenToggleBtn = document.getElementById("garden-toggle-btn");
  if (gardenToggleBtn) {
    gardenToggleBtn.addEventListener("click", () => {
      state.gardenCollapsed = !state.gardenCollapsed;
      applyGardenCollapsedUI();
      saveState();
    });
  }

  // Initial Setup
  requestPersistentStorage();
  knownUnlockedTutIds = new Set(getUnlockedTutorials().map((t) => t.id));
  syncTabButtons();
  applyGardenCollapsedUI();
  renderPantry();
  resumeFocusIfNeeded();
  syncOutfitToBunny();
  if (window.BunnyCompanion && state.sleeping) {
    window.BunnyCompanion.setSleeping(true);
  }
  updateDashboard(false);
  renderActiveTab();

  // Restore from IndexedDB or Cache API backup if localStorage was cleared
  Promise.all([idbReadState().catch(() => null), cacheReadState().catch(() => null)])
    .then(([idbState, cacheState]) => {
      const candidates = [idbState, cacheState].filter(Boolean).map(normalizeState);
      if (!candidates.length) {
        if (countStateProgress(state) > 0) saveState();
        return;
      }
      candidates.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      const best = candidates[0];
      const localCount = countStateProgress(state);
      const bestCount = countStateProgress(best);
      if ((localCount === 0 && bestCount > 0) || best.updatedAt > state.updatedAt) {
        state = best;
        activeTab = state.activeTab || activeTab;
        activeRoom = state.activeRoom || activeRoom;
        knownUnlockedTutIds = new Set(getUnlockedTutorials().map((t) => t.id));
        try {
          const serialized = JSON.stringify(state);
          localStorage.setItem(STORAGE_KEY, serialized);
          localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
        } catch (_) {}
        syncTabButtons();
        applyGardenCollapsedUI();
        syncOutfitToBunny();
        if (window.BunnyCompanion) window.BunnyCompanion.setSleeping(Boolean(state.sleeping));
        resumeFocusIfNeeded();
        updateDashboard(false);
        renderActiveTab();
      } else if (localCount > 0 && bestCount === 0) {
        saveState();
      }
    })
    .catch(() => {});

  function syncFromLocalStorageIfNewer() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const incoming = normalizeState(JSON.parse(raw));
      if (incoming.updatedAt > state.updatedAt) {
        state = incoming;
        activeTab = state.activeTab || activeTab;
        activeRoom = state.activeRoom || activeRoom;
        knownUnlockedTutIds = new Set(getUnlockedTutorials().map((t) => t.id));
        syncTabButtons();
        applyGardenCollapsedUI();
        syncOutfitToBunny();
        resumeFocusIfNeeded();
        updateDashboard(false);
        renderActiveTab();
      }
    } catch (_) {}
  }

  // Keep multiple open tabs synchronized so one tab never overwrites another's ticks
  window.addEventListener("storage", (e) => {
    if ((e.key === STORAGE_KEY || e.key === BACKUP_STORAGE_KEY) && e.newValue) {
      syncFromLocalStorageIfNewer();
    }
  });

  window.addEventListener("pageshow", () => {
    syncFromLocalStorageIfNewer();
    updateCountdown();
    tickFocus();
  });
  window.addEventListener("focus", () => {
    syncFromLocalStorageIfNewer();
    updateCountdown();
    tickFocus();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      syncFromLocalStorageIfNewer();
      updateCountdown();
      tickFocus();
    }
  });

  window.addEventListener("pagehide", () => saveState());
  window.addEventListener("beforeunload", () => saveState());

  window.addEventListener("bunny-assets-ready", () => {
    if (activeTab === "palace") renderActiveTab();
  });

  window.addEventListener("load", () => {
    renderMathIn(document.body);
  });
})();
