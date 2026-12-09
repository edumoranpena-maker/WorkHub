/**
 * StructureViewer.jsx — the automatic diagram of a structure.
 *
 * Nodes are HTML cards positioned by structureLayout.js, connections are SVG
 * curves; both live in one transformed layer so pan/zoom is just a CSS
 * transform. Interaction (no dependencies):
 *   • drag = pan · pinch (touch) / Ctrl+wheel / +/- buttons = zoom
 *   • "Ajustar" refits · orientation toggle · fullscreen (big canvas, mobile)
 * The viewer auto-fits until the reader moves it by hand, so a structure that
 * grows while editing stays visible.
 */
import { useState, useRef, useEffect, useMemo, useId } from "react";
import { ZoomIn, ZoomOut, Scan, Maximize2, X, ArrowRight, ArrowDown } from "lucide-react";
import { K, serif, sans } from "../../theme.js";
import { layoutStructure, NODE_W, NODE_H } from "./structureLayout.js";
import { NODE_TYPES, TYPE_ORDER, labelsFor } from "./structureTypes.js";

const MIN_K = 0.15, MAX_K = 2.5;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function NodeCard({ node, pos, labels, selected, onClick }) {
  const t = NODE_TYPES[node.type] ?? NODE_TYPES.action;
  const Icon = t.icon;
  const isStart = node.type === "start";
  return (
    <div
      data-node={node.id} data-node-type={node.type} role="button" tabIndex={0}
      aria-label={`${labels[node.type]}: ${node.title || "sin título"}`} aria-pressed={selected}
      title={node.description || undefined}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } }}
      style={{
        position: "absolute", left: pos.x, top: pos.y, width: NODE_W, height: NODE_H, boxSizing: "border-box",
        padding: isStart ? "8px 22px" : "8px 12px", borderRadius: isStart ? 999 : node.type === "condition" ? 16 : 10,
        background: t.bg, color: t.ink, border: `1.6px ${node.type === "condition" ? "dashed" : "solid"} ${t.color}`,
        boxShadow: selected ? `0 0 0 3px ${K.accent}66` : "0 1px 3px rgba(40,30,15,.12)", cursor: "pointer",
        display: "flex", flexDirection: "column", justifyContent: "center", alignItems: isStart ? "center" : "flex-start", gap: 2, overflow: "hidden", textAlign: isStart ? "center" : "left",
      }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: sans, fontSize: 10, fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase", color: isStart ? "#d9cdb6" : t.color }}>
        <Icon size={11} strokeWidth={2.4} />{labels[node.type]}
      </span>
      <span style={{ fontFamily: serif, fontSize: 14.5, fontWeight: 700, lineHeight: 1.2, display: "-webkit-box", WebkitLineClamp: node.action ? 2 : 3, WebkitBoxOrient: "vertical", overflow: "hidden", fontStyle: node.title ? "normal" : "italic", opacity: node.title ? 1 : 0.55 }}>
        {node.title || "Sin título"}
      </span>
      {node.action && (
        <span style={{ fontFamily: sans, fontSize: 11.5, color: isStart ? "#d9cdb6" : K.textSoft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>→ {node.action}</span>
      )}
    </div>
  );
}

function Legend({ labels }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", padding: "8px 12px", borderTop: `1px solid ${K.border}`, background: K.surface }}>
      {TYPE_ORDER.map(type => {
        const t = NODE_TYPES[type];
        return (
          <span key={type} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: K.textSoft }}>
            <span style={{ width: 12, height: 12, borderRadius: type === "start" ? 6 : 3, background: t.bg, border: `1.5px ${type === "condition" ? "dashed" : "solid"} ${t.color}` }} />
            {labels[type]}
          </span>
        );
      })}
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: K.textSoft }}>
        <svg width="18" height="6" aria-hidden="true"><line x1="0" y1="3" x2="18" y2="3" stroke={K.accent} strokeWidth="1.6" strokeDasharray="4 3" /></svg>
        Conexión a un nodo existente
      </span>
    </div>
  );
}

