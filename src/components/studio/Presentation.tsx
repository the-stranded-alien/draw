"use client";

// Presents the board frame by frame, full screen, with keyboard navigation and a laser pointer.

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pointer, X } from "lucide-react";
import type { AppState, ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import { frameTitle, orderedFrames } from "@/lib/frames";
import styles from "./Presentation.module.css";

type Slide = { target: ExcalidrawElement | null; title: string };

export function Presentation({ api, boardName, onExit, startFrameId }: { api: ExcalidrawImperativeAPI; boardName: string; onExit: () => void; startFrameId?: string }) {
  const [slides] = useState<Slide[]>(() => {
    const frames = orderedFrames(api.getSceneElements());
    return frames.length ? frames.map((frame, index) => ({ target: frame, title: frameTitle(frame, index) })) : [{ target: null, title: boardName }];
  });
  const [index, setIndex] = useState(() => Math.max(0, slides.findIndex((slide) => slide.target?.id === startFrameId)));
  const [laser, setLaser] = useState(false);
  const [idle, setIdle] = useState(false);
  const saved = useRef<Pick<AppState, "scrollX" | "scrollY" | "zoom" | "viewModeEnabled" | "zenModeEnabled" | "frameRendering"> | null>(null);
  const exitRef = useRef(onExit);
  useEffect(() => { exitRef.current = onExit; }, [onExit]);

  const show = useCallback((target: number, animate = true) => {
    const slide = slides[target];
    if (!slide) return;
    const content = slide.target ? [slide.target] : api.getSceneElements().filter((element) => !element.isDeleted);
    if (content.length) api.scrollToContent(content, { fitToViewport: true, viewportZoomFactor: slide.target ? 0.94 : 0.9, animate, duration: 320 });
  }, [api, slides]);

  // Enter: view mode, no chrome, frames clipped without names or outlines. Exit restores everything.
  useEffect(() => {
    const state = api.getAppState();
    saved.current = { scrollX: state.scrollX, scrollY: state.scrollY, zoom: state.zoom, viewModeEnabled: state.viewModeEnabled, zenModeEnabled: state.zenModeEnabled, frameRendering: state.frameRendering };
    api.updateScene({ appState: { viewModeEnabled: true, zenModeEnabled: true, selectedElementIds: {}, frameRendering: { enabled: true, name: false, outline: false, clip: true } } });
    document.documentElement.requestFullscreen?.().catch(() => { /* Fullscreen is optional; the chrome is hidden either way. */ });
    const restore = saved.current;
    return () => {
      api.setActiveTool({ type: "selection" });
      api.updateScene({ appState: restore });
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    };
  }, [api]);

  useEffect(() => { show(index, index !== 0); }, [index, show]);

  useEffect(() => {
    const onResize = () => show(index, false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [index, show]);

  // Leaving fullscreen with the browser's own Esc ends the presentation too.
  useEffect(() => {
    let entered = false;
    const onChange = () => {
      if (document.fullscreenElement) entered = true;
      else if (entered) exitRef.current();
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleLaser = useCallback(() => {
    setLaser((on) => {
      api.setActiveTool({ type: on ? "hand" : "laser" });
      return !on;
    });
  }, [api]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key;
      let handled = true;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(key)) setIndex((current) => Math.min(slides.length - 1, current + 1));
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(key)) setIndex((current) => Math.max(0, current - 1));
      else if (key === "Home") setIndex(0);
      else if (key === "End") setIndex(slides.length - 1);
      else if (key === "Escape") exitRef.current();
      else if (key.toLowerCase() === "l") toggleLaser();
      else handled = false;
      if (handled) { event.preventDefault(); event.stopPropagation(); }
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [slides.length, toggleLaser]);

  // The controls fade out while the pointer rests.
  useEffect(() => {
    let timer = window.setTimeout(() => setIdle(true), 2500);
    const wake = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), 2500);
    };
    window.addEventListener("pointermove", wake);
    return () => { window.clearTimeout(timer); window.removeEventListener("pointermove", wake); };
  }, []);

  const slide = slides[index];
  return (
    <div className={styles.hud} data-idle={idle || undefined} role="toolbar" aria-label="Presentation controls">
      <button type="button" className={styles.button} onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0} aria-label="Previous frame"><ChevronLeft size={18} /></button>
      <span className={styles.status} aria-live="polite">
        <strong>{index + 1} / {slides.length}</strong>
        <span>{slide.title}</span>
      </span>
      <button type="button" className={styles.button} onClick={() => setIndex(Math.min(slides.length - 1, index + 1))} disabled={index === slides.length - 1} aria-label="Next frame"><ChevronRight size={18} /></button>
      <span className={styles.divider} aria-hidden />
      <button type="button" className={styles.button} aria-pressed={laser} onClick={toggleLaser} aria-label="Laser pointer (L)" title="Laser pointer (L)"><Pointer size={16} /></button>
      <button type="button" className={styles.button} onClick={onExit} aria-label="End presentation (Esc)" title="End presentation (Esc)"><X size={18} /></button>
    </div>
  );
}
