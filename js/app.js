(function () {
  "use strict";

  const core = window.UkepengeCore;
  const storage = window.localStorage;
  const main = document.getElementById("main");
  const overlay = document.getElementById("overlay");
  const toastEl = document.getElementById("toast");
  const offlineNote = document.getElementById("offline-note");
  const avatarBtn = document.getElementById("avatar-btn");
  const soundBtn = document.getElementById("sound-btn");
  const fxLayer = document.getElementById("fx");
  let audioCtx = null;
  let soundOn = core.readSoundEnabled(storage);

  const ui = {
    view: "week",
    week: core.isoWeekFromDate(new Date()),
    year: new Date().getFullYear(),
    parentUnlocked: false,
    editingTaskId: null,
    showTaskForm: false,
    showEmptyMonths: false,
    profileOpen: false,
    profileNameDraft: null,
    showProfileForm: false,
    renamingProfileId: null,
    toastTimer: null,
  };

  let state = core.loadState(storage);

  function persist() {
    core.saveState(storage, state);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function speakerIcon(on) {
    const waves = on
      ? `<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M15.5 9a4 4 0 0 1 0 6"></path>
         <path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M17.8 6.4a7.2 7.2 0 0 1 0 11.2"></path>`
      : `<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M16 8.2l5.2 7.6M21.2 8.2l-5.2 7.6"></path>`;
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5h3.2L12 5v14l-4.8-4.5H4z"></path>${waves}</svg>`;
  }

  function syncSoundButton() {
    if (!soundBtn) return;
    soundBtn.innerHTML = speakerIcon(soundOn);
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.setAttribute("aria-label", soundOn ? "Lyd på" : "Lyd av");
  }

  function audioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (audioCtx && audioCtx.state !== "closed") return audioCtx;
    try {
      audioCtx = new AudioCtx({ latencyHint: "interactive" });
    } catch (err) {
      try {
        audioCtx = new AudioCtx();
      } catch (fallbackErr) {
        audioCtx = null;
      }
    }
    return audioCtx;
  }

  function resumeAudio(ctx) {
    if (!ctx || ctx.state !== "suspended" || typeof ctx.resume !== "function") return;
    try {
      const pending = ctx.resume();
      if (pending && typeof pending.catch === "function") pending.catch(function () {});
    } catch (err) {
      /* Safari kan avslå før første trykk. Neste trykk prøver igjen. */
    }
  }

  function coinTone(ctx, when, fromFreq, toFreq, duration, peak, type) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromFreq, when);
    if (toFreq && toFreq !== fromFreq) {
      osc.frequency.exponentialRampToValueAtTime(toFreq, when + duration * 0.7);
    }
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(peak, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(when);
    osc.stop(when + duration + 0.03);
  }

  function playSound(kind, event) {
    if (!soundOn) return;
    if (event && event.isTrusted === false) return;
    const ctx = audioContext();
    if (!ctx) return;
    resumeAudio(ctx);
    try {
      const start = ctx.currentTime;
      if (kind === "fanfare") {
        [740, 988, 1175, 1480].forEach(function (freq, index) {
          coinTone(ctx, start + index * 0.08, freq, freq * 1.25, 0.16, 0.07, index % 2 ? "sine" : "triangle");
        });
        return;
      }
      coinTone(ctx, start, 880, 1320, 0.09, 0.08, "triangle");
      coinTone(ctx, start + 0.05, 1320, 1760, 0.14, 0.06, "sine");
    } catch (err) {
      /* Lydgrafen skal aldri stoppe avkrysningen. */
    }
  }

  function showToast(message) {
    toastEl.hidden = false;
    toastEl.textContent = message;
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 1800);
  }

  function closeOverlay() {
    overlay.hidden = true;
    overlay.innerHTML = "";
  }

  function openDialog(html) {
    overlay.hidden = false;
    overlay.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">${html}</div>`;
  }

  function askPin(title, onSuccess) {
    let pin = "";
    const render = (error) => {
      openDialog(`
        <h2>${escapeHtml(title)}</h2>
        <p class="muted">Skriv inn den firesifra foreldrekoden.</p>
        <div class="pin-pad">
          <div class="pin-dots" aria-hidden="true">
            ${[0, 1, 2, 3].map((i) => `<span class="${i < pin.length ? "is-on" : ""}"></span>`).join("")}
          </div>
          ${error ? `<p class="error">${escapeHtml(error)}</p>` : ""}
          <div class="pin-grid">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-digit="${n}">${n}</button>`).join("")}
            <button type="button" data-pin-cancel>Avbryt</button>
            <button type="button" data-digit="0">0</button>
            <button type="button" data-pin-back>Slett</button>
          </div>
        </div>
      `);
    };

    render();
    overlay.onclick = (event) => {
      const digit = event.target.closest("[data-digit]");
      if (digit) {
        if (pin.length < 4) pin += digit.getAttribute("data-digit");
        if (pin.length === 4) {
          if (core.verifyPin(state, pin)) {
            closeOverlay();
            onSuccess(pin, event);
          } else {
            pin = "";
            render("Feil kode. Prøv igjen.");
          }
        } else {
          render();
        }
        return;
      }
      if (event.target.closest("[data-pin-back]")) {
        pin = pin.slice(0, -1);
        render();
        return;
      }
      if (event.target.closest("[data-pin-cancel]") || event.target === overlay) {
        closeOverlay();
      }
    };
  }

  function coin() {
    return `<span class="coin" aria-hidden="true"></span>`;
  }

  function money(amount) {
    return `<span class="money">${coin()}${amount} kr</span>`;
  }

  function motionOk() {
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function playReward(anchor, options) {
    if (!motionOk() || !fxLayer) return;
    const opts = options || {};
    const rect = anchor && anchor.getBoundingClientRect
      ? anchor.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    const x = rect.left + rect.width / 2;
    const y = rect.top + Math.min(24, rect.height / 2);

    if (opts.text) {
      const floater = document.createElement("div");
      floater.className = opts.big ? "float-kr big" : "float-kr";
      floater.textContent = opts.text;
      floater.style.left = `${x}px`;
      floater.style.top = `${y}px`;
      fxLayer.appendChild(floater);
      window.setTimeout(() => floater.remove(), 950);
    }

    const colors = ["#ffd15a", "#e4c56a", "#c9b27a", "#9aabc8", "#d4a32a"];
    const count = opts.big ? 22 : 12;
    for (let i = 0; i < count; i += 1) {
      const bit = document.createElement("span");
      bit.className = "confetti";
      const angle = (Math.PI * 2 * i) / count;
      const distance = opts.big ? 90 + (i % 5) * 18 : 36 + (i % 4) * 14;
      bit.style.left = `${x}px`;
      bit.style.top = `${y}px`;
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      bit.style.setProperty("--dy", `${Math.sin(angle) * distance - (opts.big ? 20 : 30)}px`);
      fxLayer.appendChild(bit);
      window.setTimeout(() => bit.remove(), 900);
    }

    if (opts.big) {
      const banner = document.createElement("div");
      banner.className = "celebrate-banner";
      banner.textContent = "Vekepengane er overførte!";
      fxLayer.appendChild(banner);
      window.setTimeout(() => banner.remove(), 1450);
    }
  }

  function profile() {
    return core.activeProfile(state);
  }

  function choreIcon(source, extraClass) {
    const icon = core.taskIcon(source);
    const classes = `task-emoji${extraClass ? ` ${extraClass}` : ""}`;
    if (!icon) {
      const emoji = typeof source === "string" ? source : (source && source.emoji) || "⭐";
      return `<span class="${classes} emoji-fallback" aria-hidden="true">${escapeHtml(emoji)}</span>`;
    }
    return `<span class="${classes}" style="--badge:${icon.color};--glow:${icon.glow}" aria-hidden="true">${icon.svg}</span>`;
  }

  function syncAvatar() {
    const current = profile();
    const face = document.getElementById("avatar-face");
    const label = document.getElementById("avatar-label");
    const name = (current && current.name) || "Spelar 1";
    if (face) face.textContent = (current && current.avatar) || core.DEFAULT_AVATAR;
    if (label) label.textContent = name;
    if (avatarBtn) {
      avatarBtn.setAttribute("aria-expanded", ui.profileOpen ? "true" : "false");
      avatarBtn.setAttribute("aria-label", `Profil ${name}. Byt profil eller figur`);
    }
  }

  function profileNameValue() {
    const current = profile();
    if (ui.profileNameDraft !== null) return ui.profileNameDraft;
    return (current && current.name) || "";
  }

  function renderProfilePop() {
    const pop = document.getElementById("profile-pop");
    if (!pop) return;
    if (!ui.profileOpen) {
      pop.hidden = true;
      pop.innerHTML = "";
      ui.profileNameDraft = null;
      return;
    }
    const current = profile();
    const switches = state.profiles.length > 1
      ? `<p class="mini-kicker">Byt profil</p>
         <div class="profile-switch">${state.profiles.map((item) => `
           <button type="button" class="profile-choice${item.id === current.id ? " is-on" : ""}" data-switch-profile="${item.id}">
             <span aria-hidden="true">${item.avatar}</span>
             <span>${escapeHtml(item.name)}</span>
           </button>`).join("")}</div>`
      : "";
    const choices = core.AVATARS.map((avatar) => `
      <button type="button" class="avatar-choice${avatar === current.avatar ? " is-on" : ""}" data-avatar="${avatar}" aria-label="Vel figur ${avatar}" aria-pressed="${avatar === current.avatar ? "true" : "false"}">${avatar}</button>
    `).join("");
    pop.hidden = false;
    pop.innerHTML = `
      ${switches}
      <form class="profile-name-form" id="profile-name-form">
        <label for="profile-name-input">Namn</label>
        <div class="profile-name-row">
          <input id="profile-name-input" name="name" maxlength="24" value="${escapeHtml(profileNameValue())}" autocomplete="off" required>
          <button type="submit" class="soft-btn">Lagre</button>
        </div>
      </form>
      <p class="mini-kicker">Vel figur</p>
      <div class="avatar-grid">${choices}</div>
    `;
  }

  function currentWeekInfo() {
    return core.isoWeekFromDate(new Date());
  }

  function renderWeek() {
    const key = ui.week.key;
    const status = core.weekStatus(state, key);
    const tasks = core.visibleTasksForWeek(state, key);
    const unpaid = core.unpaidPreviousWeeks(state, key);
    const unpaidSum = unpaid.reduce((sum, item) => sum + item.total, 0);
    const isCurrent = key === currentWeekInfo().key;

    const reminder = unpaid.length
      ? `<p class="reminder">Tidlegare veker har ${unpaidSum} kr til gode (${unpaid.map((item) => `veke ${item.week}`).join(", ")}).</p>`
      : "";

    const lockNote = status.locked
      ? `<p class="locked-note">Overført ${escapeHtml(core.formatNbDate(status.transfer.date))} · ${status.transfer.amountKr} kr. Veka er låst.</p>`
      : "";

    const taskHtml = tasks.map((task) => {
      const count = core.countForTask(state, key, task.id);
      const earned = core.completionsForWeek(state, key)
        .filter((item) => item.taskId === task.id)
        .reduce((sum, item) => sum + item.amountKr, 0);
      const price = task.archived ? earned : task.amountKr;
      const atMax = Boolean(task.maxPerWeek && count >= task.maxPerWeek);
      const meta = task.type === "once"
        ? "Éin gong i veka"
        : task.maxPerWeek
          ? `Fleire gonger · ${count} av maks ${task.maxPerWeek}`
          : "Fleire gonger i veka";
      const archived = task.archived ? " · arkivert" : "";
      const todayWeekday = new Date().getDay() === 0 ? 7 : new Date().getDay();
      const selectedDays = task.type === "repeat" ? core.selectedWeekdays(state, key, task.id) : null;
      const dayCount = selectedDays ? selectedDays.size : 0;
      const earnBadge = task.type === "repeat" && dayCount >= 1
        ? `<span class="task-earn">${dayCount} ${dayCount === 1 ? "dag" : "dagar"} · ${earned} kr</span>`
        : "";

      if (task.type === "once") {
        return `
          <article class="task" data-task-card="${task.id}">
            ${choreIcon(task)}
            <div>
              <h3>${escapeHtml(task.name)}</h3>
              <p>${meta}${archived}${earned ? ` · ${earned} kr denne veka` : ""}</p>
            </div>
            <div class="task-side">
              <div class="price">${money(price)}</div>
              <button type="button" class="check-btn ${count ? "is-on" : ""}" data-toggle="${task.id}" ${status.locked || (task.archived && !count) ? "disabled" : ""} aria-pressed="${count ? "true" : "false"}">${count ? "✓" : ""}</button>
            </div>
          </article>`;
      }

      const selected = selectedDays;
      const days = core.WEEKDAY_LABELS.map((label, index) => {
        const weekday = index + 1;
        const on = selected.has(weekday);
        const isToday = isCurrent && weekday === todayWeekday;
        const disabled = status.locked || (!on && (task.archived || atMax));
        return `<button type="button" class="day-btn${on ? " is-on" : ""}${isToday ? " is-today" : ""}" data-day="${task.id}:${weekday}" aria-pressed="${on ? "true" : "false"}" aria-label="${escapeHtml(task.name)} ${core.WEEKDAY_NAMES[index]}${isToday ? ", i dag" : ""}" ${disabled ? "disabled" : ""}><span>${label}</span>${isToday ? `<span class="today-mark" aria-hidden="true"></span>` : ""}</button>`;
      }).join("");

      return `
        <article class="task task-days" data-task-card="${task.id}">
          ${choreIcon(task)}
          <div>
            <h3>${escapeHtml(task.name)}</h3>
            <p>${meta}${archived}${earnBadge ? ` ${earnBadge}` : ""}</p>
          </div>
          <div class="price">${money(price)}</div>
          <div class="day-row" role="group" aria-label="Vekedagar for ${escapeHtml(task.name)}">${days}</div>
        </article>`;
    }).join("");

    const done = core.completionsForWeek(state, key);
    const tasksDone = new Set(done.map((item) => item.taskId)).size;
    const daysDone = new Set(done.map((item) => {
      if (item.weekday >= 1 && item.weekday <= 7) return item.weekday;
      const date = core.parseDateKey(item.date);
      return date ? core.weekdayFromDate(date) : 0;
    }).filter(Boolean)).size;
    const pulse = done.length
      ? `<p class="pulse-line"><strong>${tasksDone}</strong> ${tasksDone === 1 ? "oppgåve" : "oppgåver"}${daysDone ? ` · <strong>${daysDone}</strong> ${daysDone === 1 ? "dag" : "dagar"}` : ""}</p>`
      : `<p class="muted">Ingen kryss enno</p>`;

    const savings = profile().savings || { name: "", goalKr: 0, savedKr: 0 };
    const progress = core.savingsProgress(savings);
    const hasGoal = Boolean(savings.name && savings.goalKr);
    const savingsCard = `
      <button type="button" class="panel savings-mini" data-open-savings>
        <span class="mini-kicker">Sparemål</span>
        <strong>${hasGoal ? escapeHtml(savings.name) : "Vel eit mål"}</strong>
        ${hasGoal
          ? `<span class="mini-kr">${coin()}${savings.savedKr} / ${savings.goalKr} kr</span>
             <span class="progress" aria-hidden="true"><span style="width:${progress.percent}%"></span></span>
             <span class="muted">${progress.complete ? "Målet er nådd!" : `${progress.percent} % · ${progress.remainingKr} kr att`}</span>`
          : `<span class="muted">Trykk for å leggje inn kva du sparar til.</span>`}
      </button>`;

    main.innerHTML = `
      <section class="week-screen">
        <div class="week-nav">
          <button type="button" class="nav-btn" data-week-shift="-1" aria-label="Førre veke">‹</button>
          <div class="week-title">
            <h2>${escapeHtml(core.formatWeekLabel(ui.week.year, ui.week.week))}</h2>
            <p>${isCurrent ? "Denne veka" : "Vald veke"}</p>
          </div>
          <button type="button" class="nav-btn" data-week-shift="1" aria-label="Neste veke">›</button>
        </div>
        <div class="week-layout">
          <aside class="week-side">
            <div class="panel summary">
              ${lockNote}
              <div class="summary-row">
                <div>
                  <p class="muted">Opptent denne veka</p>
                  <p class="amount">${coin()}${status.total} kr</p>
                </div>
                <span class="status-pill ${status.locked ? "paid" : "due"}">${status.label}</span>
              </div>
              ${reminder}
              <div class="summary-actions">
                ${isCurrent ? "" : `<button type="button" class="soft-btn" data-this-week>Denne veka</button>`}
                ${status.locked
                  ? `<button type="button" class="soft-btn" data-unlock>Lås opp veka</button>`
                  : `<button type="button" class="transfer-btn" data-transfer><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="11" width="12" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"></rect><path d="M8.5 11V8.2a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>Overfør vekepengar</button>`}
              </div>
            </div>
            ${savingsCard}
            <div class="panel week-pulse">
              <span class="mini-kicker">Utført</span>
              ${pulse}
            </div>
          </aside>
          <div class="task-list">${taskHtml}</div>
        </div>
      </section>
    `;
  }

  function chartScale(maxValue) {
    const max = Math.max(1, maxValue);
    const exponent = Math.pow(10, Math.floor(Math.log10(max)));
    const steps = [1, 2, 2.5, 5, 10];
    return steps.map((step) => step * exponent).find((value) => value >= max) || max;
  }

  function chartSvg(stats) {
    const width = 760;
    const height = 210;
    const padL = 64;
    const padR = 8;
    const padT = 32;
    const padB = 26;
    const rawMax = Math.max(0, ...stats.months.map((month) => Math.max(month.earnedKr, month.transferredKr)));
    const scale = chartScale(rawMax);
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;
    const slot = innerW / 12;
    const barW = 16;
    const baseY = padT + innerH;
    const ticks = [0, Math.round(scale / 2), Math.round(scale)];
    const guides = ticks.map((value) => {
      const y = baseY - (value / scale) * innerH;
      return `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="rgba(183,195,224,0.22)" stroke-width="1"></line>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="#b7c3e0">${value} kr</text>`;
    }).join("");
    const bars = stats.months.map((month, index) => {
      const earnedH = month.earnedKr ? Math.max(Math.round((month.earnedKr / scale) * innerH), 4) : 0;
      const paidH = month.transferredKr ? Math.max(Math.round((month.transferredKr / scale) * innerH), 4) : 0;
      const x = padL + index * slot + (slot - barW * 2 - 4) / 2;
      const cx = padL + index * slot + slot / 2;
      const earned = earnedH
        ? `<rect x="${x}" y="${baseY - earnedH}" width="${barW}" height="${earnedH}" rx="4" fill="#ffd15a"></rect>`
        : "";
      const paid = paidH
        ? `<rect x="${x + barW + 4}" y="${baseY - paidH}" width="${barW}" height="${paidH}" rx="4" fill="#8aa0c4"></rect>`
        : "";
      let labelY = baseY - Math.max(earnedH, paidH) - 8;
      const labels = [];
      if (month.earnedKr) {
        labels.push(`<text x="${cx}" y="${labelY}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffd15a">${month.earnedKr} kr</text>`);
        labelY -= 14;
      }
      if (month.transferredKr) {
        labels.push(`<text x="${cx}" y="${labelY}" text-anchor="middle" font-size="12" font-weight="700" fill="#8aa0c4">${month.transferredKr} kr</text>`);
      }
      return `
        ${earned}${paid}
        ${labels.join("")}
        <text x="${cx}" y="${height - 8}" text-anchor="middle" font-size="13" fill="#b7c3e0">${month.shortName}</text>
      `;
    }).join("");
    return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Opptent og overført per månad i ${stats.year}">
      ${guides}${bars}
    </svg>`;
  }

  function topTaskRow(task, withAmount) {
    const meta = withAmount ? `${task.count}× · ${task.amountKr} kr` : `${task.count}×`;
    return `<li class="top-row"><span class="top-name">${choreIcon(task, "mini")}<span>${escapeHtml(task.name)}</span></span><span class="top-meta">${meta}</span></li>`;
  }

  function renderStats() {
    const stats = core.monthStats(state, ui.year);
    const ordered = stats.months.slice().sort((a, b) => b.month - a.month);
    const active = ordered.filter((month) => month.earnedKr || month.transferredKr || month.completedCount);
    const shown = ui.showEmptyMonths ? ordered : active;
    const months = shown.map((month) => {
      const top = month.topTasks.length
        ? `<ul class="top-tasks">${month.topTasks.map((task) => topTaskRow(task, false)).join("")}</ul>`
        : `<p class="muted">Ingen oppgåver registrerte.</p>`;
      return `
        <article class="panel month-card">
          <header>
            <h3>${escapeHtml(month.name)}</h3>
            <strong>${money(month.earnedKr)}</strong>
          </header>
          <div class="month-meta">
            <div><span>Opptent</span>${month.earnedKr} kr</div>
            <div><span>Overført</span>${month.transferredKr} kr</div>
            <div><span>Oppgåver</span>${month.completedCount}</div>
          </div>
          ${top}
        </article>`;
    }).join("");
    const emptyToggle = ordered.length > active.length
      ? `<button type="button" class="quiet-btn" data-empty-months>${ui.showEmptyMonths ? "Skjul tomme månader" : "Vis tomme månader"}</button>`
      : "";
    const monthList = shown.length
      ? `${months}${emptyToggle}`
      : `<p class="muted empty-note">Ingen månader med aktivitet i ${ui.year}.</p>${emptyToggle}`;

    const yearTop = stats.topTasks.length
      ? `<ul class="top-tasks">${stats.topTasks.map((task) => topTaskRow(task, true)).join("")}</ul>`
      : `<p class="muted">Når oppgåver blir gjorde, blir dei vanlegaste viste her.</p>`;

    main.innerHTML = `
      <section>
        <div class="year-nav">
          <button type="button" class="nav-btn" data-year-shift="-1" aria-label="Førre år">‹</button>
          <div class="year-title">
            <h2>Statistikk ${ui.year}</h2>
            <p>Månad for månad</p>
          </div>
          <button type="button" class="nav-btn" data-year-shift="1" aria-label="Neste år">›</button>
        </div>
        <div class="stat-cards">
          <article class="panel stat-card"><span class="muted">Opptent i år</span><strong>${money(stats.totals.earnedKr)}</strong></article>
          <article class="panel stat-card"><span class="muted">Overført i år</span><strong>${money(stats.totals.transferredKr)}</strong></article>
          <article class="panel stat-card"><span class="muted">Utførte oppgåver</span><strong>${stats.totals.completedCount}</strong></article>
        </div>
        <div class="stats-grid">
          <article class="panel chart-wrap">
            <h3>Opptent per månad</h3>
            <p class="chart-legend"><span><i class="swatch gold"></i>Opptent</span><span><i class="swatch teal"></i>Overført</span></p>
            ${chartSvg(stats)}
          </article>
          <article class="panel month-card">
            <h3>Gjort mest i ${ui.year}</h3>
            ${yearTop}
          </article>
        </div>
        <div class="month-list">${monthList}</div>
      </section>
    `;
  }

  function profileCard() {
    const rows = state.profiles.map((item) => {
      const only = state.profiles.length < 2;
      if (ui.renamingProfileId === item.id) {
        return `
          <div class="profile-row">
            <span class="profile-face" aria-hidden="true">${item.avatar}</span>
            <form class="rename-form" data-rename-form="${item.id}">
              <input name="name" maxlength="24" value="${escapeHtml(item.name)}" aria-label="Nytt namn på profilen" required>
              <button type="submit" class="soft-btn">Lagre</button>
            </form>
          </div>`;
      }
      return `
        <div class="profile-row">
          <span class="profile-face" aria-hidden="true">${item.avatar}</span>
          <strong>${escapeHtml(item.name)}</strong>
          <div class="parent-actions">
            <button type="button" class="soft-btn" data-rename-profile="${item.id}">Endre namn</button>
            <button type="button" class="ghost-btn" data-delete-profile="${item.id}" ${only ? "disabled" : ""}>Slett</button>
          </div>
        </div>`;
    }).join("");
    const options = state.profiles.map((item) => `<option value="${item.id}">Kopier oppgåver frå ${escapeHtml(item.name)}</option>`).join("");
    return `
      <article class="panel parent-card">
        <div class="card-head">
          <h3>Profilar</h3>
          <button type="button" class="soft-btn" data-add-profile>+ Ny profil</button>
        </div>
        ${rows}
        ${ui.showProfileForm ? `
          <form class="form task-form" id="profile-form">
            <label>Namn
              <input name="name" maxlength="24" placeholder="Til dømes Lillesøster" required>
            </label>
            <label>Oppgåver
              <select name="source">
                <option value="default">Standard dømeoppgåver</option>
                ${options}
              </select>
            </label>
            <div class="parent-actions">
              <button type="submit" class="primary-btn">Legg til profil</button>
              <button type="button" class="soft-btn" data-cancel-profile>Avbryt</button>
            </div>
          </form>` : ""}
        ${state.profiles.length < 2 ? `<p class="muted">Det må alltid finnast minst éin profil.</p>` : ""}
      </article>`;
  }

  function confirmDeleteProfile(profileId) {
    const target = state.profiles.find((item) => item.id === profileId);
    if (!target) return;
    openDialog(`
      <h2>Slette ${escapeHtml(target.name)}?</h2>
      <p>Oppgåver, vekepengar og sparemål for denne profilen blir borte.</p>
      <div class="dialog-actions">
        <button type="button" class="soft-btn" data-pin-cancel>Avbryt</button>
        <button type="button" class="danger-btn" data-confirm-delete="${profileId}">Slett profil</button>
      </div>
    `);
    overlay.onclick = (event) => {
      if (event.target.closest("[data-confirm-delete]")) {
        const result = core.deleteProfile(state, profileId);
        if (!result.ok) {
          showToast(result.error);
          return;
        }
        persist();
        if (ui.renamingProfileId === profileId) ui.renamingProfileId = null;
        closeOverlay();
        render();
        showToast("Profilen er sletta");
        return;
      }
      if (event.target.closest("[data-pin-cancel]") || event.target === overlay) closeOverlay();
    };
  }

  function renderSavings() {
    const savings = profile().savings || { name: "", goalKr: 0, savedKr: 0 };
    const progress = core.savingsProgress(savings);
    const hasGoal = Boolean(savings.name && savings.goalKr);
    main.innerHTML = `
      <section class="savings-wrap">
        <article class="panel savings-card">
          <h3>${hasGoal ? escapeHtml(savings.name) : "Kva sparar du til?"}</h3>
          ${hasGoal ? `
            <p class="amount" style="font-size:36px">${coin()}${savings.savedKr} kr</p>
            <p class="muted">av ${savings.goalKr} kr · ${progress.complete ? "Målet er nådd!" : `${progress.remainingKr} kr att`}</p>
            <div class="progress" aria-hidden="true"><span style="width:${progress.percent}%"></span></div>
            <p class="muted" style="margin-top:8px">${progress.percent} % av målet</p>
          ` : `<p class="muted">Legg inn eit mål, så følgjer vi med på framdrifta.</p>`}
        </article>
        <article class="panel savings-card">
          <h3>Oppdater sparemålet</h3>
          <form class="form" id="savings-form">
            <label>Eg sparar til
              <input name="name" maxlength="40" value="${escapeHtml(savings.name)}" placeholder="Til dømes ny sykkel">
            </label>
            <div class="form-row">
              <label>Målbeløp (kr)
                <input name="goalKr" inputmode="numeric" value="${savings.goalKr || ""}" placeholder="800">
              </label>
              <label>Allereie spart (kr)
                <input name="savedKr" inputmode="numeric" value="${savings.savedKr || 0}">
              </label>
            </div>
            <p class="error" id="savings-error" hidden></p>
            <button type="submit" class="primary-btn">Lagre sparemål</button>
          </form>
        </article>
      </section>
    `;
  }

  function iconPicker(task) {
    const current = task || {};
    const selected = current.icon || (core.taskIcon(current.emoji) || {}).id || "";
    const buttons = core.TASK_ICONS.map((icon) => `
      <button type="button" class="icon-choice${icon.id === selected ? " is-on" : ""}" data-pick-icon="${icon.id}" aria-label="${escapeHtml(icon.label)}" style="--badge:${icon.color};--glow:${icon.glow}">${icon.svg}</button>
    `).join("");
    const keepEmoji = !selected && current.emoji
      ? `<button type="button" class="icon-choice is-on emoji-fallback" data-pick-icon="" aria-label="Behald ${escapeHtml(current.emoji)}">${escapeHtml(current.emoji)}</button>`
      : "";
    return `
      <div class="icon-picker-wrap">
        <span class="field-label">Ikon</span>
        <div class="icon-picker">${keepEmoji}${buttons}</div>
        <input type="hidden" name="icon" id="task-icon" value="${escapeHtml(selected)}">
        <input type="hidden" name="emoji" id="task-emoji" value="${escapeHtml(current.emoji || "")}">
      </div>`;
  }

  function taskFormFields(task) {
    const current = task || { name: "", icon: "star", emoji: "⭐", amountKr: 10, type: "once", maxPerWeek: "" };
    return `
      <label>Namn
        <input name="name" maxlength="40" value="${escapeHtml(current.name)}" required>
      </label>
      ${iconPicker(current)}
      <label>Beløp (kr)
        <input name="amountKr" inputmode="numeric" value="${current.amountKr}">
      </label>
      <label>Type
        <select name="type">
          <option value="once" ${current.type === "once" ? "selected" : ""}>Éin gong i veka</option>
          <option value="repeat" ${current.type === "repeat" ? "selected" : ""}>Fleire gonger i veka</option>
        </select>
      </label>
      <label>Maks tal per veke (valfritt)
        <input name="maxPerWeek" inputmode="numeric" value="${current.maxPerWeek || ""}" placeholder="Inga grense">
      </label>
    `;
  }

  function renderParent() {
    if (!ui.parentUnlocked) {
      main.innerHTML = `
        <section class="panel savings-card">
          <h2>Foreldremodus</h2>
          <p>Her kan ein vaksen leggje til og endre oppgåver, byte kode og ta sikkerheitskopi.</p>
          <p class="muted">Standardkoden er <strong>1234</strong>. Byt han etter første gongs bruk.</p>
          <button type="button" class="primary-btn" data-parent-unlock>Opne med kode</button>
        </section>
      `;
      return;
    }

    const taskList = profile().tasks;
    const tasks = taskList.map((task, index) => `
      <div class="parent-task">
        <div class="task-order">
          <button type="button" class="order-btn" data-move-task="${task.id}" data-move-dir="-1" aria-label="Flytt ${escapeHtml(task.name)} opp" ${index === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="order-btn" data-move-task="${task.id}" data-move-dir="1" aria-label="Flytt ${escapeHtml(task.name)} ned" ${index === taskList.length - 1 ? "disabled" : ""}>↓</button>
        </div>
        ${choreIcon(task)}
        <div>
          <strong>${escapeHtml(task.name)}</strong>
          <p class="muted">${task.amountKr} kr · ${task.type === "once" ? "éin gong i veka" : "fleire gonger"}${task.maxPerWeek ? ` · maks ${task.maxPerWeek}` : ""}${task.archived ? " · skjult" : ""}</p>
        </div>
        <div class="parent-actions">
          <button type="button" class="soft-btn" data-edit-task="${task.id}">Endre</button>
          <button type="button" class="ghost-btn" data-archive-task="${task.id}">${task.archived ? "Vis igjen" : "Skjul"}</button>
        </div>
      </div>
    `).join("");

    main.innerHTML = `
      <section>
        <div class="summary-row parent-intro">
          <div>
            <h2 class="section-title">Foreldremodus</h2>
            <p class="muted">Endringar i pris eller skjulte oppgåver påverkar ikkje tidlegare veker.</p>
          </div>
          <button type="button" class="soft-btn" data-parent-lock>Lås</button>
        </div>
        <div class="parent-layout">
          <article class="panel parent-card">
            <div class="card-head">
              <h3>Oppgåver · ${escapeHtml(profile().name)}</h3>
              <button type="button" class="soft-btn" data-add-task>+ Ny oppgåve</button>
            </div>
            ${ui.showTaskForm ? `
              <form class="form task-form" id="task-form">
                <h3>${ui.editingTaskId ? "Endre oppgåve" : "Ny oppgåve"}</h3>
                ${taskFormFields(ui.editingTaskId ? core.findTask(state, ui.editingTaskId) : null)}
                <p class="error" id="task-error" hidden></p>
                <div class="parent-actions">
                  <button type="submit" class="primary-btn">${ui.editingTaskId ? "Lagre endringar" : "Legg til oppgåve"}</button>
                  <button type="button" class="soft-btn" data-cancel-edit>Avbryt</button>
                </div>
              </form>` : ""}
            ${tasks}
          </article>
          <div class="parent-side">
            ${profileCard()}
            <article class="panel parent-card">
              <h3>Foreldrekode</h3>
              <p>Koden blir brukt når vekepengar blir overførte, når ei veke blir låst opp, og for å opne denne sida. Standardkode er 1234.</p>
              <form class="form" id="pin-form">
                <label>Noverande kode
                  <input name="currentPin" inputmode="numeric" maxlength="4" autocomplete="off">
                </label>
                <label>Ny firesifra kode
                  <input name="newPin" inputmode="numeric" maxlength="4" autocomplete="off">
                </label>
                <p class="error" id="pin-error" hidden></p>
                <button type="submit" class="primary-btn">Byt kode</button>
              </form>
            </article>
            <article class="panel parent-card">
              <h3>Sikkerheitskopi</h3>
              <p>Last ned all data som JSON, eller gjenopprett frå ei tidlegare fil. Dette erstattar dataa på denne eininga.</p>
              <div class="parent-actions">
                <button type="button" class="primary-btn" data-export>Eksporter JSON</button>
                <button type="button" class="soft-btn" data-import>Importer JSON</button>
                <input class="hidden-file" id="import-file" type="file" accept="application/json,.json">
              </div>
            </article>
          </div>
        </div>
      </section>
    `;
  }

  function render() {
    syncAvatar();
    syncSoundButton();
    renderProfilePop();
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.view === ui.view);
    });
    if (ui.view === "week") renderWeek();
    else if (ui.view === "stats") renderStats();
    else if (ui.view === "savings") renderSavings();
    else renderParent();
  }

  function flashTask(taskId) {
    const card = main.querySelector(`[data-task-card="${taskId}"]`);
    if (!card) return;
    card.classList.remove("just-done");
    void card.offsetWidth;
    card.classList.add("just-done");
  }

  function handleWeekAction(result, taskId, successMessage, reward, event) {
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    persist();
    render();
    flashTask(taskId);
    if (reward) {
      playReward(main.querySelector(`[data-task-card="${taskId}"]`), reward);
      if (reward.sound) playSound(reward.sound, event);
    }
    if (successMessage) showToast(successMessage);
  }

  main.addEventListener("click", (event) => {
    const pickIcon = event.target.closest("[data-pick-icon]");
    if (pickIcon) {
      const iconId = pickIcon.dataset.pickIcon;
      const iconInput = document.getElementById("task-icon");
      const emojiInput = document.getElementById("task-emoji");
      if (iconInput) iconInput.value = iconId;
      const icon = core.taskIcon(iconId);
      if (emojiInput && icon) emojiInput.value = icon.emoji;
      document.querySelectorAll(".icon-choice").forEach((button) => {
        button.classList.toggle("is-on", button === pickIcon);
      });
      return;
    }
    if (event.target.closest("[data-add-profile]")) {
      ui.showProfileForm = !ui.showProfileForm;
      ui.renamingProfileId = null;
      render();
      return;
    }
    if (event.target.closest("[data-cancel-profile]")) {
      ui.showProfileForm = false;
      render();
      return;
    }
    const rename = event.target.closest("[data-rename-profile]");
    if (rename) {
      ui.renamingProfileId = rename.dataset.renameProfile;
      ui.showProfileForm = false;
      render();
      return;
    }
    const removeProfile = event.target.closest("[data-delete-profile]");
    if (removeProfile && !removeProfile.disabled) {
      confirmDeleteProfile(removeProfile.dataset.deleteProfile);
      return;
    }
    if (event.target.closest("[data-empty-months]")) {
      ui.showEmptyMonths = !ui.showEmptyMonths;
      render();
      return;
    }
    const shift = event.target.closest("[data-week-shift]");
    if (shift) {
      ui.week = core.shiftWeek(ui.week.year, ui.week.week, Number(shift.dataset.weekShift));
      render();
      return;
    }
    if (event.target.closest("[data-open-savings]")) {
      ui.view = "savings";
      render();
      return;
    }
    if (event.target.closest("[data-this-week]")) {
      ui.week = currentWeekInfo();
      render();
      return;
    }
    const yearShift = event.target.closest("[data-year-shift]");
    if (yearShift) {
      ui.year += Number(yearShift.dataset.yearShift);
      render();
      return;
    }
    const toggle = event.target.closest("[data-toggle]");
    if (toggle) {
      const task = core.findTask(state, toggle.dataset.toggle);
      const result = core.toggleOnce(state, ui.week.key, task.id, new Date());
      handleWeekAction(
        result,
        task.id,
        result.checked ? `+${result.amountKr} kr · ${task.name}` : `${task.name} er ikkje lenger kryssa av`,
        result.checked ? { text: `+${result.amountKr} kr`, sound: "pling" } : null,
        event
      );
      return;
    }
    const dayBtn = event.target.closest("[data-day]");
    if (dayBtn) {
      const [taskId, weekday] = dayBtn.dataset.day.split(":");
      const task = core.findTask(state, taskId);
      const result = core.toggleWeekday(state, ui.week.key, taskId, Number(weekday));
      const dayName = core.WEEKDAY_NAMES[Number(weekday) - 1] || "";
      handleWeekAction(
        result,
        taskId,
        result.ok
          ? (result.on ? `+${result.amountKr} kr · ${task.name} ${dayName}` : `${task.name} er fjerna ${dayName}`)
          : "",
        result.ok && result.on ? { text: `+${result.amountKr} kr`, sound: "pling" } : null,
        event
      );
      return;
    }
    if (event.target.closest("[data-transfer]")) {
      const total = core.weekTotal(state, ui.week.key);
      askPin(`Overfør ${total} kr`, (pin, pinEvent) => {
        const result = core.transferWeek(state, ui.week.key, pin, new Date());
        if (!result.ok) {
          showToast(result.error);
          return;
        }
        persist();
        render();
        playReward(document.querySelector(".summary"), { text: `+${result.transfer.amountKr} kr`, big: true });
        playSound("fanfare", pinEvent);
        showToast(`Overført ${result.transfer.amountKr} kr`);
      });
      return;
    }
    if (event.target.closest("[data-unlock]")) {
      askPin("Lås opp veka", (pin) => {
        const result = core.unlockWeek(state, ui.week.key, pin);
        if (!result.ok) {
          showToast(result.error);
          return;
        }
        persist();
        render();
        showToast("Veka er open igjen");
      });
      return;
    }
    if (event.target.closest("[data-parent-unlock]")) {
      askPin("Foreldremodus", () => {
        ui.parentUnlocked = true;
        render();
      });
      return;
    }
    if (event.target.closest("[data-parent-lock]")) {
      ui.parentUnlocked = false;
      ui.editingTaskId = null;
      ui.showTaskForm = false;
      render();
      return;
    }
    if (event.target.closest("[data-add-task]")) {
      ui.showTaskForm = !(ui.showTaskForm && !ui.editingTaskId);
      ui.editingTaskId = null;
      render();
      const form = document.getElementById("task-form");
      if (form) form.scrollIntoView({ block: "start" });
      return;
    }
    const edit = event.target.closest("[data-edit-task]");
    if (edit) {
      ui.editingTaskId = edit.dataset.editTask;
      ui.showTaskForm = true;
      render();
      const form = document.getElementById("task-form");
      if (form) form.scrollIntoView({ block: "start" });
      return;
    }
    if (event.target.closest("[data-cancel-edit]")) {
      ui.editingTaskId = null;
      ui.showTaskForm = false;
      render();
      document.querySelector(".card-head")?.scrollIntoView({ block: "start" });
      return;
    }
    const archive = event.target.closest("[data-archive-task]");
    if (archive) {
      const task = core.findTask(state, archive.dataset.archiveTask);
      const hide = !task.archived;
      core.archiveTask(state, task.id, hide);
      persist();
      render();
      showToast(hide ? "Oppgåva er skjult" : "Oppgåva blir vist igjen");
      return;
    }
    const moveBtn = event.target.closest("[data-move-task]");
    if (moveBtn && !moveBtn.disabled) {
      const result = core.moveTask(state, moveBtn.dataset.moveTask, Number(moveBtn.dataset.moveDir));
      if (!result.ok) {
        showToast(result.error);
        return;
      }
      persist();
      render();
      return;
    }
    if (event.target.closest("[data-export]")) {
      const blob = new Blob([core.exportBackupJson(state)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `vekepengejakten-sikkerheitskopi-${core.toDateKey(new Date())}.json`;
      link.click();
      URL.revokeObjectURL(url);
      showToast("Sikkerheitskopien er lasta ned");
      return;
    }
    if (event.target.closest("[data-import]")) {
      document.getElementById("import-file").click();
    }
  });

  main.addEventListener("change", (event) => {
    if (event.target.id !== "import-file") return;
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = core.importBackup(String(reader.result || ""));
      if (!result.ok) {
        showToast(result.error);
        return;
      }
      state = result.state;
      persist();
      ui.editingTaskId = null;
      ui.showTaskForm = false;
      render();
      showToast("Sikkerheitskopien er gjenoppretta");
    };
    reader.readAsText(file);
  });

  main.addEventListener("submit", (event) => {
    event.preventDefault();
    if (event.target.id === "savings-form") {
      const data = new FormData(event.target);
      const result = core.updateSavings(state, {
        name: data.get("name"),
        goalKr: data.get("goalKr"),
        savedKr: data.get("savedKr"),
      });
      const error = document.getElementById("savings-error");
      if (!result.ok) {
        error.hidden = false;
        error.textContent = result.error;
        return;
      }
      persist();
      render();
      showToast("Sparemålet er lagra");
      return;
    }
    if (event.target.id === "profile-form") {
      const data = new FormData(event.target);
      const result = core.addProfile(state, { name: data.get("name"), source: data.get("source") });
      if (!result.ok) {
        showToast(result.error);
        return;
      }
      persist();
      ui.showProfileForm = false;
      render();
      showToast(`${result.profile.name} er lagd til`);
      return;
    }
    const renameForm = event.target.closest("[data-rename-form]");
    if (renameForm) {
      const data = new FormData(renameForm);
      const result = core.renameProfile(state, renameForm.dataset.renameForm, data.get("name"));
      if (!result.ok) {
        showToast(result.error);
        return;
      }
      persist();
      ui.renamingProfileId = null;
      render();
      showToast("Namnet er lagra");
      return;
    }
    if (event.target.id === "task-form") {
      const data = new FormData(event.target);
      const input = {
        name: data.get("name"),
        icon: data.get("icon"),
        emoji: data.get("emoji"),
        amountKr: data.get("amountKr"),
        type: data.get("type"),
        maxPerWeek: data.get("maxPerWeek"),
      };
      const result = ui.editingTaskId
        ? core.updateTask(state, ui.editingTaskId, input)
        : core.addTask(state, input);
      const error = document.getElementById("task-error");
      if (!result.ok) {
        error.hidden = false;
        error.textContent = result.error;
        return;
      }
      persist();
      ui.editingTaskId = null;
      ui.showTaskForm = false;
      render();
      showToast("Oppgåva er lagra");
      return;
    }
    if (event.target.id === "pin-form") {
      const data = new FormData(event.target);
      const result = core.changePin(state, data.get("currentPin"), data.get("newPin"));
      const error = document.getElementById("pin-error");
      if (!result.ok) {
        error.hidden = false;
        error.textContent = result.error;
        return;
      }
      persist();
      render();
      showToast("Foreldrekoden er endra");
    }
  });

  avatarBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    ui.profileOpen = !ui.profileOpen;
    if (!ui.profileOpen) ui.profileNameDraft = null;
    renderProfilePop();
    syncAvatar();
  });
  document.getElementById("profile-pop").addEventListener("click", (event) => {
    event.stopPropagation();
    const switchBtn = event.target.closest("[data-switch-profile]");
    if (switchBtn) {
      const result = core.switchProfile(state, switchBtn.dataset.switchProfile);
      if (!result.ok) {
        showToast(result.error);
        return;
      }
      persist();
      ui.profileNameDraft = null;
      render();
      return;
    }
    const choice = event.target.closest("[data-avatar]");
    if (!choice) return;
    const result = core.setAvatar(state, choice.getAttribute("data-avatar"));
    if (!result.ok) return;
    persist();
    render();
    showToast("Figuren er lagra");
  });
  document.getElementById("profile-pop").addEventListener("input", (event) => {
    if (event.target && event.target.id === "profile-name-input") {
      ui.profileNameDraft = event.target.value;
    }
  });
  document.getElementById("profile-pop").addEventListener("submit", (event) => {
    if (event.target.id !== "profile-name-form") return;
    event.preventDefault();
    event.stopPropagation();
    const data = new FormData(event.target);
    const result = core.renameProfile(state, profile().id, data.get("name"));
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    persist();
    ui.profileNameDraft = null;
    render();
      showToast("Namnet er lagra");
  });
  document.addEventListener("click", (event) => {
    if (!ui.profileOpen) return;
    if (event.target.closest("#profile-pop") || event.target.closest("#avatar-btn")) return;
    ui.profileOpen = false;
    ui.profileNameDraft = null;
    renderProfilePop();
    syncAvatar();
  });
  soundBtn.addEventListener("click", (event) => {
    soundOn = !soundOn;
    core.writeSoundEnabled(storage, soundOn);
    syncSoundButton();
    if (soundOn) playSound("pling", event);
  });

  document.querySelector(".tabs").addEventListener("click", (event) => {
    const tab = event.target.closest("[data-view]");
    if (!tab) return;
    ui.view = tab.dataset.view;
    if (ui.view !== "parent") {
      ui.parentUnlocked = false;
      ui.editingTaskId = null;
      ui.showTaskForm = false;
    }
    render();
  });

  function updateOnlineNote() {
    offlineNote.hidden = navigator.onLine;
  }

  window.addEventListener("online", updateOnlineNote);
  window.addEventListener("offline", updateOnlineNote);
  updateOnlineNote();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  render();
})();
