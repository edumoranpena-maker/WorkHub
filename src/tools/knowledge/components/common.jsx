/**
 * common.jsx — small presentational pieces shared by Knowledge screens:
 * ScreenScroll (scroll area + content width), SectionTitle, ProgressBar,
 * EmptyState, BackButton, PrimaryAction.
 */
import { ChevronLeft } from "lucide-react";
import { K, serif, sans } from "../theme.js";

export function ScreenScroll({ isDesktop, maxWidth = 1120, children }) {
  return (
    <div className="kn-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
      <div style={{ maxWidth, margin: "0 auto", padding: isDesktop ? "40px 44px 72px" : "22px 18px 36px" }}>
        {children}
      </div>
    </div>
  );
}

export function SectionTitle({ children, action, level = 2 }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, margin: "0 0 14px" }}>
      <h2 style={{ margin: 0, fontFamily: serif, fontSize: level === 1 ? 32 : 21, fontWeight: 700, letterSpacing: "-0.015em", color: K.text }}>
        {children}
      </h2>
      {action}
    </div>
  );
}

export function ProgressBar({ value = 0, height = 3, color = K.accent, track = K.border }) {
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}
      style={{ height, borderRadius: height, background: track, overflow: "hidden" }}>
      <div style={{ width: `${Math.min(100, Math.max(0, value * 100))}%`, height: "100%", background: color, borderRadius: height, transition: "width .3s ease" }} />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action, compact }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 8,
      padding: compact ? "26px 20px" : "48px 24px", borderRadius: 16, border: `1px dashed ${K.borderStrong}`, background: K.surface,
    }}>
      {Icon && (
        <div style={{ width: 46, height: 46, borderRadius: 23, background: K.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
          <Icon size={21} color={K.accent} strokeWidth={1.8} />
        </div>
      )}
      <h3 style={{ margin: 0, fontFamily: serif, fontSize: 18, fontWeight: 700 }}>{title}</h3>
      {text && <p style={{ margin: 0, maxWidth: 380, fontSize: 14, lineHeight: 1.55, color: K.textSoft }}>{text}</p>}
      {action && (
        <button type="button" onClick={action.onClick}
          style={{ marginTop: 10, height: 40, padding: "0 18px", borderRadius: 11, border: "none", background: K.accent, color: K.accentInk, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: sans }}>
          {action.label}
        </button>
      )}
    </div>
  );
}

export function BackButton({ label, onClick }) {
  return (
    <button type="button" onClick={onClick} className="kn-hover"
      style={{ display: "inline-flex", alignItems: "center", gap: 2, height: 34, padding: "0 10px 0 4px", borderRadius: 10, border: "none", background: "transparent", color: K.textSoft, fontSize: 14, fontWeight: 600, cursor: "pointer", marginLeft: -4 }}>
      <ChevronLeft size={18} strokeWidth={2.2} />{label}
    </button>
  );
}

export function PrimaryAction({ children, onClick, icon: Icon, style }) {
  return (
    <button type="button" onClick={onClick}
      style={{ height: 42, padding: "0 18px", borderRadius: 11, border: "none", background: K.accent, color: K.accentInk, fontSize: 14, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, ...style }}>
      {Icon && <Icon size={16} strokeWidth={2.2} />}{children}
    </button>
  );
}

export function GhostAction({ children, onClick, icon: Icon, style }) {
  return (
    <button type="button" onClick={onClick} className="kn-hover"
      style={{ height: 42, padding: "0 16px", borderRadius: 11, border: `1px solid ${K.borderStrong}`, background: "transparent", color: K.text, fontSize: 14, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, ...style }}>
      {Icon && <Icon size={16} />}{children}
    </button>
  );
}
