(function () {
  const STORAGE_KEY = "cs3803_bunny_tracker_v1";
  const DATA = window.PROB_DATA;

  let state = loadState();
  let activeTab = "plan";
  let activeFilter = "all";
  let searchQuery = "";
  let displayedOverallPct = 0;
  let lastMilestone = 0;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          done: parsed.done || {},
          quizSolved: parsed.quizSolved || {},
          bonusCarrots: Number(parsed.bonusCarrots || 0)
        };
      }
    } catch (_) {}
    return { done: {}, quizSolved: {}, bonusCarrots: 0 };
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
    const colors = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#a855f7"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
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
      p.vy += 0.22; // gravity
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
    if (particles.length > 0) {
      requestAnimationFrame(stepConfetti);
    } else {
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

  // Compute All Progress Metrics
  function getMetrics() {
    const planTopics = DATA.days.flatMap((d) => d.topics);
    const planDone = planTopics.filter((t) => state.done[t.id]).length;
    const planMinutesTotal = planTopics.reduce((s, t) => s + t.minutes, 0);
    const planMinutesDone = planTopics.filter((t) => state.done[t.id]).reduce((s, t) => s + t.minutes, 0);

    const syllabusTopics = DATA.modules.flatMap((m) => m.subtopics);
    const syllabusDone = syllabusTopics.filter((s) => state.done[s.id]).length;

    const filesTotal = DATA.filesChecklist.length;
    const filesDone = DATA.filesChecklist.filter((f) => state.done[f.id]).length;

    const totalItems = planTopics.length + syllabusTopics.length + filesTotal;
    const totalDone = planDone + syllabusDone + filesDone;
    const overallPct = totalItems ? Math.round((totalDone / totalItems) * 100) : 0;

    const carrots = totalDone + state.bonusCarrots;

    return {
      planDone,
      planTotal: planTopics.length,
      planPct: planTopics.length ? Math.round((planDone / planTopics.length) * 100) : 0,
      hoursDone: (planMinutesDone / 60).toFixed(1),
      hoursTotal: (planMinutesTotal / 60).toFixed(1),
      hoursPct: planMinutesTotal ? Math.round((planMinutesDone / planMinutesTotal) * 100) : 0,
      syllabusDone,
      syllabusTotal: syllabusTopics.length,
      syllabusPct: syllabusTopics.length ? Math.round((syllabusDone / syllabusTopics.length) * 100) : 0,
      filesDone,
      filesTotal,
      filesPct: filesTotal ? Math.round((filesDone / filesTotal) * 100) : 0,
      totalDone,
      totalItems,
      overallPct,
      carrots
    };
  }

  function getBunnyLevel(pct) {
    if (pct >= 100) return { emoji: "🎓", label: "Level 6: SEE Master Bunny!" };
    if (pct >= 75) return { emoji: "🦸‍♀️", label: "Level 5: Hero Cape Bunny" };
    if (pct >= 50) return { emoji: "🌟", label: "Level 4: Super Star Bunny" };
    if (pct >= 25) return { emoji: "🤓", label: "Level 3: Smart Glasses Bunny" };
    if (pct >= 1) return { emoji: "✏️", label: "Level 2: Hopping Study Bunny" };
    return { emoji: "🐰", label: "Level 1: Cozy Bunny" };
  }

  function updateDashboard(triggerEffects = false) {
    const m = getMetrics();

    // Animate percentage counter smoothly
    const pctEl = document.getElementById("overall-pct");
    const startPct = displayedOverallPct;
    const endPct = m.overallPct;
    const startTime = performance.now();
    function stepNum(now) {
      const p = Math.min(1, (now - startTime) / 500);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(startPct + (endPct - startPct) * eased);
      pctEl.textContent = `${val}%`;
      if (p < 1) requestAnimationFrame(stepNum);
      else displayedOverallPct = endPct;
    }
    requestAnimationFrame(stepNum);

    // SVG Ring Dashoffset (r=58 => circumference = 2*pi*58 = 364.42)
    const circ = 364.42;
    const circle = document.getElementById("main-ring-circle");
    circle.style.strokeDashoffset = `${circ - (circ * m.overallPct) / 100}`;

    document.getElementById("overall-fraction").textContent = `${m.totalDone} / ${m.totalItems} checkpoints`;
    document.getElementById("plan-stat").textContent = `${m.planDone} / ${m.planTotal}`;
    document.getElementById("plan-bar").style.width = `${m.planPct}%`;

    document.getElementById("syllabus-stat").textContent = `${m.syllabusDone} / ${m.syllabusTotal}`;
    document.getElementById("syllabus-bar").style.width = `${m.syllabusPct}%`;

    document.getElementById("pdfs-stat").textContent = `${m.filesDone} / ${m.filesTotal}`;
    document.getElementById("pdfs-bar").style.width = `${m.filesPct}%`;

    document.getElementById("hours-stat").textContent = `${m.hoursDone}h / ${m.hoursTotal}h`;
    document.getElementById("hours-bar").style.width = `${m.hoursPct}%`;

    // Meadow track
    document.getElementById("meadow-fill").style.width = `${m.overallPct}%`;
    document.getElementById("track-runner").style.left = `${Math.min(98, Math.max(2, m.overallPct))}%`;
    document.getElementById("carrot-count").textContent = `🥕 ${m.carrots} Carrots Earned`;

    // Bunny Level
    const lvl = getBunnyLevel(m.overallPct);
    document.getElementById("bunny-level-emoji").textContent = lvl.emoji;
    document.getElementById("bunny-level-text").textContent = lvl.label;
    if (window.BunnyCompanion) {
      window.BunnyCompanion.updateLevelVisuals(m.overallPct);
    }

    // Module quick bars
    const modBarsEl = document.getElementById("module-bars");
    modBarsEl.innerHTML = DATA.modules
      .map((mod) => {
        const done = mod.subtopics.filter((s) => state.done[s.id]).length;
        const pct = Math.round((done / mod.subtopics.length) * 100);
        return `
          <div class="mod-pill">
            <div class="mod-pill-top">
              <span>Mod ${mod.num}</span>
              <span style="color:${mod.color}">${pct}%</span>
            </div>
            <div class="mod-pill-bar">
              <div class="mod-pill-fill" style="width:${pct}%;background:${mod.color}"></div>
            </div>
          </div>
        `;
      })
      .join("");

    // Milestone celebrations
    if (triggerEffects) {
      const milestones = [25, 50, 75, 100];
      for (const ms of milestones) {
        if (m.overallPct >= ms && lastMilestone < ms) {
          launchConfetti(ms === 100 ? 150 : 85);
          if (window.BunnyCompanion) {
            const msg =
              ms === 100
                ? "100% DONE!! SEE EXAM READY! 🎓🏆"
                : `Woohoo! ${ms}% Complete! Keep hopping! 🌟`;
            window.BunnyCompanion.celebrate(msg);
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
    el.style.color = "#ea580c";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function toggleItem(id, clickEvent, labelForBunny) {
    const becomingDone = !state.done[id];
    if (becomingDone) {
      state.done[id] = true;
    } else {
      delete state.done[id];
    }
    saveState();

    if (becomingDone && clickEvent) {
      const cx = clickEvent.clientX || window.innerWidth / 2;
      const cy = clickEvent.clientY || window.innerHeight / 2;
      spawnPopText(cx - 12, cy - 16, "+1 🥕");
      launchConfetti(18, cx, cy);
      if (window.BunnyCompanion) {
        window.BunnyCompanion.celebrate(
          labelForBunny ? `Yay! Finished "${labelForBunny.slice(0, 28)}..."! 🥕` : undefined
        );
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
    filterBar.style.display = activeTab === "quiz" ? "none" : "flex";

    if (activeTab === "plan") renderPlanView(container, justCheckedId);
    else if (activeTab === "syllabus") renderSyllabusView(container, justCheckedId);
    else if (activeTab === "pdfs") renderPdfsView(container, justCheckedId);
    else if (activeTab === "formulas") renderFormulasView(container);
    else if (activeTab === "quiz") renderQuizView(container);

    renderMathIn(container);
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
                <button class="day-complete-btn" data-toggle-day="${day.id}">
                  ${pct === 100 ? "✅ Day Done" : "Mark Day Done"}
                </button>
              </div>
            </div>

            <div class="day-bar-wrap">
              <div class="day-bar-fill" style="width:${pct}%;background:${day.color}"></div>
            </div>

            <div class="pdf-chip-row">
              ${day.pdfs
                .map(
                  (p) => `
                  <span class="pdf-chip">
                    📄 ${p.name}
                    <span class="status-tag status-${p.status}">${p.status}</span>
                  </span>`
                )
                .join("")}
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
                <button class="day-complete-btn" data-toggle-mod="${mod.id}">
                  ${pct === 100 ? "✅ Module Done" : "Mark Mod Done"}
                </button>
              </div>
            </div>

            <div class="day-bar-wrap">
              <div class="day-bar-fill" style="width:${pct}%;background:${mod.color}"></div>
            </div>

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
                            ${s.gap ? '<span class="meta-chip gap">⚠️ Syllabus Gap Topic (Important!)</span>' : '<span class="meta-chip fire">🔥 Covered in Tutorials</span>'}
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

    const html = `
      <section class="day-card">
        <div class="day-header">
          <div class="day-title-wrap">
            <h2>📄 All 17 Study Files, Tutorials & CIE Papers</h2>
            <p>From your uploaded Probability_Theory.zip + Study Plan Checklist — click each file as you finish it!</p>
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

    container.innerHTML = html;
  }

  function renderFormulasView(container) {
    const cards = DATA.modules
      .flatMap((mod) =>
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
            <p>Solve questions to earn <strong>+2 🥕</strong> bonus carrots each and test your 5-mark exam readiness! (${solvedCount}/${DATA.practiceQuestions.length} solved)</p>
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
                ${
                  isAnswered
                    ? `<div class="quiz-solution">✅ <strong>Solution:</strong> ${q.solution}</div>`
                    : ""
                }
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

  // Modal Logic
  const modal = document.getElementById("topic-modal");
  let modalTargetId = null;

  function openTopicModal(item, badgeText) {
    modalTargetId = item.id;
    document.getElementById("modal-badge").textContent = badgeText;
    document.getElementById("modal-title").textContent = item.title || item.name;
    const fEl = document.getElementById("modal-formula");
    fEl.innerHTML = `<span data-latex="${escapeHtml(item.formula)}" data-display="true"></span>`;
    document.getElementById("modal-notes").textContent = item.notes || item.note || "";
    document.getElementById("modal-example").textContent =
      item.example || "Practice solving 1 representative numerical from your tutorial PDF using this formula!";

    const btn = document.getElementById("modal-toggle-done");
    btn.textContent = state.done[modalTargetId] ? "↩ Mark as Not Done" : "✅ Mark as Done (+1 🥕)";
    modal.hidden = false;
    renderMathIn(modal);
  }

  document.getElementById("modal-close").addEventListener("click", () => (modal.hidden = true));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });
  document.getElementById("modal-toggle-done").addEventListener("click", (e) => {
    if (!modalTargetId) return;
    toggleItem(modalTargetId, e);
    document.getElementById("modal-toggle-done").textContent = state.done[modalTargetId]
      ? "↩ Mark as Not Done"
      : "✅ Mark as Done (+1 🥕)";
  });

  // Delegated Click Handling on Main Content
  document.getElementById("main-content").addEventListener("click", (e) => {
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

    const dayBtn = e.target.closest("[data-toggle-day]");
    if (dayBtn) {
      const dayId = dayBtn.getAttribute("data-toggle-day");
      const day = DATA.days.find((d) => d.id === dayId);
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
      const modId = modBtn.getAttribute("data-toggle-mod");
      const mod = DATA.modules.find((m) => m.id === modId);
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
        launchConfetti(40, e.clientX, e.clientY);
        spawnPopText(e.clientX, e.clientY - 10, "+2 🥕 Correct!");
        if (window.BunnyCompanion) window.BunnyCompanion.celebrate("Nailed it! +2 Carrots! 🎯");
      }
      saveState();
      updateDashboard(false);
      renderActiveTab();
      return;
    }

    const row = e.target.closest("[data-toggle-id]");
    if (row) {
      const id = row.getAttribute("data-toggle-id");
      const title = row.getAttribute("data-title");
      toggleItem(id, e, title);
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

  // Bunny Mode & Actions
  document.querySelectorAll("[data-bunny-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-bunny-mode]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (window.BunnyCompanion) window.BunnyCompanion.setMode(btn.getAttribute("data-bunny-mode"));
    });
  });

  document.getElementById("feed-carrot-btn").addEventListener("click", (e) => {
    state.bonusCarrots += 1;
    saveState();
    updateDashboard(false);
    spawnPopText(e.clientX, e.clientY - 12, "🥕 Yum!");
    if (window.BunnyCompanion) {
      window.BunnyCompanion.hopTo(e.clientX, e.clientY, "Nom nom! Thanks for the carrot! 🥕💕");
      setTimeout(() => window.BunnyCompanion.celebrate("Energy +100%! Let's study! ⚡"), 650);
    }
  });

  document.getElementById("pet-bunny-btn").addEventListener("click", () => {
    if (window.BunnyCompanion) {
      window.BunnyCompanion.celebrate(window.BunnyCompanion.getRandomQuote());
    }
  });

  // Export & Reset
  document.getElementById("export-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cs3803-study-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (!confirm("Reset all checked topics and carrots back to 0?")) return;
    state = { done: {}, quizSolved: {}, bonusCarrots: 0 };
    lastMilestone = 0;
    saveState();
    updateDashboard(false);
    renderActiveTab();
    if (window.BunnyCompanion) window.BunnyCompanion.say("Fresh start! Let's hop to it! 🌱", 2600);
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

  // Initial Render
  updateDashboard(false);
  renderActiveTab();

  // Re-render math once deferred KaTeX finishes loading
  window.addEventListener("load", () => {
    renderMathIn(document.body);
  });
})();
