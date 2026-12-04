"use client";

// Forgeboard's app shell: header, docked library, canvas, and secondary
// surfaces. The canvas engine supplies the drawing toolbar and the
// properties panel; everything around them is Forgeboard's.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Excalidraw, hashElementsVersion, newElementWith } from "@excalidraw/excalidraw";
import type { AppState, ExcalidrawImperativeAPI, LibraryItems } from "@excalidraw/excalidraw/types";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import "@excalidraw/excalidraw/index.css";
import {
  BOUNDARIES, DRAG_MIME, LAYOUTS, applyCanvasDefaults, clientToScene, insertBoundary, insertCloudIcon,
  insertLayout, insertLibraryElements, insertStyleFrom, insertTemplate,
} from "@/lib/canvas";
import type { DragPayload, ScenePoint } from "@/lib/canvas";
import { CLOUD_ICONS_BY_ID } from "@/lib/cloudIcons";
import { exportBoard, importIntoBoard, IMPORT_ACCEPT } from "@/lib/fileIO";
import type { ExportFormat } from "@/lib/fileIO";
import { BUILT_IN_SHAPES, BUILT_IN_SHAPE_IDS } from "@/lib/libraryCatalog";
import type { ShapeItem } from "@/lib/libraryCatalog";
import { PREF_KEYS, isStringArray, readJsonPref, writePref } from "@/lib/preferences";
import { STARTER_TEMPLATES } from "@/lib/starterTemplates";
import { applyStylePreset } from "@/lib/stylePresets";
import type { StylePreset } from "@/lib/stylePresets";
import CommandPalette from "./CommandPalette";
import { useCommands } from "./commands";
import EmptyState from "./EmptyState";
import Header from "./Header";
import type { ViewState } from "./Header";
import LibraryPanel from "./LibraryPanel";
import type { LibraryPanelHandle, LibraryTab } from "./LibraryPanel";
import SettingsDialog from "./SettingsDialog";
import type { SettingsTab } from "./SettingsDialog";
import { AIDraftPanel, ReviewPanel } from "./ToolPanels";
import { ConfirmDialog } from "./ui";
import { useBoards } from "./useBoards";
import { useSettings } from "./useSettings";
import styles from "./Studio.module.css";

type Confirm = { kind: "delete-board"; id: string; name: string } | { kind: "clear-board" } | null;

const NARROW = 720;
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

function loadSavedLibrary(): LibraryItems {
  const parsed = readJsonPref<unknown[]>(PREF_KEYS.libraryItems, [], Array.isArray);
  // Earlier versions stored the built-in shapes here too; keep only user items.
  return (parsed as LibraryItems).filter((item) => item && typeof item === "object" && Array.isArray(item.elements) && !BUILT_IN_SHAPE_IDS.has(item.id));
}

