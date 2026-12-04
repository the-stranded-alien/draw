import { describe, expect, it } from "vitest";
import { DIAGRAM_STARTERS } from "@/lib/diagramStarters";

type El = { id?: string; type: string; start?: { id: string }; end?: { id: string }; children?: string[]; name?: string };

describe("diagram starters", () => {
  it("covers the planned diagram types with unique ids", () => {
    expect(DIAGRAM_STARTERS.filter((item) => item.kind !== "Planning" && item.kind !== "Platform").map((item) => item.name)).toEqual([
      "Flowchart", "Swimlane process", "Sequence diagram", "Entity relationship", "Class diagram",
      "State machine", "C4 model", "Mind map", "Org chart", "Network topology",
    ]);
    expect(new Set(DIAGRAM_STARTERS.map((item) => item.id)).size).toBe(DIAGRAM_STARTERS.length);
  });

  it("binds every connector and frame child to an element that exists", () => {
    for (const starter of DIAGRAM_STARTERS) {
      const elements = starter.build() as El[];
      const ids = elements.map((element) => element.id).filter(Boolean) as string[];
      expect(new Set(ids).size, starter.id).toBe(ids.length);
      for (const element of elements) {
        if (element.start) expect(ids, `${starter.id} start`).toContain(element.start.id);
        if (element.end) expect(ids, `${starter.id} end`).toContain(element.end.id);
        for (const child of element.children ?? []) expect(ids, `${starter.id} frame child`).toContain(child);
      }
    }
  });

  it("puts the C4 views in three frames", () => {
    const c4 = DIAGRAM_STARTERS.find((entry) => entry.id === "dg-c4")!;
    expect((c4.build() as El[]).filter((element) => element.type === "frame").map((element) => element.name)).toEqual(["1 · System context", "2 · Containers", "3 · Components (API)"]);
  });
});

describe("planning and platform starters", () => {
  it("embed only icons that ship in public/", async () => {
    const { existsSync } = await import("node:fs");
    const { DIAGRAM_STARTERS } = await import("@/lib/diagramStarters");
    const sources = DIAGRAM_STARTERS.flatMap((starter) => starter.build().flatMap((item) => (typeof item.iconSrc === "string" ? [item.iconSrc] : [])));
    expect(sources.length).toBeGreaterThan(20);
    expect(sources.filter((src) => !existsSync(`public${src}`))).toEqual([]);
  });
  it("include the planning boards and platform templates", async () => {
    const { DIAGRAM_STARTERS } = await import("@/lib/diagramStarters");
    expect(DIAGRAM_STARTERS.filter((starter) => starter.kind === "Planning")).toHaveLength(7);
    expect(DIAGRAM_STARTERS.filter((starter) => starter.kind === "Platform")).toHaveLength(4);
  });
});
