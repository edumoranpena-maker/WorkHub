/**
 * mockKnowledge.js — temporary seed data for Knowledge.
 *
 * Shaped like normalized tables on purpose, so a future Supabase connection
 * is a swap of the source, not a redesign:
 *
 *   collections        id, title, subtitle, description, category, cover{palette,pattern},
 *                      featured, createdAt, updatedAt
 *   chapters           id, collectionId, order, title
 *   documents          id, chapterId, collectionId, order, title, updatedAt, blocks[]
 *   readingProgress    documentId -> { value 0..1, lastReadAt }
 *   savedItems         id, type 'document'|'chapter'|'fragment', refId, documentId?, text?, savedAt
 *   activity           id, kind 'read'|'edit'|'save'|'create', targetType, targetId, at
 *
 * Media (image/video) blocks belong to the document that uses them:
 * `media: null` means "no file yet" — there is no standalone media library.
 *
 * Nothing here is persisted anywhere (no localStorage, no provisional store).
 */
const ago = (min) => new Date(Date.now() - min * 60000).toISOString();

// Block builders: ids are deterministic per document (`<prefix>-<n>`).
function blocks(prefix) {
  let n = 0;
  const next = () => `${prefix}-${++n}`;
  return {
    h2: (text) => ({ id: next(), type: "heading", level: 2, text }),
    h3: (text) => ({ id: next(), type: "heading", level: 3, text }),
    p: (text) => ({ id: next(), type: "paragraph", text }),
    callout: (tone, title, text) => ({ id: next(), type: "callout", tone, title, text }),
    example: (title, text) => ({ id: next(), type: "example", title, text }),
    checklist: (items) => {
      const id = next();
      return { id, type: "checklist", items: items.map((text, i) => ({ id: `${id}-i${i}`, text, done: false })) };
    },
    image: (caption) => ({ id: next(), type: "image", media: null, caption }),
    video: (caption) => ({ id: next(), type: "video", media: null, caption }),
    table: (columns, rows) => ({ id: next(), type: "table", columns, rows }),
  };
}

export const COLLECTIONS = [
  { id: "c-fundamentos", title: "Fundamentos del trading", subtitle: "Cómo se mueve el mercado y cómo leerlo",
    description: "Una base sólida: quién mueve el precio, cómo se envían las órdenes y cómo interpretar la estructura del gráfico antes de arriesgar capital.",
    category: "Trading", cover: { palette: "tinta", pattern: "arcs" }, featured: true, createdAt: ago(60 * 24 * 40), updatedAt: ago(90) },
  { id: "c-riesgo", title: "Gestión del riesgo", subtitle: "Proteger el capital antes que buscar ganancia",
    description: "Tamaño de posición, múltiplos de R y límites de drawdown. Las reglas que mantienen viva una cuenta mientras el edge se demuestra.",
    category: "Riesgo", cover: { palette: "terracota", pattern: "stripes" }, featured: true, createdAt: ago(60 * 24 * 32), updatedAt: ago(125) },
  { id: "c-psicologia", title: "Psicología del trader", subtitle: "Disciplina, rutina y control emocional",
    description: "Cómo preparar la sesión, gestionar una pérdida y sostener un proceso cuando el resultado no acompaña.",
    category: "Psicología", cover: { palette: "ciruela", pattern: "circles" }, featured: true, createdAt: ago(60 * 24 * 25), updatedAt: ago(60 * 24 * 2) },
  { id: "c-plan", title: "Plan y journal", subtitle: "Diseña tu plan y revísalo cada semana",
    description: "Convierte la intuición en reglas escritas y crea el hábito de revisar tus operaciones con datos.",
    category: "Proceso", cover: { palette: "oliva", pattern: "grid" }, featured: false, createdAt: ago(60 * 24 * 18), updatedAt: ago(60 * 24 * 5) },
  { id: "c-glosario", title: "Glosario esencial", subtitle: "Términos que conviene dominar",
    description: "Definiciones breves de los conceptos que aparecen en el resto de colecciones.",
    category: "Trading", cover: { palette: "arena", pattern: "waves" }, featured: false, createdAt: ago(60 * 24 * 12), updatedAt: ago(60 * 24 * 9) },
  { id: "c-sesiones", title: "Notas de sesión", subtitle: "Borrador en preparación",
    description: "Espacio para capturar aprendizajes de cada sesión. Aún sin capítulos.",
    category: "Proceso", cover: { palette: "cielo", pattern: "diagonals" }, featured: false, createdAt: ago(60 * 24 * 3), updatedAt: ago(60 * 24 * 3) },
];

