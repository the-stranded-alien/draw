"use client";

// Image export: choose what (board, selection, or a frame), the format, scale, and background,
// with a live preview. Download or copy to the clipboard.

import { useEffect, useMemo, useState } from "react";
import { ClipboardCopy, FileDown, FileImage } from "lucide-react";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { frameTitle, orderedFrames } from "@/lib/frames";
import { copyImage, downloadImage, renderSvg, scopeContent } from "@/lib/imageExport";
import type { ImageOptions, ImageScope } from "@/lib/imageExport";
import { Button, Dialog, Segmented, Switch } from "./ui";
import styles from "./ImageExportDialog.module.css";
import type { Notify } from "./Toasts";

export type ImageExportRequest = { format: ImageOptions["format"]; scope?: ImageScope };
type ScopeKind = ImageScope["kind"];

export function ImageExportDialog({ request, onClose, api, boardName, dark, notify }: {
  request: ImageExportRequest | null; onClose: () => void; api: ExcalidrawImperativeAPI | null; boardName: string; dark: boolean; notify: Notify;
}) {
  return request && api ? <Content request={request} onClose={onClose} api={api} boardName={boardName} dark={dark} notify={notify} /> : null;
}

function Content({ request, onClose, api, boardName, dark, notify }: { request: ImageExportRequest; onClose: () => void; api: ExcalidrawImperativeAPI; boardName: string; dark: boolean; notify: Notify }) {
  const frames = useMemo(() => orderedFrames(api.getSceneElements()), [api]);
  const hasSelection = useMemo(() => Object.values(api.getAppState().selectedElementIds).some(Boolean), [api]);
  const [format, setFormat] = useState(request.format);
  const [scopeKind, setScopeKind] = useState<ScopeKind>(request.scope?.kind ?? (hasSelection ? "selection" : "board"));
  const [frameId, setFrameId] = useState(request.scope?.kind === "frame" ? request.scope.id : frames[0]?.id ?? "");
  const [scale, setScale] = useState<ImageOptions["scale"]>(2);
  const [transparent, setTransparent] = useState(false);
  const [darkImage, setDarkImage] = useState(dark);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);

  const scope: ImageScope = scopeKind === "frame" ? { kind: "frame", id: frameId } : { kind: scopeKind };
  const options: ImageOptions = { format, scale, transparent, dark: darkImage };
  const count = scopeContent(api, scope).elements.length;
  const scopeKey = JSON.stringify(scope);

  useEffect(() => {
    let cancelled = false;
    const parsed = JSON.parse(scopeKey) as ImageScope;
    renderSvg(api, parsed, { format: "svg", scale: 1, transparent, dark: darkImage }, false)
      .then((svg) => { svg.removeAttribute("width"); svg.removeAttribute("height"); if (!cancelled) setPreview(new XMLSerializer().serializeToString(svg)); })
      .catch(() => { if (!cancelled) setPreview(""); });
    return () => { cancelled = true; };
  }, [api, scopeKey, transparent, darkImage]);

  const run = async (action: "download" | "copy") => {
    setBusy(true);
    try {
      notify(action === "copy" ? await copyImage(api, scope, options) : await downloadImage(api, scope, options, boardName), { tone: "success" });
      onClose();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Export failed.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const scopes: { value: ScopeKind; label: string }[] = [
    { value: "board", label: "Whole board" },
    ...(hasSelection ? [{ value: "selection" as const, label: "Selection" }] : []),
    ...(frames.length ? [{ value: "frame" as const, label: "One frame" }] : []),
  ];

  return (
    <Dialog
      open onOpenChange={(open) => !open && onClose()} icon={<FileImage size={16} />} title="Export image" width={720}
      description="PNG for slides and documents, SVG for crisp scaling. SVG files embed their fonts."
      footer={(
        <>
          <Button variant="ghost" disabled={busy || !count} onClick={() => void run("copy")}><ClipboardCopy size={14} />Copy {format.toUpperCase()}</Button>
          <Button variant="primary" disabled={busy || !count} onClick={() => void run("download")}><FileDown size={14} />Download {format.toUpperCase()}</Button>
        </>
      )}
    >
      <div className={styles.layout}>
        <div className={styles.rows}>
          <div className={styles.row}>
            <span className={styles.label}>Format</span>
            <Segmented label="Format" value={format} onChange={setFormat} options={[{ value: "png", label: "PNG" }, { value: "svg", label: "SVG" }]} />
          </div>
          <div className={styles.row}>
            <span className={styles.label}>Export</span>
            <Segmented label="What to export" value={scopeKind} onChange={setScopeKind} options={scopes} />
          </div>
          {scopeKind === "frame" && (
            <label className={styles.row}>
              <span className={styles.label}>Frame</span>
              <select className={styles.select} value={frameId} onChange={(event) => setFrameId(event.target.value)}>
                {frames.map((frame, index) => <option key={frame.id} value={frame.id}>{frameTitle(frame, index)}</option>)}
              </select>
            </label>
          )}
          {format === "png" && (
            <div className={styles.row}>
              <span className={styles.label}><strong>Scale</strong><small>2× is sharp on most screens</small></span>
              <Segmented label="Scale" value={String(scale) as "1" | "2" | "4"} onChange={(value) => setScale(Number(value) as ImageOptions["scale"])}
                options={[{ value: "1", label: "1×" }, { value: "2", label: "2×" }, { value: "4", label: "4×" }]} />
            </div>
          )}
          <div className={styles.row}>
            <span className={styles.label}><strong>Transparent background</strong><small>For placing on colored slides</small></span>
            <Switch checked={transparent} onChange={setTransparent} label="Transparent background" />
          </div>
          <div className={styles.row}>
            <span className={styles.label}><strong>Dark</strong><small>Light lines on a dark background</small></span>
            <Switch checked={darkImage} onChange={setDarkImage} label="Dark image" />
          </div>
        </div>
        <div className={styles.preview} data-transparent={transparent || undefined} aria-label="Preview" role="img">
          {preview ? <div className={styles.svg} dangerouslySetInnerHTML={{ __html: preview }} /> : <p>{count ? "Rendering…" : "Nothing to export."}</p>}
        </div>
      </div>
    </Dialog>
  );
}
