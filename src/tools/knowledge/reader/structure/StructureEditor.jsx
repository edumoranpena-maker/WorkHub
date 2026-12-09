/**
 * StructureEditor.jsx — field-based editor for graph structures.
 *
 * The structure is shown as an indented outline (one flat list, so depth is
 * unlimited without nesting containers). Each node is edited in place:
 * type, title, optional details (description + action/response), and quick
 * "+ Condición / + Acción / + Resultado" buttons to keep developing each path.
 * A branch that points to an already-shown node renders as a link row.
 * The ⋯ menu has the structural operations (duplicate, reorder, change the
 * parent, connect to an existing node, delete). No modals: pickers open inline.
 */
import { useState, useMemo, useEffect, useRef } from "react";
import { Plus, ChevronDown, Copy, ArrowUp, ArrowDown, Trash2, Link2, Move, CornerDownRight, Unlink } from "lucide-react";
import ActionMenu from "../../components/ActionMenu.jsx";
import AutoText from "../AutoText.jsx";
import { K, serif, sans } from "../../theme.js";
import { NODE_TYPES, TYPE_ORDER, labelsFor, KINDS } from "./structureTypes.js";
import * as M from "./structureModel.js";

const MAX_INDENT = 6;
const indentOf = (depth) => Math.min(depth, MAX_INDENT) * 14;

const inputBase = { boxSizing: "border-box", border: `1px solid ${K.border}`, borderRadius: 8, background: K.surface, outline: "none", fontFamily: sans, color: K.text };

function Chip({ type, label, onClick }) {
  const t = NODE_TYPES[type];
  return (
    <button type="button" onClick={onClick} aria-label={`Añadir ${label.toLowerCase()}`}
      style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 30, padding: "0 10px", borderRadius: 15, border: `1px dashed ${t.color}`, background: "transparent", color: t.type === "start" ? K.text : t.color, fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>
      <Plus size={13} strokeWidth={2.6} />{label}
    </button>
  );
}

function PickerRow({ title, options, onPick, onCancel }) {
  return (
    <div role="group" aria-label={title} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: 8, padding: 8, borderRadius: 10, background: K.sunken }}>
      <span style={{ fontSize: 12.5, fontWeight: 700, color: K.textSoft }}>{title}</span>
      <select autoFocus defaultValue="" onChange={(e) => e.target.value && onPick(e.target.value)} aria-label={title}
        style={{ ...inputBase, flex: 1, minWidth: 140, height: 34, padding: "0 8px", fontSize: 13 }}>
        <option value="" disabled>Elige un nodo…</option>
        {options.map(o => <option key={o.id} value={o.id}>{o.title || "(sin título)"}</option>)}
      </select>
      <button type="button" onClick={onCancel} style={{ height: 34, padding: "0 12px", borderRadius: 8, border: "none", background: "transparent", color: K.textSoft, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Cancelar</button>
    </div>
  );
}

function EdgeLabelInput({ edge, placeholder, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "0 0 5px" }}>
      <CornerDownRight size={14} color={K.textMute} style={{ flexShrink: 0 }} />
      <input value={edge.label} onChange={(e) => onChange(edge.id, { label: e.target.value })} placeholder={placeholder} aria-label="Etiqueta de la rama"
        style={{ ...inputBase, flex: 1, minWidth: 0, height: 30, padding: "0 9px", fontSize: 12.5, fontWeight: 700, color: K.textSoft, background: K.bg }} />
    </div>
  );
}

