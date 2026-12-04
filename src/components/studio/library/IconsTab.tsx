"use client";

import { useEffect, useMemo, useState } from "react";
import type { DragPayload } from "@/lib/canvas";
import { ICON_PACKS, filterPackIcons, loadPack } from "@/lib/iconPacks";
import type { PackIcon, PackId } from "@/lib/iconPacks";
import { Chips, Empty, IconGrid, PackTile, Section } from "./parts";
import styles from "../LibraryPanel.module.css";

const PACK_KEY = "forgeboard-icon-pack";

/** Loads packs on demand: the selected one when the tab opens, all of them once a search starts. */
export function useIconPackMatches(needle: string, active: boolean) {
  const [loaded, setLoaded] = useState<Partial<Record<PackId, PackIcon[]>>>({});
  // The studio renders only in the browser, so storage can seed the initial state.
  const [pack, setPackState] = useState<PackId>(() => {
    const saved = localStorage.getItem(PACK_KEY);
    return saved === "kubernetes" || saved === "generic" ? saved : "tech";
  });
  const setPack = (next: PackId) => { setPackState(next); try { localStorage.setItem(PACK_KEY, next); } catch { /* blocked */ } };

  useEffect(() => {
    const wanted = needle ? ICON_PACKS.map((entry) => entry.id) : active ? [pack] : [];
    let cancelled = false;
    for (const id of wanted) {
      if (loaded[id]) continue;
      loadPack(id).then((icons) => { if (!cancelled) setLoaded((previous) => ({ ...previous, [id]: icons })); }).catch(() => {});
    }
    return () => { cancelled = true; };
  }, [active, loaded, needle, pack]);

  const results = useMemo(() => (needle
    ? ICON_PACKS.map((entry) => ({ pack: entry, icons: filterPackIcons(loaded[entry.id] ?? [], "all", needle) })).filter((group) => group.icons.length)
    : []), [loaded, needle]);
  return { pack, setPack, loaded, results, count: results.reduce((sum, group) => sum + group.icons.length, 0) };
}

export function IconsTab({ needle, query, matches, onInsert }: {
  needle: string;
  query: string;
  matches: ReturnType<typeof useIconPackMatches>;
  onInsert: (payload: DragPayload) => void;
}) {
  const { pack, setPack, loaded, results } = matches;
  const [category, setCategory] = useState("all");
  const info = ICON_PACKS.find((entry) => entry.id === pack)!;
  const icons = loaded[pack];
  const shown = useMemo(() => (icons ? filterPackIcons(icons, category, "") : []), [category, icons]);
  const tile = (icon: PackIcon) => <PackTile key={icon.id} icon={icon} onInsert={() => onInsert({ kind: "pack-icon", id: icon.id })} />;

  if (needle) {
    return (
      <>
        {results.map((group) => (
          <Section key={group.pack.id} title={group.pack.label} count={group.icons.length}>
            <IconGrid icons={group.icons} render={tile} />
          </Section>
        ))}
        {!results.length && <Empty>No icons match “{query}”.</Empty>}
        <Notice />
      </>
    );
  }

  return (
    <>
      <Chips label="Icon pack" value={pack} onChange={(next) => { setPack(next); setCategory("all"); }} options={ICON_PACKS.map((entry) => ({ value: entry.id, label: entry.label }))} />
      <Chips label={`${info.label} categories`} value={category} onChange={setCategory} options={[{ value: "all", label: "All" }, ...info.categories]} />
      {!icons && <Empty>Loading {info.label.toLowerCase()}…</Empty>}
      {icons && (
        <Section title={category === "all" ? info.label : info.categories.find((entry) => entry.value === category)?.label ?? category} count={shown.length}>
          <IconGrid icons={shown} render={tile} />
        </Section>
      )}
      <Notice />
    </>
  );
}

function Notice() {
  return (
    <p className={styles.attribution}>
      Tech logos are trademarks of their owners and imply no endorsement; dashed tiles are labeled placeholders for logos that aren’t bundled.
      Kubernetes icons are Apache-2.0 or CC-BY-4.0, and generic icons are Lucide (ISC). See Settings → About.
    </p>
  );
}
