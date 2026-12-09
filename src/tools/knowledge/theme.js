/**
 * theme.js — Knowledge's own visual identity.
 *
 * Knowledge is a self-contained mini app inside the Tools portal, so it does
 * NOT share the dark Planation tokens: light "paper" surfaces, an editorial
 * serif for titles/reading, and a single restrained accent (oxblood).
 * The portal chrome (topbar with "← Tools") stays Planation's.
 */
export const K = {
  bg: "#f6f1e7",
  surface: "#fffdf8",
  sunken: "#efe8da",
  border: "#e2d9c6",
  borderStrong: "#cfc4ac",
  text: "#201b14",
  textSoft: "#5a5244",
  textMute: "#8b8272",
  accent: "#9c3f26",
  accentSoft: "#f1e0d8",
  accentInk: "#fff8f2",
  green: "#3f6b4f",
  amber: "#a8741a",
  blue: "#2f5f7a",
  shadow: "0 1px 2px rgba(40,30,15,.06), 0 8px 24px -12px rgba(40,30,15,.18)",
};

export const serif = "'Source Serif 4', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif";
export const sans = "'DM Sans', sans-serif";

export const CATEGORIES = ["Trading", "Riesgo", "Psicología", "Proceso"];

// Cover palettes + patterns: a collection's `cover` is { palette, pattern }
// (plain data — a future Supabase column can store exactly this object).
export const COVER_PALETTES = {
  tinta:     { label: "Tinta",     bg: "#1d2a3a", ink: "#f2e9d8", accent: "#d9a441" },
  oliva:     { label: "Oliva",     bg: "#3b4a2f", ink: "#f1ecd9", accent: "#c9b458" },
  terracota: { label: "Terracota", bg: "#a8452b", ink: "#fbefe3", accent: "#f1c27d" },
  arena:     { label: "Arena",     bg: "#e6d8bd", ink: "#2b2418", accent: "#a8452b" },
  ciruela:   { label: "Ciruela",   bg: "#4a2a45", ink: "#f6e8ef", accent: "#e0a3b8" },
  cielo:     { label: "Cielo",     bg: "#c9d8dd", ink: "#14313d", accent: "#2f6f86" },
};
export const COVER_PATTERNS = ["arcs", "stripes", "grid", "circles", "waves", "diagonals"];

// Same idempotent <link> injection pattern App.jsx uses for DM Sans — only
// loaded once, only when Knowledge is first opened. Georgia is the fallback.
export function ensureKnowledgeFonts() {
  if (typeof document === "undefined" || document.getElementById("knowledge-fonts")) return;
  const link = document.createElement("link");
  link.id = "knowledge-fonts";
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&display=swap";
  document.head.appendChild(link);
}

// Scoped to .kn-root so nothing leaks into the rest of Planation.
export const KNOWLEDGE_CSS = `
.kn-root{font-family:${sans};color:${K.text};}
.kn-root button{font-family:inherit;}
.kn-root button:focus-visible,.kn-root input:focus-visible,.kn-root textarea:focus-visible,.kn-root [tabindex]:focus-visible{outline:2px solid ${K.accent};outline-offset:2px;}
.kn-hover{transition:background .15s,border-color .15s,color .15s;}
.kn-hover:hover{background:${K.sunken};}
.kn-cover-lift{transition:transform .18s ease,box-shadow .18s ease;}
.kn-card:hover .kn-cover-lift{transform:translateY(-3px);}
.kn-row:hover{background:${K.sunken};}
.kn-root textarea,.kn-root input{color:${K.text};}
.kn-root ::placeholder{color:${K.textMute};}
.kn-scroll{scrollbar-width:thin;scrollbar-color:${K.borderStrong} transparent;}
@keyframes kn-fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.kn-enter{animation:kn-fade .22s ease both;}
`;
