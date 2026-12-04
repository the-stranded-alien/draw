"use client";

import { LAYOUTS, templateSkeleton } from "@/lib/canvas";
import type { DragPayload } from "@/lib/canvas";
import { PROVIDERS } from "@/lib/cloudIcons";
import { BUILT_IN_SHAPES } from "@/lib/libraryCatalog";
import { STARTER_TEMPLATES } from "@/lib/starterTemplates";
import type { Provider } from "@/lib/preferences";
import { Chips, Empty, Section, TemplateCard, matches } from "./parts";
import type { PreviewProps } from "./parts";
import styles from "../LibraryPanel.module.css";

export type TemplateFilter = Provider | "all" | "generic";

export function useTemplateMatches(needle: string, templateFilter: TemplateFilter) {
  const byTemplateFilter = (itemProvider?: Provider) => templateFilter === "all" || (templateFilter === "generic" ? !itemProvider : itemProvider === templateFilter);
  const layoutMatches = LAYOUTS.filter((layout) => byTemplateFilter(layout.provider) && matches(needle, layout.name, layout.description));
  const starterMatches = STARTER_TEMPLATES.filter((template) => byTemplateFilter(template.provider) && matches(needle, template.name, template.description, template.category));
  // The old "STARTER •" sketches duplicate the architecture starters, so only the interview boards are listed.
  const boardMatches = BUILT_IN_SHAPES.filter((item) => item.id.startsWith("tpl-") && byTemplateFilter(undefined) && matches(needle, item.name));
  return { layoutMatches, starterMatches, boardMatches, count: layoutMatches.length + starterMatches.length + boardMatches.length };
}

export function TemplatesTab({ needle, query, templateFilter, setTemplateFilter, matches: found, preview, onInsert }: {
  needle: string;
  query: string;
  templateFilter: TemplateFilter;
  setTemplateFilter: (filter: TemplateFilter) => void;
  matches: ReturnType<typeof useTemplateMatches>;
  preview: PreviewProps;
  onInsert: (payload: DragPayload) => void;
}) {
  const { layoutMatches, starterMatches, boardMatches } = found;
  return (
    <>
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
    {!found.count && <Empty>{needle ? `No templates match “${query}”.` : "No templates for this filter yet."}</Empty>}
    <p className={styles.attribution}>Templates are starting points. Check security, resilience, and cost for your workload.</p>
    </>
  );
}
