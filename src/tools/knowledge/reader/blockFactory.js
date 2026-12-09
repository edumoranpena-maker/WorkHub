/**
 * blockFactory.js — the document block model.
 *
 * Documents are ordered arrays of blocks: { id, type, ...payload }.
 * Supported now: paragraph, heading, callout, example, checklist, image,
 * video, table. Adding a block type = one entry in BLOCK_TYPES + a case in
 * newBlock() + a renderer in BlockView.jsx.
 *
 * image/video blocks belong to the document that contains them
 * (`media: null` = no file yet). There is no standalone media gallery.
 */
import { Type, Heading2, Image as ImageIcon, Video, Table, Lightbulb, Sparkles, ListChecks, Network } from "lucide-react";
import { uid } from "../utils.js";

export const BLOCK_TYPES = [
  { type: "paragraph", label: "Texto", icon: Type },
  { type: "heading", label: "Título", icon: Heading2 },
  { type: "image", label: "Imagen", icon: ImageIcon },
  { type: "video", label: "Video", icon: Video },
  { type: "table", label: "Tabla", icon: Table },
  { type: "callout", label: "Callout", icon: Lightbulb },
  { type: "example", label: "Ejemplo", icon: Sparkles },
  { type: "checklist", label: "Checklist", icon: ListChecks },
  { type: "structure", label: "Estructura", icon: Network },
];

// Block types whose text can be saved as a "fragmento" in read mode.
export const SAVEABLE_TYPES = ["paragraph", "heading", "callout", "example"];

export function newBlock(type) {
  const id = uid("b");
  switch (type) {
    case "heading": return { id, type, level: 2, text: "" };
    case "callout": return { id, type, tone: "info", title: "", text: "" };
    case "example": return { id, type, title: "", text: "" };
    case "checklist": return { id, type, items: [{ id: uid("i"), text: "", done: false }] };
    case "image":
    case "video": return { id, type, media: null, caption: "" };
    // Structure: `kind` is chosen right after insertion (see StructureBlock chooser)
    case "structure": return { id, type, kind: null, title: "", orientation: null, nodes: [], edges: [] };
    case "table": return { id, type, columns: ["Columna 1", "Columna 2"], rows: [["", ""], ["", ""]] };
    default: return { id, type: "paragraph", text: "" };
  }
}

export function cloneBlock(b) {
  const copy = { ...b, id: uid("b") };
  if (b.items) copy.items = b.items.map(i => ({ ...i, id: uid("i") }));
  if (b.rows) copy.rows = b.rows.map(r => [...r]);
  if (b.columns) copy.columns = [...b.columns];
  // structure blocks: ids are scoped to the block, so a plain deep copy is enough
  if (b.nodes) copy.nodes = b.nodes.map(n => ({ ...n }));
  if (b.edges) copy.edges = b.edges.map(e => ({ ...e }));
  if (b.matrixCols) copy.matrixCols = b.matrixCols.map(c => ({ ...c }));
  if (b.matrixRows) copy.matrixRows = b.matrixRows.map(r => ({ ...r, cells: { ...r.cells } }));
  return copy;
}
