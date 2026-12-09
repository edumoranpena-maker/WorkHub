/**
 * structureModel.js — pure data logic for the "Estructura" block.
 * No React, no DOM: every operation takes the structure and returns a PATCH
 * (the fields to merge into the block) so it plugs straight into the block
 * `onChange(patch)` contract used by every other block type.
 *
 * Graph kinds (decision / flow / hierarchy):
 *   nodes: [{ id, type: start|condition|action|result, title, description, action }]
 *   edges: [{ id, from, to, label }]        — order of edges = order of branches
 * The graph is a DAG: a node can have several parents (a branch connected to
 * an existing node), but cycles are never allowed, so the automatic layout
 * always stays ordered. There is exactly one root (the "start" node).
 *
 * Matrix kind: matrixCols [{id,title}] · matrixRows [{id, cells:{colId:text}, action, result}]
 */
import { uid } from "../../utils.js";
import { KINDS } from "./structureTypes.js";

const nid = () => uid("n");
const eid = () => uid("e");
const mkNode = (type, title = "") => ({ id: nid(), type, title, description: "", action: "" });
const mkEdge = (from, to, label = "") => ({ id: eid(), from, to, label });

// ── Templates: what a freshly chosen kind starts with ──────────────────────
export function newStructure(kind) {
  const orientation = KINDS[kind]?.orientation ?? "h";
  if (kind === "matrix") {
    const c1 = { id: uid("c"), title: "Condición 1" };
    const c2 = { id: uid("c"), title: "Condición 2" };
    return {
      kind, orientation, matrixCols: [c1, c2],
      matrixRows: [
        { id: uid("r"), cells: { [c1.id]: "", [c2.id]: "" }, action: "", result: "" },
        { id: uid("r"), cells: { [c1.id]: "", [c2.id]: "" }, action: "", result: "" },
      ],
    };
  }
  let nodes, edges;
  if (kind === "flow") {
    const [a, b, c, d] = [mkNode("start", "Inicio"), mkNode("condition", "¿Qué sucede?"), mkNode("action", "Hago B"), mkNode("action", "Hago D")];
    nodes = [a, b, c, d];
    edges = [mkEdge(a.id, b.id), mkEdge(b.id, c.id, "Si sucede A"), mkEdge(b.id, d.id, "Si sucede C")];
  } else if (kind === "hierarchy") {
    const [a, b, c, d] = [mkNode("start", "Tema principal"), mkNode("condition", "Categoría 1"), mkNode("action", "Subcategoría 1.1"), mkNode("condition", "Categoría 2")];
    nodes = [a, b, c, d];
    edges = [mkEdge(a.id, b.id), mkEdge(b.id, c.id), mkEdge(a.id, d.id)];
  } else {
    const [a, b, c, d] = [mkNode("start", "Inicio"), mkNode("condition", "¿Se cumple la condición?"), mkNode("action", "Acción si se cumple"), mkNode("action", "Acción si no se cumple")];
    nodes = [a, b, c, d];
    edges = [mkEdge(a.id, b.id), mkEdge(b.id, c.id, "Sí"), mkEdge(b.id, d.id, "No")];
  }
  return { kind, orientation, nodes, edges };
}

// ── Queries ────────────────────────────────────────────────────────────────
export const rootId = (s) => s.nodes.find(n => !s.edges.some(e => e.to === n.id))?.id ?? null;
export const outEdges = (s, id) => s.edges.filter(e => e.from === id);

export function descendants(s, id) {
  const seen = new Set();
  const stack = [id];
  while (stack.length) {
    const u = stack.pop();
    for (const e of s.edges) if (e.from === u && !seen.has(e.to)) { seen.add(e.to); stack.push(e.to); }
  }
  return seen;
}
export const canReach = (s, from, to) => from === to || descendants(s, from).has(to);

// Where a new branch under `parentId` starts its label (editable afterwards).
export function defaultEdgeLabel(s, kind, parentId) {
  const parent = s.nodes.find(n => n.id === parentId);
  if (!parent || parent.type !== "condition") return "";
  const n = outEdges(s, parentId).length;
  if (kind === "decision") return ["Sí", "No"][n] ?? `Opción ${n + 1}`;
  if (kind === "flow") return `Si sucede ${String.fromCharCode(65 + (n % 26))}`;
  return "";
}

// Nodes a branch of `fromId` can be connected to without creating a cycle.
export function validLinkTargets(s, fromId) {
  const root = rootId(s);
  return s.nodes.filter(n =>
    n.id !== root && n.id !== fromId &&
    !s.edges.some(e => e.from === fromId && e.to === n.id) &&
    !canReach(s, n.id, fromId));
}
// Nodes `nodeId` can be moved under (not itself, not its own branches).
export function validParents(s, nodeId, currentParentId) {
  const desc = descendants(s, nodeId);
  return s.nodes.filter(n =>
    n.id !== nodeId && !desc.has(n.id) && n.id !== currentParentId && n.type !== "result" &&
    !s.edges.some(e => e.from === n.id && e.to === nodeId));
}