export const CHAPTERS = [
  { id: "ch-f1", collectionId: "c-fundamentos", order: 1, title: "Cómo funciona el mercado" },
  { id: "ch-f2", collectionId: "c-fundamentos", order: 2, title: "Leer el precio" },
  { id: "ch-r1", collectionId: "c-riesgo", order: 1, title: "Tamaño de posición" },
  { id: "ch-r2", collectionId: "c-riesgo", order: 2, title: "Control del drawdown" },
  { id: "ch-p1", collectionId: "c-psicologia", order: 1, title: "Disciplina" },
  { id: "ch-pl1", collectionId: "c-plan", order: 1, title: "Diseñar tu plan" },
  { id: "ch-pl2", collectionId: "c-plan", order: 2, title: "Revisión" },
  { id: "ch-g1", collectionId: "c-glosario", order: 1, title: "Términos A–Z" },
];

function doc(id, chapterId, collectionId, order, title, updatedAt, blockList) {
  return { id, chapterId, collectionId, order, title, updatedAt, blocks: blockList };
}

const f1a = blocks("f1a");
const f1b = blocks("f1b");
const f2a = blocks("f2a");
const f2b = blocks("f2b");
const r1a = blocks("r1a");
const r1b = blocks("r1b");
const r2a = blocks("r2a");
const p1a = blocks("p1a");
const p1b = blocks("p1b");
const pl1a = blocks("pl1a");
const pl2a = blocks("pl2a");
const g1a = blocks("g1a");

// ── Estructura blocks (sample data for the four kinds) ─────────────────────
const N = (id, type, title, extra = {}) => ({ id, type, title, description: "", action: "", ...extra });
const E = (id, from, to, label = "") => ({ id, from, to, label });

