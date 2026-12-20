/**
 * Vekepengejakten – kjernelogikk.
 * Fungerer både i nettlesaren (window.UkepengeCore) og i Node (module.exports).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.UkepengeCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const taskIcons = typeof UkepengeIcons !== "undefined" ? UkepengeIcons : require("./task-icons.js");

  const STORAGE_KEY = "ukepengejakten.v1";
  const SOUND_KEY = "ukepengejakten.lyd";
  const BACKUP_APP = "vekepengejakten";
  const LEGACY_BACKUP_APP = "ukepengejakten";
  const BACKUP_VERSION = 2;
  const DEFAULT_PIN = "1234";
  const AVATARS = ["🕹️", "🦊", "🚀", "⚡", "🐉", "🤖", "⚽", "🛡️", "🦖", "🦈", "🐼", "🦁", "👾", "🏆", "🚲", "🌟"];
  const DEFAULT_AVATAR = AVATARS[0];
  const WEEKDAY_LABELS = ["M", "T", "O", "T", "F", "L", "S"];
  const WEEKDAY_NAMES = ["måndag", "tysdag", "onsdag", "torsdag", "fredag", "laurdag", "sundag"];

  const MONTHS_SHORT = [
    "jan", "feb", "mar", "apr", "mai", "jun",
    "jul", "aug", "sep", "okt", "nov", "des",
  ];
  const MONTHS_LONG = [
    "januar", "februar", "mars", "april", "mai", "juni",
    "juli", "august", "september", "oktober", "november", "desember",
  ];

  const DEFAULT_PROFILE_NAME = "Spelar 1";
  const LEGACY_BIKE_TASK = "Sykle eller gå til/fra skulen";
  const NYNORSK_BIKE_TASK = "Sykle eller gå til/frå skulen";
  const DEFAULT_TASKS = [
    { name: "Rydde rommet", icon: "bed", amountKr: 20, type: "once" },
    { name: "Tømme sekken", icon: "backpack", amountKr: 2, type: "repeat" },
    { name: "Sykle eller gå til/frå skulen", icon: "bike", amountKr: 5, type: "repeat" },
    { name: "Lese minst 15 min", icon: "book", amountKr: 10, type: "repeat" },
    { name: "Gå ut med søpla", icon: "trash", amountKr: 5, type: "repeat" },
    { name: "Dekke på bordet", icon: "table", amountKr: 5, type: "repeat" },
    { name: "Rydde gangen", icon: "broom", amountKr: 5, type: "once" },
    { name: "Hjelpe til med middag", icon: "pot", amountKr: 10, type: "repeat" },
  ];

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function localDate(year, monthIndex, day) {
    return new Date(year, monthIndex, day, 12, 0, 0, 0);
  }

  function startOfLocalDay(date) {
    return localDate(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function addDays(date, days) {
    const next = startOfLocalDay(date);
    next.setDate(next.getDate() + days);
    return next;
  }

  function toDateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function parseDateKey(key) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ""));
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = localDate(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }
    return date;
  }

  function isoWeekFromDate(input) {
    const date = startOfLocalDay(input instanceof Date ? input : new Date(input));
    const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const day = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - day);
    const isoYear = utc.getUTCFullYear();
    const yearStart = new Date(Date.UTC(isoYear, 0, 1));
    const week = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
    return { year: isoYear, week, key: weekKey(isoYear, week) };
  }

  function weekKey(year, week) {
    return `${year}-W${pad2(week)}`;
  }

  function parseWeekKey(key) {
    const match = /^(\d{4})-W(\d{2})$/.exec(String(key || ""));
    if (!match) return null;
    const year = Number(match[1]);
    const week = Number(match[2]);
    if (week < 1 || week > 53) return null;
    return { year, week, key: weekKey(year, week) };
  }

  function mondayOfIsoWeek(year, week) {
    const jan4 = localDate(year, 0, 4);
    const day = jan4.getDay() || 7;
    const mondayWeek1 = addDays(jan4, 1 - day);
    return addDays(mondayWeek1, (week - 1) * 7);
  }

  function sundayOfIsoWeek(year, week) {
    return addDays(mondayOfIsoWeek(year, week), 6);
  }

  function weeksInIsoYear(year) {
    return isoWeekFromDate(localDate(year, 11, 28)).week;
  }

  function shiftWeek(year, week, delta) {
    const monday = addDays(mondayOfIsoWeek(year, week), delta * 7);
    return isoWeekFromDate(monday);
  }

  function formatDayMonth(date) {
    return `${date.getDate()}. ${MONTHS_SHORT[date.getMonth()]}`;
  }

  function formatWeekRange(year, week) {
    const monday = mondayOfIsoWeek(year, week);
    const sunday = sundayOfIsoWeek(year, week);
    if (monday.getMonth() === sunday.getMonth() && monday.getFullYear() === sunday.getFullYear()) {
      return `${monday.getDate()}.–${sunday.getDate()}. ${MONTHS_SHORT[monday.getMonth()]}`;
    }
    if (monday.getFullYear() === sunday.getFullYear()) {
      return `${monday.getDate()}. ${MONTHS_SHORT[monday.getMonth()]}–${sunday.getDate()}. ${MONTHS_SHORT[sunday.getMonth()]}`;
    }
    return `${formatDayMonth(monday)} ${monday.getFullYear()}–${formatDayMonth(sunday)} ${sunday.getFullYear()}`;
  }

  function formatWeekLabel(year, week) {
    return `Veke ${week} · ${formatWeekRange(year, week)}`;
  }

  function formatKr(amount) {
    const n = Number(amount) || 0;
    return `${n} kr`;
  }

  function formatNbDate(dateKey) {
    const date = parseDateKey(dateKey);
    if (!date) return dateKey || "";
    return `${date.getDate()}. ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
  }

  function newId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function isValidPin(pin) {
    return /^\d{4}$/.test(String(pin || ""));
  }

  function normalizeAmount(value) {
    const n = Math.round(Number(value));
    if (!Number.isFinite(n) || n < 0) return null;
    return n;
  }

  function normalizeMax(value) {
    if (value === null || value === undefined || value === "") return null;
    const n = Math.round(Number(value));
    if (!Number.isFinite(n) || n < 1) return null;
    return n;
  }

  function resolvedIconId(raw) {
    if (raw && taskIcons.get(raw.icon)) return raw.icon;
    const fromEmoji = taskIcons.fromEmoji(raw && raw.emoji);
    return fromEmoji ? fromEmoji.id : "";
  }

  function iconEmoji(raw) {
    const icon = taskIcons.get(resolvedIconId(raw));
    if (icon) return icon.emoji;
    const emoji = String((raw && raw.emoji) || "").trim();
    return emoji || "⭐";
  }

  function migrateLegacyTaskTitle(name) {
    return name === LEGACY_BIKE_TASK ? NYNORSK_BIKE_TASK : name;
  }

  function sanitizeTask(raw, fallbackId) {
    if (!raw || typeof raw !== "object") return null;
    const name = migrateLegacyTaskTitle(String(raw.name || "").trim());
    const amountKr = normalizeAmount(raw.amountKr);
    const type = raw.type === "repeat" ? "repeat" : raw.type === "once" ? "once" : null;
    if (!name || amountKr === null || !type) return null;
    return {
      id: String(raw.id || fallbackId || newId("task")),
      name,
      icon: resolvedIconId(raw),
      emoji: iconEmoji(raw),
      amountKr,
      type,
      maxPerWeek: type === "repeat" ? normalizeMax(raw.maxPerWeek) : null,
      archived: Boolean(raw.archived),
    };
  }

  function defaultTasks() {
    return DEFAULT_TASKS.map((task, index) =>
      sanitizeTask({ ...task, id: `task-eksempel-${index + 1}`, archived: false })
    );
  }

  function emptySavings() {
    return { name: "", goalKr: 0, savedKr: 0 };
  }

  function sanitizeAvatar(value) {
    return AVATARS.includes(value) ? value : DEFAULT_AVATAR;
  }

  function createProfile(partial) {
    const source = partial || {};
    const tasks = Array.isArray(source.tasks)
      ? source.tasks.map((task, index) => sanitizeTask(task, `task-import-${index + 1}`)).filter(Boolean)
      : [];
    return {
      id: String(source.id || newId("profil")),
      name: String(source.name || DEFAULT_PROFILE_NAME).trim().slice(0, 24) || DEFAULT_PROFILE_NAME,
      avatar: sanitizeAvatar(source.avatar),
      tasks: tasks.length ? tasks : defaultTasks(),
      completions: Array.isArray(source.completions) ? source.completions.map(sanitizeCompletion).filter(Boolean) : [],
      transfers: sanitizeTransfers(source.transfers),
      savings: sanitizeSavings(source.savings),
    };
  }

  function sanitizeTransfers(raw) {
    const transfers = {};
    if (!raw || typeof raw !== "object") return transfers;
    Object.keys(raw).forEach((key) => {
      const transfer = sanitizeTransfer(raw[key], key);
      if (transfer) transfers[transfer.weekKey] = transfer;
    });
    return transfers;
  }

  function createDefaultState() {
    const profile = createProfile({ name: DEFAULT_PROFILE_NAME });
    return {
      version: 2,
      pin: DEFAULT_PIN,
      activeProfileId: profile.id,
      profiles: [profile],
    };
  }

  function activeProfile(state) {
    if (!state || !Array.isArray(state.profiles) || !state.profiles.length) return null;
    return state.profiles.find((profile) => profile.id === state.activeProfileId) || state.profiles[0];
  }

  function sanitizeCompletion(raw) {
    if (!raw || typeof raw !== "object") return null;
    const week = parseWeekKey(raw.weekKey);
    const date = parseDateKey(raw.date);
    const amountKr = normalizeAmount(raw.amountKr);
    const taskId = String(raw.taskId || "").trim();
    const name = migrateLegacyTaskTitle(String(raw.name || "").trim());
    if (!week || !date || amountKr === null || !taskId || !name) return null;
    const dateKey = toDateKey(date);
    const weekday = resolveWeekday(week.key, dateKey, raw.weekday);
    const completion = {
      id: String(raw.id || newId("done")),
      taskId,
      weekKey: week.key,
      date: dateKey,
      name,
      icon: resolvedIconId(raw),
      emoji: iconEmoji(raw),
      amountKr,
    };
    if (weekday) completion.weekday = weekday;
    return completion;
  }

  function sanitizeTransfer(raw, key) {
    if (!raw || typeof raw !== "object") return null;
    const week = parseWeekKey(key);
    const amountKr = normalizeAmount(raw.amountKr);
    const date = parseDateKey(raw.date);
    if (!week || amountKr === null || !date) return null;
    return {
      weekKey: week.key,
      amountKr,
      date: toDateKey(date),
      transferredAt: String(raw.transferredAt || `${toDateKey(date)}T12:00:00`),
    };
  }

  function sanitizeSavings(raw) {
    const savings = emptySavings();
    if (!raw || typeof raw !== "object") return savings;
    savings.name = String(raw.name || "").trim();
    savings.goalKr = normalizeAmount(raw.goalKr) || 0;
    savings.savedKr = normalizeAmount(raw.savedKr) || 0;
    return savings;
  }

  function legacyProfile(raw) {
    return createProfile({
      id: raw.profileId || raw.id || "profil-1",
      name: raw.profileName || raw.name || DEFAULT_PROFILE_NAME,
      avatar: raw.avatar,
      tasks: raw.tasks,
      completions: raw.completions,
      transfers: raw.transfers,
      savings: raw.savings,
    });
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== "object") return base;
    const pin = isValidPin(raw.pin) ? String(raw.pin) : DEFAULT_PIN;
    let profiles = [];
    if (Array.isArray(raw.profiles)) {
      profiles = raw.profiles.map((profile) => createProfile(profile)).filter((profile) => profile && profile.id);
    } else if (Array.isArray(raw.tasks) || raw.completions || raw.transfers || raw.savings || raw.avatar) {
      profiles = [legacyProfile(raw)];
    }
    if (!profiles.length) profiles = base.profiles;
    const ids = new Set();
    profiles.forEach((profile) => {
      if (ids.has(profile.id)) profile.id = newId("profil");
      ids.add(profile.id);
    });
    const activeProfileId = profiles.some((profile) => profile.id === raw.activeProfileId)
      ? raw.activeProfileId
      : profiles[0].id;
    return { version: 2, pin, activeProfileId, profiles };
  }

  function setAvatar(state, avatar) {
    if (!AVATARS.includes(avatar)) return { ok: false, error: "Vel ein av figurane." };
    activeProfile(state).avatar = avatar;
    return { ok: true, avatar };
  }

  function findTask(state, taskId) {
    const profile = activeProfile(state);
    return ((profile && profile.tasks) || []).find((task) => task.id === taskId) || null;
  }

  function completionsForWeek(state, key) {
    const profile = activeProfile(state);
    return ((profile && profile.completions) || []).filter((item) => item.weekKey === key);
  }

  function completionsForTaskWeek(state, key, taskId) {
    return completionsForWeek(state, key).filter((item) => item.taskId === taskId);
  }

  function countForTask(state, key, taskId) {
    return completionsForTaskWeek(state, key, taskId).length;
  }

  function weekTotal(state, key) {
    return completionsForWeek(state, key).reduce((sum, item) => sum + item.amountKr, 0);
  }

  function isWeekLocked(state, key) {
    return Boolean(activeProfile(state).transfers && activeProfile(state).transfers[key]);
  }

  function weekStatus(state, key) {
    const parsed = parseWeekKey(key);
    const total = weekTotal(state, key);
    const transfer = (activeProfile(state).transfers && activeProfile(state).transfers[key]) || null;
    return {
      key,
      year: parsed ? parsed.year : null,
      week: parsed ? parsed.week : null,
      total,
      transferred: Boolean(transfer),
      locked: Boolean(transfer),
      transfer,
      label: transfer ? "Overført" : "Til gode",
    };
  }

  function weekdayFromDate(date) {
    return date.getDay() === 0 ? 7 : date.getDay();
  }

  function resolveWeekday(key, dateKey, rawWeekday) {
    const given = Number(rawWeekday);
    if (given >= 1 && given <= 7) return given;
    const parsed = parseWeekKey(key);
    const date = parseDateKey(dateKey);
    if (!parsed || !date) return null;
    if (isoWeekFromDate(date).key !== parsed.key) return null;
    return weekdayFromDate(date);
  }

  function dateForWeekday(year, week, weekday) {
    return addDays(mondayOfIsoWeek(year, week), weekday - 1);
  }

  function snapshotFromTask(task, key, date, weekday) {
    const dateKey = toDateKey(date);
    const resolved = resolveWeekday(key, dateKey, weekday);
    const completion = {
      id: newId("done"),
      taskId: task.id,
      weekKey: key,
      date: dateKey,
      name: task.name,
      icon: task.icon || "",
      emoji: task.emoji,
      amountKr: task.amountKr,
    };
    if (resolved) completion.weekday = resolved;
    return completion;
  }

  function selectedWeekdays(state, key, taskId) {
    const days = new Set();
    completionsForTaskWeek(state, key, taskId).forEach((item) => {
      if (item.weekday) days.add(item.weekday);
    });
    return days;
  }

  function toggleWeekday(state, key, taskId, weekday) {
    const day = Number(weekday);
    if (day < 1 || day > 7) return { ok: false, error: "Ugyldig vekedag." };
    const locked = assertUnlocked(state, key);
    if (locked) return locked;
    const parsed = parseWeekKey(key);
    if (!parsed) return { ok: false, error: "Ugyldig veke." };
    const task = findTask(state, taskId);
    if (!task) return { ok: false, error: "Fann ikkje oppgåva." };
    if (task.type !== "repeat") return { ok: false, error: "Oppgåva blir kryssa av per veke, ikkje per dag." };

    const existing = completionsForTaskWeek(state, key, taskId).filter((item) => item.weekday === day);
    if (existing.length) {
      const ids = new Set(existing.map((item) => item.id));
      activeProfile(state).completions = activeProfile(state).completions.filter((item) => !ids.has(item.id));
      return { ok: true, on: false, weekday: day, amountKr: existing[existing.length - 1].amountKr };
    }
    if (task.archived) return { ok: false, error: "Oppgåva er arkivert." };

    const count = countForTask(state, key, taskId);
    if (task.maxPerWeek && count >= task.maxPerWeek) {
      return { ok: false, error: `Maks ${task.maxPerWeek} gonger denne veka.` };
    }

    const completion = snapshotFromTask(task, key, dateForWeekday(parsed.year, parsed.week, day), day);
    activeProfile(state).completions.push(completion);
    return { ok: true, on: true, weekday: day, amountKr: completion.amountKr, completion };
  }

  function assertUnlocked(state, key) {
    if (isWeekLocked(state, key)) {
      return { ok: false, error: "Veka er låst fordi vekepengane er overførte." };
    }
    return null;
  }

  function toggleOnce(state, key, taskId, now) {
    const locked = assertUnlocked(state, key);
    if (locked) return locked;
    const task = findTask(state, taskId);
    if (!task) return { ok: false, error: "Fann ikkje oppgåva." };
    if (task.type !== "once") return { ok: false, error: "Oppgåva blir ikkje kryssa av på denne måten." };

    const existing = completionsForTaskWeek(state, key, taskId);
    if (existing.length) {
      const ids = new Set(existing.map((item) => item.id));
      activeProfile(state).completions = activeProfile(state).completions.filter((item) => !ids.has(item.id));
      return { ok: true, checked: false, amountKr: existing[0].amountKr };
    }
    if (task.archived) return { ok: false, error: "Oppgåva er arkivert." };

    const date = now instanceof Date ? now : new Date();
    const completion = snapshotFromTask(task, key, date);
    activeProfile(state).completions.push(completion);
    return { ok: true, checked: true, amountKr: completion.amountKr, completion };
  }

  function incrementRepeat(state, key, taskId, now) {
    const locked = assertUnlocked(state, key);
    if (locked) return locked;
    const task = findTask(state, taskId);
    if (!task) return { ok: false, error: "Fann ikkje oppgåva." };
    if (task.type !== "repeat") return { ok: false, error: "Oppgåva blir ikkje tald på denne måten." };
    if (task.archived) return { ok: false, error: "Oppgåva er arkivert." };

    const count = countForTask(state, key, taskId);
    if (task.maxPerWeek && count >= task.maxPerWeek) {
      return { ok: false, error: `Maks ${task.maxPerWeek} gonger denne veka.` };
    }

    const date = now instanceof Date ? now : new Date();
    const completion = snapshotFromTask(task, key, date);
    activeProfile(state).completions.push(completion);
    return { ok: true, count: count + 1, amountKr: completion.amountKr, completion };
  }

  function decrementRepeat(state, key, taskId) {
    const locked = assertUnlocked(state, key);
    if (locked) return locked;
    const task = findTask(state, taskId);
    if (!task) return { ok: false, error: "Fann ikkje oppgåva." };
    if (task.type !== "repeat") return { ok: false, error: "Oppgåva blir ikkje tald på denne måten." };

    const existing = completionsForTaskWeek(state, key, taskId);
    if (!existing.length) return { ok: false, error: "Ingen registreringar å trekkje frå." };

    const last = existing[existing.length - 1];
    activeProfile(state).completions = activeProfile(state).completions.filter((item) => item.id !== last.id);
    return { ok: true, count: existing.length - 1, amountKr: last.amountKr };
  }

  function verifyPin(state, pin) {
    return String(pin || "") === String(state.pin || DEFAULT_PIN);
  }

  function transferWeek(state, key, pin, now) {
    if (!parseWeekKey(key)) return { ok: false, error: "Ugyldig veke." };
    if (!verifyPin(state, pin)) return { ok: false, error: "Feil foreldrekode." };
    if (isWeekLocked(state, key)) return { ok: false, error: "Veka er allereie overført." };

    const date = now instanceof Date ? now : new Date();
    const amountKr = weekTotal(state, key);
    const transfer = {
      weekKey: key,
      amountKr,
      date: toDateKey(date),
      transferredAt: date.toISOString(),
    };
    activeProfile(state).transfers[key] = transfer;
    return { ok: true, transfer };
  }

  function unlockWeek(state, key, pin) {
    if (!verifyPin(state, pin)) return { ok: false, error: "Feil foreldrekode." };
    if (!isWeekLocked(state, key)) return { ok: false, error: "Veka er ikkje låst." };
    const previous = activeProfile(state).transfers[key];
    delete activeProfile(state).transfers[key];
    return { ok: true, previous };
  }

  function compareWeekKeys(a, b) {
    return String(a).localeCompare(String(b));
  }

  function unpaidPreviousWeeks(state, currentKey) {
    const keys = new Set();
    (activeProfile(state).completions || []).forEach((item) => keys.add(item.weekKey));
    return Array.from(keys)
      .filter((key) => compareWeekKeys(key, currentKey) < 0 && !isWeekLocked(state, key))
      .map((key) => {
        const parsed = parseWeekKey(key);
        const total = weekTotal(state, key);
        return {
          weekKey: key,
          year: parsed.year,
          week: parsed.week,
          total,
          label: formatWeekLabel(parsed.year, parsed.week),
        };
      })
      .filter((item) => item.total > 0)
      .sort((a, b) => compareWeekKeys(a.weekKey, b.weekKey));
  }

  function visibleTasksForWeek(state, key) {
    return (activeProfile(state).tasks || []).filter((task) => {
      if (!task.archived) return true;
      return countForTask(state, key, task.id) > 0;
    });
  }

  function monthIndexFromDateKey(dateKey) {
    const date = parseDateKey(dateKey);
    if (!date) return null;
    return { year: date.getFullYear(), month: date.getMonth() };
  }

  function emptyMonth(year, month) {
    return {
      year,
      month,
      name: MONTHS_LONG[month],
      shortName: MONTHS_SHORT[month],
      earnedKr: 0,
      transferredKr: 0,
      completedCount: 0,
      topTasks: [],
    };
  }

  function rankTasks(counts) {
    return Object.values(counts)
      .sort((a, b) => b.count - a.count || b.amountKr - a.amountKr || a.name.localeCompare(b.name, "nn"))
      .slice(0, 5);
  }

  function monthStats(state, year) {
    const months = Array.from({ length: 12 }, (_, month) => emptyMonth(year, month));
    const taskCounts = Array.from({ length: 12 }, () => ({}));

    (activeProfile(state).completions || []).forEach((item) => {
      const info = monthIndexFromDateKey(item.date);
      if (!info || info.year !== year) return;
      const bucket = months[info.month];
      bucket.earnedKr += item.amountKr;
      bucket.completedCount += 1;
      const key = item.taskId;
      if (!taskCounts[info.month][key]) {
        taskCounts[info.month][key] = {
          taskId: item.taskId,
          name: item.name,
          icon: item.icon || resolvedIconId(item),
          emoji: item.emoji,
          count: 0,
          amountKr: 0,
        };
      }
      taskCounts[info.month][key].count += 1;
      taskCounts[info.month][key].amountKr += item.amountKr;
      taskCounts[info.month][key].name = item.name;
      taskCounts[info.month][key].icon = item.icon || resolvedIconId(item);
      taskCounts[info.month][key].emoji = item.emoji;
    });

    Object.values(activeProfile(state).transfers || {}).forEach((transfer) => {
      const info = monthIndexFromDateKey(transfer.date);
      if (!info || info.year !== year) return;
      months[info.month].transferredKr += transfer.amountKr;
    });

    months.forEach((month, index) => {
      month.topTasks = rankTasks(taskCounts[index]);
    });

    const totals = months.reduce(
      (acc, month) => {
        acc.earnedKr += month.earnedKr;
        acc.transferredKr += month.transferredKr;
        acc.completedCount += month.completedCount;
        return acc;
      },
      { earnedKr: 0, transferredKr: 0, completedCount: 0 }
    );

    const yearCounts = {};
    (activeProfile(state).completions || []).forEach((item) => {
      const info = monthIndexFromDateKey(item.date);
      if (!info || info.year !== year) return;
      if (!yearCounts[item.taskId]) {
        yearCounts[item.taskId] = {
          taskId: item.taskId,
          name: item.name,
          icon: item.icon || resolvedIconId(item),
          emoji: item.emoji,
          count: 0,
          amountKr: 0,
        };
      }
      yearCounts[item.taskId].count += 1;
      yearCounts[item.taskId].amountKr += item.amountKr;
      yearCounts[item.taskId].name = item.name;
      yearCounts[item.taskId].icon = item.icon || resolvedIconId(item);
      yearCounts[item.taskId].emoji = item.emoji;
    });

    return {
      year,
      months,
      totals,
      topTasks: rankTasks(yearCounts),
      maxEarnedKr: Math.max(0, ...months.map((month) => month.earnedKr)),
    };
  }

  function validateTaskInput(input) {
    const name = String((input && input.name) || "").trim();
    const amountKr = normalizeAmount(input && input.amountKr);
    const type = input && input.type === "repeat" ? "repeat" : input && input.type === "once" ? "once" : null;
    if (!name) return { ok: false, error: "Skriv inn eit namn på oppgåva." };
    if (amountKr === null) return { ok: false, error: "Beløpet må vere 0 kr eller meir." };
    if (!type) return { ok: false, error: "Vel om oppgåva skal gjerast éin gong eller fleire gonger." };
    const icon = resolvedIconId(input || {});
    return {
      ok: true,
      task: {
        name,
        icon,
        emoji: iconEmoji(input || {}),
        amountKr,
        type,
        maxPerWeek: type === "repeat" ? normalizeMax(input.maxPerWeek) : null,
      },
    };
  }

  function addTask(state, input) {
    const valid = validateTaskInput(input);
    if (!valid.ok) return valid;
    const task = {
      id: newId("task"),
      ...valid.task,
      archived: false,
    };
    activeProfile(state).tasks.push(task);
    return { ok: true, task };
  }

  function updateTask(state, taskId, input) {
    const task = findTask(state, taskId);
    if (!task) return { ok: false, error: "Fann ikkje oppgåva." };
    const valid = validateTaskInput(input);
    if (!valid.ok) return valid;
    task.name = valid.task.name;
    task.icon = valid.task.icon;
    task.emoji = valid.task.emoji;
    task.amountKr = valid.task.amountKr;
    task.type = valid.task.type;
    task.maxPerWeek = valid.task.maxPerWeek;
    return { ok: true, task };
  }

  function archiveTask(state, taskId, archived) {
    const task = findTask(state, taskId);
    if (!task) return { ok: false, error: "Fann ikkje oppgåva." };
    task.archived = archived !== false;
    return { ok: true, task };
  }

  function moveTask(state, taskId, delta) {
    const tasks = (activeProfile(state) && activeProfile(state).tasks) || [];
    const index = tasks.findIndex((task) => task.id === taskId);
    if (index < 0) return { ok: false, error: "Fann ikkje oppgåva." };
    const step = Number(delta);
    if (step !== -1 && step !== 1) return { ok: false, error: "Ugyldig flytting." };
    const next = index + step;
    if (next < 0 || next >= tasks.length) {
      return { ok: false, error: "Oppgåva kan ikkje flyttast lenger." };
    }
    const [task] = tasks.splice(index, 1);
    tasks.splice(next, 0, task);
    return { ok: true, task, index: next };
  }

  function changePin(state, currentPin, newPin) {
    if (!verifyPin(state, currentPin)) return { ok: false, error: "Feil noverande kode." };
    if (!isValidPin(newPin)) return { ok: false, error: "Ny kode må vere fire siffer." };
    state.pin = String(newPin);
    return { ok: true };
  }

  function switchProfile(state, profileId) {
    const profile = state.profiles.find((item) => item.id === profileId);
    if (!profile) return { ok: false, error: "Fann ikkje profilen." };
    state.activeProfileId = profile.id;
    return { ok: true, profile };
  }

  function addProfile(state, input) {
    const name = String((input && input.name) || "").trim().slice(0, 24);
    if (!name) return { ok: false, error: "Skriv inn eit namn." };
    const source = String((input && (input.source || input.copyFromId)) || "default");
    let tasks;
    if (source === "default") {
      tasks = defaultTasks();
    } else {
      const from = state.profiles.find((profile) => profile.id === source);
      if (!from) return { ok: false, error: "Fann ikkje profilen du vil kopiere frå." };
      tasks = from.tasks.map((task) => sanitizeTask({ ...task, id: newId("task") })).filter(Boolean);
    }
    const profile = createProfile({ name, tasks, avatar: DEFAULT_AVATAR, completions: [], transfers: {}, savings: emptySavings() });
    state.profiles.push(profile);
    return { ok: true, profile };
  }

  function renameProfile(state, profileId, name) {
    const profile = state.profiles.find((item) => item.id === profileId);
    const next = String(name || "").trim().slice(0, 24);
    if (!profile) return { ok: false, error: "Fann ikkje profilen." };
    if (!next) return { ok: false, error: "Skriv inn eit namn." };
    profile.name = next;
    return { ok: true, profile };
  }

  function deleteProfile(state, profileId) {
    if (!state.profiles || state.profiles.length < 2) {
      return { ok: false, error: "Det må finnast minst éin profil." };
    }
    const index = state.profiles.findIndex((profile) => profile.id === profileId);
    if (index < 0) return { ok: false, error: "Fann ikkje profilen." };
    const [removed] = state.profiles.splice(index, 1);
    if (state.activeProfileId === removed.id) state.activeProfileId = state.profiles[0].id;
    return { ok: true };
  }

  function updateSavings(state, input) {
    const name = String((input && input.name) || "").trim();
    const goalKr = normalizeAmount(input && input.goalKr);
    const savedKr = normalizeAmount(input && input.savedKr);
    if (!name) return { ok: false, error: "Skriv inn kva du sparar til." };
    if (goalKr === null || goalKr < 1) return { ok: false, error: "Målbeløpet må vere minst 1 kr." };
    if (savedKr === null) return { ok: false, error: "Oppspart beløp må vere 0 kr eller meir." };
    activeProfile(state).savings = { name, goalKr, savedKr };
    return { ok: true, savings: activeProfile(state).savings, progress: savingsProgress(activeProfile(state).savings) };
  }

  function savingsProgress(savings) {
    const goal = Number(savings && savings.goalKr) || 0;
    const saved = Number(savings && savings.savedKr) || 0;
    if (goal <= 0) {
      return { ratio: 0, percent: 0, remainingKr: 0, complete: false };
    }
    const ratio = Math.max(0, saved / goal);
    return {
      ratio: Math.min(1, ratio),
      percent: Math.min(100, Math.round(ratio * 100)),
      remainingKr: Math.max(0, goal - saved),
      complete: saved >= goal,
    };
  }

  function exportBackup(state, now) {
    const date = now instanceof Date ? now : new Date();
    return {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: date.toISOString(),
      data: clone(normalizeState(state)),
    };
  }

  function exportBackupJson(state, now) {
    return JSON.stringify(exportBackup(state, now), null, 2);
  }

  function importBackup(raw) {
    let parsed = raw;
    if (typeof raw === "string") {
      try {
        parsed = JSON.parse(raw);
      } catch (err) {
        return { ok: false, error: "Fila er ikkje gyldig JSON." };
      }
    }
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "Fila inneheld ikkje ein sikkerheitskopi." };
    }

    const data = (parsed.app === BACKUP_APP || parsed.app === LEGACY_BACKUP_APP) && parsed.data ? parsed.data : parsed;
    const hasProfiles = data && Array.isArray(data.profiles);
    const hasTasks = data && Array.isArray(data.tasks);
    if (!data || typeof data !== "object" || (!hasProfiles && !hasTasks)) {
      return { ok: false, error: "Fila ser ikkje ut som ein Vekepengejakten-sikkerheitskopi." };
    }

    return { ok: true, state: normalizeState(data) };
  }

  function readSoundEnabled(storage) {
    try {
      return storage.getItem(SOUND_KEY) !== "av";
    } catch (err) {
      return true;
    }
  }

  function writeSoundEnabled(storage, enabled) {
    try {
      storage.setItem(SOUND_KEY, enabled ? "på" : "av");
      return true;
    } catch (err) {
      return false;
    }
  }

  function loadState(storage) {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const state = normalizeState(JSON.parse(raw));
      if (raw.indexOf(LEGACY_BIKE_TASK) !== -1) saveState(storage, state);
      return state;
    } catch (err) {
      return createDefaultState();
    }
  }

  function saveState(storage, state) {
    storage.setItem(STORAGE_KEY, JSON.stringify(normalizeState(state)));
  }

  return {
    STORAGE_KEY,
    SOUND_KEY,
    BACKUP_APP,
    BACKUP_VERSION,
    DEFAULT_PIN,
    AVATARS,
    DEFAULT_AVATAR,
    WEEKDAY_LABELS,
    WEEKDAY_NAMES,
    MONTHS_SHORT,
    MONTHS_LONG,
    DEFAULT_TASKS,
    DEFAULT_PROFILE_NAME,
    TASK_ICONS: taskIcons.ICONS,
    pad2,
    toDateKey,
    parseDateKey,
    isoWeekFromDate,
    weekKey,
    parseWeekKey,
    mondayOfIsoWeek,
    sundayOfIsoWeek,
    weeksInIsoYear,
    shiftWeek,
    formatWeekRange,
    formatWeekLabel,
    formatKr,
    formatNbDate,
    isValidPin,
    defaultTasks,
    createDefaultState,
    normalizeState,
    activeProfile,
    taskIcon(value) {
      if (!value) return null;
      if (typeof value === "string") return taskIcons.get(value) || taskIcons.fromEmoji(value);
      return taskIcons.get(value.icon) || taskIcons.fromEmoji(value.emoji);
    },
    switchProfile,
    addProfile,
    renameProfile,
    deleteProfile,
    findTask,
    completionsForWeek,
    countForTask,
    weekTotal,
    isWeekLocked,
    weekStatus,
    toggleOnce,
    toggleWeekday,
    dateForWeekday,
    weekdayFromDate,
    selectedWeekdays,
    incrementRepeat,
    decrementRepeat,
    verifyPin,
    transferWeek,
    unlockWeek,
    unpaidPreviousWeeks,
    visibleTasksForWeek,
    monthStats,
    addTask,
    updateTask,
    archiveTask,
    moveTask,
    changePin,
    setAvatar,
    updateSavings,
    savingsProgress,
    exportBackup,
    exportBackupJson,
    importBackup,
    readSoundEnabled,
    writeSoundEnabled,
    loadState,
    saveState,
  };
});
