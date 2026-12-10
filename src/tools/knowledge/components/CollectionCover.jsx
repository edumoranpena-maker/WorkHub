/**
 * CollectionCover.jsx — a collection rendered as a book cover.
 * Pure presentational: palette + pattern come from `collection.cover`.
 * Text scales with the cover's own width (container query units), so the
 * same component works at 44px (list rows) and 220px (hero).
 */
import { COVER_PALETTES } from "../theme.js";

// Generated covers keep their own editorial typography (not the app's): they are artwork, not UI.
const serif = "'Source Serif 4', 'Iowan Old Style', Georgia, serif";
const sans = "'DM Sans', sans-serif";

function Pattern({ kind, color }) {
  const common = { fill: "none", stroke: color, strokeWidth: 0.8, opacity: 0.5 };
  switch (kind) {
    case "stripes":
      return <g {...common}>{Array.from({ length: 14 }, (_, i) => <line key={i} x1={i * 8} y1="0" x2={i * 8} y2="140" />)}</g>;
    case "grid":
      return <g {...common}>
        {Array.from({ length: 8 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 18} x2="100" y2={i * 18} />)}
        {Array.from({ length: 7 }, (_, i) => <line key={`v${i}`} x1={i * 16} y1="0" x2={i * 16} y2="140" />)}
      </g>;
    case "circles":
      return <g {...common}>
        <circle cx="30" cy="38" r="26" /><circle cx="56" cy="50" r="26" /><circle cx="42" cy="72" r="26" />
        <circle cx="70" cy="22" r="6" fill={color} stroke="none" opacity="0.7" />
      </g>;
    case "waves":
      return <g {...common}>
        {Array.from({ length: 7 }, (_, i) => {
          const y = 14 + i * 14;
          return <path key={i} d={`M0 ${y} Q 12.5 ${y - 8} 25 ${y} T 50 ${y} T 75 ${y} T 100 ${y}`} />;
        })}
      </g>;
    case "diagonals":
      return <g {...common}>{Array.from({ length: 14 }, (_, i) => <line key={i} x1={i * 12 - 40} y1="140" x2={i * 12 + 60} y2="0" />)}</g>;
    case "arcs":
    default:
      return <g {...common}>{Array.from({ length: 8 }, (_, i) => <circle key={i} cx="100" cy="0" r={18 + i * 13} />)}</g>;
  }
}

export default function CollectionCover({ collection, width = "100%", style, showText = true }) {
  const cover = collection?.cover ?? { palette: "tinta", pattern: "arcs" };
  const p = COVER_PALETTES[cover.palette] ?? COVER_PALETTES.tinta;
  return (
    <div
      className="kn-cover-lift"
      style={{
        position: "relative", width, aspectRatio: "5 / 7", flexShrink: 0, overflow: "hidden",
        borderRadius: "3px 8px 8px 3px", background: p.bg, containerType: "inline-size",
        boxShadow: "0 0 0 1px rgba(127,127,127,.22), 0 6px 16px -8px rgba(0,0,0,.35)",
        ...style,
      }}>
      {cover.image ? (
        // Uploaded cover: already cropped to the book's 5:7 (see coverImage.js)
        <img src={cover.image} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <Pattern kind={cover.pattern} color={p.accent} />
        </svg>
      )}
      {/* spine */}
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "6%", background: "linear-gradient(90deg, rgba(0,0,0,.28), rgba(0,0,0,0))" }} />
      <div aria-hidden="true" style={{ position: "absolute", left: "7%", top: 0, bottom: 0, width: 1, background: "rgba(255,255,255,.18)" }} />
      {showText && cover.image && !cover.showTitle ? null : showText && (
        <div style={{ position: "absolute", inset: 0, background: cover.image ? "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,.65) 100%)" : undefined, padding: "11% 10% 10% 14%", display: "flex", flexDirection: "column", justifyContent: "space-between", color: cover.image ? "#fff" : p.ink }}>
          <span style={{ fontFamily: sans, fontSize: "5cqw", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.85 }}>
            {collection?.category}
          </span>
          <span style={{ fontFamily: serif, fontSize: "11.5cqw", fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.01em", display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {collection?.title}
          </span>
        </div>
      )}
    </div>
  );
}