const S_DECISION = {
  id: "r2a-s1", type: "structure", kind: "decision", orientation: "h", title: "¿Qué hago al llegar al límite diario?",
  nodes: [
    N("n1", "start", "Inicio de sesión"),
    N("n2", "condition", "¿Pérdida del día ≥ 2R?", { description: "Se mide sobre el riesgo inicial de cada operación." }),
    N("n3", "action", "Cerrar la plataforma", { action: "Anotar qué ocurrió" }),
    N("n4", "condition", "¿Hay una señal válida del plan?"),
    N("n5", "action", "Operar con riesgo normal", { action: "1 % del capital" }),
    N("n6", "result", "Esperar la siguiente sesión"),
  ],
  edges: [E("e1", "n1", "n2"), E("e2", "n2", "n3", "Sí"), E("e3", "n2", "n4", "No"), E("e4", "n4", "n5", "Sí"), E("e5", "n4", "n6", "No"), E("e6", "n3", "n6", "Después")],
};
const S_FLOW = {
  id: "p1b-s1", type: "structure", kind: "flow", orientation: "h", title: "Después de una pérdida",
  nodes: [
    N("n1", "start", "Pérdida registrada"),
    N("n2", "condition", "¿Cuántas pérdidas seguidas?"),
    N("n3", "action", "Seguir con el plan"),
    N("n4", "action", "Pausa de 15 minutos", { action: "Anotar qué ocurrió" }),
    N("n5", "result", "Cerrar la sesión"),
  ],
  edges: [E("e1", "n1", "n2"), E("e2", "n2", "n3", "Una"), E("e3", "n2", "n4", "Dos"), E("e4", "n2", "n5", "Tres o más")],
};
const S_HIERARCHY = {
  id: "g1a-s1", type: "structure", kind: "hierarchy", orientation: "v", title: "Familias de términos",
  nodes: [
    N("n1", "start", "Glosario"),
    N("n2", "condition", "Precio"), N("n3", "action", "Pip"), N("n4", "action", "Spread"),
    N("n5", "condition", "Riesgo"), N("n6", "action", "Multiplicador R"), N("n7", "action", "Drawdown"),
  ],
  edges: [E("e1", "n1", "n2"), E("e2", "n2", "n3"), E("e3", "n2", "n4"), E("e4", "n1", "n5"), E("e5", "n5", "n6"), E("e6", "n5", "n7")],
};
const S_MATRIX = {
  id: "pl1a-s1", type: "structure", kind: "matrix", orientation: "h", title: "Decisión de entrada",
  matrixCols: [{ id: "c1", title: "Estructura" }, { id: "c2", title: "Zona" }, { id: "c3", title: "Confirmación" }],
  matrixRows: [
    { id: "r1", cells: { c1: "A favor", c2: "Sí", c3: "Sí" }, action: "Entrar con riesgo del 1 %", result: "Operación válida" },
    { id: "r2", cells: { c1: "A favor", c2: "Sí", c3: "No" }, action: "Esperar confirmación", result: "Sin operación todavía" },
    { id: "r3", cells: { c1: "En contra", c2: "—", c3: "—" }, action: "No operar", result: "Sin operación" },
  ],
};

