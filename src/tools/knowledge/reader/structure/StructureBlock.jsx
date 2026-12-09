/**
 * StructureBlock.jsx — the "Estructura" block renderer (same contract as
 * every other renderer in BlockView: controlled `block` + `onChange(patch)`).
 *
 *   no kind yet  → chooser with the four structure types
 *   matrix       → MatrixBlock (editable table)
 *   graph kinds  → live diagram (StructureViewer) + field editor
 *                  (StructureEditor, shown while the block is selected)
 * It is a block inside the document, not a separate document.
 */
import { useState } from "react";
import { K, serif, sans } from "../../theme.js";
import AutoText from "../AutoText.jsx";
import StructureViewer from "./StructureViewer.jsx";
import StructureEditor from "./StructureEditor.jsx";
import MatrixBlock from "./MatrixBlock.jsx";
import { KINDS, KIND_ORDER, NODE_TYPES, labelsFor } from "./structureTypes.js";
import { newStructure } from "./structureModel.js";

function Chooser({ onPick }) {
  return (
    <div data-structure-chooser>
      <div style={{ fontFamily: serif, fontSize: 18, fontWeight: 700, marginBottom: 4 }}>¿Qué tipo de estructura quieres crear?</div>
      <div style={{ fontFamily: sans, fontSize: 13.5, color: K.textSoft, marginBottom: 12 }}>Podrás editar todo después.</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
        {KIND_ORDER.map(k => {
          const info = KINDS[k];
          const Icon = info.icon;
          return (
            <button key={k} type="button" onClick={(e) => { e.stopPropagation(); onPick(k); }} className="kn-row" data-kind={k}
              style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, padding: 14, textAlign: "left", borderRadius: 14, border: `1px solid ${K.border}`, background: K.surface, cursor: "pointer" }}>
              <span style={{ width: 38, height: 38, borderRadius: 11, background: K.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={19} color={K.accent} />
              </span>
              <span style={{ fontFamily: serif, fontSize: 16.5, fontWeight: 700, color: K.text }}>{info.label}</span>
              <span style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.45, color: K.textSoft }}>{info.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function NodeDetail({ node, labels, onClose }) {
  const t = NODE_TYPES[node.type] ?? NODE_TYPES.action;
  return (
    <div data-node-detail style={{ marginTop: 10, padding: "12px 14px", borderRadius: 12, background: t.soft, borderLeft: `4px solid ${t.color}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <span style={{ fontFamily: sans, fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: t.color }}>{labels[node.type]}</span>
        <button type="button" onClick={onClose} style={{ border: "none", background: "none", color: K.textMute, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}>Cerrar</button>
      </div>
      <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 700, margin: "3px 0" }}>{node.title || "Sin título"}</div>
      {node.description && <p style={{ margin: "4px 0 0", fontFamily: serif, fontSize: 15.5, lineHeight: 1.6, color: K.text }}>{node.description}</p>}
      {node.action && <p style={{ margin: "6px 0 0", fontFamily: sans, fontSize: 14, color: K.textSoft }}><strong>Acción / respuesta:</strong> {node.action}</p>}
      {!node.description && !node.action && <p style={{ margin: "4px 0 0", fontFamily: sans, fontSize: 13, color: K.textMute }}>Este nodo no tiene descripción ni acción.</p>}
    </div>
  );
}

export default function StructureBlock({ block, editing, selected, isDesktop, onChange }) {
  const [selNode, setSelNode] = useState(null);
  const [localOri, setLocalOri] = useState(null);
  const kind = block.kind;

  if (!kind) {
    if (!editing) return <div style={{ fontFamily: sans, fontSize: 14, color: K.textMute, padding: "8px 0" }}>Estructura sin configurar.</div>;
    return <Chooser onPick={(k) => onChange(newStructure(k))} />;
  }

  const info = KINDS[kind];
  const Icon = info.icon;
  const header = (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 10 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: sans, fontSize: 11.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: K.accent }}>
        <Icon size={14} />{info.label}
      </span>
      {editing
        ? <AutoText value={block.title ?? ""} onChange={(title) => onChange({ title })} placeholder="Título de la estructura (opcional)" ariaLabel="Título de la estructura" style={{ fontFamily: serif, fontSize: 19, fontWeight: 700 }} />
        : block.title && <div style={{ fontFamily: serif, fontSize: 19, fontWeight: 700 }}>{block.title}</div>}
    </div>
  );

  if (kind === "matrix") return <div data-structure="matrix">{header}<MatrixBlock block={block} editing={editing} onChange={onChange} /></div>;

  const orientation = localOri ?? block.orientation ?? info.orientation;
  const setOrientation = (o) => { if (editing) { setLocalOri(null); onChange({ orientation: o }); } else setLocalOri(o); };
  const node = selNode ? block.nodes.find(n => n.id === selNode) : null;
  const labels = labelsFor(kind);

  return (
    <div data-structure={kind}>
      {header}
      <StructureViewer structure={block} orientation={orientation} onOrientation={setOrientation} selectedId={selNode} onSelect={setSelNode} title={block.title} isDesktop={isDesktop} />
      {!editing && node && <NodeDetail node={node} labels={labels} onClose={() => setSelNode(null)} />}
      {editing && selected && (
        <div style={{ marginTop: 14 }}>
          <StructureEditor block={block} onChange={onChange} selectedNodeId={selNode} onSelectNode={setSelNode} />
        </div>
      )}
      {editing && !selected && (
        <div style={{ marginTop: 8, fontFamily: sans, fontSize: 13, color: K.textMute }}>Toca la estructura para editar sus campos.</div>
      )}
    </div>
  );
}
