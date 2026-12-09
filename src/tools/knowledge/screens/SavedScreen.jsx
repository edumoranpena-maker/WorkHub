/**
 * SavedScreen.jsx — "Guardados": chapters, documents and fragments the
 * reader marked as favorites. Filter by kind; each row opens its target.
 */
import { useState } from "react";
import { Bookmark, BookOpen, FileText, Quote, Layers, ExternalLink, BookmarkMinus } from "lucide-react";
import { ScreenScroll, EmptyState } from "../components/common.jsx";
import ActionMenu from "../components/ActionMenu.jsx";
import { K, serif } from "../theme.js";
import { formatRelative } from "../utils.js";

const TABS = [
  { id: "all", label: "Todo" },
  { id: "chapter", label: "Capítulos" },
  { id: "document", label: "Documentos" },
  { id: "fragment", label: "Fragmentos" },
];
const KIND = {
  chapter: { label: "Capítulo", icon: Layers },
  document: { label: "Documento", icon: FileText },
  fragment: { label: "Fragmento", icon: Quote },
};
const EMPTY_TEXT = {
  all: "Marca documentos, capítulos o fragmentos con el icono de guardado y los encontrarás aquí.",
  chapter: "Guarda un capítulo desde la pantalla de su colección.",
  document: "Guarda un documento desde su fila o desde el lector.",
  fragment: "En el lector, toca un párrafo y elige «Guardar fragmento».",
};

export default function SavedScreen({ data, isDesktop, onOpenCollection, onOpenDocument }) {
  const [tab, setTab] = useState("all");

  // Resolve each saved reference against the current data; drop dangling ones.
  const items = data.saved.map(s => {
    if (s.type === "chapter") {
      const ch = data.getChapter(s.refId);
      if (!ch) return null;
      const col = data.getCollection(ch.collectionId);
      const first = data.getChapterDocuments(ch.id)[0];
      return { ...s, title: ch.title, context: col?.title, open: () => first ? onOpenDocument(first.id) : onOpenCollection(ch.collectionId) };
    }
    const doc = data.getDocument(s.type === "fragment" ? s.documentId : s.refId);
    if (!doc) return null;
    const col = data.getCollection(doc.collectionId);
    const ch = data.getChapter(doc.chapterId);
    return {
      ...s, title: s.type === "fragment" ? doc.title : doc.title, context: [col?.title, ch?.title].filter(Boolean).join(" › "),
      open: () => onOpenDocument(doc.id, s.type === "fragment" ? { focusBlockId: s.refId } : undefined),
    };
  }).filter(Boolean);

  const visible = items.filter(i => tab === "all" || i.type === tab);
  const count = (id) => id === "all" ? items.length : items.filter(i => i.type === id).length;

  return (
    <ScreenScroll isDesktop={isDesktop} maxWidth={860}>
      <header style={{ marginBottom: 22 }}>
        <h1 style={{ margin: 0, fontFamily: serif, fontSize: isDesktop ? 36 : 28, fontWeight: 700, letterSpacing: "-0.02em" }}>Guardados</h1>
        <p style={{ margin: "6px 0 0", fontSize: 14.5, color: K.textSoft }}>Lo que marcaste para volver a leer.</p>
      </header>

      <div className="no-scrollbar" role="tablist" aria-label="Tipo de guardado" style={{ display: "flex", gap: 6, overflowX: "auto", margin: isDesktop ? "0 0 20px" : "0 -18px 18px", padding: isDesktop ? 0 : "0 18px" }}>
        {TABS.map(t => {
          const on = tab === t.id;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(t.id)}
              style={{ flexShrink: 0, height: 36, padding: "0 14px", borderRadius: 18, cursor: "pointer", fontSize: 13.5, fontWeight: 600, border: `1px solid ${on ? K.text : K.border}`, background: on ? K.text : "transparent", color: on ? K.bg : K.textSoft }}>
              {t.label} <span style={{ opacity: 0.6, marginLeft: 3 }}>{count(t.id)}</span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Bookmark} title={tab === "all" ? "Aún no has guardado nada" : `Sin ${TABS.find(t => t.id === tab).label.toLowerCase()} guardados`} text={EMPTY_TEXT[tab]} />
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
          {visible.map(i => {
            const meta = KIND[i.type];
            const Icon = meta.icon;
            const actions = [
              { id: "open", label: "Abrir", icon: i.type === "chapter" ? BookOpen : ExternalLink, onSelect: i.open },
              { id: "remove", label: "Quitar de guardados", icon: BookmarkMinus, onSelect: () => data.toggleSaved({ type: i.type, refId: i.refId }) },
            ];
            return (
              <li key={i.id} className="kn-row" style={{ display: "flex", alignItems: "flex-start", gap: 6, padding: "4px 6px 4px 4px", borderRadius: 14, border: `1px solid ${K.border}`, background: K.surface }}>
                <button type="button" onClick={i.open}
                  style={{ flex: 1, minWidth: 0, display: "flex", gap: 14, padding: "12px 10px", border: "none", background: "none", textAlign: "left", cursor: "pointer" }}>
                  <span style={{ width: 36, height: 36, borderRadius: 10, background: K.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={17} color={K.accent} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 11.5, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: K.textMute }}>{meta.label} · {formatRelative(i.savedAt)}</span>
                    {i.type === "fragment" ? (
                      <span style={{ display: "block", margin: "6px 0 4px", paddingLeft: 12, borderLeft: `3px solid ${K.accent}`, fontFamily: serif, fontSize: 15.5, fontStyle: "italic", lineHeight: 1.55, color: K.text }}>{i.text}</span>
                    ) : (
                      <span style={{ display: "block", marginTop: 3, fontFamily: serif, fontSize: 17, fontWeight: 700, color: K.text }}>{i.title}</span>
                    )}
                    <span style={{ display: "block", fontSize: 12.5, color: K.textMute, marginTop: 3 }}>
                      {i.type === "fragment" ? `En «${i.title}» · ` : ""}{i.context}
                    </span>
                  </span>
                </button>
                <ActionMenu actions={actions} label="Acciones del guardado" size={34} />
              </li>
            );
          })}
        </ul>
      )}
    </ScreenScroll>
  );
}
