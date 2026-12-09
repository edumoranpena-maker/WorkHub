/**
 * CreateCollectionDialog.jsx — "Crear colección": title, description,
 * category and cover (palette + pattern) with a live cover preview.
 * Returns plain data; persistence belongs to useKnowledgeData.
 */
import { useState } from "react";
import Dialog, { fieldLabel, fieldInput, PrimaryButton, SecondaryButton } from "./Dialog.jsx";
import CollectionCover from "./CollectionCover.jsx";
import { K, CATEGORIES, COVER_PALETTES, COVER_PATTERNS } from "../theme.js";

const PATTERN_LABELS = { arcs: "Arcos", stripes: "Líneas", grid: "Cuadrícula", circles: "Círculos", waves: "Ondas", diagonals: "Diagonales" };

function Chip({ active, children, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      style={{
        height: 32, padding: "0 12px", borderRadius: 16, cursor: "pointer", fontSize: 13, fontWeight: 600,
        border: `1px solid ${active ? K.accent : K.border}`, background: active ? K.accentSoft : "transparent",
        color: active ? K.accent : K.textSoft,
      }}>
      {children}
    </button>
  );
}

function Form({ onCreate, onClose }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [palette, setPalette] = useState("tinta");
  const [pattern, setPattern] = useState("arcs");
  const ok = title.trim().length > 0;
  const preview = { title: title.trim() || "Título de la colección", category, cover: { palette, pattern } };

  const submit = (e) => { e.preventDefault(); if (ok) onCreate({ title, description, category, cover: { palette, pattern } }); };

  return (
    <form onSubmit={submit}>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <div style={{ width: 96, flexShrink: 0, paddingTop: 6 }}><CollectionCover collection={preview} width={96} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <label style={{ ...fieldLabel, marginTop: 0 }} htmlFor="kn-col-title">Título</label>
          <input id="kn-col-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} maxLength={70}
            placeholder="Ej. Análisis técnico" style={fieldInput} />
        </div>
      </div>

      <label style={fieldLabel} htmlFor="kn-col-desc">Descripción (opcional)</label>
      <textarea id="kn-col-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={240}
        placeholder="¿De qué trata esta colección?" style={{ ...fieldInput, lineHeight: 1.5 }} />

      <span style={fieldLabel}>Categoría</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {CATEGORIES.map(c => <Chip key={c} active={category === c} onClick={() => setCategory(c)}>{c}</Chip>)}
      </div>

      <span style={fieldLabel}>Color de portada</span>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {Object.entries(COVER_PALETTES).map(([id, p]) => (
          <button key={id} type="button" onClick={() => setPalette(id)} aria-label={p.label} aria-pressed={palette === id} title={p.label}
            style={{
              width: 34, height: 34, borderRadius: 17, cursor: "pointer", background: p.bg,
              border: `2px solid ${palette === id ? K.accent : "transparent"}`, outline: `1px solid ${K.borderStrong}`, outlineOffset: palette === id ? 2 : 0,
            }} />
        ))}
      </div>

      <span style={fieldLabel}>Motivo</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {COVER_PATTERNS.map(p => <Chip key={p} active={pattern === p} onClick={() => setPattern(p)}>{PATTERN_LABELS[p]}</Chip>)}
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 22 }}>
        <SecondaryButton onClick={onClose}>Cancelar</SecondaryButton>
        <PrimaryButton type="submit" disabled={!ok}>Crear colección</PrimaryButton>
      </div>
    </form>
  );
}

export default function CreateCollectionDialog({ open, onCreate, onClose, isDesktop }) {
  return (
    <Dialog open={open} onClose={onClose} title="Nueva colección" isDesktop={isDesktop} maxWidth={500}>
      <Form onCreate={onCreate} onClose={onClose} />
    </Dialog>
  );
}
