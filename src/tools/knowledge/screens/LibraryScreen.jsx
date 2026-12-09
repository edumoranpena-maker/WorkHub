/**
 * LibraryScreen.jsx — "Biblioteca": every collection as a cover on a shelf.
 * Search + category filter + sort + "Crear colección". Filters live in this
 * screen's state (the screen stays mounted while a collection is open on top
 * of it, so they survive opening and going back).
 */
import { useState, useMemo } from "react";
import { Search, X, Plus, Library, SearchX, Clock, ArrowDownAZ } from "lucide-react";
import { ScreenScroll, EmptyState, PrimaryAction } from "../components/common.jsx";
import CollectionCard, { collectionActions } from "../components/CollectionCard.jsx";
import ActionMenu from "../components/ActionMenu.jsx";
import { K, serif, CATEGORIES } from "../theme.js";
import { plural } from "../utils.js";

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export default function LibraryScreen({ data, isDesktop, onOpenCollection, onOpenDocument, onEditCollection, onCreateCollection }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [sort, setSort] = useState("recent"); // recent | az
  const nav = { onOpenCollection, onOpenDocument, onEditCollection };

  const list = useMemo(() => {
    const q = norm(query.trim());
    return data.collections
      .filter(c => category === "Todas" || c.category === category)
      .filter(c => !q || norm(`${c.title} ${c.subtitle} ${c.description} ${c.category}`).includes(q))
      .sort((a, b) => sort === "az" ? a.title.localeCompare(b.title, "es") : new Date(b.updatedAt) - new Date(a.updatedAt));
  }, [data.collections, query, category, sort]);

  const filtering = query.trim() !== "" || category !== "Todas";
  const clear = () => { setQuery(""); setCategory("Todas"); };

  const sortActions = [
    { id: "recent", label: "Más recientes", icon: Clock, active: sort === "recent", onSelect: () => setSort("recent") },
    { id: "az", label: "Alfabético (A–Z)", icon: ArrowDownAZ, active: sort === "az", onSelect: () => setSort("az") },
  ];

  return (
    <ScreenScroll isDesktop={isDesktop}>
      <header style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 22 }}>
        <div>
          <h1 style={{ margin: 0, fontFamily: serif, fontSize: isDesktop ? 36 : 28, fontWeight: 700, letterSpacing: "-0.02em" }}>Biblioteca</h1>
          <p style={{ margin: "6px 0 0", fontSize: 14.5, color: K.textSoft }}>{plural(data.collections.length, "colección", "colecciones")}</p>
        </div>
        <PrimaryAction icon={Plus} onClick={onCreateCollection}>{isDesktop ? "Crear colección" : "Crear"}</PrimaryAction>
      </header>

      <div style={{ display: "flex", flexDirection: isDesktop ? "row" : "column", gap: 12, alignItems: isDesktop ? "center" : "stretch", marginBottom: 14 }}>
        <div style={{ position: "relative", flex: 1, maxWidth: isDesktop ? 420 : "none" }}>
          <Search size={17} color={K.textMute} style={{ position: "absolute", left: 13, top: 13 }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar colecciones…" aria-label="Buscar colecciones"
            style={{ width: "100%", boxSizing: "border-box", height: 43, borderRadius: 12, border: `1.5px solid ${K.border}`, background: K.surface, padding: "0 38px 0 38px", fontSize: 15, outline: "none", fontFamily: "inherit" }} />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Limpiar búsqueda"
              style={{ position: "absolute", right: 6, top: 6, width: 31, height: 31, borderRadius: 16, border: "none", background: "transparent", color: K.textMute, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <X size={16} />
            </button>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div className="no-scrollbar" role="group" aria-label="Filtrar por categoría" style={{ display: "flex", gap: 6, overflowX: "auto", flex: 1, minWidth: 0 }}>
            {["Todas", ...CATEGORIES].map(c => {
              const on = category === c;
              return (
                <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={on}
                  style={{ flexShrink: 0, height: 36, padding: "0 14px", borderRadius: 18, cursor: "pointer", fontSize: 13.5, fontWeight: 600, border: `1px solid ${on ? K.text : K.border}`, background: on ? K.text : "transparent", color: on ? K.bg : K.textSoft }}>
                  {c}
                </button>
              );
            })}
          </div>
          <ActionMenu actions={sortActions} label="Ordenar" triggerLabel={sort === "az" ? "A–Z" : "Recientes"} size={36} />
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={SearchX} title="Sin resultados"
          text={filtering ? "Ninguna colección coincide con tu búsqueda o filtros." : "Todavía no hay colecciones."}
          action={filtering ? { label: "Limpiar filtros", onClick: clear } : { label: "Crear colección", onClick: onCreateCollection }} />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(auto-fill, minmax(176px, 1fr))" : "repeat(2, minmax(0, 1fr))", gap: isDesktop ? "34px 28px" : "26px 16px", marginTop: 22 }}>
          {list.map(c => (
            <CollectionCard key={c.id} collection={c} data={data} onOpen={() => onOpenCollection(c.id)} actions={collectionActions(c, data, nav)} />
          ))}
          {!filtering && (
            <button type="button" onClick={onCreateCollection} aria-label="Crear colección"
              style={{ alignSelf: "start", width: "100%", aspectRatio: "5 / 7", borderRadius: "3px 8px 8px 3px", border: `2px dashed ${K.borderStrong}`, background: "transparent", color: K.textSoft, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13.5, fontWeight: 600 }}>
              <Library size={22} strokeWidth={1.6} />
              Nueva colección
            </button>
          )}
        </div>
      )}
    </ScreenScroll>
  );
}
