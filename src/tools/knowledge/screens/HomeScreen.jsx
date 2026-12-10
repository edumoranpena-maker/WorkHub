/**
 * HomeScreen.jsx — "Inicio": books and collections first, not statistics.
 * Welcome · Continuar leyendo · Colecciones destacadas · Recientes · Actividad.
 *
 * Desktop: main column + a narrow activity rail. Mobile: one column, with
 * featured collections as a horizontal swipe shelf and continue-reading as a
 * stacked list (composition adapted, not just shrunk).
 */
import { ArrowRight, BookOpen, Pencil, Bookmark, FilePlus2, Library } from "lucide-react";
import { ScreenScroll, SectionTitle, ProgressBar, EmptyState, GhostAction, Mono } from "../components/common.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import CollectionCover from "../components/CollectionCover.jsx";
import CollectionCard, { collectionActions } from "../components/CollectionCard.jsx";
import ActionMenu from "../components/ActionMenu.jsx";
import { K } from "../theme.js";
import { greeting, formatRelative, pct, plural, readMinutes } from "../utils.js";

const ACTIVITY_META = {
  read: { verb: "Leíste", icon: BookOpen },
  edit: { verb: "Editaste", icon: Pencil },
  save: { verb: "Guardaste", icon: Bookmark },
  create: { verb: "Creaste", icon: FilePlus2 },
};

function ContinueCard({ doc, data, onOpen }) {
  const col = data.getCollection(doc.collectionId);
  const chapter = data.getChapter(doc.chapterId);
  const value = data.getProgress(doc.id);
  const left = Math.max(1, Math.round(readMinutes(doc.blocks) * (1 - value)));
  return (
    <button type="button" onClick={onOpen} className="kn-card kn-row"
      style={{ display: "flex", gap: 14, alignItems: "stretch", padding: 12, textAlign: "left", cursor: "pointer", borderRadius: 12, border: `1px solid ${K.border}`, background: K.surface, minWidth: 0, width: "100%" }}>
      <CollectionCover collection={col} width={68} showText={false} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 3 }}>
        <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: K.textMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{col?.title}</span>
        <span style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.25, color: K.text }}>{doc.title}</span>
        <span style={{ fontSize: 12.5, color: K.textSoft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{chapter?.title}</span>
        <div style={{ marginTop: 8 }}><ProgressBar value={value} /></div>
        <span style={{ fontSize: 12, color: K.textMute }}><Mono>{pct(value)} %</Mono> · quedan <Mono>~{left} min</Mono></span>
      </div>
    </button>
  );
}

function RecentRow({ collection, data, actions, onOpen }) {
  const prog = data.getCollectionProgress(collection.id);
  const chapterCount = data.getChapters(collection.id).length;
  return (
    <div className="kn-row" style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 8px", borderRadius: 12 }}>
      <button type="button" onClick={onOpen} aria-label={`Abrir ${collection.title}`}
        style={{ display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 0, padding: 0, border: "none", background: "none", textAlign: "left", cursor: "pointer" }}>
        <CollectionCover collection={collection} width={44} showText={false} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: K.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{collection.title}</div>
          <div style={{ fontSize: 12.5, color: K.textMute, marginTop: 2 }}>
            {chapterCount ? plural(chapterCount, "capítulo", "capítulos") : "Sin capítulos"} · {formatRelative(collection.updatedAt)}
            {prog.total > 0 && prog.value > 0 ? <>{" · "}<Mono>{pct(prog.value)} %</Mono></> : ""}
          </div>
        </div>
      </button>
      <ActionMenu actions={actions} label={`Acciones de ${collection.title}`} size={32} />
    </div>
  );
}

