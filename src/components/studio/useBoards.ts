"use client";

// Local boards: loading, autosave, switching, and backups. Boards live in
// IndexedDB with a per-board localStorage copy as a fallback.

import { useCallback, useEffect, useRef, useState } from "react";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import {
  createBoardId, exportLocalWorkspaceBackup, importLocalWorkspaceBackup, loadLocalWorkspace,
  removeLocalBoard, saveLocalBoard, setActiveLocalBoard,
} from "@/lib/localWorkspace";
import type { LocalBoard } from "@/lib/localWorkspace";
import { downloadTextFile } from "@/lib/diagramFormats";
import { loadSceneInto, serializeScene } from "@/lib/fileIO";

export type SaveState = { kind: "loading" | "saving" | "saved" | "error"; at?: number };

const AUTOSAVE_MS = 300;
const fallbackKey = (id: string) => `forgeboard-backup-${id}`;

export function useBoards(api: ExcalidrawImperativeAPI | null, notify: (message: string) => void) {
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
    const board: LocalBoard = { id, name: previous?.name ?? "Untitled board", scene, updatedAt: Date.now(), snapshots: previous?.snapshots, snapshotAt: previous?.snapshotAt };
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

  const create = useCallback(async () => {
    if (!api) return;
    await flush();
    const board: LocalBoard = { id: createBoardId(), name: `Untitled board ${boardsRef.current.length + 1}`, scene: "", updatedAt: Date.now() };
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

  const restoreSnapshot = useCallback(async (id: string) => {
    const board = boardsRef.current.find((entry) => entry.id === id);
    const snapshot = board?.snapshots?.at(-1);
    if (!board || !snapshot) return;
    const saved = await saveLocalBoard({ ...board, scene: snapshot.scene, updatedAt: Date.now(), snapshots: board.snapshots?.slice(0, -1) });
    setBoards((current) => current.map((entry) => (entry.id === id ? saved : entry)));
    if (id === activeIdRef.current && api) {
      lastSaved.current = snapshot.scene;
      loadSceneInto(api, snapshot.scene, false);
    }
    notify(`Restored the version from ${new Date(snapshot.updatedAt).toLocaleString()}`);
  }, [api, notify, setBoards]);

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
      notify(error instanceof Error ? error.message : "Couldn't read this backup.");
    }
  }, [api, flush, notify, setActive, setBoards]);

  const activeBoard = boards.find((board) => board.id === activeId);

  return { boards, activeBoard, saveState, scheduleSave, open, create, rename, duplicate, remove, restoreSnapshot, exportBackup, importBackup };
}

export type BoardsController = ReturnType<typeof useBoards>;
