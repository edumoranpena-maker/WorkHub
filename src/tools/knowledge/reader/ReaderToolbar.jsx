/**
 * ReaderToolbar.jsx — the reader's CONTEXTUAL toolbar. What it shows depends
 * on mode and selection:
 *   read + text block selected → save / unsave fragment
 *   read + nothing selected    → a one-line hint
 *   edit                       → insert blocks, and (with a block selected)
 *                                move / duplicate / delete + type options
 * Desktop: a row under the header. Mobile: a horizontally scrolling strip
 * above the bottom bar, so every tool is reachable with a thumb.
 */
import { BookmarkCheck, Bookmark, X, ArrowUp, ArrowDown, Copy, Trash2 } from "lucide-react";
import { K } from "../theme.js";
import { BLOCK_TYPES, SAVEABLE_TYPES } from "./blockFactory.js";
import { TONE_OPTIONS } from "./BlockView.jsx";

function TBtn({ icon: Icon, label, onClick, disabled, active, danger, title }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={active} title={title ?? label} className={disabled || active ? undefined : "kn-hover"}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0, height: 36, padding: "0 11px", borderRadius: 9,
        border: `1px solid ${active ? K.accent : "transparent"}`, background: active ? K.accentSoft : "transparent",
        color: disabled ? K.borderStrong : danger ? "#b3261e" : active ? K.accent : K.textSoft,
        fontSize: 13.5, fontWeight: 600, cursor: disabled ? "default" : "pointer", whiteSpace: "nowrap",
      }}>
      {Icon && <Icon size={16} strokeWidth={1.9} />}{label}
    </button>
  );
}
const Divider = () => <span aria-hidden="true" style={{ width: 1, height: 22, background: K.border, flexShrink: 0, margin: "0 4px" }} />;
const Hint = ({ children }) => <span style={{ fontSize: 13.5, color: K.textMute, whiteSpace: "nowrap", padding: "0 6px" }}>{children}</span>;

export default function ReaderToolbar({
  mode, isDesktop, floating, selected, canMoveUp, canMoveDown, fragmentSaved,
  onInsert, onMove, onDuplicate, onDelete, onPatchSelected, onToggleFragment, onClearSelection,
}) {
  let content;
  if (mode === "read") {
    const saveable = selected && SAVEABLE_TYPES.includes(selected.type);
    // Reading mode never reserves permanent space: the toolbar only exists while a
    // saveable block is selected (and floats over the document, see `floating`).
    if (!saveable) return null;
    content = (
      <>
        <TBtn icon={fragmentSaved ? BookmarkCheck : Bookmark} label={fragmentSaved ? "Quitar fragmento" : "Guardar fragmento"} active={fragmentSaved} onClick={onToggleFragment} />
        <TBtn icon={X} label="Deseleccionar" onClick={onClearSelection} />
      </>
    );
  } else {
    const has = !!selected;
    content = (
      <>
        {BLOCK_TYPES.map(t => <TBtn key={t.type} icon={t.icon} label={t.label} title={`Insertar ${t.label.toLowerCase()}`} onClick={() => onInsert(t.type)} />)}
        <Divider />
        {has && selected.type === "heading" && (
          <>
            <TBtn label="H2" active={selected.level !== 3} onClick={() => onPatchSelected({ level: 2 })} title="Título grande" />
            <TBtn label="H3" active={selected.level === 3} onClick={() => onPatchSelected({ level: 3 })} title="Título pequeño" />
            <Divider />
          </>
        )}
        {has && selected.type === "callout" && (
          <>
            {TONE_OPTIONS.map(t => <TBtn key={t.id} label={t.label} active={selected.tone === t.id} onClick={() => onPatchSelected({ tone: t.id })} />)}
            <Divider />
          </>
        )}
        <TBtn icon={ArrowUp} label="Subir" disabled={!has || !canMoveUp} onClick={() => onMove(-1)} />
        <TBtn icon={ArrowDown} label="Bajar" disabled={!has || !canMoveDown} onClick={() => onMove(1)} />
        <TBtn icon={Copy} label="Duplicar" disabled={!has} onClick={onDuplicate} />
        <TBtn icon={Trash2} label="Eliminar" danger disabled={!has} onClick={onDelete} />
        {!has && <Hint>{isDesktop ? "Selecciona un bloque para moverlo o eliminarlo." : "Toca un bloque para editarlo."}</Hint>}
      </>
    );
  }

  const floatStyle = floating ? {
    position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", zIndex: 6, maxWidth: "calc(100% - 24px)",
    borderRadius: 14, border: `1px solid ${K.borderStrong}`, boxShadow: "0 10px 30px -8px rgba(40,30,15,.4)", padding: "4px 6px",
  } : null;
  return (
    <div role="toolbar" aria-label="Herramientas del documento" className="no-scrollbar"
      style={floatStyle ? { display: "flex", alignItems: "center", gap: 2, overflowX: "auto", background: K.surface, ...floatStyle } : {
        display: "flex", alignItems: "center", gap: 2, overflowX: "auto", flexShrink: 0, minHeight: 50,
        padding: isDesktop ? "7px 24px" : "7px 12px", background: K.surface,
        borderBottom: isDesktop ? `1px solid ${K.border}` : "none", borderTop: isDesktop ? "none" : `1px solid ${K.border}`,
      }}>
      {content}
    </div>
  );
}
