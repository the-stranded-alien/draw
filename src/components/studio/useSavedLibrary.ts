"use client";

import { useCallback, useMemo, useState } from "react";
import type { ExcalidrawImperativeAPI, LibraryItems } from "@excalidraw/excalidraw/types";
import { BUILT_IN_SHAPE_IDS } from "@/lib/libraryCatalog";
import type { ShapeItem } from "@/lib/libraryCatalog";
import { PREF_KEYS, readJsonPref, writePref } from "@/lib/preferences";

export function loadSavedLibrary(): LibraryItems {
  const parsed = readJsonPref<unknown[]>(PREF_KEYS.libraryItems, [], Array.isArray);
  // Earlier versions stored the built-in shapes here too; keep only user items.
  return (parsed as LibraryItems).filter((item) => item && typeof item === "object" && Array.isArray(item.elements) && !BUILT_IN_SHAPE_IDS.has(item.id));
}

/** The user's saved shapes. The engine's library holds them; this mirrors it for the panel. */
export function useSavedLibrary(apiRef: React.RefObject<ExcalidrawImperativeAPI | null>, notify: (message: string) => void) {
  const [savedLibrary, setSavedLibrary] = useState<LibraryItems>(loadSavedLibrary);

  const savedShapes = useMemo<ShapeItem[]>(() => savedLibrary.map((item, index) => ({
    id: item.id, elements: item.elements, section: "Saved", custom: true, name: item.name || `Saved item ${savedLibrary.length - index}`,
  })), [savedLibrary]);

  const onLibraryChange = useCallback((items: LibraryItems) => {
    const userItems = items.filter((item) => !BUILT_IN_SHAPE_IDS.has(item.id));
    setSavedLibrary(userItems);
    writePref(PREF_KEYS.libraryItems, JSON.stringify(userItems));
  }, []);

  const saveSelection = useCallback(() => {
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
  }, [apiRef, notify]);

  const removeSaved = useCallback((id: string) => {
    void apiRef.current?.updateLibrary({ libraryItems: (items) => items.filter((item) => item.id !== id) });
  }, [apiRef]);

  return { savedShapes, onLibraryChange, saveSelection, removeSaved };
}
