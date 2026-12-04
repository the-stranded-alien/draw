"use client";

import { useCallback, useState } from "react";
import { newElementWith } from "@excalidraw/excalidraw";
import type { AppState, ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";

export type ViewState = { grid: boolean; snap: boolean; background: string; hasSelection: boolean };
export type ViewChange = Partial<Pick<ViewState, "grid" | "snap" | "background">>;
export type ZoomMode = "fit" | "selection" | "reset";

/** View state mirrored from the editor (grid, snap, background, selection) and the actions that change it. */
export function useCanvasView(apiRef: React.RefObject<ExcalidrawImperativeAPI | null>, notify: (message: string) => void) {
  const [view, setView] = useState<ViewState>({ grid: false, snap: false, background: "#ffffff", hasSelection: false });

  const trackAppState = useCallback((appState: AppState) => {
    const hasSelection = Object.values(appState.selectedElementIds).some(Boolean);
    setView((current) => (
      current.grid === appState.gridModeEnabled && current.snap === appState.objectsSnapModeEnabled
      && current.background === appState.viewBackgroundColor && current.hasSelection === hasSelection
        ? current
        : { grid: appState.gridModeEnabled, snap: appState.objectsSnapModeEnabled, background: appState.viewBackgroundColor, hasSelection }
    ));
  }, []);

  const changeView = useCallback((change: ViewChange) => {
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
  }, [apiRef]);

  const zoom = useCallback((mode: ZoomMode) => {
    const editor = apiRef.current;
    if (!editor) return;
    if (mode === "reset") {
      editor.updateScene({ appState: { zoom: { value: 1 as AppState["zoom"]["value"] } } });
      return;
    }
    const elements = editor.getSceneElements();
    const selectedIds = editor.getAppState().selectedElementIds;
    const target = mode === "selection" ? elements.filter((element) => selectedIds[element.id]) : elements;
    if (target.length) editor.scrollToContent(target, { fitToContent: true, animate: true });
  }, [apiRef]);

  const clearBoard = useCallback(() => {
    const editor = apiRef.current;
    if (!editor) return;
    editor.updateScene({
      elements: editor.getSceneElements().map((element) => newElementWith(element, { isDeleted: true })),
      captureUpdate: "IMMEDIATELY",
    });
    notify("Board cleared. Undo restores it.");
  }, [apiRef, notify]);

  return { view, trackAppState, changeView, zoom, clearBoard };
}
