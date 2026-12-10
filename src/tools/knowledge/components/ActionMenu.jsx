/**
 * ActionMenu.jsx — data-driven "more actions" popover for Knowledge.
 *
 * Same action contract as Planation's PostOptionsMenu
 * ({ id, label, icon, onSelect, danger }) so call sites read the same, but
 * deliberately NOT a reuse of that component: PostOptionsMenu portals to
 * document.body at zIndex 900 (it would render BEHIND the tool portal's
 * 9999) and has hardcoded dark colors. This one renders inline — inside the
 * portal's own stacking context, like ConfirmDialog/StickyNoteEditorModal
 * do — with position:fixed so no scroll container clips it.
 *
 * Note: never place this inside an element with a CSS transform, which would
 * become the containing block of the fixed menu.
 */
import { useState, useRef, useEffect, useCallback } from "react";
import { MoreHorizontal, ChevronDown, Check } from "lucide-react";
import { K, sans } from "../theme.js";

const MENU_W = 228;

export default function ActionMenu({ actions = [], label = "Más acciones", size = 34, align = "right", triggerLabel, bordered = false }) {
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const items = actions.filter(a => typeof a.onSelect === "function");
  const close = useCallback(() => setPos(null), []);

  const place = useCallback(() => {
    const r = btnRef.current?.getBoundingClientRect();
    if (!r) return null;
    const est = items.length * 42 + items.filter(a => a.divider).length * 9 + items.filter(a => a.sub).length * 12 + 12;
    let left = align === "right" ? r.right - MENU_W : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - MENU_W - 8));
    let top = r.bottom + 6;
    if (top + est > window.innerHeight - 8) top = Math.max(8, r.top - est - 6);
    return { top, left, offscreen: r.bottom < 0 || r.top > window.innerHeight };
  }, [items.length, align]);

  const toggle = (e) => {
    e.stopPropagation();
    if (pos) { close(); return; }
    const p = place();
    if (p) setPos({ top: p.top, left: p.left });
  };

  useEffect(() => {
    if (!pos) return;
    const onDown = (e) => {
      if (menuRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      close();
    };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    // A scroll (also layout shifts / scroll anchoring) keeps the menu glued to its button; it closes only if the button leaves the screen.
    const onScroll = (e) => {
      if (menuRef.current?.contains(e.target)) return;
      const p = place();
      if (!p || p.offscreen) close(); else setPos(prev => (prev && prev.top === p.top && prev.left === p.left ? prev : { top: p.top, left: p.left }));
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [pos, close, place]);

  if (!items.length) return null;

  return (
    <>
      <button
        ref={btnRef} type="button" onClick={toggle} aria-label={label} aria-haspopup="menu" aria-expanded={!!pos}
        className="kn-hover"
        style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, flexShrink: 0,
          height: size, minWidth: size, padding: triggerLabel ? "0 12px" : 0, borderRadius: triggerLabel ? 10 : size / 2,
          border: bordered || triggerLabel ? `1px solid ${K.border}` : "none",
          background: pos ? K.sunken : "transparent", color: K.textSoft, cursor: "pointer",
          fontFamily: sans, fontSize: 13, fontWeight: 600,
        }}>
        {triggerLabel ? <>{triggerLabel}<ChevronDown size={14} /></> : <MoreHorizontal size={18} />}
      </button>
      {pos && (
        <div
          ref={menuRef} role="menu" onClick={(e) => e.stopPropagation()}
          className="kn-enter"
          style={{
            position: "fixed", top: pos.top, left: pos.left, width: MENU_W, zIndex: 3300,
            background: K.surface, border: `1px solid ${K.border}`, borderRadius: 12, padding: 6,
            boxShadow: K.shadowPop,
          }}>
          {items.map(a => {
            const Icon = a.icon;
            return (
              <div key={a.id}>
              {a.divider && <div role="separator" style={{ height: 1, background: K.border, margin: "4px 2px" }} />}
              <button
                type="button" role="menuitem" className="kn-hover" disabled={a.disabled}
                onClick={(e) => { e.stopPropagation(); close(); a.onSelect(); }}
                style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%", height: a.sub ? 50 : 42, padding: "0 10px",
                  borderRadius: 8, border: "none", background: "transparent", cursor: a.disabled ? "not-allowed" : "pointer", textAlign: "left", opacity: a.disabled ? 0.4 : 1,
                  fontFamily: sans, fontSize: 13.5, fontWeight: 500, color: a.danger ? K.danger : K.text,
                }}>
                {Icon && <Icon size={16} color={a.danger ? K.danger : K.textSoft} />}
                <span style={{ flex: 1, minWidth: 0 }}>
                  {a.label}
                  {a.sub && <span style={{ display: "block", fontSize: 12, fontWeight: 400, color: K.textMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.sub}</span>}
                </span>
                {a.active && <Check size={16} color={K.accent} />}
              </button>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