function CtrlBtn({ icon: Icon, label, onClick, active }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} aria-pressed={active}
      style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${K.border}`, background: K.surface, color: K.textSoft, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 1px 2px rgba(40,30,15,.08)" }}>
      <Icon size={16} />
    </button>
  );
}

function Canvas({ structure, orientation, onOrientation, selectedId, onSelect, labels, height, fullscreen, onToggleFullscreen }) {
  const layout = useMemo(() => layoutStructure(structure, orientation), [structure.nodes, structure.edges, orientation]); // eslint-disable-line react-hooks/exhaustive-deps
  const markerId = `arr-${useId().replace(/:/g, "")}`;
  const vpRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const vref = useRef(view); vref.current = view;
  const touched = useRef(false);
  const pts = useRef(new Map());
  const gesture = useRef(null);
  const moved = useRef(false);
  const fullRef = useRef(fullscreen); fullRef.current = fullscreen;

  useEffect(() => {
    const el = vpRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  // Fit: `full` = whole structure in view; otherwise keep it legible (min zoom 0.4)
  // and start from the top-left/top-centre so big structures read from the root.
  const fit = (full) => {
    if (!size.w || !size.h || !layout.w) return;
    const pad = 12;
    const kw = (size.w - pad * 2) / layout.w, kh = (size.h - pad * 2) / layout.h;
    let k = full ? Math.min(kw, kh, 1) : Math.min(kw, orientation === "v" ? 1 : kh, 1);
    k = clamp(k, full ? MIN_K : 0.4, 1);
    const x = layout.w * k <= size.w ? (size.w - layout.w * k) / 2 : pad - 0;
    const y = layout.h * k <= size.h ? (size.h - layout.h * k) / 2 : pad;
    setView({ k, x, y });
  };
  useEffect(() => { if (!touched.current) fit(false); }, [layout.w, layout.h, size.w, size.h, orientation]); // eslint-disable-line react-hooks/exhaustive-deps

  const zoomAt = (nk, cx, cy) => {
    const v = vref.current;
    nk = clamp(nk, MIN_K, MAX_K);
    const r = nk / v.k;
    touched.current = true;
    setView({ k: nk, x: cx - (cx - v.x) * r, y: cy - (cy - v.y) * r });
  };
  const zoomCenter = (factor) => zoomAt(vref.current.k * factor, size.w / 2, size.h / 2);

  // Window-level pointer tracking so drags continue outside the canvas.
  useEffect(() => {
    const onMove = (e) => {
      if (!pts.current.has(e.pointerId)) return;
      pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const g = gesture.current;
      if (!g) return;
      if (g.t === "pan" && pts.current.size === 1) {
        const dx = e.clientX - g.sx, dy = e.clientY - g.sy;
        if (!moved.current && Math.hypot(dx, dy) > 4) moved.current = true;
        if (moved.current) { touched.current = true; setView(v => ({ ...v, x: g.vx + dx, y: g.vy + dy })); }
      } else if (g.t === "pinch" && pts.current.size === 2) {
        const [a, b] = [...pts.current.values()];
        const nk = clamp(g.k * Math.hypot(a.x - b.x, a.y - b.y) / g.d, MIN_K, MAX_K);
        const r = nk / g.k;
        touched.current = true;
        setView({ k: nk, x: g.cx - (g.cx - g.vx) * r, y: g.cy - (g.cy - g.vy) * r });
      }
    };
    const onUp = (e) => {
      if (!pts.current.delete(e.pointerId)) return;
      if (pts.current.size === 1 && gesture.current?.t === "pinch") {
        const [p] = [...pts.current.values()];
        gesture.current = { t: "pan", sx: p.x, sy: p.y, vx: vref.current.x, vy: vref.current.y };
        moved.current = true;
      }
      if (pts.current.size === 0) gesture.current = null;
      setTimeout(() => { if (pts.current.size === 0) moved.current = false; }, 0);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  // Ctrl/⌘+wheel zooms (plain wheel keeps scrolling the document; in
  // fullscreen there is nothing to scroll, so plain wheel zooms too).
  useEffect(() => {
    const el = vpRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (!(e.ctrlKey || e.metaKey || fullRef.current)) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const v = vref.current;
      const nk = clamp(v.k * Math.exp(-e.deltaY * 0.0022), MIN_K, MAX_K);
      const q = nk / v.k;
      touched.current = true;
      setView({ k: nk, x: e.clientX - r.left - (e.clientX - r.left - v.x) * q, y: e.clientY - r.top - (e.clientY - r.top - v.y) * q });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest("[data-nopan]")) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const v = vref.current;
    moved.current = false;
    if (pts.current.size === 1) {
      gesture.current = { t: "pan", sx: e.clientX, sy: e.clientY, vx: v.x, vy: v.y };
    } else if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()];
      const r = vpRef.current.getBoundingClientRect();
      gesture.current = { t: "pinch", d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), k: v.k, cx: (a.x + b.x) / 2 - r.left, cy: (a.y + b.y) / 2 - r.top, vx: v.x, vy: v.y };
      moved.current = true;
    }
  };
  const onKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    const step = 48;
    if (e.key === "+" || e.key === "=") zoomCenter(1.2);
    else if (e.key === "-") zoomCenter(1 / 1.2);
    else if (e.key === "0") { touched.current = true; fit(true); }
    else if (e.key.startsWith("Arrow")) {
      e.preventDefault(); touched.current = true;
      setView(v => ({ ...v, x: v.x + (e.key === "ArrowLeft" ? step : e.key === "ArrowRight" ? -step : 0), y: v.y + (e.key === "ArrowUp" ? step : e.key === "ArrowDown" ? -step : 0) }));
    }
  };

  const gridSize = 22 * view.k;
  return (
    <div data-structure-viewer style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: fullscreen ? 1 : undefined, borderRadius: fullscreen ? 0 : 14, border: fullscreen ? "none" : `1px solid ${K.border}`, overflow: "hidden", background: K.surface }}>
      <div
        ref={vpRef} tabIndex={0} role="group" aria-label="Diagrama de la estructura. Arrastra para desplazar; usa los botones o + y − para ampliar."
        onPointerDown={onPointerDown} onKeyDown={onKeyDown}
        style={{
          position: "relative", flex: fullscreen ? 1 : undefined, height: fullscreen ? undefined : height, minHeight: 0, overflow: "hidden", touchAction: "none", userSelect: "none", cursor: "grab",
          backgroundColor: "#faf6ee", backgroundImage: `radial-gradient(${K.borderStrong} 1px, transparent 1px)`, backgroundSize: `${gridSize}px ${gridSize}px`, backgroundPosition: `${view.x}px ${view.y}px`,
        }}>
        <div data-structure-layer style={{ position: "absolute", left: 0, top: 0, width: layout.w, height: layout.h, transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`, transformOrigin: "0 0" }}>
          <svg width={layout.w} height={layout.h} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
            <defs>
              <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill="#8a7f68" />
              </marker>
              <marker id={`${markerId}-l`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 9 5 L 0 9 z" fill={K.accent} />
              </marker>
            </defs>
            {layout.edges.map(e => (
              <path key={e.id} data-edge={e.id} data-edge-link={!e.tree || undefined} d={e.path} fill="none"
                stroke={e.tree ? "#8a7f68" : K.accent} strokeWidth={1.7} strokeDasharray={e.tree ? undefined : "6 4"}
                markerEnd={`url(#${e.tree ? markerId : `${markerId}-l`})`} />
            ))}
          </svg>
          {layout.edges.filter(e => e.label).map(e => (
            <span key={`l-${e.id}`} data-edge-label style={{ position: "absolute", left: e.mid.x, top: e.mid.y, transform: "translate(-50%, -50%)", maxWidth: 140, padding: "2px 9px", borderRadius: 10, background: K.surface, border: `1px solid ${K.borderStrong}`, fontFamily: sans, fontSize: 11.5, fontWeight: 700, color: K.textSoft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", pointerEvents: "none" }}>
              {e.label}
            </span>
          ))}
          {structure.nodes.map(n => layout.pos[n.id] && (
            <NodeCard key={n.id} node={n} pos={layout.pos[n.id]} labels={labels} selected={n.id === selectedId}
              onClick={() => { if (!moved.current) onSelect?.(n.id === selectedId ? null : n.id); }} />
          ))}
        </div>

        <div data-nopan style={{ position: "absolute", top: 10, right: 10, display: "flex", flexDirection: "column", gap: 6 }}>
          <CtrlBtn icon={ZoomIn} label="Ampliar" onClick={() => zoomCenter(1.25)} />
          <CtrlBtn icon={ZoomOut} label="Reducir" onClick={() => zoomCenter(1 / 1.25)} />
          <CtrlBtn icon={Scan} label="Ajustar a la vista" onClick={() => { touched.current = true; fit(true); }} />
          <CtrlBtn icon={orientation === "v" ? ArrowRight : ArrowDown} label={orientation === "v" ? "Disposición horizontal" : "Disposición vertical"}
            onClick={() => { touched.current = false; onOrientation(orientation === "v" ? "h" : "v"); }} />
          {!fullscreen && <CtrlBtn icon={Maximize2} label="Pantalla completa" onClick={onToggleFullscreen} />}
        </div>
        <span data-nopan aria-live="polite" style={{ position: "absolute", left: 10, bottom: 8, fontSize: 11.5, fontWeight: 700, color: K.textMute, background: "#faf6eecc", padding: "1px 7px", borderRadius: 8 }}>
          {Math.round(view.k * 100)} %
        </span>
      </div>
      <Legend labels={labels} />
    </div>
  );
}

export default function StructureViewer({ structure, orientation, onOrientation, selectedId, onSelect, title, isDesktop }) {
  const [full, setFull] = useState(false);
  const labels = labelsFor(structure.kind);

  useEffect(() => {
    if (!full) return;
    const onKey = (e) => { if (e.key === "Escape") setFull(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [full]);

  if (full) {
    return (
      <div role="dialog" aria-modal="true" aria-label="Estructura a pantalla completa"
        style={{ position: "fixed", inset: 0, zIndex: 3200, background: K.bg, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, height: 54, padding: "0 12px 0 18px", background: K.surface, borderBottom: `1px solid ${K.border}`, flexShrink: 0 }}>
          <span style={{ flex: 1, minWidth: 0, fontFamily: serif, fontSize: 17, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title || "Estructura"}</span>
          <button type="button" onClick={() => setFull(false)} aria-label="Cerrar pantalla completa"
            style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 38, padding: "0 14px", borderRadius: 10, border: `1px solid ${K.borderStrong}`, background: "transparent", color: K.text, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
            <X size={16} /> Cerrar
          </button>
        </div>
        <Canvas structure={structure} orientation={orientation} onOrientation={onOrientation} selectedId={selectedId} onSelect={onSelect} labels={labels} fullscreen onToggleFullscreen={() => setFull(false)} />
      </div>
    );
  }
  return <Canvas structure={structure} orientation={orientation} onOrientation={onOrientation} selectedId={selectedId} onSelect={onSelect} labels={labels} height={isDesktop ? 400 : 320} onToggleFullscreen={() => setFull(true)} />;
}
