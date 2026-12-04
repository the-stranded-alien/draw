import { describe, expect, it } from "vitest";
import { reviewArchitecture } from "@/lib/review";

let n = 0;
const text = (value: string, containerId?: string) => ({ id: `t${n++}`, type: "text", text: value, containerId: containerId ?? null, isDeleted: false });
const shape = (id: string) => ({ id, type: "rectangle", isDeleted: false });
const arrow = (id: string) => ({ id, type: "arrow", isDeleted: false });
const ids = (elements: unknown[]) => reviewArchitecture(elements as never).map((finding) => finding.id);

describe("reviewArchitecture", () => {
  it("asks for scope on a near-empty board", () => {
    expect(ids([shape("a")])).toContain("scope");
  });

  it("flags a public edge without controls, and clears it with a WAF", () => {
    const base = [shape("a"), text("Internet users"), text("API Gateway"), shape("b")];
    expect(ids(base)).toContain("edge");
    expect(ids([...base, text("AWS WAF")])).not.toContain("edge");
  });

  it("flags stateful services without recovery", () => {
    expect(ids([shape("a"), shape("b"), text("Postgres database")])).toContain("recovery");
    expect(ids([shape("a"), shape("b"), text("Postgres database"), text("read replica")])).not.toContain("recovery");
  });

  it("counts unlabeled connectors", () => {
    const findings = reviewArchitecture([shape("a"), shape("b"), arrow("x"), arrow("y"), text("HTTPS", "x")] as never);
    expect(findings.find((finding) => finding.id === "labels")?.message).toMatch(/^1 of 2/);
  });

  it("ignores deleted elements", () => {
    expect(ids([{ ...text("Internet"), isDeleted: true }, shape("a"), shape("b"), shape("c")])).not.toContain("edge");
  });
});
