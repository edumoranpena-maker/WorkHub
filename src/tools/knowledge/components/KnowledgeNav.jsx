/**
 * KnowledgeNav.jsx — Knowledge's own navigation, one source of truth
 * (NAV_ITEMS) rendered two ways:
 *   • Sidebar   — desktop, expandable/collapsible (or locked to the rail
 *                 while reading, to give the document room)
 *   • BottomNav — mobile, same four sections
 */
import { motion } from "framer-motion";
import { Home, Library, GraduationCap, Bookmark, BookOpen, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { K } from "../theme.js";
import ThemeToggle from "./ThemeToggle.jsx";

export const NAV_ITEMS = [
  { id: "home", label: "Inicio", icon: Home },
  { id: "library", label: "Biblioteca", icon: Library },
  { id: "study", label: "Estudio", icon: GraduationCap },
  { id: "saved", label: "Guardados", icon: Bookmark },
];

const W_OPEN = 232;
const W_RAIL = 68;

export function Sidebar({ active, onSelect, collapsed, onToggle, locked, theme, onToggleTheme }) {
  const rail = collapsed || locked;
  return (
    <motion.aside
      initial={false} animate={{ width: rail ? W_RAIL : W_OPEN }} transition={{ duration: 0.22, ease: "easeOut" }}
      aria-label="Navegación de Knowledge"
      style={{ flexShrink: 0, display: "flex", flexDirection: "column", background: K.surface, borderRight: `1px solid ${K.border}`, overflow: "hidden", minHeight: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, height: 64, padding: "0 16px", flexShrink: 0 }}>
        <div style={{ width: 34, height: 34, borderRadius: 8, background: K.accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <BookOpen size={18} color={K.accentInk} />
        </div>
        {!rail && <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>Knowledge</span>}
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 4, padding: "8px 12px", flex: 1 }}>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const on = item.id === active;
          return (
            <button key={item.id} type="button" onClick={() => onSelect(item.id)} title={rail ? item.label : undefined}
              aria-current={on ? "page" : undefined} aria-label={item.label} className={on ? undefined : "kn-hover"}
              style={{
                display: "flex", alignItems: "center", gap: 12, height: 40, padding: "0 12px", borderRadius: 8, border: "none", cursor: "pointer",
                background: on ? K.accentSoft : "transparent", color: on ? K.accent : K.textSoft, fontSize: 14, fontWeight: 500,
                justifyContent: rail ? "center" : "flex-start",
              }}>
              <Icon size={18} style={{ flexShrink: 0 }} />
              {!rail && <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: 12, borderTop: `1px solid ${K.border}`, display: "flex", flexDirection: "column", gap: 2 }}>
        <ThemeToggle variant="row" theme={theme} onToggle={onToggleTheme} rail={rail} />
        {!locked && (
          <button type="button" onClick={onToggle} className="kn-hover" aria-label={collapsed ? "Expandir navegación" : "Contraer navegación"}
            title={collapsed ? "Expandir" : undefined}
            style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", height: 40, padding: "0 12px", borderRadius: 8, border: "none", background: "transparent", color: K.textMute, cursor: "pointer", fontSize: 13.5, fontWeight: 500, justifyContent: collapsed ? "center" : "flex-start" }}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            {!collapsed && <span>Contraer</span>}
          </button>
          )}
      </div>
    </motion.aside>
  );
}

export function BottomNav({ active, onSelect }) {
  return (
    <nav aria-label="Navegación de Knowledge"
      style={{ display: "flex", flexShrink: 0, background: K.surface, borderTop: `1px solid ${K.border}`, paddingBottom: "max(6px, env(safe-area-inset-bottom))" }}>
      {NAV_ITEMS.map(item => {
        const Icon = item.icon;
        const on = item.id === active;
        return (
          <button key={item.id} type="button" onClick={() => onSelect(item.id)} aria-current={on ? "page" : undefined}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "9px 0 5px", border: "none", background: "transparent", cursor: "pointer", color: on ? K.accent : K.textMute, fontSize: 11, fontWeight: 500 }}>
            <span style={{ width: 52, height: 28, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: on ? K.accentSoft : "transparent" }}>
              <Icon size={18} />
            </span>
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