export const DOCUMENTS = [
  doc("d-f1a", "ch-f1", "c-fundamentos", 1, "Participantes y liquidez", ago(60 * 24 * 6), [
    f1a.p("Un mercado es, ante todo, un lugar donde compradores y vendedores se encuentran. Quién participa y con qué tamaño determina cómo se mueve el precio."),
    f1a.h2("Quién mueve el precio"),
    f1a.p("Los bancos, los fondos y los creadores de mercado aportan la mayor parte del volumen. El trader minorista opera en el margen: su orden rara vez altera el precio, pero sí sufre su ejecución."),
    f1a.callout("info", "Liquidez", "La liquidez es la facilidad para entrar y salir sin mover el precio. Con menos liquidez aparecen más deslizamiento (slippage) y spreads más amplios."),
    f1a.p("Las sesiones de Londres y Nueva York concentran la mayor liquidez; fuera de ellas conviene reducir el tamaño o no operar."),
  ]),
  doc("d-f1b", "ch-f1", "c-fundamentos", 2, "Tipos de órdenes", ago(90), [
    f1b.p("Una orden es la instrucción que das al broker. Elegir el tipo correcto cambia el precio de entrada y el riesgo que asumes."),
    f1b.table(["Orden", "Se ejecuta cuando…", "Uso habitual"], [
      ["Mercado", "Al mejor precio disponible, ahora", "Entrada inmediata"],
      ["Límite", "El precio alcanza o mejora el nivel", "Entrar en retrocesos"],
      ["Stop", "El precio rompe el nivel", "Entrar en rupturas o proteger"],
    ]),
    f1b.example("Orden límite", "Quieres comprar EURUSD en 1,0800 mientras cotiza en 1,0825. Con una orden límite, solo se ejecuta si el precio retrocede hasta 1,0800."),
    f1b.checklist(["Confirmar el instrumento y la dirección", "Definir stop y objetivo", "Comprobar el tamaño de la posición"]),
  ]),
  doc("d-f2a", "ch-f2", "c-fundamentos", 1, "Estructura de mercado", ago(60 * 24 * 4), [
    f2a.p("La estructura describe la secuencia de máximos y mínimos que dibuja el precio. Es el contexto sobre el que se toma cualquier decisión."),
    f2a.h2("Máximos y mínimos"),
    f2a.p("En una tendencia alcista, cada máximo y cada mínimo superan al anterior. Mientras eso se cumpla, la estructura se mantiene intacta."),
    f2a.image("Tendencia alcista: máximos y mínimos crecientes"),
    f2a.callout("warning", "Atención", "Una estructura se considera rota cuando el cierre supera el último mínimo relevante, no con una simple mecha."),
  ]),
  doc("d-f2b", "ch-f2", "c-fundamentos", 2, "Soporte y resistencia", ago(60 * 24 * 4), [
    f2b.p("Los niveles de soporte y resistencia son zonas donde el precio reaccionó antes. Funcionan como referencias, no como líneas exactas."),
    f2b.example("Zona, no línea", "Si el precio rebotó cerca de 1,0750 tres veces, trata el área 1,0745–1,0760 como una zona y deja margen para el stop."),
    f2b.video("Clase grabada: cómo marcar zonas en el gráfico"),
  ]),
  doc("d-r1a", "ch-r1", "c-riesgo", 1, "Riesgo por operación", ago(125), [
    r1a.p("Antes de pensar en cuánto puedes ganar, define cuánto estás dispuesto a perder en una sola operación. Ese número, y no el entusiasmo, decide cuántos lotes abres."),
    r1a.h2("Calcular el riesgo en dinero"),
    r1a.p("El riesgo por operación es un porcentaje fijo de tu capital. Muchos traders trabajan entre el 0,5 % y el 1 %. Con una cuenta de 5.000 USD y un 1 %, arriesgas 50 USD por operación, salga como salga la idea."),
    r1a.callout("tip", "Primero el stop, después el tamaño", "El stop se coloca donde la idea deja de ser válida. El tamaño de la posición se ajusta a esa distancia, nunca al revés."),
    r1a.example("Ejemplo con EURUSD", "Cuenta de 5.000 USD, riesgo del 1 % (50 USD) y un stop de 25 pips. Con unos 10 USD por pip y por lote estándar, 50 ÷ (25 × 10) = 0,2 lotes."),
    r1a.table(["Capital", "Riesgo %", "Riesgo en USD"], [["2.000", "1 %", "20"], ["5.000", "1 %", "50"], ["10.000", "0,5 %", "50"]]),
    r1a.image("Esquema: distancia al stop y tamaño de la posición"),
    r1a.checklist(["Definir el stop según la estructura", "Calcular el tamaño con el riesgo fijo", "Comprobar que el riesgo total abierto respeta el límite"]),
    r1a.video("Clase grabada: cómo dimensionar una posición"),
  ]),
  doc("d-r1b", "ch-r1", "c-riesgo", 2, "El multiplicador R", ago(60 * 24 * 3), [
    r1b.p("R es la unidad que expresa el resultado de una operación en múltiplos del riesgo inicial. Si arriesgas 50 USD y ganas 100 USD, has ganado 2R."),
    r1b.h2("Por qué usar R"),
    r1b.p("Permite comparar operaciones de distinto tamaño y evaluar un sistema sin depender del capital de la cuenta."),
    r1b.table(["Resultado", "Riesgo", "Múltiplo"], [["+100 USD", "50 USD", "+2R"], ["−50 USD", "50 USD", "−1R"], ["+25 USD", "50 USD", "+0,5R"]]),
    r1b.callout("tip", "Piensa en R, no en dólares", "Registrar cada operación en R hace visible si el sistema tiene ventaja real a lo largo de una muestra."),
  ]),
  doc("d-r2a", "ch-r2", "c-riesgo", 1, "Límites diarios y semanales", ago(60 * 24 * 7), [
    r2a.p("Un límite de pérdida diario evita que una mala sesión se convierta en una mala semana. Se decide antes de operar, no durante."),
    r2a.h2("Reglas simples"),
    r2a.checklist(["Pérdida máxima diaria: 2R", "Pérdida máxima semanal: 5R", "Tras alcanzar el límite, cerrar la plataforma"]),
    r2a.callout("warning", "El límite no se negocia", "El momento en que más tentación hay de saltarse el límite es justo cuando más importa respetarlo."),
    S_DECISION,
  ]),
  doc("d-p1a", "ch-p1", "c-psicologia", 1, "Rutina previa a la sesión", ago(60 * 24 * 2), [
    p1a.p("Una rutina previa reduce las decisiones improvisadas. Su objetivo es llegar a la primera operación con el contexto claro y la cabeza fría."),
    p1a.checklist(["Revisar el calendario económico", "Marcar niveles clave", "Repasar el plan y los límites del día", "Anotar el estado emocional de partida"]),
    p1a.callout("tip", "Diez minutos bastan", "Lo importante es la constancia, no la duración. Una rutina corta que se cumple vale más que una larga que se abandona."),
  ]),
  doc("d-p1b", "ch-p1", "c-psicologia", 2, "Gestionar una pérdida", ago(60 * 24 * 2), [
    p1b.p("Una pérdida dentro del plan es un coste del negocio, no un error. El error aparece en la siguiente decisión, cuando se intenta recuperar lo perdido."),
    p1b.h2("Después del stop"),
    p1b.p("Detente, respira y anota qué ocurrió antes de volver a mirar el gráfico. La pausa rompe la cadena emocional."),
    p1b.example("Protocolo de pausa", "Tras dos pérdidas seguidas, cierra la plataforma 15 minutos, anota qué ocurrió y regresa solo si la siguiente operación cumple el plan completo."),
    S_FLOW,
  ]),
  doc("d-pl1a", "ch-pl1", "c-plan", 1, "Reglas de entrada y salida", ago(60 * 24 * 5), [
    pl1a.p("Un plan es una lista de condiciones escritas que decide cuándo entras, cuándo sales y cuánto arriesgas. Si no se puede escribir, no se puede revisar."),
    pl1a.checklist(["Contexto: ¿la estructura respalda la dirección?", "Zona: ¿hay un nivel claro cerca?", "Confirmación: ¿ocurrió el gatillo definido?", "Riesgo: ¿el tamaño respeta el 1 %?"]),
    S_MATRIX,
  ]),
  doc("d-pl2a", "ch-pl2", "c-plan", 1, "Revisión semanal", ago(60 * 24 * 5), [
    pl2a.p("La revisión semanal convierte la experiencia en datos. Se hace siempre el mismo día y con las mismas preguntas."),
    pl2a.h2("Preguntas guía"),
    pl2a.checklist(["¿Seguí mi plan en todas las operaciones?", "¿Qué operación repetiría y cuál no?", "¿Qué ajuste concreto haré la próxima semana?"]),
    pl2a.image("Plantilla de revisión semanal"),
  ]),
  doc("d-g1a", "ch-g1", "c-glosario", 1, "Términos básicos", ago(60 * 24 * 9), [
    g1a.h3("Pip"),
    g1a.p("Unidad mínima de variación de precio en la mayoría de pares de divisas; en EURUSD equivale a 0,0001."),
    g1a.h3("Spread"),
    g1a.p("Diferencia entre el precio de compra y el de venta. Es el coste implícito de entrar en el mercado."),
    g1a.h3("Drawdown"),
    g1a.p("Caída desde un máximo de capital hasta el siguiente mínimo, expresada en porcentaje o en R."),
    S_HIERARCHY,
  ]),
];

