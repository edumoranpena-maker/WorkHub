/**
 * KnowledgePage.jsx
 *
 * Knowledge Tool's single entry point — wired into Tools.jsx's TOOLS registry
 * exactly like RiskCalculatorPage / ChecklistsPage / StickyNotesPage.
 * ToolPortal (Tools.jsx) supplies the fullscreen overlay, the "← Tools"
 * topbar and the open/close lifecycle; this file is the mini app inside it.
 *
 * Internal navigation is plain component state (same pattern as
 * ChecklistsPage) — NOT a new route or portal system:
 *   • `section`  — Inicio · Biblioteca · Estudio · Guardados
 *   • `stacks`   — one drill-down stack per section (collection → reader),
 *                  so switching sections keeps where you were in each.
 * Section roots stay mounted (hidden) once visited, so search/filters/study
 * state survive; everything unmounts together when the Portal closes.
 *
 * Desktop: expandable/collapsible Sidebar (locked to its rail while reading).
 * Mobile : BottomNav (hidden while reading → document goes full screen).
 *
 * Data: useKnowledgeData (mock, in memory). No Supabase/Gemini/storage yet.
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { K, KNOWLEDGE_CSS, ensureKnowledgeFonts } from "./theme.js";
import { useKnowledgeData } from "./useKnowledgeData.js";
import { Sidebar, BottomNav, NAV_ITEMS } from "./components/KnowledgeNav.jsx";
import CollectionDialog from "./components/CollectionDialog.jsx";
import HomeScreen from "./screens/HomeScreen.jsx";
import LibraryScreen from "./screens/LibraryScreen.jsx";
import StudyScreen from "./screens/StudyScreen.jsx";
import SavedScreen from "./screens/SavedScreen.jsx";
import CollectionScreen from "./screens/CollectionScreen.jsx";
import ReaderScreen from "./screens/ReaderScreen.jsx";

const EMPTY_STACKS = { home: [], library: [], study: [], saved: [] };

function Layer({ active, children }) {
  return (
    <div aria-hidden={!active}
      style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", visibility: active ? "visible" : "hidden" }}>
      {children}
    </div>
  );
}

// ToolPortal passes isDesktop down (single source of truth, no extra resize
// listener here). `?? true` only matters if rendered outside ToolPortal.
export default function KnowledgePage({ isDesktop: isDesktopProp }) {
  const isDesktop = isDesktopProp ?? true;
  const data = useKnowledgeData();

  const [section, setSection] = useState("home");
  const [visited, setVisited] = useState(() => new Set(["home"]));
  const [stacks, setStacks] = useState(EMPTY_STACKS);
  const [collapsed, setCollapsed] = useState(false);
  const [collectionDialog, setCollectionDialog] = useState(null); // { mode: 'create' } | { mode: 'edit', collectionId }

  // Theme: follows the system until the user flips it; kept in memory only (no storage layer yet).
  const [theme, setTheme] = useState(() => (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  const themeChosen = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = (e) => { if (!themeChosen.current) setTheme(e.matches ? "dark" : "light"); };
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  const toggleTheme = useCallback(() => { themeChosen.current = true; setTheme(t => (t === "dark" ? "light" : "dark")); }, []);

  useEffect(() => { ensureKnowledgeFonts(); }, []);

  const stack = stacks[section];
  const top = stack[stack.length - 1] ?? null;
  const inReader = top?.name === "reader";

  const selectSection = useCallback((id) => {
    if (id === section) { setStacks(s => (s[id].length ? { ...s, [id]: [] } : s)); return; } // re-tap = back to the section root
    setVisited(v => (v.has(id) ? v : new Set(v).add(id)));
    setSection(id);
  }, [section]);

  const push = useCallback((view) => setStacks(s => ({ ...s, [section]: [...s[section], view] })), [section]);
  const replaceTop = useCallback((view) => setStacks(s => ({ ...s, [section]: [...s[section].slice(0, -1), view] })), [section]);
  const pop = useCallback(() => setStacks(s => ({ ...s, [section]: s[section].slice(0, -1) })), [section]);

  const openCollection = useCallback((collectionId) => push({ name: "collection", collectionId }), [push]);
  const openDocument = useCallback((documentId, opts = {}) => {
    const view = { name: "reader", documentId, focusBlockId: opts.focusBlockId, edit: !!opts.edit };
    if (inReader) replaceTop(view); else push(view);
  }, [inReader, push, replaceTop]);

  const handleSubmitCollection = (fields) => {
    if (collectionDialog?.mode === "edit") {
      data.updateCollection(collectionDialog.collectionId, fields);
      setCollectionDialog(null);
      return;
    }
    const col = data.createCollection(fields);
    setCollectionDialog(null);
    setVisited(v => new Set(v).add("library"));
    setSection("library");
    setStacks(s => ({ ...s, library: [{ name: "collection", collectionId: col.id }] }));
  };

  const sectionLabel = NAV_ITEMS.find(n => n.id === section)?.label ?? "";
  const prevView = stack[stack.length - 2];
  const backLabel = prevView?.name === "collection" ? (data.getCollection(prevView.collectionId)?.title ?? sectionLabel) : sectionLabel;

  const common = { data, isDesktop, theme, onToggleTheme: toggleTheme, onOpenCollection: openCollection, onOpenDocument: openDocument, onCreateCollection: () => setCollectionDialog({ mode: "create" }), onEditCollection: (collectionId) => setCollectionDialog({ mode: "edit", collectionId }) };
  const roots = {
    home: <HomeScreen {...common} onGoLibrary={() => selectSection("library")} />,
    library: <LibraryScreen {...common} />,
    study: <StudyScreen isDesktop={isDesktop} />,
    saved: <SavedScreen {...common} />,
  };

  let pushed = null;
  if (top?.name === "collection") {
    pushed = <CollectionScreen key={`col:${top.collectionId}`} data={data} collectionId={top.collectionId} isDesktop={isDesktop} backLabel={backLabel} onBack={pop} onOpenDocument={openDocument} onEditCollection={common.onEditCollection} />;
  } else if (top?.name === "reader") {
    pushed = <ReaderScreen key={`doc:${top.documentId}`} data={data} documentId={top.documentId} focusBlockId={top.focusBlockId} startInEdit={top.edit}
      isDesktop={isDesktop} backLabel={backLabel} onBack={pop} onOpenDocument={openDocument}
      theme={theme} onToggleTheme={toggleTheme} />;
  }

  return (
    <div className="kn-root" data-kn-theme={theme} style={{ position: "relative", display: "flex", flexDirection: isDesktop ? "row" : "column", height: "100%", minHeight: 0, background: K.bg, overflow: "hidden" }}>
      <style>{KNOWLEDGE_CSS}</style>

      {isDesktop && (
        <Sidebar active={section} onSelect={selectSection} collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} locked={inReader} theme={theme} onToggleTheme={toggleTheme} />
      )}

      <main style={{ position: "relative", flex: 1, minWidth: 0, minHeight: 0 }}>
        {NAV_ITEMS.filter(n => visited.has(n.id)).map(n => (
          <Layer key={n.id} active={n.id === section && !top}>{roots[n.id]}</Layer>
        ))}
        {pushed && <Layer key={`pushed:${section}`} active>{pushed}</Layer>}
      </main>

      {!isDesktop && !inReader && <BottomNav active={section} onSelect={selectSection} />}

      <CollectionDialog
        key={collectionDialog ? `${collectionDialog.mode}:${collectionDialog.collectionId ?? "new"}` : "closed"}
        open={!!collectionDialog} mode={collectionDialog?.mode} initial={collectionDialog?.mode === "edit" ? data.getCollection(collectionDialog.collectionId) : null}
        isDesktop={isDesktop} onClose={() => setCollectionDialog(null)} onSubmit={handleSubmitCollection} />
    </div>
  );
}
