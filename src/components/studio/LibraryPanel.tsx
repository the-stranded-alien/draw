"use client";

// The docked library: cloud icons (AWS, Google Cloud, Azure), reusable shapes,
// templates, and style presets. Every item can be dragged onto the canvas or
// clicked to place it at the viewport center.

import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { BookmarkPlus, Search, Star, X } from "lucide-react";
import { BOUNDARIES, DRAG_MIME, LAYOUTS, insertStyleFrom, templateSkeleton } from "@/lib/canvas";
import type { DragPayload, InsertStyle } from "@/lib/canvas";
import { CLOUD_ICONS, CLOUD_ICONS_BY_ID, PROVIDERS, categoriesFor, categoryLabel, providerInfo, searchIcons } from "@/lib/cloudIcons";
import type { CloudIcon } from "@/lib/cloudIcons";
import { BUILT_IN_SHAPES, SHAPE_SECTIONS } from "@/lib/libraryCatalog";
import type { ShapeItem } from "@/lib/libraryCatalog";
import { STARTER_TEMPLATES } from "@/lib/starterTemplates";
import { STYLE_PRESETS } from "@/lib/stylePresets";
import type { StylePreset } from "@/lib/stylePresets";
import type { Provider, Settings, ThemeBase } from "@/lib/preferences";
import ItemPreview from "./ItemPreview";
import { Button, IconButton, cx } from "./ui";
import styles from "./LibraryPanel.module.css";

export type LibraryTab = "cloud" | "shapes" | "templates" | "styles";
export type LibraryPanelHandle = { focusSearch: (tab?: LibraryTab) => void };

type Props = {
  base: ThemeBase;
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
  savedShapes: ShapeItem[];
  favorites: string[];
  recents: string[];
  hasSelection: boolean;
  onToggleFavorite: (id: string) => void;
  onInsert: (payload: DragPayload) => void;
  onApplyStyle: (preset: StylePreset) => void;
  onSaveSelection: () => void;
  onRemoveSaved: (id: string) => void;
  onManageLibrary: () => void;
  onClose: () => void;
};

type PreviewProps = { base: ThemeBase; insertStyle: InsertStyle };

const TAB_LABELS: Record<LibraryTab, string> = { cloud: "Cloud", shapes: "Shapes", templates: "Templates", styles: "Styles" };
const PLACEHOLDERS: Record<LibraryTab, string> = { cloud: "Search AWS, Google Cloud, Azure", shapes: "Search shapes", templates: "Search templates", styles: "Search styles" };

const matches = (needle: string, ...fields: (string | undefined)[]) => !needle || fields.some((field) => field?.toLowerCase().includes(needle));

function startDrag(event: React.DragEvent, payload: DragPayload) {
  event.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "copy";
}

function Section({ title, count, action, children, accent }: { title: React.ReactNode; count?: number; action?: React.ReactNode; children: React.ReactNode; accent?: string }) {
  return (
    <section className={styles.section}>
      <header className={styles.sectionHeader}>
        <h3>{accent && <i className={styles.sectionDot} style={{ background: accent }} />}{title}{count !== undefined && <span>{count}</span>}</h3>
        {action}
      </header>
      {children}
    </section>
  );
}

function Chips<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string; color?: string }[]; onChange: (value: T) => void; label: string }) {
  return (
    <div className={styles.chips} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" role="radio" aria-checked={value === option.value} className={styles.chip} onClick={() => onChange(option.value)}>
          {option.color && <i style={{ background: option.color }} />}
          {option.label}
        </button>
      ))}
    </div>
  );
}

const TILE_SELECTOR = '[role="tabpanel"][data-state="active"] :is(button[draggable="true"], button[data-tile])';
const tiles = (root: Element | null) => (root ? [...root.querySelectorAll<HTMLButtonElement>(TILE_SELECTOR)] : []);

