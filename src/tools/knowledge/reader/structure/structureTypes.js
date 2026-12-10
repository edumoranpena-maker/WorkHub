/**
 * structureTypes.js — metadata for the "Estructura" block: the four
 * structure kinds and the four node types (visuals + labels).
 *
 * Node types are the same everywhere (inicio / condición / acción /
 * resultado); the hierarchy kind only relabels them (Raíz / Categoría /
 * Elemento / Nota) so the vocabulary fits "niveles y subcategorías".
 */
import { Play, HelpCircle, Zap, Flag, GitBranch, Workflow, ListTree, Table } from "lucide-react";
import { K } from "../../theme.js";

export const NODE_TYPES = {
// Semantic colors, deliberately NOT the accent (the accent means "selected / interactive"):
//   inicio → neutral ink · condición → amber · acción → blue · resultado → green
  start:     { icon: Play,       color: K.text,  bg: K.text,      ink: K.bg,   soft: K.sunken },
  condition: { icon: HelpCircle, color: K.amber, bg: K.amberSoft, ink: K.text, soft: K.amberSoft },
  action:    { icon: Zap,        color: K.blue,  bg: K.blueSoft,  ink: K.text, soft: K.blueSoft },
  result:    { icon: Flag,       color: K.green, bg: K.greenSoft, ink: K.text, soft: K.greenSoft },
};
export const TYPE_ORDER = ["start", "condition", "action", "result"];

const LABELS = {
  default:   { start: "Inicio", condition: "Condición", action: "Acción", result: "Resultado" },
  hierarchy: { start: "Raíz", condition: "Categoría", action: "Elemento", result: "Nota" },
};
export const labelsFor = (kind) => (kind === "hierarchy" ? LABELS.hierarchy : LABELS.default);

export const KINDS = {
  decision: {
    label: "Árbol de decisión", icon: GitBranch, orientation: "h", edgeLabels: true,
    description: "Preguntas o condiciones con dos, tres o más ramificaciones.",
    edgePlaceholder: "Respuesta (Sí, No, Opción…)",
  },
  flow: {
    label: "Flujo condicional", icon: Workflow, orientation: "h", edgeLabels: true,
    description: "«Si sucede A, hago B; si sucede C, hago D».",
    edgePlaceholder: "Si sucede…",
  },
  hierarchy: {
    label: "Árbol jerárquico", icon: ListTree, orientation: "v", edgeLabels: false,
    description: "Niveles, categorías y subcategorías.",
    edgePlaceholder: "",
  },
  matrix: {
    label: "Matriz de condiciones", icon: Table, orientation: "h", edgeLabels: false,
    description: "Relaciona varias condiciones con sus acciones o resultados.",
    edgePlaceholder: "",
  },
};
export const KIND_ORDER = ["decision", "flow", "hierarchy", "matrix"];