export default function HomeScreen({ data, isDesktop, onOpenCollection, onOpenDocument, onEditCollection, onGoLibrary, onCreateCollection, theme, onToggleTheme }) {
  const featured = data.collections.filter(c => c.featured);
  const recent = [...data.collections].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 4);
  const nav = { onOpenCollection, onOpenDocument, onEditCollection };
  const activity = data.activity
    .map(a => {
      const target = a.targetType === "collection" ? data.getCollection(a.targetId)
        : a.targetType === "chapter" ? data.getChapter(a.targetId) : data.getDocument(a.targetId);
      return target ? { ...a, title: target.title } : null;
    })
    .filter(Boolean).slice(0, 6);

  return (
    <ScreenScroll isDesktop={isDesktop}>
      <header style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: isDesktop ? 38 : 26 }}>
        <div>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: K.accent }}>Tu biblioteca</span>
          <h1 style={{ margin: "6px 0 6px", fontSize: isDesktop ? 34 : 27, fontWeight: 600, letterSpacing: "-0.015em", lineHeight: 1.1 }}>{greeting()}.</h1>
          <p style={{ margin: 0, fontSize: isDesktop ? 16 : 14.5, color: K.textSoft, lineHeight: 1.5 }}>Retoma una lectura o explora tus colecciones.</p>
        </div>
        {isDesktop ? <GhostAction icon={Library} onClick={onGoLibrary}>Explorar biblioteca</GhostAction> : <ThemeToggle theme={theme} onToggle={onToggleTheme} />}
      </header>

      <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "minmax(0,1fr) 290px" : "minmax(0,1fr)", gap: isDesktop ? 52 : 34, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: isDesktop ? 44 : 32, minWidth: 0 }}>
          <section>
            <SectionTitle>Continuar leyendo</SectionTitle>
            {data.continueReading.length ? (
              <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(auto-fill, minmax(300px, 1fr))" : "1fr", gap: 12 }}>
                {data.continueReading.slice(0, 4).map(d => <ContinueCard key={d.id} doc={d} data={data} onOpen={() => onOpenDocument(d.id)} />)}
              </div>
            ) : (
              <EmptyState compact icon={BookOpen} title="Aún no has empezado ninguna lectura"
                text="Abre una colección de la biblioteca y tu progreso aparecerá aquí."
                action={{ label: "Ir a la biblioteca", onClick: onGoLibrary }} />
            )}
          </section>

          <section>
            <SectionTitle action={!isDesktop && <button type="button" onClick={onGoLibrary} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "none", border: "none", color: K.accent, fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>Ver todas <ArrowRight size={14} /></button>}>
              Colecciones destacadas
            </SectionTitle>
            {featured.length ? (
              <div className={isDesktop ? undefined : "no-scrollbar"}
                style={isDesktop
                  ? { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(168px, 1fr))", gap: 26 }
                  : { display: "flex", gap: 16, overflowX: "auto", margin: "0 -18px", padding: "4px 18px 8px", scrollSnapType: "x mandatory" }}>
                {featured.map(c => (
                  <div key={c.id} style={{ scrollSnapAlign: "start", display: "flex", flexShrink: 0, width: isDesktop ? "auto" : 142 }}>
                    <CollectionCard collection={c} data={data} onOpen={() => onOpenCollection(c.id)} actions={collectionActions(c, data, nav)} />
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState compact icon={Library} title="Aún no hay colecciones destacadas" />
            )}
          </section>

          <section>
            <SectionTitle>Colecciones recientes</SectionTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {recent.map(c => (
                <RecentRow key={c.id} collection={c} data={data} onOpen={() => onOpenCollection(c.id)} actions={collectionActions(c, data, nav)} />
              ))}
            </div>
            <div style={{ marginTop: 14 }}>
              <GhostAction icon={FilePlus2} onClick={onCreateCollection}>Crear colección</GhostAction>
            </div>
          </section>
        </div>

        <aside style={{ minWidth: 0, paddingTop: isDesktop ? 4 : 0, borderTop: isDesktop ? "none" : `1px solid ${K.border}`, ...(isDesktop ? { borderLeft: `1px solid ${K.border}`, paddingLeft: 28 } : { paddingTop: 26 }) }}>
          <SectionTitle>Actividad reciente</SectionTitle>
          {activity.length ? (
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
              {activity.map(a => {
                const meta = ACTIVITY_META[a.kind] ?? ACTIVITY_META.read;
                const Icon = meta.icon;
                return (
                  <li key={a.id} style={{ display: "flex", gap: 12 }}>
                    <span style={{ width: 28, height: 28, borderRadius: 12, background: K.sunken, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={14} color={K.textSoft} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, lineHeight: 1.4, color: K.text }}>{meta.verb} <strong style={{ fontWeight: 600 }}>«{a.title}»</strong></div>
                      <div style={{ fontSize: 12, color: K.textMute, marginTop: 2 }}>{formatRelative(a.at)}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState compact title="Sin actividad todavía" text="Lo que leas, guardes o edites aparecerá aquí." />
          )}
        </aside>
      </div>
    </ScreenScroll>
  );
}
