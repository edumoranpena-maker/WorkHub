/**
 * TableOfContents.jsx — the reader's index. Same content in two homes:
 * a fixed side panel on desktop and a bottom sheet on mobile.
 *  1. The collection's chapters/documents (switch document).
 *  2. "En esta página": the current document's headings (jump to block).
 */
import { Check } from "lucide-react";
import { ProgressBar, Mono } from "../components/common.jsx";
import { K } from "../theme.js";
import { pct } from "../utils.js";

export default function TableOfContents({ data, collection, currentDocId, blocks, onOpenDocument, onJump }) {
  const chapters = data.getChapters(collection.id);
  const prog = data.getCollectionProgress(collection.id);
  const headings = blocks.filter(b => b.type === "heading" && b.text.trim());

  return (
    <nav aria-label="Índice del documento" style={{ padding: "22px 18px 28px" }}>
      <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: K.textMute }}>Índice</div>
      <div style={{ margin: "8px 0 4px", fontSize: 19, fontWeight: 600, lineHeight: 1.25 }}>{collection.title}</div>
      {prog.total > 0 && (
        <div style={{ marginBottom: 18 }}>
          <ProgressBar value={prog.value} />
          <div style={{ marginTop: 5, fontSize: 12, color: K.textMute }}><Mono>{pct(prog.value)} %</Mono> completado</div>
        </div>
      )}

      {chapters.map((ch, i) => (
        <div key={ch.id} style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: K.textSoft, margin: "0 0 4px 8px" }}>
            <Mono style={{ color: K.textMute, marginRight: 8, fontSize: 12, fontWeight: 400 }}>{String(i + 1).padStart(2, "0")}</Mono>{ch.title}
          </div>
          {data.getChapterDocuments(ch.id).map(d => {
            const on = d.id === currentDocId;
            const done = data.getProgress(d.id) >= 1;
            return (
              <button key={d.id} type="button" onClick={() => onOpenDocument(d.id)} aria-current={on ? "page" : undefined} className={on ? undefined : "kn-hover"}
                style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", minHeight: 38, padding: "6px 8px", borderRadius: 8, border: "none", cursor: "pointer", textAlign: "left", background: on ? K.accentSoft : "transparent", color: on ? K.accent : K.text, fontSize: 14, fontWeight: 500 }}>
                <span style={{ flex: 1, minWidth: 0 }}>{d.title}</span>
                {done && <Check size={14} color={K.green} aria-label="Leído" className="kn-bold" />}
              </button>
            );
          })}
        </div>
      ))}

      <div style={{ margin: "22px 0 8px", paddingTop: 18, borderTop: `1px solid ${K.border}`, fontSize: 11.5, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: K.textMute }}>En esta página</div>
      {headings.length ? headings.map(h => (
        <button key={h.id} type="button" onClick={() => onJump(h.id)} className="kn-hover"
          style={{ display: "block", width: "100%", textAlign: "left", padding: `6px 8px 6px ${h.level === 3 ? 22 : 8}px`, borderRadius: 8, border: "none", background: "transparent", cursor: "pointer", fontSize: 13.5, color: K.textSoft, lineHeight: 1.4 }}>
          {h.text}
        </button>
      )) : <p style={{ margin: "0 8px", fontSize: 13, color: K.textMute, lineHeight: 1.5 }}>Este documento aún no tiene encabezados.</p>}
    </nav>
  );
}