export default function StructureEditor({ block, onChange, selectedNodeId, onSelectNode }) {
  const s = block;
  const kind = block.kind;
  const labels = labelsFor(kind);
  const showEdgeLabels = KINDS[kind]?.edgeLabels;
  const edgePlaceholder = KINDS[kind]?.edgePlaceholder ?? "";
  const outline = useMemo(() => M.buildOutline(s), [s.nodes, s.edges]); // eslint-disable-line react-hooks/exhaustive-deps
  const root = M.rootId(s);

  const [focusId, setFocusId] = useState(null);
  const [expanded, setExpanded] = useState(() => new Set());
  const [picker, setPicker] = useState(null); // { nodeId, mode: 'move'|'link', edgeId? }
  const wrapRef = useRef(null);

  const commit = (patch) => { if (patch) onChange(patch); };
  const addTypes = kind === "hierarchy" ? ["condition", "action"] : ["condition", "action", "result"];

  const add = (parentId, type) => {
    const r = M.addChild(s, parentId, type, M.defaultEdgeLabel(s, kind, parentId));
    commit(r.patch);
    setFocusId(r.nodeId);
    onSelectNode?.(r.nodeId);
  };
  const toggle = (id) => setExpanded(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  useEffect(() => {
    if (!selectedNodeId) return;
    // Selection made inside the editor itself needs no scrolling (and a scroll would close open menus).
    if (wrapRef.current?.contains(document.activeElement)) return;
    wrapRef.current?.querySelector(`[data-row="${selectedNodeId}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selectedNodeId]);

  const levels = outline.reduce((m, r) => Math.max(m, r.depth), 0) + 1;

  return (
    <div ref={wrapRef} data-structure-editor style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: K.textMute }}>Campos de la estructura</span>
        <span style={{ fontSize: 12, color: K.textMute }}>{s.nodes.length} nodos · {levels} {levels === 1 ? "nivel" : "niveles"}</span>
      </div>

      {outline.map((row) => {
        if (row.kind === "link") {
          return (
            <div key={`l-${row.edge.id}`} data-link-row style={{ marginLeft: indentOf(row.depth), paddingLeft: 12, borderLeft: `2px solid ${K.border}` }}>
              {showEdgeLabels && <EdgeLabelInput edge={row.edge} placeholder={edgePlaceholder} onChange={(id, f) => commit(M.updateEdge(s, id, f))} />}
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 10, border: `1.5px dashed ${K.accent}`, background: K.accentSoft }}>
                <Link2 size={15} color={K.accent} style={{ flexShrink: 0 }} />
                <button type="button" onClick={() => onSelectNode?.(row.target.id)} title="Ir al nodo"
                  style={{ flex: 1, minWidth: 0, textAlign: "left", border: "none", background: "none", cursor: "pointer", fontFamily: serif, fontSize: 14.5, fontWeight: 700, color: K.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  Conecta con «{row.target.title || "sin título"}»
                </button>
                <button type="button" onClick={() => commit(M.removeEdge(s, row.edge.id))} aria-label="Quitar conexión"
                  style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 30, padding: "0 10px", borderRadius: 8, border: "none", background: "transparent", color: K.textSoft, fontSize: 12.5, fontWeight: 600, cursor: "pointer", flexShrink: 0 }}>
                  <Unlink size={14} /> Quitar
                </button>
              </div>
            </div>
          );
        }

        const { node, depth, parentId, edge, index, count } = row;
        const t = NODE_TYPES[node.type] ?? NODE_TYPES.action;
        const isRoot = node.id === root;
        const open = expanded.has(node.id);
        const hasKids = M.outEdges(s, node.id).length > 0;
        const terminal = node.type === "result";
        const isSel = node.id === selectedNodeId;
        const targets = M.validLinkTargets(s, node.id);
        const parents = parentId ? M.validParents(s, node.id, parentId) : [];

        const actions = [
          parentId && { id: "dup", label: "Duplicar (con sus ramas)", icon: Copy, onSelect: () => { const r = M.duplicateNode(s, node.id, edge.id); if (r) { commit(r.patch); setFocusId(r.nodeId); onSelectNode?.(r.nodeId); } } },
          parentId && index > 0 && { id: "up", label: "Subir (antes)", icon: ArrowUp, onSelect: () => commit(M.moveSibling(s, edge.id, -1)) },
          parentId && index < count - 1 && { id: "down", label: "Bajar (después)", icon: ArrowDown, onSelect: () => commit(M.moveSibling(s, edge.id, 1)) },
          parents.length > 0 && { id: "move", label: "Mover bajo otro nodo…", icon: Move, onSelect: () => setPicker({ nodeId: node.id, mode: "move", edgeId: edge.id }) },
          !terminal && targets.length > 0 && { id: "link", label: "Conectar con un nodo existente…", icon: Link2, onSelect: () => setPicker({ nodeId: node.id, mode: "link" }) },
          !isRoot && { id: "del", label: hasKids ? "Eliminar nodo y sus ramas" : "Eliminar nodo", icon: Trash2, danger: true, onSelect: () => { commit(M.removeNode(s, node.id)); if (selectedNodeId === node.id) onSelectNode?.(null); } },
        ].filter(Boolean);

        return (
          <div key={node.id} data-row={node.id} style={{ marginLeft: indentOf(depth), paddingLeft: depth ? 12 : 0, borderLeft: depth ? `2px solid ${K.border}` : "none" }}>
            {edge && showEdgeLabels && <EdgeLabelInput edge={edge} placeholder={edgePlaceholder} onChange={(id, f) => commit(M.updateEdge(s, id, f))} />}
            <div
              onClick={() => onSelectNode?.(node.id)}
              style={{ padding: 8, borderRadius: 12, background: t.soft, borderStyle: "solid", borderWidth: "1.5px 1.5px 1.5px 4px", borderColor: `${isSel ? K.accent : "transparent"} ${isSel ? K.accent : "transparent"} ${isSel ? K.accent : "transparent"} ${t.color}`, boxShadow: isSel ? `0 0 0 3px ${K.accent}22` : "none" }}>
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                <select value={node.type} disabled={isRoot} aria-label="Tipo de nodo" onChange={(e) => commit(M.updateNode(s, node.id, { type: e.target.value }))}
                  style={{ ...inputBase, flexShrink: 0, height: 34, padding: "0 4px", fontSize: 12, fontWeight: 700, color: t.color, width: 98 }}>
                  {TYPE_ORDER.filter(ty => !isRoot ? ty !== "start" : ty === "start").map(ty => <option key={ty} value={ty}>{labels[ty]}</option>)}
                </select>
                <TitleInput node={node} focus={focusId === node.id} onFocused={() => setFocusId(null)}
                  placeholder={node.type === "condition" ? "Condición o pregunta" : node.type === "result" ? "Resultado" : node.type === "action" ? "Acción" : "Título"}
                  onChange={(title) => commit(M.updateNode(s, node.id, { title }))} onSelect={() => onSelectNode?.(node.id)} />
                <button type="button" onClick={() => toggle(node.id)} aria-expanded={open} aria-label={open ? "Ocultar detalles" : "Mostrar detalles"} title="Descripción y acción"
                  style={{ width: 34, height: 34, borderRadius: 8, border: "none", background: open ? K.surface : "transparent", color: K.textSoft, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
                  <ChevronDown size={17} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
                </button>
                <ActionMenu actions={actions} label={`Acciones del nodo ${node.title || ""}`.trim()} size={34} />
              </div>

              {!open && (node.action || node.description) && (
                <div style={{ margin: "4px 0 0 104px", fontSize: 12.5, color: K.textSoft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {node.action ? `→ ${node.action}` : node.description}
                </div>
              )}
              {open && (
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                  <div style={{ ...inputBase, padding: "7px 10px" }}>
                    <AutoText value={node.description} onChange={(description) => commit(M.updateNode(s, node.id, { description }))} placeholder="Descripción o explicación (opcional)" ariaLabel="Descripción del nodo" style={{ fontSize: 13.5, lineHeight: 1.5 }} />
                  </div>
                  <input value={node.action} onChange={(e) => commit(M.updateNode(s, node.id, { action: e.target.value }))} placeholder="Acción o respuesta" aria-label="Acción o respuesta"
                    style={{ ...inputBase, height: 34, padding: "0 10px", fontSize: 13.5 }} />
                </div>
              )}

              {picker?.nodeId === node.id && picker.mode === "move" && (
                <PickerRow title="Mover bajo:" options={parents} onCancel={() => setPicker(null)}
                  onPick={(id) => { commit(M.reparent(s, picker.edgeId, id)); setPicker(null); }} />
              )}
              {picker?.nodeId === node.id && picker.mode === "link" && (
                <PickerRow title="Conectar con:" options={targets} onCancel={() => setPicker(null)}
                  onPick={(id) => { commit(M.linkNodes(s, node.id, id, M.defaultEdgeLabel(s, kind, node.id))); setPicker(null); }} />
              )}

              {!terminal && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                  {addTypes.map(ty => <Chip key={ty} type={ty} label={labels[ty]} onClick={() => add(node.id, ty)} />)}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TitleInput({ node, focus, onFocused, placeholder, onChange, onSelect }) {
  const ref = useRef(null);
  useEffect(() => { if (focus) { ref.current?.focus(); onFocused(); } }, [focus]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <input ref={ref} value={node.title} onChange={(e) => onChange(e.target.value)} onFocus={onSelect} placeholder={placeholder} aria-label="Título del nodo"
      style={{ ...inputBase, flex: "1 1 150px", minWidth: 0, height: 34, padding: "0 10px", fontSize: 14.5, fontWeight: 700, fontFamily: serif }} />
  );
}
