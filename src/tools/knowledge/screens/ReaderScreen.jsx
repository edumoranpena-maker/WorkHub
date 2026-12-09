/**
 * ReaderScreen.jsx — document reader / editor.
 *
 * Desktop: [index panel] | [header · contextual toolbar · centered document].
 * Mobile : full-screen document, compact header, contextual toolbar + bottom
 *          bar; the index opens as a bottom sheet.
 *
 * Content is a block array (see reader/blockFactory.js); every edit goes
 * through data.updateDocument so the screen holds no copy of the document.
 * Edits live in memory only (no persistence yet) and the UI says so.
 * Images/videos are blocks inside the document — no standalone media library.
 */
import { useState, useRef, useEffect, useCallback } from "react";
import { List, Eye, Pencil, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Check, FileText } from "lucide-react";
import { BackButton, EmptyState } from "../components/common.jsx";
import ActionMenu from "../components/ActionMenu.jsx";
import Dialog from "../components/Dialog.jsx";
import BlockView from "../reader/BlockView.jsx";
import ReaderToolbar from "../reader/ReaderToolbar.jsx";
import TableOfContents from "../reader/TableOfContents.jsx";
import { newBlock, cloneBlock, SAVEABLE_TYPES } from "../reader/blockFactory.js";
import { K, serif } from "../theme.js";
import { blockText, formatRelative, readMinutes } from "../utils.js";

function IconBtn({ icon: Icon, label, onClick, active }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} aria-pressed={active} className="kn-hover"
      style={{ width: 38, height: 38, borderRadius: 19, border: "none", background: active ? K.sunken : "transparent", color: K.textSoft, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
      <Icon size={19} />
    </button>
  );
}

function Segmented({ mode, onChange }) {
  const opt = (id, label, Icon) => {
    const on = mode === id;
    return (
      <button key={id} type="button" onClick={() => onChange(id)} aria-pressed={on}
        style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 32, padding: "0 13px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13.5, fontWeight: 600, background: on ? K.surface : "transparent", color: on ? K.text : K.textSoft, boxShadow: on ? "0 1px 3px rgba(40,30,15,.15)" : "none" }}>
        <Icon size={15} />{label}
      </button>
    );
  };
  return <div role="group" aria-label="Modo" style={{ display: "inline-flex", padding: 3, borderRadius: 11, background: K.sunken }}>{opt("read", "Lectura", Eye)}{opt("edit", "Edición", Pencil)}</div>;
}

function NavCard({ doc, dir, onOpen }) {
  const Icon = dir < 0 ? ChevronLeft : ChevronRight;
  return (
    <button type="button" onClick={onOpen} className="kn-row"
      style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderRadius: 14, border: `1px solid ${K.border}`, background: K.surface, cursor: "pointer", textAlign: dir < 0 ? "left" : "right", flexDirection: dir < 0 ? "row" : "row-reverse" }}>
      <Icon size={18} color={K.textMute} style={{ flexShrink: 0 }} />
      <span style={{ minWidth: 0, flex: 1 }}>
        <span style={{ display: "block", fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: K.textMute }}>{dir < 0 ? "Anterior" : "Siguiente"}</span>
        <span style={{ display: "block", fontFamily: serif, fontSize: 16, fontWeight: 700, color: K.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.title}</span>
      </span>
    </button>
  );
}

