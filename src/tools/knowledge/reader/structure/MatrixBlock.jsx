/**
 * MatrixBlock.jsx — "Matriz de condiciones": several conditions (columns)
 * related to an action and a result (rows). The table IS the visual, so
 * editing and viewing share it: in editing mode every cell is a field and the
 * table updates as you type; in reading mode it is the styled read-only table.
 * Condition columns / Acción / Resultado use the same colors as graph nodes.
 */
import { Plus, X, Copy, ArrowUp, ArrowDown, Trash2 } from "lucide-react";
import ActionMenu from "../../components/ActionMenu.jsx";
import AutoText from "../AutoText.jsx";
import { K, serif, sans } from "../../theme.js";
import { NODE_TYPES } from "./structureTypes.js";
import { uid } from "../../utils.js";

const COND = NODE_TYPES.condition, ACT = NODE_TYPES.action, RES = NODE_TYPES.result;
const MIN_COL = 150;

const th = (t) => ({ padding: "9px 12px", textAlign: "left", background: t.bg, color: t.color, borderBottom: `2px solid ${t.color}`, fontFamily: sans, fontSize: 12.5, fontWeight: 700, verticalAlign: "bottom", minWidth: MIN_COL });
const td = { padding: "9px 12px", borderBottom: `1px solid ${K.border}`, verticalAlign: "top", fontFamily: serif, fontSize: 15, lineHeight: 1.45, color: K.text, minWidth: MIN_COL };

export default function MatrixBlock({ block, editing, onChange }) {
  const cols = block.matrixCols ?? [];
  const rows = block.matrixRows ?? [];

  const setCol = (id, title) => onChange({ matrixCols: cols.map(c => (c.id === id ? { ...c, title } : c)) });
  const addCol = () => {
    const c = { id: uid("c"), title: `Condición ${cols.length + 1}` };
    onChange({ matrixCols: [...cols, c], matrixRows: rows.map(r => ({ ...r, cells: { ...r.cells, [c.id]: "" } })) });
  };
  const removeCol = (id) => onChange({
    matrixCols: cols.filter(c => c.id !== id),
    matrixRows: rows.map(r => { const cells = { ...r.cells }; delete cells[id]; return { ...r, cells }; }),
  });
  const setRow = (id, patch) => onChange({ matrixRows: rows.map(r => (r.id === id ? { ...r, ...patch } : r)) });
  const setCell = (rid, cid, v) => onChange({ matrixRows: rows.map(r => (r.id === rid ? { ...r, cells: { ...r.cells, [cid]: v } } : r)) });
  const addRow = () => onChange({ matrixRows: [...rows, { id: uid("r"), cells: Object.fromEntries(cols.map(c => [c.id, ""])), action: "", result: "" }] });
  const moveRow = (id, dir) => {
    const i = rows.findIndex(r => r.id === id), j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const arr = [...rows]; [arr[i], arr[j]] = [arr[j], arr[i]];
    onChange({ matrixRows: arr });
  };
  const dupRow = (id) => {
    const i = rows.findIndex(r => r.id === id);
    const copy = { ...rows[i], id: uid("r"), cells: { ...rows[i].cells } };
    onChange({ matrixRows: [...rows.slice(0, i + 1), copy, ...rows.slice(i + 1)] });
  };
  const delRow = (id) => onChange({ matrixRows: rows.filter(r => r.id !== id) });

  const field = (value, onValue, placeholder, label) => (
    <AutoText value={value} onChange={onValue} placeholder={placeholder} ariaLabel={label} style={{ fontFamily: serif, fontSize: 15, lineHeight: 1.45 }} />
  );

  return (
    <div data-matrix>
      <div className="kn-scroll" style={{ overflowX: "auto", borderRadius: 12, border: `1px solid ${K.border}`, background: K.surface }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: (cols.length + 2) * MIN_COL + (editing ? 52 : 0) }}>
          <thead>
            <tr>
              <th colSpan={Math.max(1, cols.length)} style={{ ...th(COND), borderBottom: "none", paddingBottom: 2, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase" }}>Si se cumple…</th>
              <th colSpan={2} style={{ ...th(ACT), borderBottom: "none", paddingBottom: 2, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase" }}>Entonces…</th>
              {editing && <th style={{ background: K.sunken, width: 52, borderBottom: "none" }} />}
            </tr>
            <tr>
              {cols.map(c => (
                <th key={c.id} style={th(COND)}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    {editing
                      ? <input value={c.title} onChange={(e) => setCol(c.id, e.target.value)} aria-label="Nombre de la condición" placeholder="Condición"
                          style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", padding: 0, font: "inherit", color: "inherit" }} />
                      : <span>{c.title || "Condición"}</span>}
                    {editing && cols.length > 1 && (
                      <button type="button" onClick={() => removeCol(c.id)} aria-label={`Quitar condición ${c.title}`}
                        style={{ width: 24, height: 24, borderRadius: 12, border: "none", background: "transparent", color: COND.color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              <th style={th(ACT)}>Acción</th>
              <th style={th(RES)}>Resultado</th>
              {editing && <th style={{ background: K.sunken, borderBottom: `2px solid ${K.borderStrong}` }} />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={r.id} data-matrix-row>
                {cols.map(c => (
                  <td key={c.id} style={{ ...td, background: ri % 2 ? "#fbf8f1" : K.surface }}>
                    {editing ? field(r.cells?.[c.id] ?? "", (v) => setCell(r.id, c.id, v), "—", `${c.title}, fila ${ri + 1}`) : (r.cells?.[c.id] || "—")}
                  </td>
                ))}
                <td style={{ ...td, background: ACT.soft, fontWeight: 600 }}>
                  {editing ? field(r.action, (v) => setRow(r.id, { action: v }), "Acción", `Acción, fila ${ri + 1}`) : (r.action || "—")}
                </td>
                <td style={{ ...td, background: RES.soft, fontWeight: 600 }}>
                  {editing ? field(r.result, (v) => setRow(r.id, { result: v }), "Resultado", `Resultado, fila ${ri + 1}`) : (r.result || "—")}
                </td>
                {editing && (
                  <td style={{ ...td, padding: "6px 4px", background: K.sunken, textAlign: "center" }}>
                    <ActionMenu size={34} label={`Acciones de la fila ${ri + 1}`} actions={[
                      ri > 0 && { id: "up", label: "Subir fila", icon: ArrowUp, onSelect: () => moveRow(r.id, -1) },
                      ri < rows.length - 1 && { id: "down", label: "Bajar fila", icon: ArrowDown, onSelect: () => moveRow(r.id, 1) },
                      { id: "dup", label: "Duplicar fila", icon: Copy, onSelect: () => dupRow(r.id) },
                      rows.length > 1 && { id: "del", label: "Eliminar fila", icon: Trash2, danger: true, onSelect: () => delRow(r.id) },
                    ].filter(Boolean)} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
          <button type="button" onClick={addRow} className="kn-hover" style={addBtn}><Plus size={15} /> Fila</button>
          <button type="button" onClick={addCol} className="kn-hover" style={addBtn}><Plus size={15} /> Condición</button>
        </div>
      )}
    </div>
  );
}

const addBtn = { display: "inline-flex", alignItems: "center", gap: 6, height: 36, padding: "0 12px", borderRadius: 9, border: `1px solid ${K.borderStrong}`, background: "transparent", color: K.textSoft, fontSize: 13.5, fontWeight: 600, cursor: "pointer" };
