/**
 * CollectionCard.jsx — a collection as a book on a shelf (cover + title +
 * meta + action menu). Also exports collectionActions(): the menu contents
 * for a collection, shared by Home and Library so both stay identical.
 *
 * The card itself has no transform (the lift is on the cover only), so the
 * fixed-position ActionMenu inside it is never trapped by a transformed
 * ancestor.
 */
import { BookOpen, PlayCircle, Pencil } from "lucide-react";
import CollectionCover from "./CollectionCover.jsx";
import ActionMenu from "./ActionMenu.jsx";
import { ProgressBar } from "./common.jsx";
import { K, serif } from "../theme.js";
import { plural } from "../utils.js";

export function collectionActions(collection, data, { onOpenCollection, onOpenDocument, onEditCollection }) {
  const resume = data.getResumeDocument(collection.id);
  const hasProgress = data.getCollectionDocuments(collection.id).some(d => data.getProgress(d.id) > 0);
  return [
    { id: "open", label: "Abrir colección", icon: BookOpen, onSelect: () => onOpenCollection(collection.id) },
    resume && { id: "continue", label: hasProgress ? "Continuar leyendo" : "Empezar a leer", icon: PlayCircle, onSelect: () => onOpenDocument(resume.id) },
    onEditCollection && { id: "edit", label: "Editar colección", icon: Pencil, onSelect: () => onEditCollection(collection.id) },
  ].filter(Boolean);
}

export default function CollectionCard({ collection, data, onOpen, actions, coverWidth = "100%", compact }) {
  const chapterCount = data.getChapters(collection.id).length;
  const prog = data.getCollectionProgress(collection.id);
  return (
    <div className="kn-card" style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0, width: coverWidth === "100%" ? "100%" : coverWidth, flexShrink: 0 }}>
      <button type="button" onClick={onOpen} aria-label={`Abrir ${collection.title}`}
        style={{ padding: 0, border: "none", background: "none", cursor: "pointer", display: "block", width: "100%" }}>
        <CollectionCover collection={collection} />
      </button>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 4, minWidth: 0 }}>
        <button type="button" onClick={onOpen}
          style={{ flex: 1, minWidth: 0, textAlign: "left", padding: 0, border: "none", background: "none", cursor: "pointer" }}>
          <div style={{ fontFamily: serif, fontSize: compact ? 15 : 16.5, fontWeight: 700, lineHeight: 1.25, color: K.text, letterSpacing: "-0.01em" }}>{collection.title}</div>
          <div style={{ marginTop: 3, fontSize: 12.5, color: K.textMute }}>
            {chapterCount ? plural(chapterCount, "capítulo", "capítulos") : "Sin capítulos"}
          </div>
        </button>
        {actions && <ActionMenu actions={actions} label={`Acciones de ${collection.title}`} size={30} />}
      </div>
      {prog.total > 0 && prog.value > 0 && <ProgressBar value={prog.value} />}
    </div>
  );
}
