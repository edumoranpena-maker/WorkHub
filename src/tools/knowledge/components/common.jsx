/**
 * common.jsx — small presentational pieces shared by Knowledge screens:
 * ScreenScroll (scroll area + content width), SectionTitle, ProgressBar,
 * EmptyState, BackButton, PrimaryAction.
 */
import { ChevronLeft } from "lucide-react";
import { K, sans, mono } from "../theme.js";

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
      <h2 style={{ margin: 0, fontSize: level === 1 ? 26 : 18, fontWeight: 600, letterSpacing: "-0.015em", color: K.text }}>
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
      padding: compact ? "26px 20px" : "48px 24px", borderRadius: 12, border: `1px dashed ${K.borderStrong}`, background: K.surface,
    }}>
      {Icon && (
        <div style={{ width: 44, height: 44, borderRadius: 10, background: K.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
          <Icon size={20} color={K.accent} />
        </div>
      )}
      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{title}</h3>
      {text && <p style={{ margin: 0, maxWidth: 380, fontSize: 14, lineHeight: 1.55, color: K.textSoft }}>{text}</p>}
      {action && (
        <button type="button" onClick={action.onClick} className="kn-primary"
          style={{ marginTop: 10, height: 40, padding: "0 16px", borderRadius: 8, border: "none", background: K.accent, color: K.accentInk, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
          {action.label}
        </button>
      )}
    </div>
  );
}

export function BackButton({ label, onClick }) {
  return (
    <button type="button" onClick={onClick} className="kn-hover"
      style={{ display: "inline-flex", alignItems: "center", gap: 2, height: 34, padding: "0 10px 0 4px", borderRadius: 8, border: "none", background: "transparent", color: K.textSoft, fontSize: 14, fontWeight: 500, cursor: "pointer", marginLeft: -4 }}>
      <ChevronLeft size={18} />{label}
    </button>
  );
}

export function PrimaryAction({ children, onClick, icon: Icon, style }) {
  return (
    <button type="button" onClick={onClick} className="kn-primary"
      style={{ height: 40, padding: "0 16px", borderRadius: 8, border: "none", background: K.accent, color: K.accentInk, fontSize: 14, fontWeight: 500, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, ...style }}>
      {Icon && <Icon size={16} />}{children}
    </button>
  );
}

export function GhostAction({ children, onClick, icon: Icon, style }) {
  return (
    <button type="button" onClick={onClick} className="kn-hover"
      style={{ height: 40, padding: "0 14px", borderRadius: 8, border: `1px solid ${K.border}`, background: K.surface, color: K.text, fontSize: 14, fontWeight: 500, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, ...style }}>
      {Icon && <Icon size={16} />}{children}
    </button>
  );
}

/** Technical data (percentages, times, ids, references) in JetBrains Mono. */
export function Mono({ children, style }) {
  return <span style={{ fontFamily: mono, fontSize: "0.92em", letterSpacing: "-0.01em", ...style }}>{children}</span>;
}
