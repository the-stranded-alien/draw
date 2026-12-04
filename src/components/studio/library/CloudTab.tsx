"use client";

import { useCallback, useMemo } from "react";
import { BOUNDARIES } from "@/lib/canvas";
import type { DragPayload } from "@/lib/canvas";
import { CLOUD_ICONS, CLOUD_ICONS_BY_ID, PROVIDERS, categoriesFor, categoryLabel, providerInfo, searchIcons } from "@/lib/cloudIcons";
import type { CloudIcon } from "@/lib/cloudIcons";
import type { Provider } from "@/lib/preferences";
import { BoundarySection, Chips, Empty, IconGrid, IconTile, Section, matches } from "./parts";
import styles from "../LibraryPanel.module.css";

/** Search results across every provider (the selected one first) and matching boundaries. */
export function useCloudMatches(needle: string, provider: Provider) {
  const iconResults = useMemo(() => {
    if (!needle) return [];
    const order = [provider, ...PROVIDERS.map((entry) => entry.id).filter((id) => id !== provider)];
    return order.map((id) => ({ provider: id, icons: searchIcons(CLOUD_ICONS[id], needle) })).filter((group) => group.icons.length);
  }, [needle, provider]);
  const iconMatchCount = iconResults.reduce((sum, group) => sum + group.icons.length, 0);
  const boundaryMatches = BOUNDARIES.filter((preset) => (needle ? matches(needle, preset.name, "boundary group", preset.provider) : preset.provider === provider));
  return { iconResults, iconMatchCount, boundaryMatches, count: iconMatchCount + boundaryMatches.length };
}

export function CloudTab({ needle, query, provider, setProvider, category, setCategory, favorites, recents, showRecents, matches: found, onInsert, onToggleFavorite }: {
  needle: string;
  query: string;
  provider: Provider;
  setProvider: (provider: Provider) => void;
  category: string;
  setCategory: (category: string) => void;
  favorites: string[];
  recents: string[];
  showRecents: boolean;
  matches: ReturnType<typeof useCloudMatches>;
  onInsert: (payload: DragPayload) => void;
  onToggleFavorite: (id: string) => void;
}) {
  const { iconResults, iconMatchCount, boundaryMatches } = found;
  const categories = useMemo(() => categoriesFor(provider), [provider]);
  const info = providerInfo(provider);
  const iconTile = useCallback((icon: CloudIcon, showProvider = false) => (
    <IconTile key={icon.id} icon={icon} showProvider={showProvider} favorite={favorites.includes(icon.id)} onInsert={() => onInsert({ kind: "icon", id: icon.id })} onToggleFavorite={() => onToggleFavorite(icon.id)} />
  ), [favorites, onInsert, onToggleFavorite]);
  const favoriteIcons = favorites.map((id) => CLOUD_ICONS_BY_ID.get(id)).filter((icon): icon is CloudIcon => Boolean(icon));
  const recentIcons = recents.map((id) => CLOUD_ICONS_BY_ID.get(id)).filter((icon): icon is CloudIcon => Boolean(icon)).slice(0, 8);

  return (
    <>
    <div className={styles.providers} role="radiogroup" aria-label="Cloud provider">
      {PROVIDERS.map((entry) => (
        <button
          key={entry.id}
          type="button"
          role="radio"
          aria-checked={provider === entry.id}
          className={styles.provider}
          style={{ "--provider": entry.color } as React.CSSProperties}
          onClick={() => setProvider(entry.id)}
          title={`${entry.label}: ${CLOUD_ICONS[entry.id].length} icons`}
        >
          <i />{entry.label}
        </button>
      ))}
    </div>

    {!needle && (
      <Chips
        label={`${info.label} category`}
        value={category}
        onChange={setCategory}
        options={[
          { value: "all", label: "All" },
          { value: "favorites", label: `★ Favorites${favorites.length ? ` ${favorites.length}` : ""}` },
          ...categories.map((name) => ({ value: name, label: categoryLabel(name) })),
        ]}
      />
    )}

    {needle ? (
      <>
        {iconResults.map((group) => (
          <Section key={group.provider} title={providerInfo(group.provider).label} count={group.icons.length} accent={providerInfo(group.provider).color}>
            <IconGrid icons={group.icons.slice(0, 120)} render={(icon) => iconTile(icon, true)} />
          </Section>
        ))}
        {boundaryMatches.length > 0 && <BoundarySection presets={boundaryMatches} onInsert={onInsert} showProvider />}
        {!iconMatchCount && !boundaryMatches.length && <Empty>No icons match “{query}”. Try a service abbreviation like S3, AKS, or GKE.</Empty>}
      </>
    ) : category === "favorites" ? (
      favoriteIcons.length
        ? <Section title="Favorites" count={favoriteIcons.length}><IconGrid icons={favoriteIcons} render={(icon) => iconTile(icon, true)} /></Section>
        : <Empty>Star any icon to keep it here. Favorites work across AWS, Google Cloud, and Azure.</Empty>
    ) : category !== "all" ? (
      <Section title={categoryLabel(category)} count={CLOUD_ICONS[provider].filter((icon) => icon.category === category).length} accent={info.color}>
        <IconGrid icons={CLOUD_ICONS[provider].filter((icon) => icon.category === category)} render={(icon) => iconTile(icon)} />
      </Section>
    ) : (
      <>
        {showRecents && recentIcons.length > 0 && (
          <Section title="Recently used"><div className={styles.iconGrid}>{recentIcons.map((icon) => iconTile(icon, true))}</div></Section>
        )}
        <BoundarySection presets={boundaryMatches} onInsert={onInsert} />
        {categories.map((name) => {
          const icons = CLOUD_ICONS[provider].filter((icon) => icon.category === name);
          return <Section key={name} title={categoryLabel(name)} count={icons.length}><IconGrid icons={icons} render={(icon) => iconTile(icon)} /></Section>;
        })}
      </>
    )}
    <p className={styles.attribution}>
      {needle ? "Official AWS, Google Cloud, and Azure architecture icons." : info.source}{" "}
      Used under each provider&apos;s diagram guidelines. See Settings → About.
    </p>
    </>
  );
}