export const READING_PROGRESS = {
  "d-f1a": { value: 1, lastReadAt: ago(60 * 24 * 6) },
  "d-f1b": { value: 0.6, lastReadAt: ago(40) },
  "d-f2a": { value: 0.25, lastReadAt: ago(60 * 24) },
  "d-r1a": { value: 0.8, lastReadAt: ago(120) },
  "d-r1b": { value: 0.1, lastReadAt: ago(60 * 24 * 3) },
  "d-p1a": { value: 1, lastReadAt: ago(60 * 24 * 2) },
};

export const SAVED_ITEMS = [
  { id: "s-1", type: "document", refId: "d-r1a", savedAt: ago(180) },
  { id: "s-2", type: "fragment", refId: "r1a-3", documentId: "d-r1a",
    text: "El riesgo por operación es un porcentaje fijo de tu capital. Muchos traders trabajan entre el 0,5 % y el 1 %.", savedAt: ago(170) },
  { id: "s-3", type: "chapter", refId: "ch-f2", savedAt: ago(60 * 24 * 2) },
  { id: "s-4", type: "document", refId: "d-p1b", savedAt: ago(60 * 24 * 3) },
];

export const ACTIVITY = [
  { id: "a-1", kind: "read", targetType: "document", targetId: "d-f1b", at: ago(40) },
  { id: "a-2", kind: "read", targetType: "document", targetId: "d-r1a", at: ago(120) },
  { id: "a-3", kind: "save", targetType: "document", targetId: "d-r1a", at: ago(180) },
  { id: "a-4", kind: "edit", targetType: "document", targetId: "d-r2a", at: ago(60 * 24 * 2) },
  { id: "a-5", kind: "create", targetType: "collection", targetId: "c-sesiones", at: ago(60 * 24 * 3) },
];