// Flat, depth-first list for the field editor. The first path to reach a node
// "owns" it (full row); any other edge into it shows as a link row.
export function buildOutline(s) {
  const rows = [];
  const byId = new Map(s.nodes.map(n => [n.id, n]));
  const root = rootId(s);
  if (!root) return rows;
  const visited = new Set();
  const visit = (id, depth, parentId, edge, index, count) => {
    visited.add(id);
    rows.push({ kind: "node", node: byId.get(id), depth, parentId, edge, index, count });
    const outs = outEdges(s, id);
    outs.forEach((e, i) => {
      if (visited.has(e.to)) rows.push({ kind: "link", edge: e, depth: depth + 1, from: id, target: byId.get(e.to), index: i, count: outs.length });
      else visit(e.to, depth + 1, id, e, i, outs.length);
    });
  };
  visit(root, 0, null, null, 0, 1);
  return rows;
}

// ── Mutations (each returns a patch, or null when not allowed) ─────────────
export function addChild(s, parentId, type, label = "") {
  const n = mkNode(type);
  return { nodeId: n.id, patch: { nodes: [...s.nodes, n], edges: [...s.edges, mkEdge(parentId, n.id, label)] } };
}

export const updateNode = (s, id, fields) => ({ nodes: s.nodes.map(n => (n.id === id ? { ...n, ...fields } : n)) });
export const updateEdge = (s, id, fields) => ({ edges: s.edges.map(e => (e.id === id ? { ...e, ...fields } : e)) });

// Removes the node and every branch that only hung from it; branches that are
// also connected to another parent are kept.
export function removeNode(s, id) {
  if (id === rootId(s)) return null;
  const doomed = new Set([id]);
  const desc = descendants(s, id);
  let changed = true;
  while (changed) {
    changed = false;
    for (const d of desc) {
      if (doomed.has(d)) continue;
      const incoming = s.edges.filter(e => e.to === d);
      if (incoming.every(e => doomed.has(e.from))) { doomed.add(d); changed = true; }
    }
  }
  return {
    nodes: s.nodes.filter(n => !doomed.has(n.id)),
    edges: s.edges.filter(e => !doomed.has(e.from) && !doomed.has(e.to)),
  };
}

// Copies the node together with its branches, right after the original.
export function duplicateNode(s, id, incomingEdgeId) {
  const edgeIn = s.edges.find(e => e.id === incomingEdgeId);
  if (!edgeIn) return null;
  const set = new Set([id, ...descendants(s, id)]);
  const map = new Map();
  const copies = [];
  for (const n of s.nodes) {
    if (!set.has(n.id)) continue;
    const c = { ...n, id: nid() };
    if (n.id === id && n.title) c.title = `${n.title} (copia)`;
    map.set(n.id, c.id);
    copies.push(c);
  }
  const inner = s.edges.filter(e => set.has(e.from) && set.has(e.to)).map(e => ({ ...e, id: eid(), from: map.get(e.from), to: map.get(e.to) }));
  const top = { id: eid(), from: edgeIn.from, to: map.get(id), label: edgeIn.label };
  const at = s.edges.findIndex(e => e.id === incomingEdgeId);
  return {
    nodeId: map.get(id),
    patch: { nodes: [...s.nodes, ...copies], edges: [...s.edges.slice(0, at + 1), top, ...s.edges.slice(at + 1), ...inner] },
  };
}

// Reorders a branch among its siblings (swaps it with the previous/next one).
export function moveSibling(s, edgeId, dir) {
  const e = s.edges.find(x => x.id === edgeId);
  if (!e) return null;
  const sibs = s.edges.map((x, i) => [x, i]).filter(([x]) => x.from === e.from);
  const pos = sibs.findIndex(([x]) => x.id === edgeId);
  const other = sibs[pos + dir];
  if (!other) return null;
  const arr = [...s.edges];
  const i = sibs[pos][1], j = other[1];
  [arr[i], arr[j]] = [arr[j], arr[i]];
  return { edges: arr };
}

// Changes a node's parent (the relation), keeping its own branches.
export function reparent(s, edgeId, newParentId) {
  const e = s.edges.find(x => x.id === edgeId);
  if (!e) return null;
  return { edges: [...s.edges.filter(x => x.id !== edgeId), { ...e, from: newParentId }] };
}

export const linkNodes = (s, fromId, toId, label = "") => ({ edges: [...s.edges, mkEdge(fromId, toId, label)] });
export const removeEdge = (s, edgeId) => ({ edges: s.edges.filter(e => e.id !== edgeId) });
