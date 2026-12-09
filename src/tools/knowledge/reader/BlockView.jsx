/**
 * BlockView.jsx — renders ONE document block, in reading or editing mode.
 *
 * Reading: text-like blocks are selectable (to save them as a fragment);
 * checklists can be ticked. Editing: every block is selectable and its
 * content is editable in place. State is owned by the parent (ReaderScreen →
 * useKnowledgeData); this file is purely controlled.
 */
import { useRef, useLayoutEffect, useEffect } from "react";
import { Info, Lightbulb, AlertTriangle, Sparkles, Image as ImageIcon, Play, Check, Plus, X, BookmarkCheck } from "lucide-react";
import { K, serif, sans } from "../theme.js";
import { SAVEABLE_TYPES } from "./blockFactory.js";
import { uid } from "../utils.js";

const TONES = {
  info: { color: K.blue, bg: "#e6eef2", icon: Info, label: "Información" },
  tip: { color: K.green, bg: "#e5eee8", icon: Lightbulb, label: "Consejo" },
  warning: { color: K.amber, bg: "#f6ecd6", icon: AlertTriangle, label: "Atención" },
};
export const TONE_OPTIONS = Object.entries(TONES).map(([id, t]) => ({ id, label: t.label }));

function AutoText({ value, onChange, placeholder, style, ariaLabel }) {
  const ref = useRef(null);
  const fit = () => { const el = ref.current; if (el) { el.style.height = "auto"; el.style.height = `${el.scrollHeight}px`; } };
  useLayoutEffect(fit, [value]);
  useEffect(() => { window.addEventListener("resize", fit); return () => window.removeEventListener("resize", fit); }, []);
  return (
    <textarea ref={ref} rows={1} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={ariaLabel}
      style={{ display: "block", width: "100%", boxSizing: "border-box", border: "none", outline: "none", background: "transparent", padding: 0, margin: 0, overflow: "hidden", resize: "none", fontFamily: "inherit", ...style }} />
  );
}

const bodyFont = { fontFamily: serif, fontSize: 18, lineHeight: 1.75, color: K.text };

function Heading({ block, editing, onChange }) {
  const h = block.level === 3
    ? { fontFamily: serif, fontSize: 21, fontWeight: 700, lineHeight: 1.3, letterSpacing: "-0.005em", color: K.text }
    : { fontFamily: serif, fontSize: 28, fontWeight: 700, lineHeight: 1.22, letterSpacing: "-0.015em", color: K.text };
  if (editing) return <AutoText value={block.text} onChange={(text) => onChange({ text })} placeholder="Título de sección" ariaLabel="Texto del título" style={h} />;
  const Tag = block.level === 3 ? "h3" : "h2";
  return <Tag style={{ margin: "14px 0 0", ...h }}>{block.text}</Tag>;
}

function Paragraph({ block, editing, onChange }) {
  if (editing) return <AutoText value={block.text} onChange={(text) => onChange({ text })} placeholder="Escribe aquí…" ariaLabel="Texto del párrafo" style={bodyFont} />;
  return <p style={{ margin: 0, ...bodyFont }}>{block.text || " "}</p>;
}

