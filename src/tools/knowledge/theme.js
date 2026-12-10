/**
 * theme.js — Knowledge's visual identity: a modern, technical, clean
 * documentation tool (Inter + JetBrains Mono, one indigo accent, hairline
 * borders, almost no shadow) in two themes that share the same identity.
 *
 * `K` holds CSS-variable references, so every component keeps writing
 * `background: K.surface` and the theme switches by changing ONE attribute
 * (`data-kn-theme` on .kn-root). The real values live in THEMES below.
 * Knowledge stays independent from Planation's palettes; the portal chrome
 * (topbar with "← Tools") remains Planation's.
 */
export const THEMES = {
  light: {
    bg: "#F5F6F8",          // app background
    surface: "#FFFFFF",     // cards, panels, sidebar, modals
    sunken: "#EEF0F4",      // hover / inset areas
    border: "#E8EBF0",
    borderStrong: "#D3D9E3",
    text: "#252B36",
    textSoft: "#5B6577",    // secondary controls, inactive nav (≥4.5:1)
    textMute: "#8490A6",    // metadata, placeholders, hints
    accent: "#5869D8",
    accentSoft: "#EBEEFB",
    accentInk: "#FFFFFF",   // text on accent fills
    green: "#2E8B57",  greenSoft: "#E7F4EC",
    amber: "#B7791F",  amberSoft: "#FBF1DC",
    blue: "#2F7DB8",   blueSoft: "#E6F1F9",
    danger: "#C73E3E", dangerSoft: "#FBEAEA",
    shadow: "0 1px 2px rgba(16,24,40,.05)",
    shadowPop: "0 10px 30px -8px rgba(16,24,40,.18), 0 2px 6px rgba(16,24,40,.06)",
    overlay: "rgba(16,24,40,.45)",
    scheme: "light",
  },
  dark: {
    bg: "#11151D",
    surface: "#191F2A",
    sunken: "#1F2633",
    border: "#242C39",
    borderStrong: "#344052",
    text: "#E9EDF5",
    textSoft: "#B3BBCB",
    textMute: "#929BAD",
    accent: "#8797F4",
    accentSoft: "#242B4D",
    accentInk: "#11151D",
    green: "#5CC28A",  greenSoft: "#1B2C25",
    amber: "#E0B050",  amberSoft: "#2E2819",
    blue: "#6DB3E8",   blueSoft: "#19293A",
    danger: "#F08585", dangerSoft: "#35211F",
    shadow: "0 1px 2px rgba(0,0,0,.35)",
    shadowPop: "0 12px 32px -8px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.04)",
    overlay: "rgba(5,8,13,.62)",
    scheme: "dark",
  },
};

// token name → "var(--kn-token)". Components only ever see these references.
export const K = Object.fromEntries(
  Object.keys(THEMES.light).filter(k => k !== "scheme").map(k => [k, `var(--kn-${k})`])
);

/** Translucent version of a token: alpha(K.accent, 40) → 40 % accent. */
export const alpha = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

export const sans = "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
export const mono = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

// Icon language (Lucide only): one stroke weight, a short size scale.
export const ICON_STROKE = 1.75;
export const ICON = { xs: 13, sm: 15, md: 17, lg: 19, xl: 22 };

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

// Same idempotent <link> injection pattern App.jsx uses for DM Sans — loaded once,
// only when Knowledge is first opened. Source Serif 4 is only for the generated
// book covers (artwork); the interface itself is Inter + JetBrains Mono.
export function ensureKnowledgeFonts() {
  if (typeof document === "undefined" || document.getElementById("knowledge-fonts")) return;
  const link = document.createElement("link");
  link.id = "knowledge-fonts";
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Source+Serif+4:wght@600;700&display=swap";
  document.head.appendChild(link);
}

const toVars = (t) => Object.entries(t).filter(([k]) => k !== "scheme").map(([k, v]) => `--kn-${k}:${v};`).join("");

// Scoped to .kn-root so nothing leaks into the rest of Planation.
export const KNOWLEDGE_CSS = `
.kn-root{${toVars(THEMES.light)}color-scheme:light;}
.kn-root[data-kn-theme="dark"]{${toVars(THEMES.dark)}color-scheme:dark;}
.kn-root{font-family:${sans};color:${K.text};-webkit-font-smoothing:antialiased;}
.kn-root button,.kn-root input,.kn-root textarea,.kn-root select{font-family:inherit;}
.kn-root button:focus-visible,.kn-root input:focus-visible,.kn-root textarea:focus-visible,.kn-root select:focus-visible,.kn-root [tabindex]:focus-visible{outline:2px solid ${K.accent};outline-offset:2px;}
.kn-root button:disabled{cursor:not-allowed;}
.kn-root input:focus,.kn-root textarea:focus,.kn-root select:focus{border-color:${K.accent};}
.kn-root .lucide{stroke-width:1.75;}
.kn-root .lucide.kn-bold{stroke-width:2.25;}
.kn-primary{transition:filter .15s,opacity .15s;}
.kn-primary:hover:not(:disabled){filter:brightness(1.07);}
.kn-primary:disabled{opacity:.45;}
.kn-hover{transition:background .15s,border-color .15s,color .15s;}
.kn-hover:hover{background:${K.sunken};}
.kn-cover-lift{transition:transform .18s ease,box-shadow .18s ease;}
.kn-card:hover .kn-cover-lift{transform:translateY(-2px);}
.kn-row:hover{background:${K.sunken};}
.kn-root textarea,.kn-root input,.kn-root select{color:${K.text};}
.kn-root ::placeholder{color:${K.textMute};}
.kn-root ::selection{background:${alpha(K.accent, 28)};}
.kn-scroll{scrollbar-width:thin;scrollbar-color:${K.borderStrong} transparent;}
@keyframes kn-fade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.kn-enter{animation:kn-fade .2s ease both;}
`;
