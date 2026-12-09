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
import { K, serif } from "../theme.js";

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
        position: "fixed", inset: 0, zIndex: 3200, background: "rgba(32,27,20,.5)",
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
          borderRadius: isDesktop ? 18 : "20px 20px 0 0", border: `1px solid ${K.border}`,
          boxShadow: "0 24px 60px -12px rgba(0,0,0,.4)",
        }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px 8px", flexShrink: 0 }}>
          <h2 style={{ margin: 0, fontFamily: serif, fontSize: 21, fontWeight: 700, letterSpacing: "-0.01em" }}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="kn-hover"
            style={{ width: 34, height: 34, borderRadius: 17, border: "none", background: "transparent", color: K.textSoft, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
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
export const fieldLabel = { display: "block", margin: "14px 0 6px", fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", color: K.textMute };
export const fieldInput = {
  width: "100%", boxSizing: "border-box", background: K.bg, border: `1.5px solid ${K.border}`, borderRadius: 11,
  padding: "11px 13px", fontSize: 15, outline: "none", fontFamily: "inherit",
};
export function PrimaryButton({ children, disabled, onClick, type = "button", style }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{
        height: 42, padding: "0 18px", borderRadius: 11, border: "none", cursor: disabled ? "default" : "pointer",
        background: disabled ? K.borderStrong : K.accent, color: K.accentInk, fontSize: 14, fontWeight: 700, ...style,
      }}>
      {children}
    </button>
  );
}
export function SecondaryButton({ children, onClick, style, icon: Icon }) {
  return (
    <button type="button" onClick={onClick} className="kn-hover"
      style={{
        height: 42, padding: "0 16px", borderRadius: 11, border: `1px solid ${K.borderStrong}`, background: "transparent",
        color: K.text, cursor: "pointer", fontSize: 14, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 8, ...style,
      }}>
      {Icon && <Icon size={16} />}{children}
    </button>
  );
}
