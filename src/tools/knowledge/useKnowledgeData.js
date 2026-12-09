/**
 * useKnowledgeData.js — Knowledge's data layer.
 *
 * Today it is seeded from mockKnowledge.js and lives in React state (memory
 * only: nothing is written to localStorage or any provisional store, and it
 * resets when the Portal closes). Screens never touch the mock arrays; they
 * only call this hook's getters/actions, so connecting Supabase later means
 * replacing the body of this hook — the screens keep the same contract.
 */
import { useState, useMemo, useCallback } from "react";
import {
  COLLECTIONS, CHAPTERS, DOCUMENTS, READING_PROGRESS, SAVED_ITEMS, ACTIVITY,
} from "./data/mockKnowledge.js";
import { uid } from "./utils.js";

export function useKnowledgeData() {
  const [collections, setCollections] = useState(COLLECTIONS);
  const [chapters, setChapters] = useState(CHAPTERS);
  const [documents, setDocuments] = useState(DOCUMENTS);
  const [progress, setProgressState] = useState(READING_PROGRESS);
  const [saved, setSaved] = useState(SAVED_ITEMS);
  const [activity, setActivity] = useState(ACTIVITY);

  const index = useMemo(() => ({
    col: new Map(collections.map(c => [c.id, c])),
    ch: new Map(chapters.map(c => [c.id, c])),
    doc: new Map(documents.map(d => [d.id, d])),
  }), [collections, chapters, documents]);

  // ── Getters ────────────────────────────────────────────────────────────
  const getCollection = useCallback((id) => index.col.get(id) ?? null, [index]);
  const getChapter = useCallback((id) => index.ch.get(id) ?? null, [index]);
  const getDocument = useCallback((id) => index.doc.get(id) ?? null, [index]);

  const getChapters = useCallback(
    (collectionId) => chapters.filter(c => c.collectionId === collectionId).sort((a, b) => a.order - b.order),
    [chapters]);
  const getChapterDocuments = useCallback(
    (chapterId) => documents.filter(d => d.chapterId === chapterId).sort((a, b) => a.order - b.order),
    [documents]);
  const getCollectionDocuments = useCallback((collectionId) => {
    return getChapters(collectionId).flatMap(ch => getChapterDocuments(ch.id));
  }, [getChapters, getChapterDocuments]);

  const getProgress = useCallback((docId) => progress[docId]?.value ?? 0, [progress]);

  const getCollectionProgress = useCallback((collectionId) => {
    const docs = getCollectionDocuments(collectionId);
    if (!docs.length) return { value: 0, done: 0, total: 0 };
    const sum = docs.reduce((acc, d) => acc + (progress[d.id]?.value ?? 0), 0);
    const done = docs.filter(d => (progress[d.id]?.value ?? 0) >= 1).length;
    return { value: sum / docs.length, done, total: docs.length };
  }, [getCollectionDocuments, progress]);

  // Where "Continuar leyendo" should land inside a collection: the most
  // recently read unfinished document, else the first unread one, else null.
  const getResumeDocument = useCallback((collectionId) => {
    const docs = getCollectionDocuments(collectionId);
    const started = docs
      .filter(d => { const v = progress[d.id]?.value ?? 0; return v > 0 && v < 1; })
      .sort((a, b) => new Date(progress[b.id].lastReadAt) - new Date(progress[a.id].lastReadAt));
    if (started[0]) return started[0];
    return docs.find(d => (progress[d.id]?.value ?? 0) < 1) ?? null;
  }, [getCollectionDocuments, progress]);

  const continueReading = useMemo(() => {
    return documents
      .filter(d => { const v = progress[d.id]?.value ?? 0; return v > 0 && v < 1; })
      .sort((a, b) => new Date(progress[b.id].lastReadAt) - new Date(progress[a.id].lastReadAt));
  }, [documents, progress]);

  const isSaved = useCallback((type, refId) => saved.some(s => s.type === type && s.refId === refId), [saved]);

  // ── Actions ────────────────────────────────────────────────────────────
  const logActivity = useCallback((kind, targetType, targetId) => {
    setActivity(prev => [{ id: uid("act"), kind, targetType, targetId, at: new Date().toISOString() }, ...prev].slice(0, 30));
  }, []);

  const createCollection = useCallback(({ title, subtitle = "", description = "", category, cover, featured = false }) => {
    const now = new Date().toISOString();
    const col = {
      id: uid("c"), title: title.trim(), subtitle: subtitle.trim(), description: description.trim(),
      category, cover, featured, createdAt: now, updatedAt: now,
    };
    setCollections(prev => [col, ...prev]);
    logActivity("create", "collection", col.id);
    return col;
  }, [logActivity]);

  const updateCollection = useCallback((id, { title, subtitle = "", description = "", category, cover, featured }) => {
    setCollections(prev => prev.map(c => c.id === id
      ? { ...c, title: title.trim(), subtitle: subtitle.trim(), description: description.trim(), category, cover, featured: !!featured, updatedAt: new Date().toISOString() }
      : c));
  }, []);

  const createChapter = useCallback((collectionId, title) => {
    const order = chapters.filter(c => c.collectionId === collectionId).length + 1;
    const ch = { id: uid("ch"), collectionId, order, title: title.trim() };
    setChapters(prev => [...prev, ch]);
    setCollections(prev => prev.map(c => c.id === collectionId ? { ...c, updatedAt: new Date().toISOString() } : c));
    return ch;
  }, [chapters]);

  const createDocument = useCallback((chapterId, title) => {
    const chapter = index.ch.get(chapterId);
    if (!chapter) return null;
    const order = documents.filter(d => d.chapterId === chapterId).length + 1;
    const d = {
      id: uid("d"), chapterId, collectionId: chapter.collectionId, order, title: title.trim(),
      updatedAt: new Date().toISOString(),
      blocks: [{ id: uid("b"), type: "paragraph", text: "" }],
    };
    setDocuments(prev => [...prev, d]);
    setCollections(prev => prev.map(c => c.id === chapter.collectionId ? { ...c, updatedAt: d.updatedAt } : c));
    logActivity("create", "document", d.id);
    return d;
  }, [documents, index, logActivity]);

  // `patch` is an object or a function (doc) => object, so block-level edits
  // can be applied atomically against the latest document state.
  const updateDocument = useCallback((id, patch) => {
    setDocuments(prev => prev.map(d => d.id === id
      ? { ...d, ...(typeof patch === "function" ? patch(d) : patch), updatedAt: new Date().toISOString() }
      : d));
  }, []);

  const setProgress = useCallback((docId, value) => {
    setProgressState(prev => ({ ...prev, [docId]: { value, lastReadAt: new Date().toISOString() } }));
  }, []);

  // Opening a document counts as a read: refreshes lastReadAt (keeps the
  // value) and logs one activity entry, deduped against the latest one.
  const touchRead = useCallback((docId) => {
    setProgressState(prev => ({ ...prev, [docId]: { value: prev[docId]?.value ?? 0, lastReadAt: new Date().toISOString() } }));
    setActivity(prev => {
      if (prev[0]?.kind === "read" && prev[0].targetId === docId) return prev;
      return [{ id: uid("act"), kind: "read", targetType: "document", targetId: docId, at: new Date().toISOString() }, ...prev].slice(0, 30);
    });
  }, []);

  // item: { type: 'document'|'chapter'|'fragment', refId, documentId?, text? }
  const toggleSaved = useCallback((item) => {
    const exists = saved.some(s => s.type === item.type && s.refId === item.refId);
    if (exists) {
      setSaved(prev => prev.filter(s => !(s.type === item.type && s.refId === item.refId)));
    } else {
      setSaved(prev => [{ id: uid("s"), ...item, savedAt: new Date().toISOString() }, ...prev]);
      logActivity("save", item.type === "fragment" ? "document" : item.type, item.type === "fragment" ? item.documentId : item.refId);
    }
  }, [saved, logActivity]);

  return {
    collections, chapters, documents, saved, activity, continueReading,
    getCollection, getChapter, getDocument,
    getChapters, getChapterDocuments, getCollectionDocuments,
    getProgress, getCollectionProgress, getResumeDocument,
    isSaved, toggleSaved,
    createCollection, updateCollection, createChapter, createDocument, updateDocument,
    setProgress, touchRead, logActivity,
  };
}
