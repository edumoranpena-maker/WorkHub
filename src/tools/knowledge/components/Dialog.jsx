/**
 * Dialog.jsx — Knowledge's modal shell.
 *
 * Same shell as Planation's ConfirmDialog / StickyNoteEditorModal (fixed
 * inset backdrop, click-outside-to-dismiss, centered spring card, zIndex
 * 3200 rendered INLINE inside the tool portal's stacking context), plus the
 * mobile adaptation: a bottom sheet instead of a centered card.
 *
 * Enter-only animation (no AnimatePresence exit): it mounts only while open
 * and unmounts instantly, so it can never leave a stuck node behind when the
 * Portal closes mid-animation — the exact class of bug ToolPortalOverlay
 * guards against.
 */
import { useEffect } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { K } from "../theme.js";

export default function Dialog({ open, onClose, title, isDesktop, children, maxWidth = 480 }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.16 }}
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 3200, background: K.overlay,
        display: "flex", alignItems: isDesktop ? "center" : "flex-end", justifyContent: "center",
        padding: isDesktop ? 20 : 0,
      }}>
      <motion.div
        role="dialog" aria-modal="true" aria-label={title}
        initial={isDesktop ? { opacity: 0, scale: 0.96, y: 8 } : { y: "100%" }}
        animate={isDesktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: K.surface, color: K.text, width: "100%", maxWidth: isDesktop ? maxWidth : "100%",
          maxHeight: isDesktop ? "86vh" : "88vh", display: "flex", flexDirection: "column", overflow: "hidden",
          borderRadius: isDesktop ? 12 : "14px 14px 0 0", border: `1px solid ${K.border}`,
          boxShadow: K.shadowPop,
        }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px 8px", flexShrink: 0 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600, letterSpacing: "-0.01em" }}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="kn-hover"
            style={{ width: 32, height: 32, borderRadius: 8, border: "none", background: "transparent", color: K.textSoft, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <X size={18} />
          </button>
        </div>
        <div className="kn-scroll" style={{ padding: "6px 20px 20px", overflowY: "auto", paddingBottom: isDesktop ? 20 : "max(20px, env(safe-area-inset-bottom))" }}>
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

// Shared form bits so dialogs look the same.
export const fieldLabel = { display: "block", margin: "14px 0 6px", fontSize: 12.5, fontWeight: 500, color: K.textSoft };
export const fieldInput = {
  width: "100%", boxSizing: "border-box", background: K.bg, border: `1px solid ${K.borderStrong}`, borderRadius: 8,
  padding: "10px 12px", fontSize: 14.5, outline: "none", fontFamily: "inherit",
};
export function PrimaryButton({ children, disabled, onClick, type = "button", style }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className="kn-primary"
      style={{
        height: 40, padding: "0 16px", borderRadius: 8, border: "none", cursor: disabled ? "not-allowed" : "pointer",
        background: K.accent, color: K.accentInk, fontSize: 14, fontWeight: 500, ...style,
      }}>
      {children}
    </button>
  );
}
export function SecondaryButton({ children, onClick, style, icon: Icon }) {
  return (
    <button type="button" onClick={onClick} className="kn-hover"
      style={{
        height: 40, padding: "0 14px", borderRadius: 8, border: `1px solid ${K.border}`, background: K.surface,
        color: K.text, cursor: "pointer", fontSize: 14, fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 8, ...style,
      }}>
      {Icon && <Icon size={16} />}{children}
    </button>
  );
}