/** Arrow keys move between tiles in reading order; up and down move by row. Up from the first row returns to search. */
function moveBetweenTiles(event: React.KeyboardEvent<HTMLElement>) {
  const target = event.target as HTMLElement;
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key) || !target.matches(TILE_SELECTOR)) return;
  const list = tiles(event.currentTarget);
  const index = list.indexOf(target as HTMLButtonElement);
  if (index < 0) return;
  const box = target.getBoundingClientRect();
  const sameColumn = (step: 1 | -1) => {
    for (let i = index + step; i >= 0 && i < list.length; i += step) {
      const other = list[i].getBoundingClientRect();
      if ((step > 0 ? other.top > box.top + 4 : other.top < box.top - 4) && Math.abs(other.left - box.left) < box.width / 2) return i;
    }
    // Rows of different widths: fall back to the nearest tile in the next row.
    const next = list.findIndex((tile, i) => (step > 0 ? i > index && tile.getBoundingClientRect().top > box.top + 4 : false));
    if (step > 0) return next;
    for (let i = index - 1; i >= 0; i -= 1) if (list[i].getBoundingClientRect().top < box.top - 4) return i;
    return -1;
  };
  let to = -1;
  if (event.key === "ArrowRight") to = Math.min(list.length - 1, index + 1);
  else if (event.key === "ArrowLeft") to = Math.max(0, index - 1);
  else if (event.key === "Home") to = 0;
  else if (event.key === "End") to = list.length - 1;
  else to = sameColumn(event.key === "ArrowDown" ? 1 : -1);
  event.preventDefault();
  if (to >= 0) list[to].focus();
  else if (event.key === "ArrowUp") event.currentTarget.querySelector<HTMLInputElement>('input[aria-label="Search the library"]')?.focus();
}

const CHUNK = 16; // four rows of four

/**
 * Long icon lists render in chunks of four rows. A chunk mounts its tiles (and starts loading
 * their images) only when it scrolls near the viewport, so a provider with hundreds of icons
 * costs a few dozen tiles up front.
 */
function IconGrid({ icons, render }: { icons: CloudIcon[]; render: (icon: CloudIcon) => React.ReactNode }) {
  const chunks: CloudIcon[][] = [];
  for (let i = 0; i < icons.length; i += CHUNK) chunks.push(icons.slice(i, i + CHUNK));
  return <>{chunks.map((chunk) => <IconChunk key={chunk[0].id} rows={Math.ceil(chunk.length / 4)}>{chunk.map(render)}</IconChunk>)}</>;
}

