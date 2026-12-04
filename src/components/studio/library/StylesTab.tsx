"use client";

import { STYLE_PRESETS } from "@/lib/stylePresets";
import type { StylePreset } from "@/lib/stylePresets";
import { Empty, Section, StyleTile, matches } from "./parts";
import styles from "../LibraryPanel.module.css";

export const useStyleMatches = (needle: string) => STYLE_PRESETS.filter((preset) => matches(needle, preset.name, preset.group));

export function StylesTab({ query, hasSelection, styleMatches, onApplyStyle }: { query: string; hasSelection: boolean; styleMatches: StylePreset[]; onApplyStyle: (preset: StylePreset) => void }) {
  return (
    <>
    <p className={styles.styleHint} data-active={hasSelection || undefined}>
      {hasSelection ? "Click a style to apply it to the selection." : "Nothing selected: a style becomes the default for new shapes."}
    </p>
    {(["shape", "provider", "connector"] as const).map((group) => {
      const presets = styleMatches.filter((preset) => preset.group === group);
      if (!presets.length) return null;
      return (
        <Section key={group} title={group === "shape" ? "Shape styles" : group === "provider" ? "Cloud palettes" : "Connectors"} count={presets.length}>
          <div className={group === "connector" ? styles.connectorGrid : styles.styleGrid}>
            {presets.map((preset) => <StyleTile key={preset.id} preset={preset} onApply={() => onApplyStyle(preset)} />)}
          </div>
        </Section>
      );
    })}
    {!styleMatches.length && <Empty>No styles match “{query}”.</Empty>}
    </>
  );
}
