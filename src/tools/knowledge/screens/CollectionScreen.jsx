/**
 * CollectionScreen.jsx — inside a collection: cover, summary and its
 * chapters with their documents. Chapters/documents can be created (in
 * memory, via useKnowledgeData) so an empty collection is actually usable.
 */
import { useState } from "react";
import { BookOpen, Plus, Bookmark, BookmarkCheck, FileText, Check, FilePlus2, PlayCircle, Pencil } from "lucide-react";
import { ScreenScroll, BackButton, ProgressBar, EmptyState, PrimaryAction, GhostAction, SectionTitle } from "../components/common.jsx";
import CollectionCover from "../components/CollectionCover.jsx";
import ActionMenu from "../components/ActionMenu.jsx";
import NameDialog from "../components/NameDialog.jsx";
import { K, serif } from "../theme.js";
import { formatRelative, pct, plural, readMinutes } from "../utils.js";

function DocRow({ doc, data, onOpen }) {
  const value = data.getProgress(doc.id);
  const saved = data.isSaved("document", doc.id);
  const actions = [
    { id: "open", label: "Abrir documento", icon: BookOpen, onSelect: onOpen },
    { id: "save", label: saved ? "Quitar de guardados" : "Guardar documento", icon: saved ? BookmarkCheck : Bookmark, onSelect: () => data.toggleSaved({ type: "document", refId: doc.id }) },
  ];
  return (
    <div className="kn-row" style={{ display: "flex", alignItems: "center", gap: 6, borderRadius: 12, padding: "2px 4px 2px 0" }}>
      <button type="button" onClick={onOpen}
        style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 14, padding: "12px 10px", border: "none", background: "none", textAlign: "left", cursor: "pointer" }}>
        <span style={{ width: 34, height: 34, borderRadius: 10, background: value >= 1 ? K.green : K.sunken, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {value >= 1 ? <Check size={17} color="#fff" strokeWidth={2.6} /> : <FileText size={17} color={K.textSoft} />}
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontFamily: serif, fontSize: 16.5, fontWeight: 600, color: K.text }}>{doc.title}</span>
          <span style={{ display: "block", fontSize: 12.5, color: K.textMute, marginTop: 2 }}>
            {readMinutes(doc.blocks)} min · {formatRelative(doc.updatedAt)}
            {value > 0 && value < 1 ? ` · ${pct(value)} % leído` : ""}
          </span>
        </span>
      </button>
      {saved && <BookmarkCheck size={16} color={K.accent} aria-label="Guardado" />}
      <ActionMenu actions={actions} label={`Acciones de ${doc.title}`} size={32} />
    </div>
  );
}

