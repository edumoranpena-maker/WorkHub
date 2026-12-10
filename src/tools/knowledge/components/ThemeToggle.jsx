/**
 * ThemeToggle.jsx — claro ⇄ oscuro. Two presentations of the same control:
 * `row` (sidebar footer, with label) and `icon` (compact, mobile header).
 * State lives in KnowledgePage; this only renders the switch.
 */
import { Sun, Moon } from "lucide-react";
import { K } from "../theme.js";

export default function ThemeToggle({ theme, onToggle, variant = "icon", rail = false }) {
  const toDark = theme !== "dark";
  const label = toDark ? "Cambiar a tema oscuro" : "Cambiar a tema claro";
  const Icon = toDark ? Moon : Sun;
  if (variant === "row") {
    return (
      <button type="button" onClick={onToggle} className="kn-hover" aria-label={label} title={rail ? label : undefined}
        style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", height: 40, padding: "0 12px", borderRadius: 8, border: "none", background: "transparent", color: K.textSoft, cursor: "pointer", fontSize: 13.5, fontWeight: 500, justifyContent: rail ? "center" : "flex-start" }}>
        <Icon size={18} style={{ flexShrink: 0 }} />
        {!rail && <span style={{ whiteSpace: "nowrap" }}>{toDark ? "Tema oscuro" : "Tema claro"}</span>}
      </button>
    );
  }
  return (
    <button type="button" onClick={onToggle} className="kn-hover" aria-label={label} title={label}
      style={{ width: 38, height: 38, borderRadius: 8, border: `1px solid ${K.border}`, background: K.surface, color: K.textSoft, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
      <Icon size={18} />
    </button>
  );
}
