"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Excalidraw, MainMenu, newElementWith, serializeAsJSON,
  exportToBlob, exportToSvg, exportToClipboard, restore,
} from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI, LibraryItems, ToolType } from "@excalidraw/excalidraw/types";
import type { Arrowhead } from "@excalidraw/excalidraw/element/types";
import "@excalidraw/excalidraw/index.css";
import { LIBRARY_ITEMS } from "@/lib/libraryItems";
import {
  addSkeletonToScene, downloadTextFile, exportDrawio, exportMermaid, exportPlantUml, importDrawio, importInfrastructureWithSummary, importPlantUml, shapesToSceneData, shapesToSkeleton,
} from "@/lib/diagramFormats";
import { parseMermaidToExcalidraw } from "@excalidraw/mermaid-to-excalidraw";
import { getAwsServiceIconsForLabel } from "@/lib/awsServiceIcons";
import EngineeringPanel from "@/components/EngineeringPanel";
import {
  createBoardId, exportLocalWorkspaceBackup, importLocalWorkspaceBackup, loadLocalWorkspace, removeLocalBoard, saveLocalBoard, setActiveLocalBoard,
} from "@/lib/localWorkspace";
import type { LocalBoard } from "@/lib/localWorkspace";
import {
  Copy, ImageDown, FileCode2, Expand, Minimize, Sun, Moon, Download, Upload, Layers, SlidersHorizontal, Grid3X3, ZoomIn, Magnet, MousePointer2, Square, Circle, Diamond, Type, PanelsTopLeft, Hand, ArrowRight, Shapes,
} from "lucide-react";

// ── Persistence ───────────────────────────────────────────────────────────────
const STORAGE_KEY = "draw-excalidraw-scene";
function loadSavedScene() {
  try { const r = localStorage.getItem(STORAGE_KEY); return r ? JSON.parse(r) : null; }
  catch { return null; }
}
function loadSavedLibrary() {
  try {
    const saved = localStorage.getItem("forgeboard-library-items");
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) && parsed.length ? parsed : LIBRARY_ITEMS;
  } catch { return LIBRARY_ITEMS; }
}
function loadSavedTheme(): "light" | "dark" {
  try { return localStorage.getItem("forgeboard-theme") === "dark" ? "dark" : "light"; }
  catch { return "light"; }
}

async function addInfrastructureShapes(api: ExcalidrawImperativeAPI, shapes: ReturnType<typeof importInfrastructureWithSummary>["shapes"]) {
  const iconizedShapes = shapes.map((shape) => {
    if (shape.type !== "rectangle" || !shape.text) return shape;
    const [icon] = getAwsServiceIconsForLabel(shape.text);
    return icon ? { ...shape, imageSource: icon.src } : shape;
  });
  const imported = await shapesToSceneData(iconizedShapes);
  addSkeletonToScene(api, imported.skeleton, imported.files);
}

// ── Shared icon button ────────────────────────────────────────────────────────
function IconBtn({
  title, onClick, children, disabled, active,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  active?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 28, height: 28,
        display: "flex", alignItems: "center", justifyContent: "center",
        borderRadius: 6,
        border: active ? "1px solid var(--color-primary, #6965db)" : "1px solid transparent",
        background: active
          ? "var(--color-primary-light, #e0dfff)"
          : hovered ? "var(--color-surface-high, rgba(128,128,128,0.15))" : "transparent",
        color: active
          ? "var(--color-primary, #6965db)"
          : "var(--color-on-surface, #888)",
        cursor: disabled ? "default" : "pointer",
        padding: 0,
        opacity: disabled ? 0.4 : 1,
        transition: "background 100ms, color 100ms, border-color 100ms",
      }}
    >
      {children}
    </button>
  );
}

const Divider = () => (
  <div style={{
    width: 1, height: 16, flexShrink: 0,
    background: "var(--color-border-outline-variant, rgba(128,128,128,0.25))",
  }} />
);

const DRAW_TOOLS: { label: string; type: ToolType; icon: typeof Layers }[] = [
  { label: "Select", type: "selection", icon: MousePointer2 },
  { label: "Rectangle", type: "rectangle", icon: Square },
  { label: "Ellipse", type: "ellipse", icon: Circle },
  { label: "Diamond", type: "diamond", icon: Diamond },
  { label: "Arrow connector", type: "arrow", icon: ArrowRight },
  { label: "Text", type: "text", icon: Type },
  { label: "Frame", type: "frame", icon: PanelsTopLeft },
  { label: "Pan", type: "hand", icon: Hand },
];

