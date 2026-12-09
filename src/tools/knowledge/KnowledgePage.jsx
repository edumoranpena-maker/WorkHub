/**
 * KnowledgePage.jsx
 *
 * Knowledge Tool's single entry point — wired into Tools.jsx's TOOLS registry
 * exactly like RiskCalculatorPage / ChecklistsPage / StickyNotesPage.
 * ToolPortal (Tools.jsx) already supplies the fullscreen overlay, the
 * "← Tools" topbar and the open/close lifecycle; this file only renders the
 * tool's body.
 *
 * PLACEHOLDER: no functionality yet (by design — integration pass only).
 * No Supabase, no persistence, no local state. It exists so the Portal can be
 * opened/closed/reopened and verified end to end.
 */
import { BookOpen } from "lucide-react";
import { PageContainer } from "../../lib/layout.jsx";

const font = "'DM Sans', sans-serif";
const C = {
  card: "#121212", border: "#1c1c2e",
  text: "#fafafa", textMuted: "#8e8e8e", gold: "#d4a843",
};

// ToolPortal passes isDesktop down (single source of truth, no extra resize
// listener here). `?? true` only matters if rendered outside ToolPortal.
export default function KnowledgePage({ isDesktop: isDesktopProp }) {
  const isDesktop = isDesktopProp ?? true;

  return (
    <PageContainer isDesktop={isDesktop} variant="workspace">
      <div data-testid="knowledge-placeholder" style={{ padding: isDesktop ? "24px 0 40px" : "16px 14px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <BookOpen size={isDesktop ? 22 : 18} color={C.gold} strokeWidth={2} />
          <h1 style={{ margin: 0, fontFamily: font, fontSize: isDesktop ? 22 : 18, fontWeight: 800, color: C.text, letterSpacing: "-0.02em" }}>
            Knowledge
          </h1>
        </div>

        <div style={{
          minHeight: 240, borderRadius: 16, border: `1px dashed ${C.border}`, background: C.card,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: 24, textAlign: "center",
        }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: `${C.gold}18`, border: `1px solid ${C.gold}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BookOpen size={20} color={C.gold} strokeWidth={1.8} />
          </div>
          <span style={{ fontFamily: font, fontSize: 14, fontWeight: 700, color: C.text }}>Knowledge Portal</span>
          <span style={{ fontFamily: font, fontSize: 13, color: C.textMuted, lineHeight: 1.5 }}>
            Integración lista. La funcionalidad llegará próximamente.
          </span>
        </div>
      </div>
    </PageContainer>
  );
}
