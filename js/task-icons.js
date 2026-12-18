/**
 * Fargerike spillikoner for gjøremål. Ingen eksterne bilder.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.UkepengeIcons = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const hole = "#101628";

  function svg(body) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  }

  const ICONS = [
    {
      id: "bed",
      label: "Seng",
      emoji: "🛏️",
      color: "#6aa8ff",
      glow: "rgba(106,168,255,0.55)",
      aliases: ["🛏"],
      svg: svg(`<rect x="2" y="8.6" width="3.2" height="8.8" rx="1" fill="#fff"/><rect x="18.8" y="11" width="3" height="6.4" rx="1" fill="#fff"/><rect x="4.4" y="12.2" width="15.2" height="5.2" rx="1.3" fill="#fff"/><rect x="5" y="7.6" width="7.2" height="5" rx="1.5" fill="#fff"/>`),
    },
    {
      id: "dishes",
      label: "Oppvask",
      emoji: "🍽️",
      color: "#2ee6d6",
      glow: "rgba(46,230,214,0.5)",
      aliases: ["🍽"],
      svg: svg(`<ellipse cx="12" cy="16.2" rx="8.3" ry="3.2" fill="#fff"/><ellipse cx="12" cy="15.6" rx="5.5" ry="1.8" fill="${hole}"/><ellipse cx="12" cy="10.2" rx="6.6" ry="2.7" fill="#fff"/><ellipse cx="12" cy="9.8" rx="4" ry="1.35" fill="${hole}"/>`),
    },
    {
      id: "trash",
      label: "Søppel",
      emoji: "🗑️",
      color: "#7dde55",
      glow: "rgba(125,222,85,0.45)",
      aliases: ["🗑"],
      svg: svg(`<rect x="9.2" y="2.4" width="5.6" height="2.1" rx="0.7" fill="#fff"/><rect x="4.8" y="4.6" width="14.4" height="2.4" rx="1" fill="#fff"/><path fill="#fff" d="M6.3 8h11.4l-.95 11a1.6 1.6 0 0 1-1.6 1.45H8.85a1.6 1.6 0 0 1-1.6-1.45L6.3 8z"/><path stroke="${hole}" stroke-width="1.55" stroke-linecap="round" d="M9.5 11.1v5.7M12 11.1v5.7M14.5 11.1v5.7"/>`),
    },
    {
      id: "table",
      label: "Bestikk",
      emoji: "🍴",
      color: "#ffd15a",
      glow: "rgba(255,209,90,0.5)",
      aliases: [],
      svg: svg(`<rect x="3.6" y="2" width="1.45" height="6.8" rx="0.7" fill="#fff"/><rect x="5.7" y="2" width="1.45" height="6.8" rx="0.7" fill="#fff"/><rect x="7.8" y="2" width="1.45" height="6.8" rx="0.7" fill="#fff"/><rect x="3.6" y="7.4" width="5.65" height="2.3" rx="0.7" fill="#fff"/><rect x="5.2" y="9.2" width="2.45" height="12.4" rx="1.15" fill="#fff"/><path fill="#fff" d="M14.8 2.1c1.5.4 2.4 1.6 2.6 3.2.3 2.2-.2 4.2-1.2 5.6h-3.2c.5-1.6.7-3.4.3-5.4.4-1.4.9-2.6 1.5-3.4z"/><rect x="14.2" y="10.6" width="2.7" height="11" rx="1.2" fill="#fff"/>`),
    },
    {
      id: "vacuum",
      label: "Støvsuger",
      emoji: "🧹",
      color: "#c084fc",
      glow: "rgba(192,132,252,0.5)",
      aliases: [],
      svg: svg(`<rect x="1.8" y="9" width="11.2" height="6.6" rx="2.1" fill="#fff"/><rect x="3.1" y="10.5" width="5.4" height="2.3" rx="0.7" fill="${hole}"/><circle cx="4.7" cy="16.8" r="1.6" fill="#fff"/><circle cx="10.2" cy="16.8" r="1.6" fill="#fff"/><circle cx="4.7" cy="16.8" r="0.65" fill="${hole}"/><circle cx="10.2" cy="16.8" r="0.65" fill="${hole}"/><path fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" d="M12.6 11.2c1.5-.5 2.5-2 4.2-2.8"/><path fill="#fff" d="M16.4 6.2h5.4l-.7 2.5h-5.6z"/>`),
    },
    {
      id: "shirt",
      label: "T-skjorte",
      emoji: "👕",
      color: "#38bdf8",
      glow: "rgba(56,189,248,0.5)",
      aliases: [],
      svg: svg(`<path fill="#fff" d="M8.1 4.6 3.4 6.8 5.8 11.2 8 10v9.4h8V10l2.2 1.2 2.4-4.4-4.7-2.2c-.6 1.5-1.9 2.3-3.9 2.3s-3.3-.8-3.9-2.3z"/><path fill="${hole}" d="M9.7 4.7c.5 1 1.3 1.5 2.3 1.5s1.8-.5 2.3-1.5c-.6-.3-1.4-.5-2.3-.5s-1.7.2-2.3.5z"/>`),
    },
    {
      id: "pot",
      label: "Gryte",
      emoji: "🍲",
      color: "#fb923c",
      glow: "rgba(251,146,60,0.5)",
      aliases: ["🥗", "🍳"],
      svg: svg(`<path stroke="#fff" stroke-width="1.9" stroke-linecap="round" fill="none" d="M8 6.4c.5-1.2.3-2.1-.3-2.8M12 5.6c.5-1.3.2-2.2-.4-3M16 6.6c.6-1.1.4-2-.1-2.8"/><rect x="3.2" y="10.4" width="2.3" height="2.5" rx="0.7" fill="#fff"/><rect x="18.5" y="10.4" width="2.3" height="2.5" rx="0.7" fill="#fff"/><path fill="#fff" d="M5.2 9h13.6v6.8a3.2 3.2 0 0 1-3.2 3.2H8.4A3.2 3.2 0 0 1 5.2 15.8V9z"/><rect x="4.4" y="8.2" width="15.2" height="2.3" rx="0.8" fill="#fff"/>`),
    },
    {
      id: "book",
      label: "Bok",
      emoji: "📚",
      color: "#60a5fa",
      glow: "rgba(96,165,250,0.5)",
      aliases: ["📖"],
      svg: svg(`<path fill="#fff" d="M3.2 4.8h7.4c.8 0 1.5.5 1.8 1.2.4-.7 1.1-1.2 2-1.2h6.4v13.2h-6.6c-1.2 0-2.2.4-3 1.2-.8-.8-1.8-1.2-3-1.2H3.2V4.8z"/><path stroke="${hole}" stroke-width="1.35" d="M12 6.2v12.2"/><path stroke="${hole}" stroke-width="1.2" stroke-linecap="round" d="M5.4 8h4M5.4 10.7h4M14.6 8H18.6M14.6 10.7H18.6"/>`),
    },
    {
      id: "paw",
      label: "Kjæledyr",
      emoji: "🐾",
      color: "#f9a8d4",
      glow: "rgba(249,168,212,0.5)",
      aliases: ["🐕", "🐶", "🐈"],
      svg: svg(`<circle cx="6.2" cy="8.2" r="2" fill="#fff"/><circle cx="10.2" cy="5.6" r="2" fill="#fff"/><circle cx="14.6" cy="5.6" r="2" fill="#fff"/><circle cx="18.2" cy="8.4" r="2" fill="#fff"/><ellipse cx="12.1" cy="15.4" rx="4.5" ry="3.5" fill="#fff"/>`),
    },
    {
      id: "plant",
      label: "Plante",
      emoji: "🪴",
      color: "#4ade80",
      glow: "rgba(74,222,128,0.45)",
      aliases: ["🌱"],
      svg: svg(`<ellipse cx="8.2" cy="8.6" rx="3.3" ry="4.4" transform="rotate(-28 8.2 8.6)" fill="#fff"/><ellipse cx="15.8" cy="8.6" rx="3.3" ry="4.4" transform="rotate(28 15.8 8.6)" fill="#fff"/><rect x="10.9" y="11.2" width="2.2" height="4.8" rx="0.7" fill="#fff"/><path fill="#fff" d="M6.6 15.8h10.8l-1.2 4.6H7.8z"/>`),
    },
    {
      id: "shovel",
      label: "Snø og hage",
      emoji: "❄️",
      color: "#93c5fd",
      glow: "rgba(147,197,253,0.5)",
      aliases: ["❄", "🌿"],
      svg: svg(`<rect x="10.7" y="1.8" width="2.6" height="11" rx="1.2" fill="#fff"/><path fill="#fff" d="M4.8 12.6h14.4l-2 8H6.8z"/>`),
    },
    {
      id: "bike",
      label: "Sykkel",
      emoji: "🚲",
      color: "#22d3ee",
      glow: "rgba(34,211,238,0.5)",
      aliases: ["🚴"],
      svg: svg(`<circle cx="6.3" cy="16.3" r="3.7" fill="none" stroke="#fff" stroke-width="2.15"/><circle cx="17.7" cy="16.3" r="3.7" fill="none" stroke="#fff" stroke-width="2.15"/><circle cx="6.3" cy="16.3" r="1.05" fill="#fff"/><circle cx="17.7" cy="16.3" r="1.05" fill="#fff"/><path fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M6.3 16.3 10.5 8.7h3.8l3.4 7.6M10.5 8.7 13.4 16.3H6.3"/><path fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" d="M14.3 8.7 16.2 5.4h2.5"/><path fill="#fff" d="M8.6 7.5h3.4l-.35 1.55H8.3z"/>`),
    },
    {
      id: "car",
      label: "Bil",
      emoji: "🚗",
      color: "#38bdf8",
      glow: "rgba(56,189,248,0.45)",
      aliases: [],
      svg: svg(`<path fill="#fff" d="M4.6 13 6.4 8.6A1.7 1.7 0 0 1 8 7.6h7.6c.7 0 1.3.4 1.6 1L19.2 13H4.6z"/><path fill="#fff" d="M2.8 12.4h18.4v3.2a1.4 1.4 0 0 1-1.4 1.4H4.2a1.4 1.4 0 0 1-1.4-1.4v-3.2z"/><path fill="${hole}" d="M7.6 8.8h3.6L10.4 12H6.2zM12.4 8.8h3.8l1.3 3.2h-4.4z"/><circle cx="6.8" cy="17.6" r="1.85" fill="#fff"/><circle cx="17.2" cy="17.6" r="1.85" fill="#fff"/><circle cx="6.8" cy="17.6" r="0.75" fill="${hole}"/><circle cx="17.2" cy="17.6" r="0.75" fill="${hole}"/>`),
    },
    {
      id: "recycle",
      label: "Pant",
      emoji: "♻️",
      color: "#34d399",
      glow: "rgba(52,211,153,0.45)",
      aliases: ["♻"],
      svg: svg(`<rect x="4.2" y="3.4" width="2.5" height="2.4" rx="0.5" fill="#fff"/><path fill="#fff" d="M3.6 6.2h3.7l.7 2H2.9z"/><rect x="2.8" y="8" width="5.3" height="11.6" rx="1.4" fill="#fff"/><rect x="3.6" y="11.2" width="3.7" height="1.3" fill="${hole}"/><rect x="14.2" y="2.2" width="2.7" height="2.6" rx="0.5" fill="#fff"/><path fill="#fff" d="M13.4 5.2h4.3l.8 2.2h-5.9z"/><rect x="12.6" y="7.2" width="5.9" height="12.4" rx="1.5" fill="#fff"/><rect x="13.5" y="10.6" width="4.1" height="1.3" fill="${hole}"/>`),
    },
    {
      id: "backpack",
      label: "Ryggsekk",
      emoji: "🎒",
      color: "#fb7185",
      glow: "rgba(251,113,133,0.5)",
      aliases: [],
      svg: svg(`<path fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" d="M9.1 6.4V5.2a2.9 2.9 0 0 1 5.8 0v1.2"/><path fill="#fff" d="M4.4 9.4h1.8v7.4H4.6A1.2 1.2 0 0 1 3.4 15.6v-5a1.2 1.2 0 0 1 1-1.2z"/><path fill="#fff" d="M17.8 9.4h1.8a1.2 1.2 0 0 1 1 1.2v5a1.2 1.2 0 0 1-1.2 1.2h-1.6V9.4z"/><path fill="#fff" d="M6.1 8.2c0-1.4 1.1-2.5 2.5-2.5h6.8c1.4 0 2.5 1.1 2.5 2.5v10.2c0 1.5-1.2 2.8-2.8 2.8H8.9c-1.6 0-2.8-1.3-2.8-2.8V8.2z"/><rect x="8.2" y="12.5" width="7.6" height="5.4" rx="1.4" fill="${hole}"/><rect x="10.6" y="14.2" width="2.8" height="1.6" rx="0.6" fill="#fff"/>`),
    },
    {
      id: "bag",
      label: "Handlepose",
      emoji: "🛍️",
      color: "#fbbf24",
      glow: "rgba(251,191,36,0.45)",
      aliases: ["🛍", "🛒"],
      svg: svg(`<path fill="#fff" d="M6 9.2h12l1.1 11a1.5 1.5 0 0 1-1.5 1.6H6.4a1.5 1.5 0 0 1-1.5-1.6l1.1-11z"/><path fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" d="M9 9.3V7a3 3 0 0 1 6 0v2.3"/>`),
    },
    {
      id: "sponge",
      label: "Svamp",
      emoji: "🧽",
      color: "#f472b6",
      glow: "rgba(244,114,182,0.45)",
      aliases: [],
      svg: svg(`<rect x="2.2" y="7.4" width="15.4" height="10.4" rx="2.3" fill="#fff"/><circle cx="6.2" cy="10.6" r="1.15" fill="${hole}"/><circle cx="10" cy="12.8" r="1.15" fill="${hole}"/><circle cx="13.4" cy="10.2" r="1" fill="${hole}"/><circle cx="18.8" cy="6" r="1.6" fill="#fff"/><circle cx="21.3" cy="8.6" r="1" fill="#fff"/>`),
    },
    {
      id: "star",
      label: "Stjerne",
      emoji: "⭐",
      color: "#ffd15a",
      glow: "rgba(255,209,90,0.55)",
      aliases: ["✨"],
      svg: svg(`<path fill="#fff" d="m12 2.2 2.55 5.45 5.95.75-4.4 4.05 1.15 5.9L12 15.5 6.75 18.35l1.15-5.9L3.5 8.4l5.95-.75z"/>`),
    },
    {
      id: "trophy",
      label: "Pokal",
      emoji: "🏆",
      color: "#fbbf24",
      glow: "rgba(251,191,36,0.55)",
      aliases: [],
      svg: svg(`<path fill="#fff" d="M7.4 2.8h9.2v6.2a4.6 4.6 0 0 1-9.2 0V2.8z"/><path fill="${hole}" d="M9.1 4.1h5.8v1.7a2.9 2.9 0 0 1-5.8 0V4.1z"/><path fill="#fff" d="M7.4 4.8H4.6a2.7 2.7 0 0 0 2.6 3.3H7.4V4.8zM16.6 4.8h2.8a2.7 2.7 0 0 1-2.6 3.3H16.6V4.8z"/><rect x="10.7" y="13.2" width="2.6" height="3.1" fill="#fff"/><rect x="7.2" y="16.2" width="9.6" height="2" rx="0.5" fill="#fff"/><rect x="6.2" y="18.2" width="11.6" height="2.3" rx="0.6" fill="#fff"/>`),
    },
    {
      id: "broom",
      label: "Kost",
      emoji: "🧹",
      color: "#c4b5fd",
      glow: "rgba(196,181,253,0.5)",
      aliases: [],
      svg: svg(`<path stroke="#fff" stroke-width="2.4" stroke-linecap="round" d="M16.4 2.6 9.2 12.4"/><path fill="#fff" d="M3.6 12.6h10.6l1.9 7.6H2.2z"/><path stroke="${hole}" stroke-width="1.3" stroke-linecap="round" d="M5.4 15.2h8M4.8 17.5h9"/>`),
    },
  ];

  const byId = {};
  const byEmoji = {};
  ICONS.forEach((icon) => {
    byId[icon.id] = icon;
    (icon.aliases || []).forEach((alias) => {
      if (!byEmoji[alias]) byEmoji[alias] = icon;
    });
  });
  ICONS.forEach((icon) => {
    if (icon.id === "broom") return;
    byEmoji[icon.emoji] = icon;
  });

  function get(id) {
    return byId[id] || null;
  }

  function fromEmoji(emoji) {
    return byEmoji[String(emoji || "").trim()] || null;
  }

  return { ICONS, get, fromEmoji };
});