// Study center sample states (placeholder tools — Gemini is NOT connected).
export const STUDY_MOCK = {
  tutor: [
    { id: "t1", role: "user", text: "¿Cómo calculo el tamaño de posición si mi stop es de 25 pips?" },
    { id: "t2", role: "tutor", text: "Divide tu riesgo en dinero entre la distancia del stop en dinero. Con 50 USD de riesgo y 25 pips a unos 10 USD por pip y lote, la posición es de 0,2 lotes." },
    { id: "t3", role: "tutor", text: "Si quieres, repasamos el documento «Riesgo por operación» con un ejemplo distinto." },
  ],
  evaluations: [
    { id: "e1", title: "Gestión del riesgo · Nivel 1", questions: 10, status: "Pendiente" },
    { id: "e2", title: "Tipos de órdenes", questions: 8, status: "Completada", score: 88 },
    { id: "e3", title: "Estructura de mercado", questions: 12, status: "Completada", score: 75 },
  ],
  flashcards: [
    { id: "f1", front: "¿Qué es 1R?", back: "El riesgo inicial de una operación: la distancia entre la entrada y el stop, expresada en dinero." },
    { id: "f2", front: "¿Qué es el slippage?", back: "La diferencia entre el precio esperado de una orden y el precio al que realmente se ejecuta." },
    { id: "f3", front: "¿Cuándo se rompe una estructura alcista?", back: "Cuando el precio cierra por debajo del último mínimo relevante." },
    { id: "f4", front: "¿Qué decide el tamaño de la posición?", back: "El riesgo fijo por operación y la distancia al stop; nunca la convicción." },
  ],
  exercises: [
    { id: "x1", title: "Calcula el tamaño de la posición", level: "Básico", minutes: 5,
      prompt: "Cuenta de 8.000 USD, riesgo del 0,5 % y un stop de 40 pips en EURUSD. ¿Cuántos lotes puedes abrir?", hint: "Riesgo en USD = 8.000 × 0,5 % = 40 USD. Divide entre 40 pips × 10 USD por pip." },
    { id: "x2", title: "Convierte resultados a R", level: "Básico", minutes: 4,
      prompt: "Arriesgaste 60 USD. Una operación cerró con +150 USD y otra con −60 USD. ¿Cuántas R sumó cada una?", hint: "R = resultado ÷ riesgo inicial." },
    { id: "x3", title: "Diseña tu límite semanal", level: "Intermedio", minutes: 10,
      prompt: "Define una pérdida máxima semanal en R y una regla concreta para cuando la alcances.", hint: "Hazla verificable: un número y una acción." },
  ],
};