export default function ReaderScreen({ data, documentId, focusBlockId, startInEdit, isDesktop, backLabel, onBack, onOpenDocument }) {
  const doc = data.getDocument(documentId);
  const [mode, setMode] = useState(startInEdit ? "edit" : "read");
  const [selectedId, setSelectedId] = useState(null);
  const [tocOpen, setTocOpen] = useState(() => typeof window !== "undefined" && window.innerWidth >= 1100);
  const [tocSheet, setTocSheet] = useState(false);
  const [hintOn, setHintOn] = useState(true); // transient "how to save a fragment" hint
  const scrollRef = useRef(null);
  const dirtyRef = useRef(false);
  const revealRef = useRef(null); // block id to scroll to after the next render

  const docId = doc?.id;
  const { touchRead } = data;
  useEffect(() => { if (docId) touchRead(docId); }, [docId, touchRead]);

  useEffect(() => {
    if (!focusBlockId) return;
    setSelectedId(focusBlockId);
    const t = setTimeout(() => document.getElementById(`kn-block-${focusBlockId}`)?.scrollIntoView({ block: "center" }), 60);
    return () => clearTimeout(t);
  }, [focusBlockId]);

  useEffect(() => {
    if (!revealRef.current) return;
    const id = revealRef.current;
    revealRef.current = null;
    document.getElementById(`kn-block-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });

  useEffect(() => {
    if (!hintOn) return;
    const t = setTimeout(() => setHintOn(false), 10000);
    return () => clearTimeout(t);
  }, [hintOn]);

  const editing = mode === "edit";
  const blocks = doc?.blocks ?? [];

  // Reading progress = how far down the document the reader has seen.
  const current = doc ? data.getProgress(doc.id) : 0;
  const trackProgress = useCallback(() => {
    const el = scrollRef.current;
    if (!el || editing || !doc) return;
    const seen = el.scrollHeight <= 0 ? 1 : (el.scrollTop + el.clientHeight) / el.scrollHeight;
    const v = seen >= 0.98 ? 1 : Math.floor(seen * 20) / 20;
    if (v > current + 0.04) data.setProgress(doc.id, v);
  }, [editing, doc, current, data]);
  useEffect(() => { trackProgress(); }, [documentId, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!doc) {
    return <div style={{ padding: 24 }}><EmptyState title="Documento no encontrado" action={{ label: "Volver", onClick: onBack }} /></div>;
  }

  const col = data.getCollection(doc.collectionId);
  const chapter = data.getChapter(doc.chapterId);
  const siblings = data.getCollectionDocuments(doc.collectionId);
  const at = siblings.findIndex(d => d.id === doc.id);
  const prev = siblings[at - 1];
  const next = siblings[at + 1];
  const docSaved = data.isSaved("document", doc.id);

  const setBlocks = (fn) => { if (editing) dirtyRef.current = true; data.updateDocument(doc.id, d => ({ blocks: fn(d.blocks) })); };
  const patchBlock = (id, patch) => setBlocks(bs => bs.map(b => b.id === id ? { ...b, ...patch } : b));
  const selIndex = blocks.findIndex(b => b.id === selectedId);
  const selected = selIndex >= 0 ? blocks[selIndex] : null;

  const changeMode = (m) => {
    if (m === mode) return;
    if (mode === "edit" && dirtyRef.current) { data.logActivity("edit", "document", doc.id); dirtyRef.current = false; }
    setMode(m);
    setSelectedId(null);
  };
  const insert = (type) => {
    const b = newBlock(type);
    revealRef.current = b.id;
    setBlocks(bs => {
      const i = bs.findIndex(x => x.id === selectedId);
      const pos = i >= 0 ? i + 1 : bs.length;
      return [...bs.slice(0, pos), b, ...bs.slice(pos)];
    });
    setSelectedId(b.id);
  };
  const move = (dir) => {
    if (!selected) return;
    revealRef.current = selected.id;
    setBlocks(bs => {
      const i = bs.findIndex(x => x.id === selected.id), j = i + dir;
      if (j < 0 || j >= bs.length) return bs;
      const copy = [...bs]; [copy[i], copy[j]] = [copy[j], copy[i]]; return copy;
    });
  };
  const duplicate = () => {
    if (!selected) return;
    const c = cloneBlock(selected);
    revealRef.current = c.id;
    setBlocks(bs => { const i = bs.findIndex(x => x.id === selected.id); return [...bs.slice(0, i + 1), c, ...bs.slice(i + 1)]; });
    setSelectedId(c.id);
  };
  const remove = () => {
    if (!selected) return;
    setBlocks(bs => bs.filter(x => x.id !== selected.id));
    setSelectedId(null);
  };
  const fragmentSaved = !!selected && data.isSaved("fragment", selected.id);
  const toggleFragment = () => {
    if (!selected || !SAVEABLE_TYPES.includes(selected.type)) return;
    data.toggleSaved({ type: "fragment", refId: selected.id, documentId: doc.id, text: blockText(selected).slice(0, 280) });
  };
  const jump = (id) => {
    document.getElementById(`kn-block-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTocSheet(false);
  };
  const openDoc = (id) => { setTocSheet(false); onOpenDocument(id); };

  const menuActions = [
    { id: "save", label: docSaved ? "Quitar de guardados" : "Guardar documento", icon: docSaved ? BookmarkCheck : Bookmark, onSelect: () => data.toggleSaved({ type: "document", refId: doc.id }) },
    { id: "mode", label: editing ? "Pasar a lectura" : "Pasar a edición", icon: editing ? Eye : Pencil, onSelect: () => changeMode(editing ? "read" : "edit") },
    { id: "toc", label: isDesktop ? (tocOpen ? "Ocultar índice" : "Mostrar índice") : "Abrir índice", icon: List, onSelect: () => (isDesktop ? setTocOpen(o => !o) : setTocSheet(true)) },
  ];

  const toc = <TableOfContents data={data} collection={col} currentDocId={doc.id} blocks={blocks} onOpenDocument={openDoc} onJump={jump} />;

  const toolbarProps = (floating) => (
    <ReaderToolbar
      floating={floating} mode={mode} isDesktop={isDesktop} selected={selected} fragmentSaved={fragmentSaved}
      canMoveUp={selIndex > 0} canMoveDown={selIndex >= 0 && selIndex < blocks.length - 1}
      onInsert={insert} onMove={move} onDuplicate={duplicate} onDelete={remove}
      onPatchSelected={(p) => selected && patchBlock(selected.id, p)}
      onToggleFragment={toggleFragment} onClearSelection={() => setSelectedId(null)} />
  );
  const toolbar = toolbarProps(false);

  const scroller = (
    <div ref={scrollRef} onScroll={trackProgress} className="kn-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", background: K.bg }}>
      <article
        onClick={(e) => { if (!e.target.closest("[data-block]")) setSelectedId(null); }}
        style={{ maxWidth: 720, margin: "0 auto", padding: isDesktop ? "46px 40px 120px" : "26px 20px 48px" }}>
        <header style={{ marginBottom: isDesktop ? 30 : 22 }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: K.accent }}>{chapter?.title}</div>
          {editing ? (
            <input value={doc.title} onChange={(e) => { dirtyRef.current = true; data.updateDocument(doc.id, { title: e.target.value }); }} aria-label="Título del documento" placeholder="Título del documento"
              style={{ display: "block", width: "100%", boxSizing: "border-box", margin: "8px 0 10px", padding: 0, border: "none", outline: "none", background: "transparent", fontFamily: serif, fontSize: isDesktop ? 40 : 30, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.12 }} />
          ) : (
            <h1 style={{ margin: "8px 0 10px", fontFamily: serif, fontSize: isDesktop ? 40 : 30, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.12 }}>{doc.title}</h1>
          )}
          <div style={{ fontSize: 13, color: K.textMute }}>
            {readMinutes(blocks)} min de lectura · actualizado {formatRelative(doc.updatedAt)}
            {editing && " · los cambios solo se conservan mientras Knowledge está abierto"}
          </div>
        </header>

        {blocks.length === 0 ? (
          <EmptyState compact icon={FileText} title="Documento vacío"
            text={editing ? "Usa «Insertar» en la barra de herramientas para añadir el primer bloque." : "Pasa a edición para empezar a escribir."}
            action={editing ? undefined : { label: "Editar documento", onClick: () => changeMode("edit") }} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: editing ? 6 : 10 }}>
            {blocks.map(b => (
              <BlockView key={b.id} block={b} editing={editing} selected={b.id === selectedId} isDesktop={isDesktop}
                savedFragment={!editing && data.isSaved("fragment", b.id)}
                onSelect={setSelectedId} onChange={(patch) => patchBlock(b.id, patch)} />
            ))}
          </div>
        )}

        {(prev || next) && (
          <nav aria-label="Documentos vecinos" style={{ display: "flex", gap: 12, marginTop: 56, flexDirection: isDesktop ? "row" : "column" }}>
            {prev ? <NavCard doc={prev} dir={-1} onOpen={() => onOpenDocument(prev.id)} /> : isDesktop && <span style={{ flex: 1 }} />}
            {next ? <NavCard doc={next} dir={1} onOpen={() => onOpenDocument(next.id)} /> : isDesktop && <span style={{ flex: 1 }} />}
          </nav>
        )}
      </article>
    </div>
  );

  // Floating layer: the save-fragment toolbar (reading) and a hint that fades
  // after 10 s. Neither takes layout space away from the document.
  const hint = !editing && hintOn && !selected && (
    <div style={{ position: "absolute", top: 12, left: 0, right: 0, display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 6, padding: "0 16px" }}>
      <div role="status" className="kn-enter"
        style={{ padding: "8px 14px", borderRadius: 20, background: "rgba(32,27,20,.88)", color: "#fff8f2", fontSize: 13, fontWeight: 500, textAlign: "center", boxShadow: "0 6px 20px -6px rgba(0,0,0,.4)" }}>
        {isDesktop ? "Selecciona un párrafo para guardarlo como fragmento." : "Toca un párrafo para guardarlo como fragmento."}
      </div>
    </div>
  );
  const article = (
    <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      {scroller}
      {hint}
      {!editing && toolbarProps(true)}
    </div>
  );

  if (isDesktop) {
    return (
      <div style={{ flex: 1, display: "flex", minHeight: 0, minWidth: 0 }}>
        {tocOpen && (
          <aside className="kn-scroll" style={{ width: 288, flexShrink: 0, overflowY: "auto", background: K.surface, borderRight: `1px solid ${K.border}` }}>{toc}</aside>
        )}
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, height: 56, padding: "0 16px 0 12px", background: K.surface, borderBottom: `1px solid ${K.border}`, flexShrink: 0 }}>
            <BackButton label={backLabel} onClick={onBack} />
            <IconBtn icon={List} label={tocOpen ? "Ocultar índice" : "Mostrar índice"} active={tocOpen} onClick={() => setTocOpen(o => !o)} />
            <span style={{ flex: 1, minWidth: 0, fontSize: 13, color: K.textMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {col?.title}{chapter ? ` › ${chapter.title}` : ""}
            </span>
            <Segmented mode={mode} onChange={changeMode} />
            <IconBtn icon={docSaved ? BookmarkCheck : Bookmark} label={docSaved ? "Quitar de guardados" : "Guardar documento"} active={docSaved} onClick={() => data.toggleSaved({ type: "document", refId: doc.id })} />
            <ActionMenu actions={menuActions} label="Acciones del documento" size={38} />
          </div>
          {editing && toolbar}
          {article}
        </div>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 2, height: 52, padding: "0 6px", background: K.surface, borderBottom: `1px solid ${K.border}`, flexShrink: 0 }}>
        <IconBtn icon={ChevronLeft} label={`Volver a ${backLabel}`} onClick={onBack} />
        <span style={{ flex: 1, minWidth: 0, textAlign: "center", fontFamily: serif, fontSize: 15, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.title}</span>
        <IconBtn icon={docSaved ? BookmarkCheck : Bookmark} label={docSaved ? "Quitar de guardados" : "Guardar documento"} active={docSaved} onClick={() => data.toggleSaved({ type: "document", refId: doc.id })} />
        <ActionMenu actions={menuActions} label="Acciones del documento" size={38} />
      </div>
      {article}
      {editing && toolbar}
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px max(8px, env(safe-area-inset-bottom))", background: K.surface, borderTop: `1px solid ${K.border}`, flexShrink: 0 }}>
        <button type="button" onClick={() => setTocSheet(true)} style={mobileBtn(false)}><List size={17} /> Índice</button>
        {!editing && (
          <>
            <button type="button" disabled={!prev} onClick={() => prev && onOpenDocument(prev.id)} aria-label="Documento anterior" style={{ ...mobileBtn(false), flex: "0 0 48px", opacity: prev ? 1 : 0.35 }}><ChevronLeft size={18} /></button>
            <button type="button" disabled={!next} onClick={() => next && onOpenDocument(next.id)} aria-label="Documento siguiente" style={{ ...mobileBtn(false), flex: "0 0 48px", opacity: next ? 1 : 0.35 }}><ChevronRight size={18} /></button>
          </>
        )}
        <span style={{ flex: 1 }} />
        {editing
          ? <button type="button" onClick={() => changeMode("read")} style={mobileBtn(true)}><Check size={17} /> Listo</button>
          : <button type="button" onClick={() => changeMode("edit")} style={mobileBtn(true)}><Pencil size={16} /> Editar</button>}
      </div>
      <Dialog open={tocSheet} onClose={() => setTocSheet(false)} title="Índice" isDesktop={false}>
        <div style={{ margin: "0 -20px" }}>{toc}</div>
      </Dialog>
    </div>
  );
}

const mobileBtn = (primary) => ({
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, height: 42, padding: "0 14px", borderRadius: 11, cursor: "pointer",
  fontSize: 14, fontWeight: 700, border: primary ? "none" : `1px solid ${K.border}`, background: primary ? K.accent : "transparent", color: primary ? K.accentInk : K.text,
});
