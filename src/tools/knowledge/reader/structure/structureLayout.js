/**
 * structureLayout.js — automatic layered layout for the structure diagram.
 * Pure function: (graph, orientation) → positions + edge geometry.
 *
 *  1. Layer = longest path from the root (so every edge flows forward).
 *  2. A depth-first spanning tree (edge order = branch order) decides the
 *     cross-axis order: each leaf takes the next slot, each parent is centred
 *     over its children. Subtrees occupy disjoint slot ranges, so nodes of the
 *     same layer can never overlap however big the structure grows.
 *  3. Extra connections (a branch linked to an existing node) are drawn as
 *     dashed curves between the already-placed nodes.
 * "h" = left→right, "v" = top→bottom.
 */
export const NODE_W = 200;
export const NODE_H = 84;
const PAD = 28;

export function layoutStructure(s, orientation = "h") {
  const nodes = s.nodes ?? [];
  const edges = s.edges ?? [];
  if (!nodes.length) return { w: 0, h: 0, pos: {}, edges: [] };

  const horizontal = orientation !== "v";
  const incoming = new Map(nodes.map(n => [n.id, 0]));
  edges.forEach(e => incoming.set(e.to, (incoming.get(e.to) ?? 0) + 1));
  const roots = nodes.filter(n => !incoming.get(n.id));
  const outs = new Map(nodes.map(n => [n.id, []]));
  edges.forEach(e => outs.get(e.from)?.push(e));

  // 1 — layers (Kahn, longest path)
  const layer = new Map(nodes.map(n => [n.id, 0]));
  const indeg = new Map(incoming);
  const queue = roots.map(n => n.id);
  while (queue.length) {
    const u = queue.shift();
    for (const e of outs.get(u) ?? []) {
      layer.set(e.to, Math.max(layer.get(e.to), layer.get(u) + 1));
      indeg.set(e.to, indeg.get(e.to) - 1);
      if (indeg.get(e.to) === 0) queue.push(e.to);
    }
  }

  // 2 — spanning tree + cross-axis slots
  const treeKids = new Map(nodes.map(n => [n.id, []]));
  const seen = new Set();
  const grow = (u) => {
    seen.add(u);
    for (const e of outs.get(u) ?? []) {
      if (!seen.has(e.to)) { treeKids.get(u).push(e.to); grow(e.to); }
    }
  };
  roots.forEach(r => { if (!seen.has(r.id)) grow(r.id); });
  nodes.forEach(n => { if (!seen.has(n.id)) grow(n.id); }); // safety: stray nodes

  const cross = new Map();
  let slot = 0;
  const place = (u) => {
    const kids = treeKids.get(u);
    if (!kids.length) { cross.set(u, slot++); return; }
    kids.forEach(place);
    cross.set(u, (cross.get(kids[0]) + cross.get(kids[kids.length - 1])) / 2);
  };
  const placed = new Set();
  const placeRoot = (u) => { if (placed.has(u)) return; placed.add(u); place(u); };
  roots.forEach(r => placeRoot(r.id));
  nodes.forEach(n => { if (!cross.has(n.id)) placeRoot(n.id); });

  const crossStep = (horizontal ? NODE_H : NODE_W) + 28;
  const mainStep = horizontal ? NODE_W + 92 : NODE_H + 68;
  const pos = {};
  let maxX = 0, maxY = 0;
  for (const n of nodes) {
    const m = layer.get(n.id) * mainStep, c = cross.get(n.id) * crossStep;
    const p = horizontal ? { x: PAD + m, y: PAD + c } : { x: PAD + c, y: PAD + m };
    pos[n.id] = p;
    maxX = Math.max(maxX, p.x + NODE_W);
    maxY = Math.max(maxY, p.y + NODE_H);
  }

  // 3 — edge geometry (cubic curves) and label anchors
  const outEdges = edges.filter(e => pos[e.from] && pos[e.to]).map(e => {
    const a = pos[e.from], b = pos[e.to];
    let p0, p1, p2, p3;
    if (horizontal) {
      p0 = { x: a.x + NODE_W, y: a.y + NODE_H / 2 }; p3 = { x: b.x, y: b.y + NODE_H / 2 };
      const dx = Math.max(40, Math.abs(p3.x - p0.x) / 2);
      p1 = { x: p0.x + dx, y: p0.y }; p2 = { x: p3.x - dx, y: p3.y };
    } else {
      p0 = { x: a.x + NODE_W / 2, y: a.y + NODE_H }; p3 = { x: b.x + NODE_W / 2, y: b.y };
      const dy = Math.max(30, Math.abs(p3.y - p0.y) / 2);
      p1 = { x: p0.x, y: p0.y + dy }; p2 = { x: p3.x, y: p3.y - dy };
    }
    const mid = { x: (p0.x + 3 * p1.x + 3 * p2.x + p3.x) / 8, y: (p0.y + 3 * p1.y + 3 * p2.y + p3.y) / 8 };
    return {
      id: e.id, from: e.from, to: e.to, label: e.label, mid,
      tree: treeKids.get(e.from).includes(e.to),
      path: `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`,
    };
  });

  return { w: maxX + PAD, h: maxY + PAD, pos, edges: outEdges };
}