// ── Top-right toolbar ─────────────────────────────────────────────────────────
function TopBar({
  apiRef, theme, onToggleTheme, onOpenTools, selectedIds,
}: {
  apiRef: React.RefObject<ExcalidrawImperativeAPI | null>;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenTools: () => void;
  selectedIds: string[];
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [gridEnabled, setGridEnabled] = useState(() => apiRef.current?.getAppState().gridModeEnabled ?? false);
  const [snapEnabled, setSnapEnabled] = useState(() => apiRef.current?.getAppState().objectsSnapModeEnabled ?? false);
  const importRef = useRef<HTMLInputElement>(null);
  const selectedElements = apiRef.current?.getSceneElements().filter((element) => selectedIds.includes(element.id)) ?? [];
  const firstSelected = selectedElements[0];
  const fillColor = firstSelected?.backgroundColor && /^#[0-9a-f]{6}$/i.test(firstSelected.backgroundColor) ? firstSelected.backgroundColor : "#ffffff";
  const strokeColor = firstSelected?.strokeColor && /^#[0-9a-f]{6}$/i.test(firstSelected.strokeColor) ? firstSelected.strokeColor : "#202a36";
  const setSelectedProperty = (property: "backgroundColor" | "strokeColor" | "strokeWidth" | "opacity" | "startArrowhead" | "endArrowhead", value: string | number | Arrowhead | null) => {
    const api = apiRef.current;
    if (!api || !selectedIds.length) return;
    const selected = new Set(selectedIds);
    const arrowheadProperty = property === "startArrowhead" || property === "endArrowhead";
    api.updateScene({ elements: api.getSceneElements().map((element) => selected.has(element.id) && (!arrowheadProperty || element.type === "arrow" || element.type === "line") ? newElementWith(element, { [property]: value } as never) : element), captureUpdate: "IMMEDIATELY" });
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const copyImage = useCallback(async () => {
    const api = apiRef.current;
    if (!api) return;
    try {
      await exportToClipboard({
        elements: api.getSceneElements(),
        appState: { ...api.getAppState(), exportBackground: true },
        files: api.getFiles(),
        type: "png",
      });
      api.setToast({ message: "Copied to clipboard ✓", duration: 2000 });
    } catch {
      api.setToast({ message: "Copy failed — try export instead", duration: 2500 });
    }
  }, [apiRef]);

  const savePng = useCallback(async () => {
    const api = apiRef.current;
    if (!api) return;
    try {
      const blob = await exportToBlob({
        elements: api.getSceneElements(),
        appState: { ...api.getAppState(), exportBackground: true },
        files: api.getFiles(),
        exportPadding: 16,
      });
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement("a"), { href: url, download: "drawing.png" }).click();
      URL.revokeObjectURL(url);
    } catch {
      api.setToast({ message: "PNG export failed", duration: 2000 });
    }
  }, [apiRef]);

  const saveSvg = useCallback(async () => {
    const api = apiRef.current;
    if (!api) return;
    try {
      const svg = await exportToSvg({
        elements: api.getSceneElements(),
        appState: { ...api.getAppState(), exportBackground: true },
        files: api.getFiles(),
        exportPadding: 16,
      });
      const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement("a"), { href: url, download: "drawing.svg" }).click();
      URL.revokeObjectURL(url);
    } catch {
      api?.setToast({ message: "SVG export failed", duration: 2000 });
    }
  }, [apiRef]);

  const saveScene = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    const json = serializeAsJSON(api.getSceneElements(), api.getAppState(), api.getFiles(), "local");
    downloadTextFile("forgeboard-diagram.excalidraw", json, "application/json");
  }, [apiRef]);

  const saveDrawio = useCallback(() => {
    const api = apiRef.current;
    if (api) downloadTextFile("forgeboard-diagram.drawio", exportDrawio(api.getSceneElements(), api.getFiles()), "application/xml");
  }, [apiRef]);

  const saveMermaid = useCallback(() => {
    const api = apiRef.current;
    if (api) downloadTextFile("forgeboard-diagram.mmd", exportMermaid(api.getSceneElements()), "text/plain");
  }, [apiRef]);

  const savePlantUml = useCallback(() => {
    const api = apiRef.current;
    if (api) downloadTextFile("forgeboard-diagram.puml", exportPlantUml(api.getSceneElements()), "text/plain");
  }, [apiRef]);

  const savePortableHtml = useCallback(async () => {
    const api = apiRef.current;
    if (!api) return;
    try {
      const svg = await exportToSvg({
        elements: api.getSceneElements(),
        appState: { ...api.getAppState(), exportBackground: true },
        files: api.getFiles(),
        exportPadding: 24,
      });
      const svgMarkup = new XMLSerializer().serializeToString(svg);
      const scene = serializeAsJSON(api.getSceneElements(), api.getAppState(), api.getFiles(), "local").replace(/</g, "\\u003c");
      const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forgeboard diagram</title><style>body{margin:0;padding:32px;background:#f6f7f9;color:#222;font:14px system-ui,sans-serif}main{max-width:1200px;margin:auto}svg{display:block;width:100%;height:auto;background:white;border:1px solid #ddd;border-radius:10px}h1{font-size:18px}</style><main><h1>Forgeboard diagram</h1>${svgMarkup}<script type="application/json" id="forgeboard-scene">${scene}</script></main></html>`;
      downloadTextFile("forgeboard-diagram.html", html, "text/html");
    } catch { api.setToast({ message: "Portable HTML export failed", duration: 2200 }); }
  }, [apiRef]);

  const loadScene = useCallback(async (file?: File) => {
    const api = apiRef.current;
    if (!api || !file) return;
    try {
      const text = await file.text();
      const extension = file.name.toLowerCase().split(".").pop();
      let importMessage = "Diagram imported";
      if (extension === "drawio" || extension === "xml" || text.trimStart().startsWith("<mxfile")) {
        const imported = await shapesToSceneData(await importDrawio(text));
        addSkeletonToScene(api, imported.skeleton, imported.files);
        importMessage = "Imported common diagrams.net shapes and connectors. Group hierarchy and advanced styling may be simplified.";
        if (/image=(?:https?:|\/\/)/i.test(text)) importMessage += " External image URLs are not fetched.";
      } else if (["tf", "yaml", "yml", "template"].includes(extension ?? "")) {
        const result = importInfrastructureWithSummary(text, extension ?? "");
        if (!result.resourceCount) throw new Error(`${result.sourceType} import found no supported resources.`);
        await addInfrastructureShapes(api, result.shapes);
        importMessage = `Imported ${result.resourceCount} ${result.sourceType} resources. ${result.notes.join("; ")}.`;
      } else if (["puml", "plantuml"].includes(extension ?? "") || /^@startuml/i.test(text.trim())) {
        addSkeletonToScene(api, shapesToSkeleton(importPlantUml(text)));
        importMessage = "Imported common PlantUML components and relationships. Layout directives and advanced syntax may be simplified.";
      } else if (["mmd", "mermaid"].includes(extension ?? "") || /^(?:flowchart|graph|sequenceDiagram|classDiagram|stateDiagram)/m.test(text.trim())) {
        const parsed = await parseMermaidToExcalidraw(text);
        addSkeletonToScene(api, parsed.elements as never[], parsed.files);
        importMessage = "Imported an editable Mermaid diagram. Some styles and advanced Mermaid features may be simplified.";
      } else {
        const payload = JSON.parse(text);
        if (payload && typeof payload === "object" && "Resources" in payload) {
          const result = importInfrastructureWithSummary(text, "json");
          if (!result.resourceCount) throw new Error("CloudFormation import found no supported resources.");
          await addInfrastructureShapes(api, result.shapes);
          importMessage = `Imported ${result.resourceCount} CloudFormation resources. ${result.notes.join("; ")}.`;
        } else {
          const restored = restore(payload, api.getAppState(), api.getSceneElements());
          api.updateScene({ elements: restored.elements, appState: restored.appState, captureUpdate: "IMMEDIATELY" });
          api.addFiles(Object.values(restored.files));
          api.scrollToContent(restored.elements, { fitToContent: true });
        }
      }
      api.setToast({ message: importMessage, duration: importMessage === "Diagram imported" ? 2000 : 6000 });
    } catch (error) {
      api.setToast({ message: error instanceof Error ? error.message : "Could not import this diagram file", duration: 3000 });
    }
    if (importRef.current) importRef.current.value = "";
  }, [apiRef]);

  return (
    <div className="forgeboard-toolbar">
      <span className="workspace-brand" title="Self-hosted engineering diagram workspace">FORGEBOARD</span>
      <Divider />
      <button className="toolbar-action" onClick={onOpenTools} title="Workspace tools and component library (⌘K / Ctrl+K)"><Layers size={14} />Workspace</button>
      <div className="inspector-anchor">
        <button className={inspectorOpen ? "toolbar-action inspector-toggle active" : "toolbar-action inspector-toggle"} onClick={() => setInspectorOpen((open) => !open)} aria-expanded={inspectorOpen} title="Selection inspector"><SlidersHorizontal size={14} />Inspector{selectedIds.length > 0 && <span className="selection-count">{selectedIds.length}</span>}</button>
        {inspectorOpen && <section className="inspector-popover" aria-label="Selection properties">
          <div className="inspector-heading"><div><strong>Properties</strong><small>{selectedIds.length ? `${selectedIds.length} selected` : "Select elements to edit"}</small></div><button onClick={() => setInspectorOpen(false)} aria-label="Close inspector">×</button></div>
          {selectedIds.length > 0 ? <>
            <label className="inspector-color"><span>Fill</span><input type="color" value={fillColor} onChange={(event) => setSelectedProperty("backgroundColor", event.target.value)} /></label>
            <label className="inspector-color"><span>Stroke</span><input type="color" value={strokeColor} onChange={(event) => setSelectedProperty("strokeColor", event.target.value)} /></label>
            <label className="inspector-field"><span>Line width</span><select value={firstSelected?.strokeWidth ?? 1} onChange={(event) => setSelectedProperty("strokeWidth", Number(event.target.value))}>{[1, 2, 4, 6].map((width) => <option key={width} value={width}>{width}px</option>)}</select></label>
            <label className="inspector-field"><span>Opacity</span><input type="range" min="20" max="100" step="10" value={firstSelected?.opacity ?? 100} onChange={(event) => setSelectedProperty("opacity", Number(event.target.value))} /></label>
            {firstSelected && (firstSelected.type === "arrow" || firstSelected.type === "line") && <>
              <label className="inspector-field"><span>Start endpoint</span><select value={firstSelected.startArrowhead ?? "none"} onChange={(event) => setSelectedProperty("startArrowhead", event.target.value === "none" ? null : event.target.value as Arrowhead)}><option value="none">None</option>{["arrow", "triangle", "bar", "dot", "circle", "diamond", "crowfoot_one", "crowfoot_many"].map((head) => <option key={head} value={head}>{head.replaceAll("_", " ")}</option>)}</select></label>
              <label className="inspector-field"><span>End endpoint</span><select value={firstSelected.endArrowhead ?? "none"} onChange={(event) => setSelectedProperty("endArrowhead", event.target.value === "none" ? null : event.target.value as Arrowhead)}><option value="none">None</option>{["arrow", "triangle", "bar", "dot", "circle", "diamond", "crowfoot_one", "crowfoot_many"].map((head) => <option key={head} value={head}>{head.replaceAll("_", " ")}</option>)}</select></label>
            </>}
          </> : <p className="inspector-empty">Select one or more shapes on the canvas to change their appearance.</p>}
        </section>}
      </div>
      <details className="view-dropdown draw-tools-dropdown">
        <summary className="toolbar-action" title="Drawing tools"><Shapes size={14} />Draw</summary>
        <div className="view-dropdown-menu">{DRAW_TOOLS.map(({ label, type, icon: Icon }) => <button key={type} onClick={() => apiRef.current?.setActiveTool({ type })}><Icon size={14} />{label}</button>)}</div>
      </details>
      <details className="view-dropdown">
        <summary className="toolbar-action" title="Canvas view options"><Grid3X3 size={14} />View</summary>
        <div className="view-dropdown-menu">
          <button className={gridEnabled ? "view-menu-active" : ""} onClick={() => { const api = apiRef.current; if (!api) return; const next = !gridEnabled; setGridEnabled(next); if (next) setSnapEnabled(false); api.updateScene({ appState: { gridModeEnabled: next, objectsSnapModeEnabled: next ? false : snapEnabled } }); }}><Grid3X3 size={14} />{gridEnabled ? "Hide grid" : "Show grid"}</button>
          <button className={snapEnabled ? "view-menu-active" : ""} onClick={() => { const api = apiRef.current; if (!api) return; const next = !snapEnabled; setSnapEnabled(next); api.updateScene({ appState: { objectsSnapModeEnabled: next } }); }}><Magnet size={14} />{snapEnabled ? "Turn off smart guides" : "Snap to objects"}</button>
          <div className="view-menu-label">Canvas background</div>
          <div className="canvas-swatches">{[{ name: "White", color: "#ffffff" }, { name: "Paper", color: "#f7f7f2" }, { name: "Mist", color: "#eaf1f2" }, { name: "Dark", color: "#202a36" }].map((swatch) => <button key={swatch.color} className="canvas-swatch" style={{ backgroundColor: swatch.color }} title={swatch.name} aria-label={`${swatch.name} canvas background`} onClick={() => apiRef.current?.updateScene({ appState: { viewBackgroundColor: swatch.color } })} />)}</div>
          <div className="view-menu-label">Zoom</div>
          <div className="view-zoom-row">{[0.5, 0.75, 1, 1.25].map((zoom) => <button key={zoom} onClick={() => { const api = apiRef.current; if (!api) return; api.updateScene({ appState: { zoom: { value: zoom as never } } }); }}><ZoomIn size={12} />{Math.round(zoom * 100)}%</button>)}</div>
          <button onClick={() => { const api = apiRef.current; if (api) api.scrollToContent(api.getSceneElements(), { fitToContent: true }); }}><Expand size={13} />Fit diagram</button>
        </div>
      </details>
      <IconBtn
        title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
        onClick={toggleFullscreen}
        active={isFullscreen}
      >
        {isFullscreen ? <Minimize size={13} /> : <Expand size={13} />}
      </IconBtn>
      <IconBtn title="Copy as image" onClick={copyImage}><Copy size={13} /></IconBtn>
      <IconBtn title="Save PNG" onClick={savePng}><ImageDown size={13} /></IconBtn>
      <IconBtn title="Save SVG" onClick={saveSvg}><FileCode2 size={13} /></IconBtn>
      <IconBtn title="Download editable diagram" onClick={saveScene}><Download size={13} /></IconBtn>
      <IconBtn title="Import diagram" onClick={() => importRef.current?.click()}><Upload size={13} /></IconBtn>
      <input
        ref={importRef}
        type="file"
        accept=".excalidraw,.json,.drawio,.xml,.mmd,.mermaid,.puml,.plantuml,.tf,.yaml,.yml,.template,application/json,application/xml,text/plain"
        aria-label="Import an editable diagram, Mermaid, PlantUML, infrastructure, or diagrams.net file"
        className="visually-hidden-input"
        onChange={(event) => void loadScene(event.target.files?.[0])}
      />

      <details className="export-dropdown">
        <summary className="toolbar-action"><Download size={13} />Export</summary>
        <div className="export-dropdown-menu">
          <button onClick={saveScene}>Editable Excalidraw scene</button>
          <button onClick={saveDrawio}>diagrams.net XML</button>
          <button onClick={saveMermaid}>Mermaid flowchart</button>
          <button onClick={savePlantUml}>PlantUML component diagram</button>
          <button onClick={() => void savePortableHtml()}>Portable read-only HTML</button>
          <button onClick={savePng}>PNG image</button>
          <button onClick={saveSvg}>SVG image</button>
        </div>
      </details>

      <Divider />

      <IconBtn
        title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        onClick={onToggleTheme}
      >
        {theme === "light" ? <Moon size={13} /> : <Sun size={13} />}
      </IconBtn>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ExcalidrawApp() {
  const apiRef    = useRef<ExcalidrawImperativeAPI | null>(null);
  const workspaceBackupRef = useRef<HTMLInputElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const workspaceReady = useRef(false);
  const [theme, setTheme] = useState<"light" | "dark">(loadSavedTheme);
  const [boards, setBoards] = useState<LocalBoard[]>([]);
  const boardsRef = useRef<LocalBoard[]>([]);
  const [activeBoardId, setActiveBoardId] = useState("board-default");
  const activeBoardIdRef = useRef("board-default");
  const [saveStatus, setSaveStatus] = useState("Loading local workspace…");
  const [toolsOpen, setToolsOpen] = useState(false);
  const [apiInstance, setApiInstance] = useState<ExcalidrawImperativeAPI | null>(null);
  const [libraryItems, setLibraryItems] = useState<LibraryItems>(() => loadSavedLibrary() as LibraryItems);
  const [welcomeOpen, setWelcomeOpen] = useState(() => {
    try { return localStorage.getItem("forgeboard-onboarding-complete") !== "yes"; }
    catch { return false; }
  });
  const [initialPanelTab, setInitialPanelTab] = useState<"aws" | "starters" | "settings">("aws");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const selectedIdsRef = useRef("");

  const [initialData] = useState(() => ({
    ...loadSavedScene(),
    libraryItems: loadSavedLibrary(),
  }));

  const updateBoards = useCallback((next: LocalBoard[] | ((current: LocalBoard[]) => LocalBoard[])) => {
    const resolved = typeof next === "function" ? next(boardsRef.current) : next;
    boardsRef.current = resolved;
    setBoards(resolved);
  }, []);

  useEffect(() => {
    // @ts-expect-error — Excalidraw global for font asset resolution
    window.EXCALIDRAW_ASSET_PATH = "/";
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.key.toLowerCase() !== "k") return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      event.preventDefault();
      setToolsOpen((open) => !open);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadLocalWorkspace().then(({ boards: savedBoards, activeBoardId: savedActiveId }) => {
      if (cancelled) return;
      updateBoards(savedBoards);
      activeBoardIdRef.current = savedActiveId;
      setActiveBoardId(savedActiveId);
      const activeBoard = savedBoards.find((board) => board.id === savedActiveId);
      const api = apiRef.current;
      if (api && activeBoard?.scene) {
        const restored = restore(JSON.parse(activeBoard.scene), api.getAppState(), api.getSceneElements());
        api.updateScene({ elements: restored.elements, appState: restored.appState, captureUpdate: "IMMEDIATELY" });
        api.addFiles(Object.values(restored.files));
      }
      workspaceReady.current = true;
      setSaveStatus("Saved on this device");
    }).catch(() => {
      workspaceReady.current = true;
      const legacyScene = localStorage.getItem(STORAGE_KEY) ?? "";
      updateBoards([{ id: "board-default", name: "My first board", scene: legacyScene, updatedAt: Date.now() }]);
      setSaveStatus("Using local browser backup");
    });
    return () => { cancelled = true; };
  }, [updateBoards]);

  const persistActiveBoard = useCallback(async () => {
    const api = apiRef.current;
    if (!api) return;
    const scene = serializeAsJSON(api.getSceneElements(), api.getAppState(), api.getFiles(), "local");
    const boardId = activeBoardIdRef.current;
    const previous = boardsRef.current.find((board) => board.id === boardId);
    const board: LocalBoard = {
      id: boardId,
      name: previous?.name ?? "My first board",
      scene,
      updatedAt: Date.now(),
      snapshots: previous?.snapshots,
    };
    try {
      localStorage.setItem(STORAGE_KEY, scene);
      localStorage.setItem(`forgeboard-backup-${boardId}`, scene);
      const savedBoard = await saveLocalBoard(board);
      updateBoards((current) => current.map((entry) => entry.id === boardId ? savedBoard : entry));
      setSaveStatus(`Saved at ${new Date(board.updatedAt).toLocaleTimeString()}`);
    } catch {
      setSaveStatus("Could not save locally; export a backup");
    }
  }, [updateBoards]);

  const handleChange = useCallback((_elements: readonly unknown[], appState: { selectedElementIds: Record<string, boolean> }) => {
    const nextSelectedIds = Object.entries(appState.selectedElementIds).filter(([, selected]) => selected).map(([id]) => id);
    const nextSelectionKey = nextSelectedIds.join("|");
    if (nextSelectionKey !== selectedIdsRef.current) {
      selectedIdsRef.current = nextSelectionKey;
      setSelectedIds(nextSelectedIds);
    }
    if (!workspaceReady.current) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaveStatus("Saving locally…");
    saveTimer.current = setTimeout(() => { void persistActiveBoard(); }, 450);
  }, [persistActiveBoard]);

  const flushCurrentBoard = useCallback(async () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    await persistActiveBoard();
  }, [persistActiveBoard]);

  const exportWorkspace = useCallback(async () => {
    try {
      await flushCurrentBoard();
      const backup = await exportLocalWorkspaceBackup();
      downloadTextFile("forgeboard-workspace.backup.json", JSON.stringify(backup, null, 2), "application/json");
      apiRef.current?.setToast({ message: `Workspace backup exported (${backup.boards.length} boards)`, duration: 2500 });
    } catch {
      apiRef.current?.setToast({ message: "Could not export the local workspace backup", duration: 2500 });
    }
  }, [flushCurrentBoard]);

  const importWorkspace = useCallback(async (file?: File) => {
    if (!file) return;
    try {
      await flushCurrentBoard();
      const imported = await importLocalWorkspaceBackup(await file.text());
      updateBoards(imported.boards);
      activeBoardIdRef.current = imported.activeBoardId;
      setActiveBoardId(imported.activeBoardId);
      setActiveLocalBoard(imported.activeBoardId);
      const board = imported.boards.find((entry) => entry.id === imported.activeBoardId);
      const api = apiRef.current;
      if (api && board?.scene) {
        const restored = restore(JSON.parse(board.scene), api.getAppState(), api.getSceneElements());
        api.updateScene({ elements: restored.elements, appState: restored.appState, captureUpdate: "IMMEDIATELY" });
        api.addFiles(Object.values(restored.files));
        api.scrollToContent(restored.elements, { fitToContent: true });
      } else {
        api?.resetScene();
      }
      setTheme(loadSavedTheme());
      setSaveStatus("Imported workspace saved on this device");
      api?.setToast({ message: `Imported ${imported.addedCount} boards as new local copies`, duration: 3000 });
    } catch (error) {
      apiRef.current?.setToast({ message: error instanceof Error ? error.message : "Could not import this workspace backup", duration: 3500 });
    }
  }, [flushCurrentBoard, updateBoards]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === "light" ? "dark" : "light";
      try { localStorage.setItem("forgeboard-theme", next); } catch { /* Theme still changes for this session. */ }
      return next;
    });
  }, []);

  const finishWelcome = useCallback((openTab?: "aws" | "starters" | "settings") => {
    try { localStorage.setItem("forgeboard-onboarding-complete", "yes"); } catch { /* The guide can still be dismissed for this session. */ }
    setWelcomeOpen(false);
    if (openTab) {
      setInitialPanelTab(openTab);
      setToolsOpen(true);
    }
  }, []);

  const switchBoard = useCallback(async (boardId: string) => {
    if (boardId === activeBoardIdRef.current) return;
    await flushCurrentBoard();
    const board = boardsRef.current.find((entry) => entry.id === boardId);
    const api = apiRef.current;
    if (!board || !api) return;
    activeBoardIdRef.current = boardId;
    setActiveBoardId(boardId);
    setActiveLocalBoard(boardId);
    if (board.scene) {
      const restored = restore(JSON.parse(board.scene), api.getAppState(), api.getSceneElements());
      api.updateScene({ elements: restored.elements, appState: restored.appState, captureUpdate: "IMMEDIATELY" });
      api.addFiles(Object.values(restored.files));
      api.scrollToContent(restored.elements, { fitToContent: true });
    } else {
      api.resetScene();
    }
    setSaveStatus("Saved on this device");
  }, [flushCurrentBoard]);

  const createBoard = useCallback(async () => {
    await flushCurrentBoard();
    const board: LocalBoard = { id: createBoardId(), name: `Untitled board ${boardsRef.current.length + 1}`, scene: "", updatedAt: Date.now() };
    await saveLocalBoard(board);
    updateBoards((current) => [board, ...current]);
    activeBoardIdRef.current = board.id;
    setActiveBoardId(board.id);
    setActiveLocalBoard(board.id);
    apiRef.current?.resetScene();
  }, [flushCurrentBoard, updateBoards]);

  const renameBoard = useCallback(async (boardId: string, name: string) => {
    const existing = boardsRef.current.find((board) => board.id === boardId);
    if (!existing) return;
    const updated = { ...existing, name, updatedAt: Date.now() };
    updateBoards((current) => current.map((board) => board.id === boardId ? updated : board));
    await saveLocalBoard(updated);
  }, [updateBoards]);

  const duplicateBoard = useCallback(async (boardId: string) => {
    if (boardId === activeBoardIdRef.current) await flushCurrentBoard();
    const original = boardsRef.current.find((board) => board.id === boardId);
    if (!original) return;
    const duplicate = { ...original, id: createBoardId(), name: `${original.name} copy`, updatedAt: Date.now(), snapshots: [] };
    await saveLocalBoard(duplicate);
    updateBoards((current) => [duplicate, ...current]);
  }, [flushCurrentBoard, updateBoards]);

  const deleteBoard = useCallback(async (boardId: string) => {
    const remaining = boardsRef.current.filter((board) => board.id !== boardId);
    if (!remaining.length) return;
    if (activeBoardIdRef.current === boardId) await switchBoard(remaining[0].id);
    await removeLocalBoard(boardId);
    updateBoards(remaining);
  }, [switchBoard, updateBoards]);

  const restoreBoardSnapshot = useCallback(async (boardId: string) => {
    const board = boardsRef.current.find((entry) => entry.id === boardId);
    const snapshot = board?.snapshots?.at(-1);
    if (!board || !snapshot) return;
    const restoredBoard = { ...board, scene: snapshot.scene, updatedAt: Date.now() };
    const saved = await saveLocalBoard(restoredBoard);
    updateBoards((current) => current.map((entry) => entry.id === boardId ? saved : entry));
    if (boardId === activeBoardIdRef.current) {
      const api = apiRef.current;
      if (api) {
        const restored = restore(JSON.parse(snapshot.scene), api.getAppState(), api.getSceneElements());
        api.updateScene({ elements: restored.elements, appState: restored.appState, captureUpdate: "IMMEDIATELY" });
        api.addFiles(Object.values(restored.files));
      }
    }
  }, [updateBoards]);

  useEffect(() => () => { if (saveTimer.current) clearTimeout(saveTimer.current); }, []);

  return (
    <div className="forgeboard-root" data-theme={theme} style={{ width: "100vw", height: "100vh" }}>
      <input ref={workspaceBackupRef} type="file" accept=".json,application/json" hidden onChange={(event) => { void importWorkspace(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
      <Excalidraw
        excalidrawAPI={(api) => { apiRef.current = api; setApiInstance(api); }}
        initialData={initialData}
        theme={theme}
        onChange={handleChange}
        onLibraryChange={(items) => {
          setLibraryItems(items);
          try { localStorage.setItem("forgeboard-library-items", JSON.stringify(items)); }
          catch { /* Library preferences can be re-created if browser storage is full. */ }
        }}
        autoFocus
        handleKeyboardGlobally
        renderTopRightUI={() => (
          <TopBar
            apiRef={apiRef}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenTools={() => setToolsOpen(true)}
            selectedIds={selectedIds}
          />
        )}
        UIOptions={{
          canvasActions: {
            saveToActiveFile: false,
            toggleTheme: false,
            changeViewBackgroundColor: true,
            export: { saveFileToDisk: true },
          },
        }}
      >
        <MainMenu>
          <MainMenu.DefaultItems.LoadScene />
          <MainMenu.DefaultItems.Export />
          <MainMenu.DefaultItems.SaveAsImage />
          <MainMenu.Separator />
          <MainMenu.DefaultItems.ChangeCanvasBackground />
          <MainMenu.Separator />
          <MainMenu.DefaultItems.SearchMenu />
          <MainMenu.DefaultItems.Help />
          <MainMenu.DefaultItems.ClearCanvas />
        </MainMenu>
      </Excalidraw>
      {welcomeOpen && <div className="welcome-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) finishWelcome(); }}>
        <section className="welcome-card" role="dialog" aria-modal="true" aria-labelledby="welcome-title" tabIndex={-1} onKeyDown={(event) => {
          if (event.key === "Escape") { event.preventDefault(); finishWelcome(); return; }
          if (event.key !== "Tab") return;
          const actions = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
          if (!actions.length) return;
          if (event.shiftKey && document.activeElement === actions[0]) { event.preventDefault(); actions[actions.length - 1].focus(); }
          else if (!event.shiftKey && document.activeElement === actions[actions.length - 1]) { event.preventDefault(); actions[0].focus(); }
        }}>
          <div className="welcome-mark"><Layers size={23} /></div>
          <div className="engineering-panel-eyebrow">YOUR LOCAL ENGINEERING STUDIO</div>
          <h1 id="welcome-title">Welcome to Forgeboard</h1>
          <p>Design cloud and system diagrams on this device. Start with the bundled AWS icon pack, insert an architecture pattern, or open a blank canvas.</p>
          <div className="welcome-actions"><button className="primary-action" autoFocus onClick={() => finishWelcome("aws")}>Browse AWS services</button><button className="secondary-action" onClick={() => finishWelcome("starters")}>Explore architecture starters</button></div>
          <div className="welcome-footer"><span>Everything stays in this browser.</span><button onClick={() => finishWelcome()}>Start with a blank canvas</button></div>
        </section>
      </div>}
      {toolsOpen && apiInstance && <EngineeringPanel
        api={apiInstance}
        boards={boards}
        activeBoardId={activeBoardId}
        saveStatus={saveStatus}
        libraryItems={libraryItems}
        initialTab={initialPanelTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        onClose={() => setToolsOpen(false)}
        onCreateBoard={() => void createBoard()}
        onSwitchBoard={(id) => void switchBoard(id)}
        onRenameBoard={(id, name) => void renameBoard(id, name)}
        onDuplicateBoard={(id) => void duplicateBoard(id)}
        onDeleteBoard={(id) => void deleteBoard(id)}
        onRestoreSnapshot={(id) => void restoreBoardSnapshot(id)}
        onExportWorkspace={() => void exportWorkspace()}
        onImportWorkspace={() => workspaceBackupRef.current?.click()}
      />}
    </div>
  );
}
