/**
 * CollectionDialog.jsx — one form for creating AND editing a collection:
 * title, subtitle, description, category, cover and "destacada".
 * Cover = the existing palette + pattern mechanism, plus "Subir portada":
 * an image that is cropped to the book proportion and replaces the pattern.
 * Returns plain data; persistence belongs to useKnowledgeData.
 */
import { useState, useRef } from "react";
import { Upload, ImageOff } from "lucide-react";
import Dialog, { fieldLabel, fieldInput, PrimaryButton, SecondaryButton } from "./Dialog.jsx";
import CollectionCover from "./CollectionCover.jsx";
import { K, CATEGORIES, COVER_PALETTES, COVER_PATTERNS } from "../theme.js";
import { fileToCoverImage } from "../coverImage.js";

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

function Check({ checked, onChange, children }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 10, fontSize: 14, color: K.text, cursor: "pointer" }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ width: 18, height: 18, accentColor: K.accent }} />
      {children}
    </label>
  );
}

function Form({ mode, initial, onSubmit, onClose }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [palette, setPalette] = useState(initial?.cover?.palette ?? "tinta");
  const [pattern, setPattern] = useState(initial?.cover?.pattern ?? "arcs");
  const [image, setImage] = useState(initial?.cover?.image ?? null);
  const [showTitle, setShowTitle] = useState(initial?.cover?.showTitle ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const ok = title.trim().length > 0 && !busy;

  const cover = { palette, pattern, ...(image ? { image, showTitle } : {}) };
  const preview = { title: title.trim() || "Título de la colección", category, cover };

  const pickFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    setBusy(true); setError("");
    try { setImage(await fileToCoverImage(file)); }
    catch (err) { setError(err.message || "No se pudo usar esa imagen."); }
    finally { setBusy(false); }
  };

  const submit = (e) => {
    e.preventDefault();
    if (ok) onSubmit({ title, subtitle, description, category, featured, cover });
  };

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

      <label style={fieldLabel} htmlFor="kn-col-sub">Subtítulo (opcional)</label>
      <input id="kn-col-sub" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={90} placeholder="Una línea que resuma la colección" style={fieldInput} />

      <label style={fieldLabel} htmlFor="kn-col-desc">Descripción (opcional)</label>
      <textarea id="kn-col-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={240}
        placeholder="¿De qué trata esta colección?" style={{ ...fieldInput, lineHeight: 1.5 }} />

      <span style={fieldLabel}>Categoría</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {CATEGORIES.map(c => <Chip key={c} active={category === c} onClick={() => setCategory(c)}>{c}</Chip>)}
      </div>

      <span style={fieldLabel}>Portada</span>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={pickFile} aria-label="Subir portada" data-testid="cover-file" style={{ display: "none" }} />
        <SecondaryButton icon={Upload} onClick={() => fileRef.current?.click()} style={{ height: 38 }}>{busy ? "Procesando…" : image ? "Cambiar imagen" : "Subir portada"}</SecondaryButton>
        {image && <SecondaryButton icon={ImageOff} onClick={() => setImage(null)} style={{ height: 38 }}>Quitar imagen</SecondaryButton>}
      </div>
      {error && <div role="alert" style={{ marginTop: 8, fontSize: 13, color: "#b3261e" }}>{error}</div>}
      {image ? (
        <>
          <div style={{ marginTop: 8, fontSize: 12.5, color: K.textMute }}>La imagen se recorta al centro para ocupar toda la portada.</div>
          <Check checked={showTitle} onChange={setShowTitle}>Mostrar el título sobre la imagen</Check>
        </>
      ) : (
        <>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
            {Object.entries(COVER_PALETTES).map(([id, p]) => (
              <button key={id} type="button" onClick={() => setPalette(id)} aria-label={p.label} aria-pressed={palette === id} title={p.label}
                style={{
                  width: 34, height: 34, borderRadius: 17, cursor: "pointer", background: p.bg,
                  border: `2px solid ${palette === id ? K.accent : "transparent"}`, outline: `1px solid ${K.borderStrong}`, outlineOffset: palette === id ? 2 : 0,
                }} />
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
            {COVER_PATTERNS.map(p => <Chip key={p} active={pattern === p} onClick={() => setPattern(p)}>{PATTERN_LABELS[p]}</Chip>)}
          </div>
        </>
      )}

      <Check checked={featured} onChange={setFeatured}>Destacar en Inicio</Check>

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 22 }}>
        <SecondaryButton onClick={onClose}>Cancelar</SecondaryButton>
        <PrimaryButton type="submit" disabled={!ok}>{mode === "edit" ? "Guardar cambios" : "Crear colección"}</PrimaryButton>
      </div>
    </form>
  );
}

export default function CollectionDialog({ open, mode = "create", initial, onSubmit, onClose, isDesktop }) {
  return (
    <Dialog open={open} onClose={onClose} title={mode === "edit" ? "Editar colección" : "Nueva colección"} isDesktop={isDesktop} maxWidth={500}>
      <Form mode={mode} initial={initial} onSubmit={onSubmit} onClose={onClose} />
    </Dialog>
  );
}
