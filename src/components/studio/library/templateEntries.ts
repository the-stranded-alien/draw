// Every template in one list, for the template gallery and the Templates tab.

import { LAYOUTS, templateSkeleton } from "@/lib/canvas";
import type { DragPayload } from "@/lib/canvas";
import { DIAGRAM_STARTERS } from "@/lib/diagramStarters";
import { BUILT_IN_SHAPES } from "@/lib/libraryCatalog";
import type { Provider } from "@/lib/preferences";
import { STARTER_TEMPLATES } from "@/lib/starterTemplates";

export type TemplateGroup = "diagram" | "planning" | "platform" | "architecture" | "layout" | "whiteboard";

export type TemplateEntry = {
  id: string;
  name: string;
  description?: string;
  group: TemplateGroup;
  /** Diagram kind (Process, Software…) or architecture category. */
  kind?: string;
  provider?: Provider;
  keywords?: string;
  payload: DragPayload;
  build: () => readonly unknown[];
};

export const TEMPLATE_GROUPS: { value: TemplateGroup; label: string }[] = [
  { value: "diagram", label: "Diagrams" },
  { value: "planning", label: "Planning" },
  { value: "platform", label: "Platform" },
  { value: "architecture", label: "Cloud architecture" },
  { value: "layout", label: "Layouts" },
  { value: "whiteboard", label: "Whiteboard" },
];

export const TEMPLATE_ENTRIES: TemplateEntry[] = [
  ...DIAGRAM_STARTERS.map((item): TemplateEntry => ({
    id: item.id, name: item.name, description: item.description, keywords: item.keywords,
    // Planning and platform entries have their own group, so the kind tag would repeat it.
    kind: item.kind === "Planning" || item.kind === "Platform" ? undefined : item.kind,
    group: item.kind === "Planning" ? "planning" : item.kind === "Platform" ? "platform" : "diagram",
    payload: { kind: "diagram", id: item.id }, build: item.build,
  })),
  ...STARTER_TEMPLATES.map((item): TemplateEntry => ({
    id: item.id, name: item.name.replace(/^[^•]+• /, ""), description: item.description, group: "architecture", kind: item.category, provider: item.provider ?? "aws",
    payload: { kind: "template", id: item.id }, build: () => templateSkeleton(item.shapes),
  })),
  ...LAYOUTS.map((item): TemplateEntry => ({
    id: `layout-${item.id}`, name: item.name, description: item.description, group: "layout", provider: item.provider,
    payload: { kind: "layout", id: item.id }, build: item.build,
  })),
  // The old "STARTER •" sketches duplicate the architecture starters, so only the interview boards are listed.
  ...BUILT_IN_SHAPES.filter((item) => item.id.startsWith("tpl-")).map((item): TemplateEntry => ({
    id: item.id, name: item.name, group: "whiteboard", payload: { kind: "shape", id: item.id }, build: () => item.elements,
  })),
];

/** The templates most people start from, shown first in the panel, the gallery, and the empty board. */
export const START_HERE = ["dg-flowchart", "aws-serverless-api", "dg-sequence", "dg-c4", "pf-gitops", "pl-kanban"];

/** The small tag under a template's name: its diagram kind, or its group when that says more. */
export const templateTag = (entry: TemplateEntry) => entry.kind ?? TEMPLATE_GROUPS.find((group) => group.value === entry.group)?.label;

/** A readable board name for a new board made from a template. */
export const templateBoardName = (entry: TemplateEntry) => entry.group === "architecture" && entry.provider
  ? `${({ aws: "AWS", gcp: "Google Cloud", azure: "Azure" } as const)[entry.provider]}: ${entry.name}` : entry.name;

export function matchesTemplate(entry: TemplateEntry, needle: string) {
  if (!needle) return true;
  const haystack = [entry.name, entry.description, entry.kind, entry.keywords, entry.provider, entry.group].filter(Boolean).join(" ").toLowerCase();
  return needle.split(/\s+/).every((word) => haystack.includes(word));
}

/** Frame names in a template, shown as its structure in the gallery. */
export function frameNames(entry: TemplateEntry): string[] {
  return (entry.build() as { type?: string; name?: string }[]).filter((element) => element.type === "frame").map((element) => element.name ?? "Frame");
}
