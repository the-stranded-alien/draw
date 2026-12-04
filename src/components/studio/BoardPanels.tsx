"use client";

// Floating board tools: the frame navigator and find and replace.

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, Frame, PenLine, Play, Search } from "lucide-react";
import { exportToSvg } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import type { ExcalidrawElement, ExcalidrawFrameLikeElement } from "@excalidraw/excalidraw/element/types";
import { goToFrame, renameFrame, setFrameOrder } from "@/lib/frameActions";
import { findMatches } from "@/lib/findMatches";
import type { FindOptions } from "@/lib/findMatches";
import { replaceMatches } from "@/lib/findReplace";
import { frameTitle, orderedFrames } from "@/lib/frames";
import type { ThemeBase } from "@/lib/preferences";
import { FloatingPanel } from "./ToolPanels";
import { Button, IconButton } from "./ui";
import styles from "./BoardPanels.module.css";
import type { Notify, ToastAction } from "./Toasts";

// ── Frame navigator ──────────────────────────────────────────────────────────

const thumbs = new Map<string, Promise<string>>();

function FrameThumb({ api, frame, elements, theme }: { api: ExcalidrawImperativeAPI; frame: ExcalidrawFrameLikeElement; elements: readonly ExcalidrawElement[]; theme: ThemeBase }) {
  const [markup, setMarkup] = useState("");
  const content = useMemo(() => elements.filter((element) => !element.isDeleted && (element.id === frame.id || element.frameId === frame.id)), [elements, frame.id]);
  const key = `${frame.id}:${theme}:${content.reduce((sum, element) => sum + element.version, 0)}:${content.length}`;
  useEffect(() => {
    let cancelled = false;
    let pending = thumbs.get(key);
    if (!pending) {
      const options = {
        elements: content, files: api.getFiles(), exportPadding: 4, skipInliningFonts: true,
        appState: { exportBackground: false, exportWithDarkMode: theme === "dark", viewBackgroundColor: "transparent", frameRendering: { enabled: true, name: false, outline: false, clip: true } },
      } as Parameters<typeof exportToSvg>[0];
      const created: Promise<string> = exportToSvg(options).then((svg: SVGSVGElement) => {
        svg.removeAttribute("width");
        svg.removeAttribute("height");
        return new XMLSerializer().serializeToString(svg);
      });
      created.catch(() => thumbs.delete(key));
      thumbs.set(key, created);
      pending = created;
      if (thumbs.size > 60) thumbs.delete(thumbs.keys().next().value!);
    }
    pending.then((svg) => { if (!cancelled) setMarkup(svg); }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [api, content, key, theme]);
  return <span className={styles.thumb} aria-hidden dangerouslySetInnerHTML={{ __html: markup }} />;
}

export function FramesPanel({ api, sceneVersion, theme, onPresent, onClose }: {
  api: ExcalidrawImperativeAPI; sceneVersion: number; theme: ThemeBase; onPresent: (frameId: string) => void; onClose: () => void;
}) {
  const elements = useMemo(() => (sceneVersion >= 0 ? api.getSceneElements() : []), [api, sceneVersion]);
  const frames = useMemo(() => orderedFrames(elements), [elements]);
  const [renaming, setRenaming] = useState<string | null>(null);
  const move = (index: number, delta: number) => {
    const ids = frames.map((frame) => frame.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(index + delta, 0, moved);
    setFrameOrder(api, ids);
  };
  return (
    <FloatingPanel title="Frames" icon={<Frame size={15} />} onClose={onClose}>
      {frames.length ? (
        <>
          <p className={styles.intro}>The order here is the order for presenting and for PDF export.</p>
          <ol className={styles.frames}>
            {frames.map((frame, index) => (
              <li key={frame.id} className={styles.frame}>
                <button type="button" className={styles.jump} onClick={() => goToFrame(api, frame)} title="Go to frame">
                  <FrameThumb api={api} frame={frame} elements={elements} theme={theme} />
                  <span className={styles.index}>{index + 1}</span>
                </button>
                <div className={styles.meta}>
                  {renaming === frame.id ? (
                    <input
                      className={styles.rename} autoFocus defaultValue={frame.name ?? ""} aria-label="Frame name"
                      onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); if (event.key === "Escape") { event.stopPropagation(); setRenaming(null); } }}
                      onBlur={(event) => { const name = event.target.value.trim(); if (name && name !== frame.name) renameFrame(api, frame.id, name); setRenaming(null); }}
                    />
                  ) : <span className={styles.name}>{frameTitle(frame, index)}</span>}
                  <div className={styles.frameActions}>
                    <IconButton label={`Rename ${frameTitle(frame, index)}`} onClick={() => setRenaming(frame.id)}><PenLine size={13} /></IconButton>
                    <IconButton label={`Move ${frameTitle(frame, index)} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={13} /></IconButton>
                    <IconButton label={`Move ${frameTitle(frame, index)} down`} disabled={index === frames.length - 1} onClick={() => move(index, 1)}><ArrowDown size={13} /></IconButton>
                    <IconButton label={`Present from ${frameTitle(frame, index)}`} onClick={() => onPresent(frame.id)}><Play size={13} /></IconButton>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </>
      ) : <p className={styles.intro}>No frames yet. Draw one with the frame tool (F), or use a template with frames, such as the C4 model.</p>}
    </FloatingPanel>
  );
}

// ── Find and replace ─────────────────────────────────────────────────────────

export function FindPanel({ api, sceneVersion, notify, undoAction, onClose }: {
  api: ExcalidrawImperativeAPI; sceneVersion: number; notify: Notify; undoAction: ToastAction; onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [replacement, setReplacement] = useState("");
  const [options, setOptions] = useState<FindOptions>({ matchCase: false, wholeWord: false });
  const [current, setCurrent] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const matches = useMemo(() => (sceneVersion >= 0 ? findMatches(api.getSceneElements(), query, options) : []), [api, sceneVersion, query, options]);
  const total = matches.reduce((sum, match) => sum + match.count, 0);
  const index = matches.length ? Math.min(current, matches.length - 1) : 0;

  useEffect(() => { input.current?.focus(); input.current?.select(); }, []);

  const show = (next: number) => {
    if (!matches.length) return;
    const wrapped = (next + matches.length) % matches.length;
    setCurrent(wrapped);
    const scene = api.getSceneElements();
    const element = scene.find((candidate) => candidate.id === matches[wrapped].id);
    if (!element) return;
    const container = (element as { containerId?: string | null }).containerId;
    const target = (container && scene.find((candidate) => candidate.id === container)) || element;
    api.scrollToContent([target], { fitToViewport: false, animate: true, duration: 240 });
    api.updateScene({ appState: { selectedElementIds: { [target.id]: true } } });
  };
  const replace = (all: boolean) => {
    if (!matches.length) return;
    const count = replaceMatches(api, query, replacement, options, all ? undefined : [matches[index].id]);
    if (all) notify(`Replaced ${count} occurrence${count === 1 ? "" : "s"} of “${query}”.`, { tone: "success", action: undoAction });
  };
  const toggle = (key: keyof FindOptions) => setOptions((value) => ({ ...value, [key]: !value[key] }));

  return (
    <FloatingPanel title="Find and replace" icon={<Search size={15} />} onClose={onClose}>
      <div className={styles.field}>
        <input
          ref={input} className={styles.input} value={query} placeholder="Find on this board" aria-label="Find"
          onChange={(event) => { setQuery(event.target.value); setCurrent(0); }}
          onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); show(event.shiftKey ? index - 1 : (query && matches.length && current === index ? index + 1 : index)); } }}
        />
        <span className={styles.count} aria-live="polite">{query ? (matches.length ? `${index + 1} of ${matches.length}` : "No matches") : ""}</span>
        <IconButton label="Previous match" disabled={!matches.length} onClick={() => show(index - 1)}><ChevronUp size={14} /></IconButton>
        <IconButton label="Next match" disabled={!matches.length} onClick={() => show(index + 1)}><ChevronDown size={14} /></IconButton>
      </div>
      <div className={styles.options}>
        <button type="button" className={styles.option} aria-pressed={options.matchCase} onClick={() => toggle("matchCase")}>Match case</button>
        <button type="button" className={styles.option} aria-pressed={options.wholeWord} onClick={() => toggle("wholeWord")}>Whole word</button>
        {total > matches.length && <span className={styles.hint}>{total} occurrences</span>}
      </div>
      <input className={styles.input} value={replacement} placeholder="Replace with" aria-label="Replace with" onChange={(event) => setReplacement(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); replace(event.metaKey || event.ctrlKey); } }} />
      <div className={styles.replaceActions}>
        <Button size="sm" variant="secondary" disabled={!matches.length} onClick={() => replace(false)}>Replace</Button>
        <Button size="sm" variant="primary" disabled={!matches.length} onClick={() => replace(true)}>Replace all</Button>
      </div>
      {matches.length > 0 && (
        <ul className={styles.results} aria-label="Matches">
          {matches.slice(0, 50).map((match, position) => (
            <li key={match.id}>
              <button type="button" className={styles.result} aria-current={position === index || undefined} onClick={() => show(position)}>
                <span>{match.kind === "frame" ? "Frame" : "Text"}</span>{match.text.replace(/\s+/g, " ")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </FloatingPanel>
  );
}
