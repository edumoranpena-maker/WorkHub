/**
 * StudyScreen.jsx — "Estudio": the study center's initial interface.
 * Four tools (Tutor IA, Evaluaciones, Flashcards, Ejercicios prácticos) as
 * placeholder screens with sample states. NOTHING is connected to Gemini or
 * any backend; the tutor input is explicitly disabled and says so.
 * Flashcards and exercises have small real interactions (flip / reveal).
 */
import { useState } from "react";
import { Bot, ClipboardCheck, Layers, Dumbbell, Send, RotateCw, ChevronLeft, ChevronRight, Lightbulb, ChevronDown, Sparkles } from "lucide-react";
import { ScreenScroll, BackButton } from "../components/common.jsx";
import { K, serif } from "../theme.js";
import { STUDY_MOCK } from "../data/mockKnowledge.js";

const TOOLS = [
  { id: "tutor", title: "Tutor IA", text: "Pregunta dudas sobre lo que estás leyendo.", icon: Bot },
  { id: "evaluaciones", title: "Evaluaciones", text: "Comprueba lo aprendido con preguntas por colección.", icon: ClipboardCheck },
  { id: "flashcards", title: "Flashcards", text: "Repasa conceptos clave con tarjetas.", icon: Layers },
  { id: "ejercicios", title: "Ejercicios prácticos", text: "Aplica la teoría con casos resueltos paso a paso.", icon: Dumbbell },
];

function PreviewBadge() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 24, padding: "0 10px", borderRadius: 12, background: K.sunken, color: K.textSoft, fontSize: 11.5, fontWeight: 700, letterSpacing: "0.04em" }}>
      <Sparkles size={12} /> Vista previa con datos de ejemplo
    </span>
  );
}

