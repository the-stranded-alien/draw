// Frames on the board, in reading order, for presentation and multi-frame export.

import type { ExcalidrawElement, ExcalidrawFrameLikeElement } from "@excalidraw/excalidraw/element/types";

export const isFrame = (element: ExcalidrawElement): element is ExcalidrawFrameLikeElement =>
  (element.type === "frame" || element.type === "magicframe") && !element.isDeleted;

/** Frames ordered top-to-bottom in rows, then left-to-right, the way people read a storyboard. */
export function orderedFrames(elements: readonly ExcalidrawElement[]): ExcalidrawFrameLikeElement[] {
  const frames = elements.filter(isFrame);
  if (!frames.length) return [];
  const tolerance = Math.min(...frames.map((frame) => frame.height)) / 2;
  const byTop = [...frames].sort((a, b) => a.y - b.y);
  const rows: ExcalidrawFrameLikeElement[][] = [];
  for (const frame of byTop) {
    const row = rows.find((candidate) => Math.abs(candidate[0].y - frame.y) <= tolerance);
    if (row) row.push(frame);
    else rows.push([frame]);
  }
  return rows.flatMap((row) => row.sort((a, b) => a.x - b.x));
}

export const frameTitle = (frame: ExcalidrawFrameLikeElement, index: number) => frame.name?.trim() || `Frame ${index + 1}`;
