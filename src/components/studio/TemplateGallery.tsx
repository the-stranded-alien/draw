"use client";

// The template gallery: large previews, filters by type and cloud, frame structure,
// and "Use template" on this board or a new one.

import { useMemo, useState } from "react";
import { FilePlus2, Frame, LayoutTemplate, Plus, Search } from "lucide-react";
import type { InsertStyle } from "@/lib/canvas";
import { PROVIDERS, providerInfo } from "@/lib/cloudIcons";
import type { Provider, ThemeBase } from "@/lib/preferences";
import ItemPreview from "./ItemPreview";
import { TEMPLATE_ENTRIES, TEMPLATE_GROUPS, frameNames, matchesTemplate } from "./library/templateEntries";
import type { TemplateEntry, TemplateGroup } from "./library/templateEntries";
import { Button, Dialog } from "./ui";
import styles from "./TemplateGallery.module.css";

type Filter = "all" | TemplateGroup;

export function TemplateGallery({ open, onOpenChange, base, insertStyle, onUse, onUseInNewBoard }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  base: ThemeBase;
  insertStyle: InsertStyle;
  onUse: (entry: TemplateEntry) => void;
  onUseInNewBoard: (entry: TemplateEntry) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [cloud, setCloud] = useState<Provider | "any">("any");
  const needle = query.trim().toLowerCase();
  const shown = useMemo(() => TEMPLATE_ENTRIES.filter((entry) =>
    (filter === "all" || entry.group === filter)
    && (cloud === "any" || entry.provider === cloud)
    && matchesTemplate(entry, needle)), [cloud, filter, needle]);
  // Each visit starts with a fresh search; the type and cloud filters are kept.
  const close = (next: boolean) => { if (!next) setQuery(""); onOpenChange(next); };
  const use = (entry: TemplateEntry) => { setQuery(""); onUse(entry); };
  const useInNewBoard = (entry: TemplateEntry) => { setQuery(""); onUseInNewBoard(entry); };
  const count = (group: Filter) => TEMPLATE_ENTRIES.filter((entry) => group === "all" || entry.group === group).length;

  return (
    <Dialog open={open} onOpenChange={close} icon={<LayoutTemplate size={16} />} title="Templates"
      description="Start from a diagram, a cloud architecture, or a layout. Everything is editable." width={1120}>
      <div className={styles.layout}>
        <nav className={styles.rail} aria-label="Template types">
          {([{ value: "all", label: "All templates" }, ...TEMPLATE_GROUPS] as { value: Filter; label: string }[]).map((option) => (
            <button key={option.value} type="button" className={styles.railItem} aria-pressed={filter === option.value} onClick={() => setFilter(option.value)}>
              {option.label}<span>{count(option.value)}</span>
            </button>
          ))}
          <h3 className={styles.railLabel}>Cloud</h3>
          <button type="button" className={styles.railItem} aria-pressed={cloud === "any"} onClick={() => setCloud("any")}>Any</button>
          {PROVIDERS.map((provider) => (
            <button key={provider.id} type="button" className={styles.railItem} aria-pressed={cloud === provider.id} onClick={() => setCloud(provider.id)}>
              <i className={styles.dot} style={{ background: provider.color }} />{provider.label}
            </button>
          ))}
        </nav>
        <div className={styles.main}>
          <label className={styles.search}>
            <Search size={14} aria-hidden />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search templates: “sequence”, “kubernetes”, “rag”…" aria-label="Search templates" />
          </label>
          <ul className={styles.grid} aria-label="Templates">
            {shown.map((entry) => <Card key={entry.id} entry={entry} base={base} insertStyle={insertStyle} onUse={use} onUseInNewBoard={useInNewBoard} />)}
          </ul>
          {!shown.length && <p className={styles.empty}>No templates match{query ? ` “${query}”` : ""}. Try another type or cloud.</p>}
        </div>
      </div>
    </Dialog>
  );
}

function Card({ entry, base, insertStyle, onUse, onUseInNewBoard }: { entry: TemplateEntry; base: ThemeBase; insertStyle: InsertStyle; onUse: (entry: TemplateEntry) => void; onUseInNewBoard: (entry: TemplateEntry) => void }) {
  const info = entry.provider ? providerInfo(entry.provider) : null;
  const frames = useMemo(() => (entry.group === "diagram" ? frameNames(entry) : []), [entry]);
  const label = TEMPLATE_GROUPS.find((group) => group.value === entry.group)?.label;
  return (
    <li className={styles.card}>
      {/* A mouse shortcut for "Use"; keyboard and screen reader users have the buttons below. */}
      <div className={styles.thumb} onClick={() => onUse(entry)} title={`Add ${entry.name} to this board`} aria-hidden="true">
        <ItemPreview id={`gallery-${entry.id}`} build={entry.build} style={insertStyle} theme={base} />
      </div>
      <div className={styles.meta}>
        <strong>{entry.name}</strong>
        <span className={styles.tags}>
          {info ? <em style={{ color: info.color }}>{info.label}</em> : <em>{label}</em>}
          {entry.kind && <em>{entry.kind}</em>}
        </span>
        {entry.description && <p>{entry.description}</p>}
        {frames.length > 0 && <p className={styles.frames}><Frame size={12} aria-hidden />{frames.join(" → ")}</p>}
      </div>
      <div className={styles.actions}>
        <Button size="sm" variant="primary" onClick={() => onUse(entry)} aria-label={`Use ${entry.name} on this board`}><Plus size={14} />Use</Button>
        <Button size="sm" variant="ghost" onClick={() => onUseInNewBoard(entry)} aria-label={`Use ${entry.name} in a new board`}><FilePlus2 size={14} />New board</Button>
      </div>
    </li>
  );
}
