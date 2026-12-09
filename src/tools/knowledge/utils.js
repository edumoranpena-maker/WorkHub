/** utils.js — small pure helpers shared across Knowledge screens. */

export function formatRelative(iso) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "ahora";
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  if (d === 1) return "ayer";
  if (d < 7) return `hace ${d} días`;
  const w = Math.round(d / 7);
  return `hace ${w} ${w === 1 ? "semana" : "semanas"}`;
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 6) return "Buenas noches";
  if (h < 13) return "Buenos días";
  if (h < 20) return "Buenas tardes";
  return "Buenas noches";
}

export const pct = (v) => Math.round((v ?? 0) * 100);

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

let seq = 0;
export const uid = (prefix = "id") => `${prefix}-${Date.now().toString(36)}${(seq++).toString(36)}`;

// Plain text of any block, used for read-time estimates and fragment snapshots.
export function blockText(b) {
  switch (b.type) {
    case "paragraph":
    case "heading": return b.text ?? "";
    case "callout":
    case "example": return `${b.title ?? ""} ${b.text ?? ""}`.trim();
    case "checklist": return (b.items ?? []).map(i => i.text).join(" ");
    case "table": return [...(b.columns ?? []), ...(b.rows ?? []).flat()].join(" ");
    case "structure": return [b.title, ...(b.nodes ?? []).flatMap(n => [n.title, n.description, n.action]), ...(b.edges ?? []).map(e => e.label),
      ...(b.matrixCols ?? []).map(c => c.title), ...(b.matrixRows ?? []).flatMap(r => [...Object.values(r.cells ?? {}), r.action, r.result])].filter(Boolean).join(" ");
    default: return b.caption ?? "";
  }
}

export function readMinutes(blocks = []) {
  const words = blocks.map(blockText).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