function Callout({ block, editing, onChange }) {
  const t = TONES[block.tone] ?? TONES.info;
  const Icon = t.icon;
  return (
    <div style={{ display: "flex", gap: 12, padding: "14px 16px", borderRadius: 12, background: t.bg, borderLeft: `4px solid ${t.color}` }}>
      <Icon size={19} color={t.color} style={{ flexShrink: 0, marginTop: 3 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        {editing
          ? <AutoText value={block.title} onChange={(title) => onChange({ title })} placeholder="Título del callout" ariaLabel="Título del callout" style={{ fontFamily: sans, fontSize: 14.5, fontWeight: 700, color: t.color, marginBottom: 4 }} />
          : block.title && <div style={{ fontFamily: sans, fontSize: 14.5, fontWeight: 700, color: t.color, marginBottom: 4 }}>{block.title}</div>}
        {editing
          ? <AutoText value={block.text} onChange={(text) => onChange({ text })} placeholder="Texto del callout" ariaLabel="Texto del callout" style={{ fontFamily: serif, fontSize: 16.5, lineHeight: 1.65 }} />
          : <div style={{ fontFamily: serif, fontSize: 16.5, lineHeight: 1.65, color: K.text }}>{block.text}</div>}
      </div>
    </div>
  );
}

function Example({ block, editing, onChange }) {
  return (
    <div style={{ padding: "14px 18px 16px", borderRadius: 12, border: `1.5px dashed ${K.borderStrong}`, background: K.surface }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6, fontFamily: sans, fontSize: 11.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: K.accent }}>
        <Sparkles size={13} /> Ejemplo
      </div>
      {editing
        ? <AutoText value={block.title} onChange={(title) => onChange({ title })} placeholder="Título del ejemplo" ariaLabel="Título del ejemplo" style={{ fontFamily: serif, fontSize: 17.5, fontWeight: 700, marginBottom: 4 }} />
        : block.title && <div style={{ fontFamily: serif, fontSize: 17.5, fontWeight: 700, marginBottom: 4 }}>{block.title}</div>}
      {editing
        ? <AutoText value={block.text} onChange={(text) => onChange({ text })} placeholder="Describe el ejemplo" ariaLabel="Texto del ejemplo" style={{ fontFamily: serif, fontSize: 16.5, lineHeight: 1.65 }} />
        : <div style={{ fontFamily: serif, fontSize: 16.5, lineHeight: 1.65, color: K.text }}>{block.text}</div>}
    </div>
  );
}

function Checklist({ block, editing, onChange }) {
  const setItem = (id, patch) => onChange({ items: block.items.map(i => i.id === id ? { ...i, ...patch } : i) });
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
      {block.items.map(i => (
        <li key={i.id} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <button type="button" role="checkbox" aria-checked={i.done} aria-label={i.text || "Elemento"} onClick={(e) => { e.stopPropagation(); setItem(i.id, { done: !i.done }); }}
            style={{ width: 24, height: 24, borderRadius: 7, flexShrink: 0, marginTop: 3, cursor: "pointer", border: `2px solid ${i.done ? K.accent : K.borderStrong}`, background: i.done ? K.accent : K.surface, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {i.done && <Check size={14} color={K.accentInk} strokeWidth={3} />}
          </button>
          <div style={{ flex: 1, minWidth: 0, ...bodyFont, fontSize: 17, lineHeight: 1.6, textDecoration: i.done ? "line-through" : "none", color: i.done ? K.textMute : K.text }}>
            {editing
              ? <AutoText value={i.text} onChange={(text) => setItem(i.id, { text })} placeholder="Elemento" ariaLabel="Texto del elemento" style={{ fontFamily: serif, fontSize: 17, lineHeight: 1.6, textDecoration: "inherit", color: "inherit" }} />
              : i.text}
          </div>
          {editing && (
            <button type="button" aria-label="Quitar elemento" onClick={(e) => { e.stopPropagation(); onChange({ items: block.items.filter(x => x.id !== i.id) }); }}
              style={{ width: 30, height: 30, borderRadius: 15, border: "none", background: "transparent", color: K.textMute, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <X size={15} />
            </button>
          )}
        </li>
      ))}
      {editing && (
        <li>
          <button type="button" onClick={(e) => { e.stopPropagation(); onChange({ items: [...block.items, { id: uid("i"), text: "", done: false }] }); }} className="kn-hover"
            style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 34, padding: "0 10px", borderRadius: 9, border: "none", background: "transparent", color: K.textSoft, fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>
            <Plus size={15} /> Añadir elemento
          </button>
        </li>
      )}
    </ul>
  );
}

// image / video: placeholder frame owned by this document. No upload yet.
function Media({ block, editing, onChange }) {
  const isVideo = block.type === "video";
  const Icon = isVideo ? Play : ImageIcon;
  return (
    <figure style={{ margin: 0 }}>
      <div style={{ aspectRatio: "16 / 9", borderRadius: 12, background: `repeating-linear-gradient(135deg, ${K.sunken}, ${K.sunken} 12px, #f3ede0 12px, #f3ede0 24px)`, border: `1px solid ${K.border}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, color: K.textMute }}>
        <span style={{ width: 48, height: 48, borderRadius: 24, background: K.surface, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: K.shadow }}>
          <Icon size={21} color={K.textSoft} />
        </span>
        <span style={{ fontFamily: sans, fontSize: 13, fontWeight: 600 }}>{isVideo ? "Video de este documento" : "Imagen de este documento"}</span>
        <span style={{ fontFamily: sans, fontSize: 12 }}>La carga de archivos llegará más adelante</span>
      </div>
      {editing
        ? <figcaption style={{ marginTop: 8 }}><AutoText value={block.caption} onChange={(caption) => onChange({ caption })} placeholder="Añade un pie de figura" ariaLabel="Pie de figura" style={{ fontFamily: sans, fontSize: 13.5, color: K.textSoft, textAlign: "center" }} /></figcaption>
        : block.caption && <figcaption style={{ marginTop: 8, textAlign: "center", fontFamily: sans, fontSize: 13.5, color: K.textSoft }}>{block.caption}</figcaption>}
    </figure>
  );
}

function TableBlock({ block, editing, onChange }) {
  const setCell = (r, c, v) => onChange({ rows: block.rows.map((row, ri) => ri === r ? row.map((cell, ci) => ci === c ? v : cell) : row) });
  const setCol = (c, v) => onChange({ columns: block.columns.map((col, ci) => ci === c ? v : col) });
  const cell = { padding: "10px 14px", textAlign: "left", borderBottom: `1px solid ${K.border}`, fontFamily: sans, fontSize: 14.5, verticalAlign: "top" };
  const input = { width: "100%", boxSizing: "border-box", border: "none", outline: "none", background: "transparent", padding: 0, fontFamily: "inherit", fontSize: "inherit", fontWeight: "inherit", minWidth: 90 };
  return (
    <div>
      <div className="kn-scroll" style={{ overflowX: "auto", borderRadius: 12, border: `1px solid ${K.border}`, background: K.surface }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: K.sunken }}>
              {block.columns.map((c, ci) => (
                <th key={ci} style={{ ...cell, fontWeight: 700, color: K.text }}>
                  {editing ? <input aria-label={`Encabezado ${ci + 1}`} value={c} onChange={(e) => setCol(ci, e.target.value)} style={input} /> : c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((v, ci) => (
                  <td key={ci} style={{ ...cell, color: K.textSoft }}>
                    {editing ? <input aria-label={`Fila ${ri + 1}, columna ${ci + 1}`} value={v} onChange={(e) => setCell(ri, ci, e.target.value)} style={input} /> : v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          <button type="button" className="kn-hover" onClick={(e) => { e.stopPropagation(); onChange({ rows: [...block.rows, block.columns.map(() => "")] }); }}
            style={{ height: 34, padding: "0 10px", borderRadius: 9, border: "none", background: "transparent", color: K.textSoft, fontSize: 13.5, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={15} /> Fila</button>
          <button type="button" className="kn-hover" onClick={(e) => { e.stopPropagation(); onChange({ columns: [...block.columns, `Columna ${block.columns.length + 1}`], rows: block.rows.map(r => [...r, ""]) }); }}
            style={{ height: 34, padding: "0 10px", borderRadius: 9, border: "none", background: "transparent", color: K.textSoft, fontSize: 13.5, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}><Plus size={15} /> Columna</button>
        </div>
      )}
    </div>
  );
}

const RENDERERS = {
  heading: Heading, paragraph: Paragraph, callout: Callout, example: Example,
  checklist: Checklist, image: Media, video: Media, table: TableBlock,
};

export default function BlockView({ block, editing, selected, savedFragment, onSelect, onChange }) {
  const Body = RENDERERS[block.type];
  if (!Body) return null;
  const selectable = editing || SAVEABLE_TYPES.includes(block.type);
  const handleKey = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(block.id); }
  };
  return (
    <div
      id={`kn-block-${block.id}`} data-block={block.type}
      onClick={selectable ? () => onSelect(block.id) : undefined}
      onKeyDown={selectable && !editing ? handleKey : undefined}
      role={selectable && !editing ? "button" : undefined}
      tabIndex={selectable && !editing ? 0 : undefined}
      aria-pressed={selectable && !editing ? selected : undefined}
      style={{
        position: "relative", margin: "0 -14px", padding: savedFragment ? "7px 32px 7px 14px" : "7px 14px", borderRadius: 12, scrollMarginTop: 16,
        cursor: selectable && !editing ? "pointer" : "auto",
        background: selected ? "rgba(156,63,38,.07)" : "transparent",
        boxShadow: selected ? `inset 3px 0 0 ${K.accent}` : savedFragment ? `inset 3px 0 0 ${K.borderStrong}` : "none",
        transition: "background .15s",
      }}>
      <Body block={block} editing={editing} onChange={onChange} />
      {savedFragment && (
        <BookmarkCheck size={15} color={K.accent} aria-label="Fragmento guardado" style={{ position: "absolute", top: 9, right: 8 }} />
      )}
    </div>
  );
}
