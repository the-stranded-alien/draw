"use client";

// Local boards: loading, autosave, switching, and backups. Boards live in
// IndexedDB with a per-board localStorage copy as a fallback.

import { useCallback, useEffect, useRef, useState } from "react";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import {
  createBoardId, exportLocalWorkspaceBackup, importLocalWorkspaceBackup, loadLocalWorkspace,
  removeLocalBoard, saveLocalBoard, setActiveLocalBoard,
  cleanTags, pruneSnapshots,
} from "@/lib/localWorkspace";
import type { LocalBoard } from "@/lib/localWorkspace";
import { downloadTextFile } from "@/lib/diagramFormats";
import { loadSceneInto, serializeScene } from "@/lib/fileIO";
import type { Notify } from "./Toasts";

export type SaveState = { kind: "loading" | "saving" | "saved" | "error"; at?: number };

const AUTOSAVE_MS = 300;
const fallbackKey = (id: string) => `forgeboard-backup-${id}`;

export function useBoards(api: ExcalidrawImperativeAPI | null, notify: Notify) {
  const [boards, setBoardsState] = useState<LocalBoard[]>([]);
  const [activeId, setActiveIdState] = useState<string>("");
  const [saveState, setSaveState] = useState<SaveState>({ kind: "loading" });
  const boardsRef = useRef<LocalBoard[]>([]);
  const activeIdRef = useRef("");
  const ready = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSaved = useRef("");

  const setBoards = useCallback((next: LocalBoard[] | ((current: LocalBoard[]) => LocalBoard[])) => {
    boardsRef.current = typeof next === "function" ? next(boardsRef.current) : next;
    setBoardsState(boardsRef.current);
  }, []);
  const setActive = useCallback((id: string) => {
    activeIdRef.current = id;
    setActiveIdState(id);
    setActiveLocalBoard(id);
  }, []);

  // Initial load, once the editor is ready.
  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    loadLocalWorkspace().then(({ boards: saved, activeBoardId }) => {
      if (cancelled) return;
      setBoards(saved);
      setActive(activeBoardId);
      const board = saved.find((entry) => entry.id === activeBoardId);
      lastSaved.current = board?.scene ?? "";
      if (board?.scene) loadSceneInto(api, board.scene);
      ready.current = true;
      setSaveState({ kind: "saved", at: board?.updatedAt });
    }).catch(() => {
      if (cancelled) return;
      const scene = localStorage.getItem(fallbackKey("board-default")) ?? localStorage.getItem("draw-excalidraw-scene") ?? "";
      setBoards([{ id: "board-default", name: "Untitled board", scene, updatedAt: Date.now() }]);
      setActive("board-default");
      if (scene) loadSceneInto(api, scene);
      ready.current = true;
      setSaveState({ kind: "error" });
      notify("Browser storage is unavailable. Export a backup to keep your work.");
    });
    return () => { cancelled = true; };
  }, [api, notify, setActive, setBoards]);

  const persist = useCallback(async () => {
    if (!api || !ready.current) return;
    const scene = serializeScene(api);
    const id = activeIdRef.current;
    if (scene === lastSaved.current) {
      setSaveState((current) => (current.kind === "saving" ? { kind: "saved", at: Date.now() } : current));
      return;
    }
    const previous = boardsRef.current.find((board) => board.id === id);
    const board: LocalBoard = { ...previous, id, name: previous?.name ?? "Untitled board", scene, updatedAt: Date.now() };
    try {
      try { localStorage.setItem(fallbackKey(id), scene); } catch { /* IndexedDB is the primary store. */ }
      const saved = await saveLocalBoard(board);
      lastSaved.current = scene;
      setBoards((current) => current.map((entry) => (entry.id === id ? saved : entry)));
      setSaveState({ kind: "saved", at: saved.updatedAt });
    } catch {
      setSaveState({ kind: "error" });
    }
  }, [api, setBoards]);

  /** Call on every editor change; saves after a short pause. */
  const scheduleSave = useCallback(() => {
    if (!ready.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { void persist(); }, AUTOSAVE_MS);
  }, [persist]);

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    await persist();
  }, [persist]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  // Save before the tab closes.
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === "hidden") void flush(); };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [flush]);

  const open = useCallback(async (id: string) => {
    if (!api || id === activeIdRef.current) return;
    await flush();
    const board = boardsRef.current.find((entry) => entry.id === id);
    if (!board) return;
    setActive(id);
    lastSaved.current = board.scene;
    loadSceneInto(api, board.scene);
    setSaveState({ kind: "saved", at: board.updatedAt });
  }, [api, flush, setActive]);

  const create = useCallback(async (name?: string) => {
    if (!api) return;
    await flush();
    const board: LocalBoard = { id: createBoardId(), name: name?.trim() || `Untitled board ${boardsRef.current.length + 1}`, scene: "", updatedAt: Date.now() };
    await saveLocalBoard(board);
    setBoards((current) => [board, ...current]);
    setActive(board.id);
    lastSaved.current = "";
    loadSceneInto(api, "");
    setSaveState({ kind: "saved", at: board.updatedAt });
  }, [api, flush, setActive, setBoards]);

  const rename = useCallback(async (id: string, name: string) => {
    const existing = boardsRef.current.find((board) => board.id === id);
    const trimmed = name.trim();
    if (!existing || !trimmed || trimmed === existing.name) return;
    const updated = { ...existing, name: trimmed };
    setBoards((current) => current.map((board) => (board.id === id ? updated : board)));
    await saveLocalBoard(updated);
  }, [setBoards]);

  const duplicate = useCallback(async (id: string) => {
    if (id === activeIdRef.current) await flush();
    const original = boardsRef.current.find((board) => board.id === id);
    if (!original) return;
    const copy: LocalBoard = { ...original, id: createBoardId(), name: `${original.name} copy`, updatedAt: Date.now(), snapshots: [] };
    await saveLocalBoard(copy);
    setBoards((current) => [copy, ...current]);
    notify(`Duplicated “${original.name}”`);
  }, [flush, notify, setBoards]);

  const remove = useCallback(async (id: string) => {
    const remaining = boardsRef.current.filter((board) => board.id !== id);
    if (!remaining.length) return;
    if (activeIdRef.current === id) await open(remaining[0].id);
    await removeLocalBoard(id);
    setBoards(remaining);
  }, [open, setBoards]);

  /** Saves the current board as a named version. */
  const saveVersion = useCallback(async (name: string) => {
    await flush();
    const board = boardsRef.current.find((entry) => entry.id === activeIdRef.current);
    if (!board) return;
    const label = name.trim() || `Version ${new Date().toLocaleString()}`;
    const now = Date.now();
    const saved = await saveLocalBoard({ ...board, snapshots: pruneSnapshots([...(board.snapshots ?? []), { scene: board.scene, updatedAt: now, name: label }]) });
    setBoards((current) => current.map((entry) => (entry.id === board.id ? saved : entry)));
    notify(`Saved version “${label}”`);
  }, [flush, notify, setBoards]);

  /** Restores a version of the active board, keeping the current state as a version so the restore can be undone. */
  const restoreVersion = useCallback(async (updatedAt: number) => {
    await flush();
    const board = boardsRef.current.find((entry) => entry.id === activeIdRef.current);
    const snapshot = board?.snapshots?.find((entry) => entry.updatedAt === updatedAt);
    if (!board || !snapshot || !api) return;
    const now = Date.now();
    const snapshots = board.scene && board.scene !== snapshot.scene
      ? pruneSnapshots([...(board.snapshots ?? []), { scene: board.scene, updatedAt: board.updatedAt, name: `Before restoring ${snapshot.name ? `“${snapshot.name}”` : new Date(snapshot.updatedAt).toLocaleString()}` }])
      : board.snapshots ?? [];
    const saved = await saveLocalBoard({ ...board, scene: snapshot.scene, updatedAt: now, snapshots, snapshotAt: now });
    setBoards((current) => current.map((entry) => (entry.id === board.id ? saved : entry)));
    lastSaved.current = snapshot.scene;
    loadSceneInto(api, snapshot.scene, false);
    notify(`Restored ${snapshot.name ? `“${snapshot.name}”` : `the version from ${new Date(snapshot.updatedAt).toLocaleString()}`}`);
  }, [api, flush, notify, setBoards]);

  const deleteVersion = useCallback(async (updatedAt: number) => {
    const board = boardsRef.current.find((entry) => entry.id === activeIdRef.current);
    if (!board) return;
    const saved = await saveLocalBoard({ ...board, snapshots: (board.snapshots ?? []).filter((entry) => entry.updatedAt !== updatedAt) });
    setBoards((current) => current.map((entry) => (entry.id === board.id ? saved : entry)));
  }, [setBoards]);

  const setTags = useCallback(async (id: string, tags: string[]) => {
    const board = boardsRef.current.find((entry) => entry.id === id);
    if (!board) return;
    const updated = { ...board, tags: cleanTags(tags) };
    setBoards((current) => current.map((entry) => (entry.id === id ? updated : entry)));
    await saveLocalBoard(updated);
  }, [setBoards]);

  const exportBackup = useCallback(async () => {
    try {
      await flush();
      const backup = await exportLocalWorkspaceBackup();
      downloadTextFile(`forgeboard-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(backup, null, 2), "application/json");
      notify(`Backup downloaded (${backup.boards.length} board${backup.boards.length === 1 ? "" : "s"})`);
    } catch {
      notify("Couldn't create the backup.");
    }
  }, [flush, notify]);

  const importBackup = useCallback(async (file: File) => {
    if (!api) return;
    try {
      await flush();
      const imported = await importLocalWorkspaceBackup(await file.text());
      setBoards(imported.boards);
      setActive(imported.activeBoardId);
      const board = imported.boards.find((entry) => entry.id === imported.activeBoardId);
      lastSaved.current = board?.scene ?? "";
      loadSceneInto(api, board?.scene ?? "");
      notify(`Restored ${imported.addedCount} board${imported.addedCount === 1 ? "" : "s"} from backup`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Couldn't read this backup.", { tone: "error" });
    }
  }, [api, flush, notify, setActive, setBoards]);

  const activeBoard = boards.find((board) => board.id === activeId);

  return {
    boards, activeBoard, saveState, scheduleSave, open, create, rename, duplicate, remove,
    saveVersion, restoreVersion, deleteVersion, setTags, exportBackup, importBackup,
  };
}

export type BoardsController = ReturnType<typeof useBoards>;
