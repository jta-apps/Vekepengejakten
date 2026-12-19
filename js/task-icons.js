/**
 * Dempede spillikoner for gjøremål. Ingen eksterne bilder.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.UkepengeIcons = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const hole = "#101628";
  const light = "#e4eaf4";

  function svg(body) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  }

  const ICONS = [
    {
      id: "bed",
      label: "Seng",
      emoji: "🛏️",
      color: "#8aa4c4",
      glow: "transparent",
      aliases: ["🛏"],
      svg: svg(`<rect x="2" y="8.6" width="3.2" height="8.8" rx="1" fill="${light}"/><rect x="18.8" y="11" width="3" height="6.4" rx="1" fill="${light}"/><rect x="4.4" y="12.2" width="15.2" height="5.2" rx="1.3" fill="#8aa4c4"/><rect x="5" y="7.6" width="7.2" height="5" rx="1.5" fill="#c5d4e8"/><rect x="5.7" y="8.5" width="5.6" height="1.3" rx="0.6" fill="#9bb0cc"/>`),
    },
    {
      id: "dishes",
      label: "Oppvask",
      emoji: "🍽️",
      color: "#7eaaa4",
      glow: "transparent",
      aliases: ["🍽"],
      svg: svg(`<ellipse cx="12" cy="16.2" rx="8.3" ry="3.2" fill="${light}"/><ellipse cx="12" cy="15.6" rx="5.5" ry="1.8" fill="#7eaaa4"/><ellipse cx="12" cy="10.2" rx="6.6" ry="2.7" fill="${light}"/><ellipse cx="12" cy="9.8" rx="4" ry="1.35" fill="#9bb8b4"/>`),
    },
    {
      id: "trash",
      label: "Søppel",
      emoji: "🗑️",
      color: "#8aaa86",
      glow: "transparent",
      aliases: ["🗑"],
      svg: svg(`<rect x="9.2" y="2.4" width="5.6" height="2.1" rx="0.7" fill="#a8c0a4"/><rect x="4.8" y="4.6" width="14.4" height="2.4" rx="1" fill="#8aaa86"/><path fill="${light}" d="M6.3 8h11.4l-.95 11a1.6 1.6 0 0 1-1.6 1.45H8.85a1.6 1.6 0 0 1-1.6-1.45L6.3 8z"/><path stroke="#6f8f6c" stroke-width="1.55" stroke-linecap="round" d="M9.5 11.1v5.7M12 11.1v5.7M14.5 11.1v5.7"/>`),
    },
    {
      id: "table",
      label: "Bestikk",
      emoji: "🍴",
      color: "#c4ae78",
      glow: "transparent",
      aliases: [],
      svg: svg(`<rect x="3.6" y="2" width="1.45" height="6.8" rx="0.7" fill="#d8c89a"/><rect x="5.7" y="2" width="1.45" height="6.8" rx="0.7" fill="#d8c89a"/><rect x="7.8" y="2" width="1.45" height="6.8" rx="0.7" fill="#d8c89a"/><rect x="3.6" y="7.4" width="5.65" height="2.3" rx="0.7" fill="#c4ae78"/><rect x="5.2" y="9.2" width="2.45" height="12.4" rx="1.15" fill="${light}"/><path fill="#c4ae78" d="M14.8 2.1c1.5.4 2.4 1.6 2.6 3.2.3 2.2-.2 4.2-1.2 5.6h-3.2c.5-1.6.7-3.4.3-5.4.4-1.4.9-2.6 1.5-3.4z"/><rect x="14.2" y="10.6" width="2.7" height="11" rx="1.2" fill="${light}"/>`),
    },
    {
      id: "vacuum",
      label: "Støvsuger",
      emoji: "🧹",
      color: "#a898b8",
      glow: "transparent",
      aliases: [],
      svg: svg(`<rect x="1.8" y="9" width="11.2" height="6.6" rx="2.1" fill="${light}"/><rect x="3.1" y="10.5" width="5.4" height="2.3" rx="0.7" fill="#a898b8"/><circle cx="4.7" cy="16.8" r="1.6" fill="#cfc6da"/><circle cx="10.2" cy="16.8" r="1.6" fill="#cfc6da"/><circle cx="4.7" cy="16.8" r="0.65" fill="${hole}"/><circle cx="10.2" cy="16.8" r="0.65" fill="${hole}"/><path fill="none" stroke="#a898b8" stroke-width="2.3" stroke-linecap="round" d="M12.6 11.2c1.5-.5 2.5-2 4.2-2.8"/><path fill="#8f82a4" d="M16.4 6.2h5.4l-.7 2.5h-5.6z"/>`),
    },
    {
      id: "shirt",
      label: "T-skjorte",
      emoji: "👕",
      color: "#86a8bc",
      glow: "transparent",
      aliases: [],
      svg: svg(`<path fill="${light}" d="M8.1 4.6 3.4 6.8 5.8 11.2 8 10v9.4h8V10l2.2 1.2 2.4-4.4-4.7-2.2c-.6 1.5-1.9 2.3-3.9 2.3s-3.3-.8-3.9-2.3z"/><path fill="#86a8bc" d="M9.7 4.7c.5 1 1.3 1.5 2.3 1.5s1.8-.5 2.3-1.5c-.6-.3-1.4-.5-2.3-.5s-1.7.2-2.3.5z"/><path fill="#a8c0ce" d="M8 14.2h8v1.5H8z"/>`),
    },
    {
      id: "pot",
      label: "Gryte",
      emoji: "🍲",
      color: "#c4a07a",
      glow: "transparent",
      aliases: ["🥗", "🍳"],
      svg: svg(`<path stroke="#c4a07a" stroke-width="1.9" stroke-linecap="round" fill="none" d="M8 6.4c.5-1.2.3-2.1-.3-2.8M12 5.6c.5-1.3.2-2.2-.4-3M16 6.6c.6-1.1.4-2-.1-2.8"/><rect x="3.2" y="10.4" width="2.3" height="2.5" rx="0.7" fill="#d4b898"/><rect x="18.5" y="10.4" width="2.3" height="2.5" rx="0.7" fill="#d4b898"/><path fill="${light}" d="M5.2 9h13.6v6.8a3.2 3.2 0 0 1-3.2 3.2H8.4A3.2 3.2 0 0 1 5.2 15.8V9z"/><rect x="4.4" y="8.2" width="15.2" height="2.3" rx="0.8" fill="#c4a07a"/><circle cx="12" cy="7.5" r="1.05" fill="#d4b898"/>`),
    },
    {
      id: "book",
      label: "Bok",
      emoji: "📚",
      color: "#8aa4c0",
      glow: "transparent",
      aliases: ["📖"],
      svg: svg(`<path fill="${light}" d="M3.2 4.8h7.4c.8 0 1.5.5 1.8 1.2.4-.7 1.1-1.2 2-1.2h6.4v13.2h-6.6c-1.2 0-2.2.4-3 1.2-.8-.8-1.8-1.2-3-1.2H3.2V4.8z"/><path stroke="#8aa4c0" stroke-width="1.35" d="M12 6.2v12.2"/><path stroke="#c4ae78" stroke-width="1.25" stroke-linecap="round" d="M5.4 8h4M5.4 10.7h4M14.6 8H18.6M14.6 10.7H18.6"/><path fill="#b89a5a" d="M15.7 4.8h1.7v5.1l-.85-.7-.85.7z"/>`),
    },
    {
      id: "paw",
      label: "Kjæledyr",
      emoji: "🐾",
      color: "#c4a4b0",
      glow: "transparent",
      aliases: ["🐕", "🐶", "🐈"],
      svg: svg(`<circle cx="6.2" cy="8.2" r="2" fill="${light}"/><circle cx="10.2" cy="5.6" r="2" fill="${light}"/><circle cx="14.6" cy="5.6" r="2" fill="${light}"/><circle cx="18.2" cy="8.4" r="2" fill="${light}"/><ellipse cx="12.1" cy="15.4" rx="4.5" ry="3.5" fill="${light}"/><circle cx="6.2" cy="8.2" r="0.85" fill="#b8909c"/><circle cx="10.2" cy="5.6" r="0.85" fill="#b8909c"/><circle cx="14.6" cy="5.6" r="0.85" fill="#b8909c"/><circle cx="18.2" cy="8.4" r="0.85" fill="#b8909c"/><ellipse cx="12.1" cy="15.6" rx="2.2" ry="1.6" fill="#c4a4b0"/>`),
    },
    {
      id: "plant",
      label: "Plante",
      emoji: "🪴",
      color: "#86a888",
      glow: "transparent",
      aliases: ["🌱"],
      svg: svg(`<ellipse cx="8.2" cy="8.6" rx="3.3" ry="4.4" transform="rotate(-28 8.2 8.6)" fill="#86a888"/><ellipse cx="15.8" cy="8.6" rx="3.3" ry="4.4" transform="rotate(28 15.8 8.6)" fill="#a4c0a4"/><rect x="10.9" y="11.2" width="2.2" height="4.8" rx="0.7" fill="#6f8f72"/><path fill="${light}" d="M6.6 15.8h10.8l-1.2 4.6H7.8z"/><path fill="#d4b898" d="M7.3 18.2h9.4l-.5 2.2H7.8z"/>`),
    },
    {
      id: "shovel",
      label: "Snø og hage",
      emoji: "❄️",
      color: "#9aafc8",
      glow: "transparent",
      aliases: ["❄", "🌿"],
      svg: svg(`<rect x="10.7" y="1.8" width="2.6" height="11" rx="1.2" fill="${light}"/><path fill="#9aafc8" d="M4.8 12.6h14.4l-2 8H6.8z"/><path fill="#c5d4e8" d="M7.4 14.4h9.2l-.5 1.5H7.9z"/>`),
    },
    {
      id: "bike",
      label: "Sykkel",
      emoji: "🚲",
      color: "#7eacb4",
      glow: "transparent",
      aliases: ["🚴"],
      svg: svg(`<circle cx="6.3" cy="16.3" r="3.7" fill="none" stroke="#7eacb4" stroke-width="2.15"/><circle cx="17.7" cy="16.3" r="3.7" fill="none" stroke="#7eacb4" stroke-width="2.15"/><circle cx="6.3" cy="16.3" r="1.05" fill="${light}"/><circle cx="17.7" cy="16.3" r="1.05" fill="${light}"/><path fill="none" stroke="${light}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M6.3 16.3 10.5 8.7h3.8l3.4 7.6M10.5 8.7 13.4 16.3H6.3"/><path fill="none" stroke="#9bb8be" stroke-width="1.9" stroke-linecap="round" d="M14.3 8.7 16.2 5.4h2.5"/><path fill="#d8c89a" d="M8.6 7.5h3.4l-.35 1.55H8.3z"/>`),
    },
    {
      id: "car",
      label: "Bil",
      emoji: "🚗",
      color: "#86a8bc",
      glow: "transparent",
      aliases: [],
      svg: svg(`<path fill="#a8c0ce" d="M4.6 13 6.4 8.6A1.7 1.7 0 0 1 8 7.6h7.6c.7 0 1.3.4 1.6 1L19.2 13H4.6z"/><path fill="${light}" d="M2.8 12.4h18.4v3.2a1.4 1.4 0 0 1-1.4 1.4H4.2a1.4 1.4 0 0 1-1.4-1.4v-3.2z"/><path fill="#86a8bc" d="M7.6 8.8h3.6L10.4 12H6.2zM12.4 8.8h3.8l1.3 3.2h-4.4z"/><circle cx="6.8" cy="17.6" r="1.85" fill="#d5dce6"/><circle cx="17.2" cy="17.6" r="1.85" fill="#d5dce6"/><circle cx="6.8" cy="17.6" r="0.75" fill="#86a8bc"/><circle cx="17.2" cy="17.6" r="0.75" fill="#86a8bc"/>`),
    },
    {
      id: "recycle",
      label: "Pant",
      emoji: "♻️",
      color: "#7eaa96",
      glow: "transparent",
      aliases: ["♻"],
      svg: svg(`<rect x="4.2" y="3.4" width="2.5" height="2.4" rx="0.5" fill="#9cbfb0"/><path fill="#7eaa96" d="M3.6 6.2h3.7l.7 2H2.9z"/><rect x="2.8" y="8" width="5.3" height="11.6" rx="1.4" fill="${light}"/><rect x="3.6" y="11.2" width="3.7" height="1.3" fill="#7eaa96"/><rect x="14.2" y="2.2" width="2.7" height="2.6" rx="0.5" fill="#9cbfb0"/><path fill="#7eaa96" d="M13.4 5.2h4.3l.8 2.2h-5.9z"/><rect x="12.6" y="7.2" width="5.9" height="12.4" rx="1.5" fill="${light}"/><rect x="13.5" y="10.6" width="4.1" height="1.3" fill="#7eaa96"/>`),
    },
    {
      id: "backpack",
      label: "Ryggsekk",
      emoji: "🎒",
      color: "#c49296",
      glow: "transparent",
      aliases: [],
      svg: svg(`<path fill="none" stroke="#d0b0b2" stroke-width="2.1" stroke-linecap="round" d="M9.1 6.4V5.2a2.9 2.9 0 0 1 5.8 0v1.2"/><path fill="#c49296" d="M4.4 9.4h1.8v7.4H4.6A1.2 1.2 0 0 1 3.4 15.6v-5a1.2 1.2 0 0 1 1-1.2z"/><path fill="#c49296" d="M17.8 9.4h1.8a1.2 1.2 0 0 1 1 1.2v5a1.2 1.2 0 0 1-1.2 1.2h-1.6V9.4z"/><path fill="${light}" d="M6.1 8.2c0-1.4 1.1-2.5 2.5-2.5h6.8c1.4 0 2.5 1.1 2.5 2.5v10.2c0 1.5-1.2 2.8-2.8 2.8H8.9c-1.6 0-2.8-1.3-2.8-2.8V8.2z"/><rect x="8.2" y="12.5" width="7.6" height="5.4" rx="1.4" fill="#c49296"/><rect x="10.6" y="14.2" width="2.8" height="1.6" rx="0.6" fill="#f3ebe4"/><path stroke="#d0b0b2" stroke-width="1.2" stroke-linecap="round" d="M12 8.4v3.4"/>`),
    },
    {
      id: "bag",
      label: "Handlepose",
      emoji: "🛍️",
      color: "#c4ae70",
      glow: "transparent",
      aliases: ["🛍", "🛒"],
      svg: svg(`<path fill="${light}" d="M6 9.2h12l1.1 11a1.5 1.5 0 0 1-1.5 1.6H6.4a1.5 1.5 0 0 1-1.5-1.6l1.1-11z"/><path fill="#c4ae70" d="M7.2 12.2h9.6v1.5H7.2z"/><path fill="none" stroke="#c4ae70" stroke-width="2.2" stroke-linecap="round" d="M9 9.3V7a3 3 0 0 1 6 0v2.3"/>`),
    },
    {
      id: "sponge",
      label: "Svamp",
      emoji: "🧽",
      color: "#c4a0b0",
      glow: "transparent",
      aliases: [],
      svg: svg(`<rect x="2.2" y="7.4" width="15.4" height="10.4" rx="2.3" fill="#d8c89a"/><rect x="2.2" y="12.4" width="15.4" height="5.4" rx="2.1" fill="#c4a4b0"/><circle cx="6.2" cy="10.6" r="1.15" fill="#b8909c"/><circle cx="10" cy="12.8" r="1.15" fill="#9a7480"/><circle cx="13.4" cy="10.2" r="1" fill="#b8909c"/><circle cx="18.8" cy="6" r="1.6" fill="${light}"/><circle cx="21.3" cy="8.6" r="1" fill="#d5e0ea"/>`),
    },
    {
      id: "star",
      label: "Stjerne",
      emoji: "⭐",
      color: "#c4ae70",
      glow: "transparent",
      aliases: ["✨"],
      svg: svg(`<path fill="#c4ae70" d="m12 2.2 2.55 5.45 5.95.75-4.4 4.05 1.15 5.9L12 15.5 6.75 18.35l1.15-5.9L3.5 8.4l5.95-.75z"/><path fill="#d8c89a" d="m12 5.1 1.35 2.9 3.15.4-2.35 2.15.6 3.1L12 12.1z"/>`),
    },
    {
      id: "trophy",
      label: "Pokal",
      emoji: "🏆",
      color: "#c4ae70",
      glow: "transparent",
      aliases: [],
      svg: svg(`<path fill="#c4ae70" d="M7.4 2.8h9.2v6.2a4.6 4.6 0 0 1-9.2 0V2.8z"/><path fill="#d8c89a" d="M9.1 4.1h5.8v1.7a2.9 2.9 0 0 1-5.8 0V4.1z"/><path fill="#b89a5a" d="M7.4 4.8H4.6a2.7 2.7 0 0 0 2.6 3.3H7.4V4.8zM16.6 4.8h2.8a2.7 2.7 0 0 1-2.6 3.3H16.6V4.8z"/><rect x="10.7" y="13.2" width="2.6" height="3.1" fill="${light}"/><rect x="7.2" y="16.2" width="9.6" height="2" rx="0.5" fill="#c4ae70"/><rect x="6.2" y="18.2" width="11.6" height="2.3" rx="0.6" fill="#b89a5a"/>`),
    },
    {
      id: "broom",
      label: "Kost",
      emoji: "🧹",
      color: "#b0a8c4",
      glow: "transparent",
      aliases: [],
      svg: svg(`<path stroke="${light}" stroke-width="2.4" stroke-linecap="round" d="M16.4 2.6 9.2 12.4"/><path fill="#b0a8c4" d="M3.6 12.6h10.6l1.9 7.6H2.2z"/><path fill="#9a92b0" d="M4.3 15.1h9.4l.35 1.4H4z"/><path stroke="#7d7694" stroke-width="1.3" stroke-linecap="round" d="M5.4 17.6h8"/>`),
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