function IconChunk({ rows, children }: { rows: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (shown || !node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { setShown(true); observer.disconnect(); }
    }, { rootMargin: "320px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);
  return (
    <div ref={ref} className={styles.iconGrid} style={shown ? undefined : { height: `calc(${rows} * (var(--fb-tile-h) + 2px))` }}>
      {shown ? children : null}
    </div>
  );
}

function IconTile({ icon, favorite, showProvider, onInsert, onToggleFavorite }: { icon: CloudIcon; favorite: boolean; showProvider: boolean; onInsert: () => void; onToggleFavorite: () => void }) {
  const provider = providerInfo(icon.provider);
  return (
    <div className={styles.iconTile}>
      <button
        className={styles.iconButton}
        draggable
        onDragStart={(event) => startDrag(event, { kind: "icon", id: icon.id })}
        onClick={onInsert}
        title={`${icon.name}\n${provider.label} · ${categoryLabel(icon.category)} · click or drag to add`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={icon.src} alt="" width={36} height={36} loading="lazy" draggable={false} />
        <span>{icon.name.replace(/^(Amazon|AWS|Azure) /, "")}</span>
        {showProvider && <i className={styles.providerBadge} style={{ background: provider.color }} title={provider.label} />}
      </button>
      <button
        className={styles.star}
        data-on={favorite || undefined}
        aria-pressed={favorite}
        aria-label={favorite ? `Remove ${icon.name} from favorites` : `Add ${icon.name} to favorites`}
        onClick={onToggleFavorite}
      >
        <Star size={12} fill={favorite ? "currentColor" : "none"} />
      </button>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className={styles.empty}>{children}</p>;
}

const LibraryPanel = forwardRef<LibraryPanelHandle, Props>(function LibraryPanel(props, ref) {
  const { settings, savedShapes, favorites, recents, onToggleFavorite, onInsert } = props;
  const provider = settings.provider;
  const [tab, setTab] = useState<LibraryTab>("cloud");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [templateFilter, setTemplateFilter] = useState<Provider | "all" | "generic">("all");
  const searchRef = useRef<HTMLInputElement>(null);
  const needle = query.trim().toLowerCase();
  const insertStyle = useMemo(() => insertStyleFrom(settings), [settings]);
  const preview: PreviewProps = { base: props.base, insertStyle };

  useImperativeHandle(ref, () => ({
    focusSearch: (next) => {
      if (next) setTab(next);
      requestAnimationFrame(() => searchRef.current?.focus());
    },
  }), []);

  const setProvider = (next: Provider) => { props.onSettings({ provider: next }); setCategory("all"); };
  const categories = useMemo(() => categoriesFor(provider), [provider]);

  // Searching covers every provider; the selected one is listed first.
  const iconResults = useMemo(() => {
    if (!needle) return [];
    const order = [provider, ...PROVIDERS.map((entry) => entry.id).filter((id) => id !== provider)];
    return order.map((id) => ({ provider: id, icons: searchIcons(CLOUD_ICONS[id], needle) })).filter((group) => group.icons.length);
  }, [needle, provider]);
  const iconMatchCount = iconResults.reduce((sum, group) => sum + group.icons.length, 0);

  const boundaryMatches = BOUNDARIES.filter((preset) => (needle ? matches(needle, preset.name, "boundary group", preset.provider) : preset.provider === provider));
  const shapeMatches = useMemo(() => [...savedShapes, ...BUILT_IN_SHAPES.filter((item) => item.section !== "Whiteboard templates")]
    .filter((item) => matches(needle, item.name, item.section)), [needle, savedShapes]);
  const byTemplateFilter = (itemProvider?: Provider) => templateFilter === "all" || (templateFilter === "generic" ? !itemProvider : itemProvider === templateFilter);
  const layoutMatches = LAYOUTS.filter((layout) => byTemplateFilter(layout.provider) && matches(needle, layout.name, layout.description));
  const starterMatches = STARTER_TEMPLATES.filter((template) => byTemplateFilter(template.provider) && matches(needle, template.name, template.description, template.category));
  // The old "STARTER •" sketches duplicate the architecture starters, so only the interview boards are listed.
  const boardMatches = BUILT_IN_SHAPES.filter((item) => item.id.startsWith("tpl-") && byTemplateFilter(undefined) && matches(needle, item.name));
  const styleMatches = STYLE_PRESETS.filter((preset) => matches(needle, preset.name, preset.group));
  const counts: Record<LibraryTab, number> = {
    cloud: iconMatchCount + boundaryMatches.length,
    shapes: shapeMatches.length,
    templates: layoutMatches.length + starterMatches.length + boardMatches.length,
    styles: styleMatches.length,
  };

  const iconTile = useCallback((icon: CloudIcon, showProvider = false) => (
    <IconTile key={icon.id} icon={icon} showProvider={showProvider} favorite={favorites.includes(icon.id)} onInsert={() => onInsert({ kind: "icon", id: icon.id })} onToggleFavorite={() => onToggleFavorite(icon.id)} />
  ), [favorites, onInsert, onToggleFavorite]);

  const favoriteIcons = favorites.map((id) => CLOUD_ICONS_BY_ID.get(id)).filter((icon): icon is CloudIcon => Boolean(icon));
  const recentIcons = recents.map((id) => CLOUD_ICONS_BY_ID.get(id)).filter((icon): icon is CloudIcon => Boolean(icon)).slice(0, 8);
  const info = providerInfo(provider);

  return (
    <aside className={styles.panel} aria-label="Library" onKeyDown={moveBetweenTiles}>
      <div className={styles.top}>
        <label className={styles.search}>
          <Search size={14} />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") { if (query) setQuery(""); else (event.target as HTMLInputElement).blur(); }
              // Down arrow jumps from the search box to the first result.
              if (event.key === "ArrowDown") {
                const first = tiles(event.currentTarget.closest("aside"))[0];
                if (first) { event.preventDefault(); first.focus(); }
              }
            }}
            placeholder={PLACEHOLDERS[tab]}
            aria-label="Search the library"
          />
          {query && <button className={styles.clear} onClick={() => setQuery("")} aria-label="Clear search"><X size={13} /></button>}
          <kbd>/</kbd>
        </label>
        <IconButton label="Close library" className={styles.close} onClick={props.onClose}><X size={16} /></IconButton>
      </div>

      <Tabs.Root value={tab} onValueChange={(value) => setTab(value as LibraryTab)} className={styles.tabsRoot}>
        <Tabs.List className={styles.tabs} aria-label="Library sections">
          {(Object.keys(TAB_LABELS) as LibraryTab[]).map((value) => (
            <Tabs.Trigger key={value} value={value} className={styles.tab}>
              {TAB_LABELS[value]}
              {needle && <span className={styles.count}>{counts[value]}</span>}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="cloud" className={styles.content}>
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
              {settings.showRecents && recentIcons.length > 0 && (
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
        </Tabs.Content>

        <Tabs.Content value="shapes" className={styles.content}>
          <Section
            title="Saved"
            count={savedShapes.length}
            action={(
              <span className={styles.sectionActions}>
                <Button size="sm" variant="ghost" onClick={props.onSaveSelection}><BookmarkPlus size={14} />Save selection</Button>
                <Button size="sm" variant="ghost" onClick={props.onManageLibrary} title="Rename, organize, export, or import saved items">Manage</Button>
              </span>
            )}
          >
            {savedShapes.length === 0 && !needle && <Empty>Select shapes on the canvas and choose “Save selection” to reuse them on any board.</Empty>}
            {(() => {
              const saved = shapeMatches.filter((item) => item.custom);
              if (!saved.length) return null;
              const unfiled = saved.filter((item) => item.section === "Saved");
              const folders = [...new Set(saved.map((item) => item.section).filter((section) => section !== "Saved"))].sort((a, b) => a.localeCompare(b));
              return (
                <>
                  {unfiled.length > 0 && <div className={styles.shapeGrid}>{unfiled.map((item) => <ShapeTile key={item.id} item={item} {...preview} onInsert={onInsert} onRemoveSaved={props.onRemoveSaved} />)}</div>}
                  {folders.map((folder) => {
                    const inFolder = saved.filter((item) => item.section === folder);
                    return (
                      <div key={folder} className={styles.folder}>
                        <h4 className={styles.folderTitle}>{folder}<span>{inFolder.length}</span></h4>
                        <div className={styles.shapeGrid}>{inFolder.map((item) => <ShapeTile key={item.id} item={item} {...preview} onInsert={onInsert} onRemoveSaved={props.onRemoveSaved} />)}</div>
                      </div>
                    );
                  })}
                </>
              );
            })()}
          </Section>
          {SHAPE_SECTIONS.map((section) => {
            const items = shapeMatches.filter((item) => !item.custom && item.section === section);
            if (!items.length) return null;
            return <Section key={section} title={section} count={items.length}><div className={styles.shapeGrid}>{items.map((item) => <ShapeTile key={item.id} item={item} {...preview} onInsert={onInsert} onRemoveSaved={props.onRemoveSaved} />)}</div></Section>;
          })}
          {needle && !shapeMatches.length && <Empty>No shapes match “{query}”.</Empty>}
        </Tabs.Content>

        <Tabs.Content value="templates" className={styles.content}>
          <Chips
            label="Template provider"
            value={templateFilter}
            onChange={setTemplateFilter}
            options={[
              { value: "all", label: "All" },
              ...PROVIDERS.map((entry) => ({ value: entry.id, label: entry.label, color: entry.color })),
              { value: "generic", label: "Generic" },
            ]}
          />
          {layoutMatches.length > 0 && (
            <Section title="Layouts" count={layoutMatches.length}>
              <div className={styles.templateGrid}>
                {layoutMatches.map((layout) => (
                  <TemplateCard key={layout.id} id={`layout-${layout.id}`} name={layout.name} description={layout.description} build={layout.build}
                    provider={layout.provider} payload={{ kind: "layout", id: layout.id }} {...preview} onInsert={onInsert} />
                ))}
              </div>
            </Section>
          )}
          {starterMatches.length > 0 && (
            <Section title="Architecture starters" count={starterMatches.length}>
              <div className={styles.templateGrid}>
                {starterMatches.map((template) => (
                  <TemplateCard key={template.id} id={`starter-${template.id}`} name={template.name.replace(/^[^•]+• /, "")} description={template.description}
                    provider={template.provider} build={() => templateSkeleton(template.shapes)} payload={{ kind: "template", id: template.id }} {...preview} onInsert={onInsert} />
                ))}
              </div>
            </Section>
          )}
          {boardMatches.length > 0 && (
            <Section title="Whiteboard templates" count={boardMatches.length}>
              <div className={styles.templateGrid}>
                {boardMatches.map((item) => (
                  <TemplateCard key={item.id} id={`shape-${item.id}`} name={item.name} build={() => item.elements}
                    payload={{ kind: "shape", id: item.id }} {...preview} onInsert={onInsert} />
                ))}
              </div>
            </Section>
          )}
          {!counts.templates && <Empty>{needle ? `No templates match “${query}”.` : "No templates for this filter yet."}</Empty>}
          <p className={styles.attribution}>Templates are starting points. Check security, resilience, and cost for your workload.</p>
        </Tabs.Content>

        <Tabs.Content value="styles" className={styles.content}>
          <p className={styles.styleHint} data-active={props.hasSelection || undefined}>
            {props.hasSelection ? "Click a style to apply it to the selection." : "Nothing selected: a style becomes the default for new shapes."}
          </p>
          {(["shape", "provider", "connector"] as const).map((group) => {
            const presets = styleMatches.filter((preset) => preset.group === group);
            if (!presets.length) return null;
            return (
              <Section key={group} title={group === "shape" ? "Shape styles" : group === "provider" ? "Cloud palettes" : "Connectors"} count={presets.length}>
                <div className={group === "connector" ? styles.connectorGrid : styles.styleGrid}>
                  {presets.map((preset) => <StyleTile key={preset.id} preset={preset} onApply={() => props.onApplyStyle(preset)} />)}
                </div>
              </Section>
            );
          })}
          {!styleMatches.length && <Empty>No styles match “{query}”.</Empty>}
        </Tabs.Content>
      </Tabs.Root>
    </aside>
  );
});

function BoundarySection({ presets, onInsert, showProvider }: { presets: typeof BOUNDARIES; onInsert: (payload: DragPayload) => void; showProvider?: boolean }) {
  if (!presets.length) return null;
  return (
    <Section title="Boundaries" count={presets.length} action={<span className={styles.hint}>Wraps the selection</span>}>
      <div className={styles.boundaryGrid}>
        {presets.map((preset) => (
          <button
            key={preset.id}
            className={styles.boundary}
            draggable
            onDragStart={(event) => startDrag(event, { kind: "boundary", id: preset.id })}
            onClick={() => onInsert({ kind: "boundary", id: preset.id })}
            title={`${preset.name}: wraps selected shapes, or adds an empty boundary`}
          >
            <span style={{ borderColor: preset.color, borderStyle: preset.dashed ? "dashed" : "solid" }} />
            {preset.name}
            {showProvider && <em>{providerInfo(preset.provider).short}</em>}
          </button>
        ))}
      </div>
    </Section>
  );
}

function StyleTile({ preset, onApply }: { preset: StylePreset; onApply: () => void }) {
  const dash = preset.strokeStyle === "dashed" ? "6 4" : preset.strokeStyle === "dotted" ? "1.5 4" : undefined;
  const width = Math.min(preset.strokeWidth ?? 2, 4);
  return (
    <button className={styles.styleTile} data-tile onClick={onApply} title={`${preset.name}: apply to selection or use for new ${preset.group === "connector" ? "arrows" : "shapes"}`}>
      <svg viewBox={preset.group === "connector" ? "0 0 96 24" : "0 0 64 40"} aria-hidden="true">
        {preset.group === "connector" ? (
          <>
            <line x1="8" y1="12" x2="88" y2="12" stroke={preset.stroke} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" className={styles.styleStroke} />
            {preset.end === "arrow" && <path d="M80 6 L88 12 L80 18" fill="none" stroke={preset.stroke} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" className={styles.styleStroke} />}
            {preset.end === "triangle" && <path d="M78 5 L90 12 L78 19 Z" fill={preset.stroke} className={styles.styleFill} />}
            {preset.end === "bar" && <line x1="88" y1="5" x2="88" y2="19" stroke={preset.stroke} strokeWidth={width} className={styles.styleStroke} />}
            {preset.start === "arrow" && <path d="M16 6 L8 12 L16 18" fill="none" stroke={preset.stroke} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" className={styles.styleStroke} />}
          </>
        ) : (
          <rect x="5" y="5" width="54" height="30" rx="4" fill={preset.fill === "transparent" ? "none" : preset.fill} stroke={preset.stroke}
            strokeWidth={width} strokeDasharray={dash} className={styles.styleShape} />
        )}
      </svg>
      <span>{preset.name}</span>
    </button>
  );
}

function ShapeTile({ item, base, insertStyle, onInsert, onRemoveSaved }: { item: ShapeItem; onInsert: (payload: DragPayload) => void; onRemoveSaved: (id: string) => void } & PreviewProps) {
  const build = useCallback(() => item.elements, [item.elements]);
  const tile = (
    <button
      className={styles.shapeTile}
      draggable
      onDragStart={(event) => startDrag(event, { kind: "shape", id: item.id })}
      onClick={() => onInsert({ kind: "shape", id: item.id })}
      title={`${item.name}: click or drag to add`}
    >
      <ItemPreview id={`shape-${item.id}-${item.elements.length}`} build={build} style={insertStyle} theme={base} />
      <span>{item.name}</span>
    </button>
  );
  if (!item.custom) return tile;
  return (
    <div className={styles.savedTile}>
      {tile}
      <button className={styles.removeSaved} onClick={() => onRemoveSaved(item.id)} aria-label={`Remove ${item.name} from your library`} title="Remove from library"><X size={12} /></button>
    </div>
  );
}

function TemplateCard({ id, name, description, provider, build, payload, base, insertStyle, onInsert }: {
  id: string; name: string; description?: string; provider?: Provider; build: () => readonly unknown[]; payload: DragPayload; onInsert: (payload: DragPayload) => void;
} & PreviewProps) {
  const info = provider ? providerInfo(provider) : null;
  return (
    <button
      className={cx(styles.templateCard)}
      draggable
      onDragStart={(event) => startDrag(event, payload)}
      onClick={() => onInsert(payload)}
      title="Click to add beside your diagram, or drag onto the canvas"
    >
      <ItemPreview id={id} build={build} style={insertStyle} theme={base} />
      <span className={styles.templateText}>
        <strong>{name}</strong>
        {description && <small>{description}</small>}
        <em style={info ? { color: info.color } : undefined}>{info?.label ?? "Generic"}</em>
      </span>
    </button>
  );
}

export default LibraryPanel;