function Tutor() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 16, borderRadius: 16, background: K.surface, border: `1px solid ${K.border}` }}>
        {STUDY_MOCK.tutor.map(m => (
          <div key={m.id} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "86%", padding: "10px 14px", borderRadius: 14, fontSize: 14.5, lineHeight: 1.55,
            background: m.role === "user" ? K.accent : K.sunken, color: m.role === "user" ? K.accentInk : K.text }}>
            {m.text}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input disabled placeholder="El tutor se activará próximamente" aria-label="Mensaje para el tutor (deshabilitado)"
          style={{ flex: 1, minWidth: 0, height: 44, borderRadius: 12, border: `1.5px solid ${K.border}`, background: K.sunken, padding: "0 14px", fontSize: 14.5, fontFamily: "inherit" }} />
        <button type="button" disabled aria-label="Enviar (deshabilitado)"
          style={{ width: 44, height: 44, borderRadius: 12, border: "none", background: K.borderStrong, color: K.accentInk, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Send size={17} />
        </button>
      </div>
    </div>
  );
}

function Evaluaciones() {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
      {STUDY_MOCK.evaluations.map(e => (
        <li key={e.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 14, background: K.surface, border: `1px solid ${K.border}` }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: serif, fontSize: 16.5, fontWeight: 700 }}>{e.title}</div>
            <div style={{ fontSize: 12.5, color: K.textMute, marginTop: 3 }}>{e.questions} preguntas</div>
          </div>
          <span style={{ fontSize: 12.5, fontWeight: 700, padding: "5px 11px", borderRadius: 12, background: e.score ? "#e3efe7" : K.sunken, color: e.score ? K.green : K.textSoft }}>
            {e.score ? `${e.status} · ${e.score} %` : e.status}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Flashcards() {
  const cards = STUDY_MOCK.flashcards;
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const go = (d) => { setFlipped(false); setI(v => (v + d + cards.length) % cards.length); };
  const c = cards[i];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <button type="button" onClick={() => setFlipped(f => !f)} aria-label={flipped ? "Ver pregunta" : "Ver respuesta"}
        style={{ width: "100%", maxWidth: 520, minHeight: 230, padding: 28, borderRadius: 18, cursor: "pointer", textAlign: "center", border: `1px solid ${flipped ? K.accent : K.border}`, background: flipped ? K.accentSoft : K.surface, boxShadow: K.shadow, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: flipped ? K.accent : K.textMute }}>{flipped ? "Respuesta" : "Pregunta"}</span>
        <span style={{ fontFamily: serif, fontSize: 21, fontWeight: 600, lineHeight: 1.4, color: K.text }}>{flipped ? c.back : c.front}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: K.textMute }}><RotateCw size={13} /> Toca para girar</span>
      </button>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button type="button" onClick={() => go(-1)} aria-label="Tarjeta anterior" className="kn-hover" style={{ width: 42, height: 42, borderRadius: 21, border: `1px solid ${K.border}`, background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><ChevronLeft size={19} /></button>
        <span style={{ fontSize: 13.5, fontWeight: 600, color: K.textSoft, minWidth: 54, textAlign: "center" }}>{i + 1} / {cards.length}</span>
        <button type="button" onClick={() => go(1)} aria-label="Tarjeta siguiente" className="kn-hover" style={{ width: 42, height: 42, borderRadius: 21, border: `1px solid ${K.border}`, background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><ChevronRight size={19} /></button>
      </div>
    </div>
  );
}

function Ejercicios() {
  const [open, setOpen] = useState(null);
  const [hint, setHint] = useState({});
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
      {STUDY_MOCK.exercises.map(x => {
        const on = open === x.id;
        return (
          <li key={x.id} style={{ borderRadius: 14, background: K.surface, border: `1px solid ${on ? K.borderStrong : K.border}`, overflow: "hidden" }}>
            <button type="button" onClick={() => setOpen(on ? null : x.id)} aria-expanded={on}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", border: "none", background: "none", cursor: "pointer", textAlign: "left" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: serif, fontSize: 16.5, fontWeight: 700, color: K.text }}>{x.title}</div>
                <div style={{ fontSize: 12.5, color: K.textMute, marginTop: 3 }}>{x.level} · {x.minutes} min</div>
              </div>
              <ChevronDown size={18} color={K.textMute} style={{ transform: on ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
            </button>
            {on && (
              <div className="kn-enter" style={{ padding: "0 16px 16px" }}>
                <p style={{ margin: "0 0 12px", fontFamily: serif, fontSize: 16, lineHeight: 1.6, color: K.text }}>{x.prompt}</p>
                {hint[x.id] ? (
                  <div style={{ display: "flex", gap: 10, padding: "10px 12px", borderRadius: 10, background: K.accentSoft, fontSize: 14, lineHeight: 1.5 }}>
                    <Lightbulb size={16} color={K.accent} style={{ flexShrink: 0, marginTop: 2 }} />{x.hint}
                  </div>
                ) : (
                  <button type="button" onClick={() => setHint(h => ({ ...h, [x.id]: true }))} className="kn-hover"
                    style={{ height: 36, padding: "0 14px", borderRadius: 10, border: `1px solid ${K.borderStrong}`, background: "transparent", color: K.text, fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>
                    Mostrar pista
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const PANELS = { tutor: Tutor, evaluaciones: Evaluaciones, flashcards: Flashcards, ejercicios: Ejercicios };

export default function StudyScreen({ isDesktop }) {
  const [toolId, setToolId] = useState(null);
  const tool = TOOLS.find(t => t.id === toolId);
  const Panel = tool ? PANELS[tool.id] : null;

  return (
    <ScreenScroll isDesktop={isDesktop} maxWidth={tool ? 720 : 960}>
      {tool ? (
        <>
          <BackButton label="Estudio" onClick={() => setToolId(null)} />
          <header style={{ margin: "14px 0 22px" }}>
            <h1 style={{ margin: "0 0 10px", fontFamily: serif, fontSize: isDesktop ? 34 : 26, fontWeight: 700, letterSpacing: "-0.02em" }}>{tool.title}</h1>
            <PreviewBadge />
          </header>
          <Panel />
        </>
      ) : (
        <>
          <header style={{ marginBottom: 26 }}>
            <h1 style={{ margin: 0, fontFamily: serif, fontSize: isDesktop ? 36 : 28, fontWeight: 700, letterSpacing: "-0.02em" }}>Estudio</h1>
            <p style={{ margin: "6px 0 0", fontSize: 14.5, color: K.textSoft }}>Practica y consolida lo que lees en tus colecciones.</p>
          </header>
          <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, minmax(0,1fr))" : "1fr", gap: 14 }}>
            {TOOLS.map(t => {
              const Icon = t.icon;
              return (
                <button key={t.id} type="button" onClick={() => setToolId(t.id)} className="kn-row"
                  style={{ display: "flex", alignItems: "center", gap: 16, padding: isDesktop ? "22px 22px" : "16px", textAlign: "left", cursor: "pointer", borderRadius: 16, border: `1px solid ${K.border}`, background: K.surface }}>
                  <span style={{ width: 52, height: 52, borderRadius: 14, background: K.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={24} color={K.accent} strokeWidth={1.7} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontFamily: serif, fontSize: 19, fontWeight: 700, color: K.text }}>{t.title}</span>
                    <span style={{ display: "block", fontSize: 13.5, lineHeight: 1.45, color: K.textSoft, marginTop: 3 }}>{t.text}</span>
                  </span>
                  <ChevronRight size={18} color={K.textMute} />
                </button>
              );
            })}
          </div>
        </>
      )}
    </ScreenScroll>
  );
}