export default function CollectionScreen({ data, collectionId, isDesktop, backLabel, onBack, onOpenDocument, onEditCollection }) {
  const collection = data.getCollection(collectionId);
  const [dialog, setDialog] = useState(null); // { kind: 'chapter' } | { kind: 'document', chapterId }
  if (!collection) return <ScreenScroll isDesktop={isDesktop}><EmptyState title="Colección no encontrada" action={{ label: "Volver", onClick: onBack }} /></ScreenScroll>;

  const chapters = data.getChapters(collection.id);
  const prog = data.getCollectionProgress(collection.id);
  const resume = data.getResumeDocument(collection.id);
  const started = prog.value > 0;

  const confirmDialog = (name) => {
    if (dialog?.kind === "chapter") data.createChapter(collection.id, name);
    if (dialog?.kind === "document") {
      const d = data.createDocument(dialog.chapterId, name);
      if (d) onOpenDocument(d.id, { edit: true });
    }
    setDialog(null);
  };

  const headerActions = [
    resume && { id: "resume", label: started ? "Continuar leyendo" : "Empezar a leer", icon: PlayCircle, onSelect: () => onOpenDocument(resume.id) },
    { id: "edit", label: "Editar colección", icon: Pencil, onSelect: () => onEditCollection(collection.id) },
    { id: "chapter", label: "Nuevo capítulo", icon: FilePlus2, onSelect: () => setDialog({ kind: "chapter" }) },
  ].filter(Boolean);

  return (
    <ScreenScroll isDesktop={isDesktop} maxWidth={980}>
      <BackButton label={backLabel} onClick={onBack} />

      <header style={{ display: "flex", gap: isDesktop ? 36 : 16, alignItems: isDesktop ? "flex-end" : "flex-start", margin: isDesktop ? "22px 0 38px" : "16px 0 26px" }}>
        <CollectionCover collection={collection} width={isDesktop ? 190 : 108} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: K.accent }}>{collection.category}</span>
          <h1 style={{ margin: "6px 0 6px", fontFamily: serif, fontSize: isDesktop ? 38 : 24, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{collection.title}</h1>
          {collection.subtitle && <div style={{ margin: "0 0 8px", fontFamily: serif, fontSize: isDesktop ? 18 : 15, fontStyle: "italic", color: K.textSoft }}>{collection.subtitle}</div>}
          {collection.description && <p style={{ margin: "0 0 12px", fontFamily: serif, fontSize: isDesktop ? 16.5 : 14, lineHeight: 1.6, color: K.textSoft, maxWidth: 560 }}>{collection.description}</p>}
          <div style={{ fontSize: 13, color: K.textMute, marginBottom: 12 }}>
            {plural(chapters.length, "capítulo", "capítulos")} · {plural(prog.total, "documento", "documentos")}
            {prog.total > 0 && ` · ${prog.done}/${prog.total} leídos`}
          </div>
          {prog.total > 0 && <div style={{ maxWidth: 320, marginBottom: 16 }}><ProgressBar value={prog.value} height={4} /></div>}
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {resume && <PrimaryAction icon={PlayCircle} onClick={() => onOpenDocument(resume.id)}>{started ? "Continuar leyendo" : "Empezar a leer"}</PrimaryAction>}
            {isDesktop && <GhostAction icon={Plus} onClick={() => setDialog({ kind: "chapter" })}>Nuevo capítulo</GhostAction>}
            <GhostAction icon={Pencil} onClick={() => onEditCollection(collection.id)}>{isDesktop ? "Editar colección" : "Editar"}</GhostAction>
            <ActionMenu actions={headerActions} label="Acciones de la colección" size={42} bordered />
          </div>
        </div>
      </header>

      {chapters.length === 0 ? (
        <EmptyState icon={BookOpen} title="Esta colección aún no tiene capítulos"
          text="Crea el primer capítulo para empezar a organizar tus documentos."
          action={{ label: "Crear primer capítulo", onClick: () => setDialog({ kind: "chapter" }) }} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: isDesktop ? 34 : 26 }}>
          {chapters.map((ch, i) => {
            const docs = data.getChapterDocuments(ch.id);
            const savedCh = data.isSaved("chapter", ch.id);
            return (
              <section key={ch.id} aria-label={ch.title}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, paddingBottom: 8, borderBottom: `1px solid ${K.border}` }}>
                  <span style={{ fontFamily: serif, fontSize: 14, fontWeight: 600, fontStyle: "italic", color: K.accent }}>Cap. {i + 1}</span>
                  <SectionTitle>{ch.title}</SectionTitle>
                  <span style={{ flex: 1 }} />
                  <button type="button" onClick={() => data.toggleSaved({ type: "chapter", refId: ch.id })} className="kn-hover"
                    aria-label={savedCh ? "Quitar capítulo de guardados" : "Guardar capítulo"} aria-pressed={savedCh}
                    style={{ width: 34, height: 34, borderRadius: 17, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: savedCh ? K.accent : K.textMute, marginTop: -14 }}>
                    {savedCh ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                  </button>
                </div>
                {docs.length ? (
                  <div style={{ marginTop: 6 }}>
                    {docs.map(d => <DocRow key={d.id} doc={d} data={data} onOpen={() => onOpenDocument(d.id)} />)}
                  </div>
                ) : (
                  <p style={{ margin: "14px 0 0", fontSize: 14, color: K.textMute }}>Este capítulo todavía no tiene documentos.</p>
                )}
                <button type="button" onClick={() => setDialog({ kind: "document", chapterId: ch.id })} className="kn-hover"
                  style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 7, height: 38, padding: "0 12px", borderRadius: 10, border: "none", background: "transparent", color: K.textSoft, fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>
                  <Plus size={15} /> Nuevo documento
                </button>
              </section>
            );
          })}
        </div>
      )}

      <NameDialog
        open={!!dialog} isDesktop={isDesktop} onClose={() => setDialog(null)} onConfirm={confirmDialog}
        title={dialog?.kind === "document" ? "Nuevo documento" : "Nuevo capítulo"}
        label={dialog?.kind === "document" ? "Título del documento" : "Título del capítulo"}
        placeholder={dialog?.kind === "document" ? "Ej. Introducción" : "Ej. Primeros pasos"}
        confirmLabel={dialog?.kind === "document" ? "Crear y editar" : "Crear capítulo"} />
    </ScreenScroll>
  );
}