export default function Studio() {
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const libraryRef = useRef<LibraryPanelHandle>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const settingsCtl = useSettings();
  const { settings, update: updateSettings, base } = settingsCtl;
  const [libraryOpen, setLibraryOpen] = useState(() => settings.openLibraryOnStart && window.innerWidth > NARROW);
  const [savedLibrary, setSavedLibrary] = useState<LibraryItems>(loadSavedLibrary);
  const [favorites, setFavorites] = useState<string[]>(() => readJsonPref(PREF_KEYS.favoriteIcons, [], isStringArray));
  const [recents, setRecents] = useState<string[]>(() => readJsonPref(PREF_KEYS.recentIcons, [], isStringArray));
  const [view, setView] = useState<ViewState>({ grid: false, snap: false, background: "#ffffff", hasSelection: false });
  const [isEmpty, setIsEmpty] = useState(false);
  const [sceneVersion, setSceneVersion] = useState(0);
  const [panel, setPanel] = useState<"review" | "ai" | null>(null);
  const [settingsDialog, setSettingsDialog] = useState<{ open: boolean; tab: SettingsTab }>({ open: false, tab: "appearance" });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [dragOver, setDragOver] = useState(false);

  const notify = useCallback((message: string) => apiRef.current?.setToast({ message, duration: 3000, closable: true }), []);
  const boards = useBoards(api, notify);
  const insertStyle = useMemo(() => insertStyleFrom(settings), [settings]);

  // ── Preferences ────────────────────────────────────────────────────────────

  // Boards store their own drawing defaults; re-apply the chosen ones after each board loads.
  const activeBoardId = boards.activeBoard?.id;
  const { canvasStyle, font, arrowType, strokeWidth } = settings;
  useEffect(() => {
    if (api) applyCanvasDefaults(api, { ...settings, canvasStyle, font, arrowType, strokeWidth });
    // Only the drawing defaults matter here; other settings changes shouldn't reset the current tool style.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, canvasStyle, font, arrowType, strokeWidth, activeBoardId]);

  useEffect(() => {
    // The canvas resizes with the panel; let the editor re-measure.
    const frame = requestAnimationFrame(() => apiRef.current?.refresh());
    return () => cancelAnimationFrame(frame);
  }, [libraryOpen, settings.density]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id];
      writePref(PREF_KEYS.favoriteIcons, JSON.stringify(next));
      return next;
    });
  }, []);

  const pushRecent = useCallback((id: string) => {
    setRecents((current) => {
      const next = [id, ...current.filter((entry) => entry !== id)].slice(0, 24);
      writePref(PREF_KEYS.recentIcons, JSON.stringify(next));
      return next;
    });
  }, []);

  // ── Editor change tracking ─────────────────────────────────────────────────

  const lastKey = useRef("");
  const panelRef = useRef(panel);
  useEffect(() => { panelRef.current = panel; }, [panel]);

  const handleChange = useCallback((elements: readonly ExcalidrawElement[], appState: AppState) => {
    const hasSelection = Object.values(appState.selectedElementIds).some(Boolean);
    setView((current) => (
      current.grid === appState.gridModeEnabled && current.snap === appState.objectsSnapModeEnabled
      && current.background === appState.viewBackgroundColor && current.hasSelection === hasSelection
        ? current
        : { grid: appState.gridModeEnabled, snap: appState.objectsSnapModeEnabled, background: appState.viewBackgroundColor, hasSelection }
    ));
    // Only content and saved canvas settings trigger a save; scrolling and selection don't.
    const key = `${hashElementsVersion(elements)}|${appState.viewBackgroundColor}|${appState.gridModeEnabled}`;
    if (key === lastKey.current) return;
    lastKey.current = key;
    setIsEmpty(!elements.some((element) => !element.isDeleted));
    if (panelRef.current === "review") setSceneVersion((version) => version + 1);
    boards.scheduleSave();
  }, [boards]);

  // ── Inserting library content ──────────────────────────────────────────────

  const savedShapes = useMemo<ShapeItem[]>(() => savedLibrary.map((item, index) => ({
    id: item.id, elements: item.elements, section: "Saved", custom: true, name: item.name || `Saved item ${savedLibrary.length - index}`,
  })), [savedLibrary]);

  const insert = useCallback(async (payload: DragPayload, at?: ScenePoint) => {
    const editor = apiRef.current;
    if (!editor) return;
    try {
      if (payload.kind === "icon") {
        const icon = CLOUD_ICONS_BY_ID.get(payload.id);
        if (!icon) return;
        await insertCloudIcon(editor, icon, insertStyle, at);
        pushRecent(icon.id);
      } else if (payload.kind === "boundary") {
        const preset = BOUNDARIES.find((entry) => entry.id === payload.id);
        if (preset) insertBoundary(editor, preset, insertStyle, at);
      } else if (payload.kind === "layout") {
        const layout = LAYOUTS.find((entry) => entry.id === payload.id);
        if (layout) insertLayout(editor, layout, insertStyle, at);
      } else if (payload.kind === "template") {
        const template = STARTER_TEMPLATES.find((entry) => entry.id === payload.id);
        if (template) await insertTemplate(editor, template.shapes, insertStyle, at);
      } else {
        const item = [...savedShapes, ...BUILT_IN_SHAPES].find((entry) => entry.id === payload.id);
        if (item) insertLibraryElements(editor, item.elements, insertStyle, at);
      }
      if (window.innerWidth <= NARROW) setLibraryOpen(false);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Couldn't add this item.");
    }
  }, [insertStyle, notify, pushRecent, savedShapes]);

  const applyStyle = useCallback((preset: StylePreset) => {
    if (apiRef.current) notify(applyStylePreset(apiRef.current, preset));
  }, [notify]);

  const saveSelectionToLibrary = useCallback(() => {
    const editor = apiRef.current;
    if (!editor) return;
    const selectedIds = editor.getAppState().selectedElementIds;
    const selected = editor.getSceneElements().filter((element) => selectedIds[element.id]);
    if (!selected.length) {
      notify("Select shapes on the canvas first.");
      return;
    }
    const boundText = editor.getSceneElements().filter((element) => element.type === "text" && element.containerId && selectedIds[element.containerId] && !selectedIds[element.id]);
    void editor.updateLibrary({
      libraryItems: [{ id: crypto.randomUUID(), status: "unpublished", created: Date.now(), elements: [...selected, ...boundText] }],
      merge: true,
      openLibraryMenu: false,
    });
    notify("Saved to your library");
  }, [notify]);

  const removeSaved = useCallback((id: string) => {
    void apiRef.current?.updateLibrary({ libraryItems: (items) => items.filter((item) => item.id !== id) });
  }, []);

  // ── Drag and drop from the library ─────────────────────────────────────────

  const onDragOverCapture = (event: React.DragEvent) => {
    if (!event.dataTransfer.types.includes(DRAG_MIME)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    if (!dragOver) setDragOver(true);
  };
  const onDropCapture = (event: React.DragEvent) => {
    setDragOver(false);
    const raw = event.dataTransfer.getData(DRAG_MIME);
    if (!raw || !apiRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    try { void insert(JSON.parse(raw) as DragPayload, clientToScene(apiRef.current, event.clientX, event.clientY)); }
    catch { /* Ignore malformed drag data. */ }
  };

  // ── Header actions ─────────────────────────────────────────────────────────

  const activeBoardName = boards.activeBoard?.name ?? "diagram";
  const runExport = useCallback(async (format: ExportFormat) => {
    const editor = apiRef.current;
    if (!editor) return;
    try { notify(await exportBoard(editor, format, activeBoardName)); }
    catch (error) { notify(error instanceof Error ? error.message : "Export failed."); }
  }, [activeBoardName, notify]);

  const runImport = useCallback(async (file?: File) => {
    const editor = apiRef.current;
    if (!editor || !file) return;
    try { notify(await importIntoBoard(editor, file)); }
    catch (error) { notify(error instanceof Error ? error.message : "Couldn't import this file."); }
  }, [notify]);

  const changeView = useCallback((change: Partial<Pick<ViewState, "grid" | "snap" | "background">>) => {
    const editor = apiRef.current;
    if (!editor) return;
    const current = editor.getAppState();
    editor.updateScene({
      appState: {
        gridModeEnabled: change.grid ?? current.gridModeEnabled,
        objectsSnapModeEnabled: change.snap ?? current.objectsSnapModeEnabled,
        viewBackgroundColor: change.background ?? current.viewBackgroundColor,
      },
    });
  }, []);

  const createBoard = useCallback(async () => {
    await boards.create();
    changeView({ grid: settings.gridOnNewBoards, snap: settings.snapOnNewBoards, background: settings.canvasBackground });
  }, [boards, changeView, settings.canvasBackground, settings.gridOnNewBoards, settings.snapOnNewBoards]);

  const zoom = useCallback((mode: "fit" | "selection" | "reset") => {
    const editor = apiRef.current;
    if (!editor) return;
    const elements = editor.getSceneElements();
    if (mode === "reset") {
      editor.updateScene({ appState: { zoom: { value: 1 as AppState["zoom"]["value"] } } });
      return;
    }
    const selectedIds = editor.getAppState().selectedElementIds;
    const target = mode === "selection" ? elements.filter((element) => selectedIds[element.id]) : elements;
    if (target.length) editor.scrollToContent(target, { fitToContent: true, animate: true });
  }, []);

  const clearBoard = useCallback(() => {
    const editor = apiRef.current;
    if (!editor) return;
    editor.updateScene({
      elements: editor.getSceneElements().map((element) => newElementWith(element, { isDeleted: true })),
      captureUpdate: "IMMEDIATELY",
    });
    notify("Board cleared. Undo restores it.");
  }, [notify]);

  const requestClear = useCallback(() => {
    if (settings.confirmClear) setConfirm({ kind: "clear-board" });
    else clearBoard();
  }, [clearBoard, settings.confirmClear]);

  const openLibrary = useCallback((tab?: LibraryTab) => {
    setLibraryOpen(true);
    requestAnimationFrame(() => libraryRef.current?.focusSearch(tab));
  }, []);

  const openSettings = useCallback((tab?: SettingsTab) => setSettingsDialog({ open: true, tab: tab ?? "appearance" }), []);

  const commands = useCommands({
    open: paletteOpen,
    settings, updateSettings, boards: boards.boards, activeBoardId, view, favorites, recents,
    onOpenBoard: (id) => void boards.open(id),
    onCreateBoard: () => void createBoard(),
    onImport: () => importInputRef.current?.click(),
    onExport: (format) => void runExport(format),
    onViewChange: changeView,
    onZoom: zoom,
    onOpenSettings: openSettings,
    onOpenPanel: setPanel,
    onOpenLibrary: openLibrary,
    onToggleLibrary: () => setLibraryOpen((open) => !open),
    onInsert: (payload) => void insert(payload),
    onClearBoard: requestClear,
  });

  // ── Keyboard shortcuts (capture phase, ahead of the editor's own) ─────────

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (mod && !event.shiftKey && !event.altKey && key === "k") {
        event.preventDefault();
        event.stopPropagation();
        setPaletteOpen((open) => !open);
        return;
      }
      if (isTyping(event.target)) return;
      if (!mod && !event.altKey && event.key === "/") { event.preventDefault(); event.stopPropagation(); openLibrary(); }
      else if (mod && key === "\\") { event.preventDefault(); setLibraryOpen((open) => !open); }
      else if (mod && key === ",") { event.preventDefault(); event.stopPropagation(); openSettings(); }
      else if (mod && !event.shiftKey && key === "o") { event.preventDefault(); event.stopPropagation(); importInputRef.current?.click(); }
      else if (mod && !event.shiftKey && key === "s") { event.preventDefault(); event.stopPropagation(); void runExport("forgeboard"); }
      else if (event.shiftKey && event.altKey && event.code === "KeyC") { event.preventDefault(); event.stopPropagation(); void runExport("clipboard"); }
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [openLibrary, openSettings, runExport]);

  const initialData = useMemo(() => ({ libraryItems: loadSavedLibrary() }), []);

  return (
    <div className={styles.app}>
      <Header
        settings={settings}
        base={base}
        libraryOpen={libraryOpen}
        boards={boards.boards}
        activeBoard={boards.activeBoard}
        saveState={boards.saveState}
        view={view}
        onToggleLibrary={() => setLibraryOpen((open) => !open)}
        onSettings={updateSettings}
        onOpenBoard={(id) => void boards.open(id)}
        onCreateBoard={() => void createBoard()}
        onRenameBoard={(id, name) => void boards.rename(id, name)}
        onDuplicateBoard={(id) => void boards.duplicate(id)}
        onRestoreSnapshot={(id) => void boards.restoreSnapshot(id)}
        onDeleteBoard={(id) => setConfirm({ kind: "delete-board", id, name: boards.boards.find((board) => board.id === id)?.name ?? "this board" })}
        onImport={() => importInputRef.current?.click()}
        onExport={(format) => void runExport(format)}
        onViewChange={changeView}
        onZoom={zoom}
        onOpenSettings={openSettings}
        onOpenPanel={setPanel}
        onOpenPalette={() => setPaletteOpen(true)}
        onClearBoard={requestClear}
      />

      <div className={styles.body}>
        {libraryOpen && (
          <LibraryPanel
            ref={libraryRef}
            base={base}
            settings={settings}
            onSettings={updateSettings}
            savedShapes={savedShapes}
            favorites={favorites}
            recents={recents}
            onToggleFavorite={toggleFavorite}
            onInsert={(payload) => void insert(payload)}
            onApplyStyle={applyStyle}
            hasSelection={view.hasSelection}
            onSaveSelection={saveSelectionToLibrary}
            onRemoveSaved={removeSaved}
            onClose={() => setLibraryOpen(false)}
          />
        )}

        <main className={styles.canvas} data-drag-over={dragOver || undefined} onDragOverCapture={onDragOverCapture} onDragLeave={() => setDragOver(false)} onDropCapture={onDropCapture}>
          <Excalidraw
            excalidrawAPI={(instance) => { apiRef.current = instance; setApi(instance); }}
            initialData={initialData}
            theme={base}
            onChange={handleChange}
            onLibraryChange={(items) => {
              const userItems = items.filter((item) => !BUILT_IN_SHAPE_IDS.has(item.id));
              setSavedLibrary(userItems);
              writePref(PREF_KEYS.libraryItems, JSON.stringify(userItems));
            }}
            aiEnabled={false}
            autoFocus
            handleKeyboardGlobally
            UIOptions={{
              canvasActions: {
                changeViewBackgroundColor: false,
                clearCanvas: false,
                export: false,
                loadScene: false,
                saveAsImage: false,
                saveToActiveFile: false,
                toggleTheme: null,
              },
            }}
          />
          {isEmpty && settings.showEmptyGuide && boards.saveState.kind !== "loading" && (
            <EmptyState
              onBrowseIcons={() => openLibrary("cloud")}
              onTemplates={() => openLibrary("templates")}
              onImport={() => importInputRef.current?.click()}
              onPalette={() => setPaletteOpen(true)}
            />
          )}
          {api && panel === "review" && <ReviewPanel api={api} sceneVersion={sceneVersion} onClose={() => setPanel(null)} />}
          {api && panel === "ai" && <AIDraftPanel api={api} onClose={() => setPanel(null)} />}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} commands={commands} />

      <SettingsDialog
        open={settingsDialog.open}
        tab={settingsDialog.tab}
        onTabChange={(tab) => setSettingsDialog({ open: true, tab })}
        onOpenChange={(open) => setSettingsDialog((current) => ({ ...current, open }))}
        settings={settingsCtl}
        saveState={boards.saveState}
        boardCount={boards.boards.length}
        onExportBackup={() => void boards.exportBackup()}
        onImportBackup={() => backupInputRef.current?.click()}
      />

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.kind === "delete-board" ? "Delete board?" : "Clear this board?"}
        message={confirm?.kind === "delete-board"
          ? `“${confirm.name}” and its saved versions will be removed from this browser. This can't be undone.`
          : "Everything on this board will be removed. You can undo this until you switch boards or reload."}
        confirmLabel={confirm?.kind === "delete-board" ? "Delete board" : "Clear board"}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm?.kind === "delete-board") void boards.remove(confirm.id);
          else if (confirm?.kind === "clear-board") clearBoard();
          setConfirm(null);
        }}
      />

      <input ref={importInputRef} type="file" hidden accept={IMPORT_ACCEPT} onChange={(event) => { void runImport(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
      <input
        ref={backupInputRef}
        type="file"
        hidden
        accept=".json,application/json"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) void boards.importBackup(file).then(() => { settingsCtl.reload(); setFavorites(readJsonPref(PREF_KEYS.favoriteIcons, [], isStringArray)); });
          event.currentTarget.value = "";
        }}
      />
    </div>
  );
}
