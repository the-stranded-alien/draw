import { describe, expect, it } from "vitest";
import { ALL_CLOUD_ICONS, CLOUD_ICONS, CLOUD_ICONS_BY_ID, PROVIDERS, categoriesFor, categoryLabel, searchIcons } from "@/lib/cloudIcons";

describe("cloud icon catalog", () => {
  it("lists providers as AWS, Google Cloud, Azure", () => {
    expect(PROVIDERS.map((provider) => provider.id)).toEqual(["aws", "gcp", "azure"]);
  });

  it("has unique ids across every provider", () => {
    expect(CLOUD_ICONS_BY_ID.size).toBe(ALL_CLOUD_ICONS.length);
    expect(ALL_CLOUD_ICONS.length).toBe(CLOUD_ICONS.aws.length + CLOUD_ICONS.gcp.length + CLOUD_ICONS.azure.length);
  });

  it("tags every icon with its provider", () => {
    for (const provider of PROVIDERS) {
      expect(CLOUD_ICONS[provider.id].every((icon) => icon.provider === provider.id)).toBe(true);
    }
  });

  it("puts common categories first and catch-alls last", () => {
    const aws = categoriesFor("aws");
    expect(aws[0]).toBe("Compute");
    const azure = categoriesFor("azure");
    expect(azure.indexOf("Compute")).toBeLessThan(azure.indexOf("Other"));
    expect(azure.at(-1)).toBe("Other");
  });

  it("shortens long AWS category names", () => {
    expect(categoryLabel("Networking Content Delivery")).toBe("Networking & CDN");
    expect(categoryLabel("Compute")).toBe("Compute");
  });
});

describe("searchIcons", () => {
  it("finds services by abbreviation alias", () => {
    expect(searchIcons(CLOUD_ICONS.aws, "s3")[0].name).toBe("Amazon Simple Storage Service");
    expect(searchIcons(CLOUD_ICONS.azure, "aks").map((icon) => icon.name)).toContain("Kubernetes Services");
    expect(searchIcons(CLOUD_ICONS.gcp, "gcs").map((icon) => icon.name)).toContain("Cloud Storage");
  });

  it("matches every word in any order", () => {
    const forward = searchIcons(CLOUD_ICONS.gcp, "cloud sql").map((icon) => icon.id);
    const reverse = searchIcons(CLOUD_ICONS.gcp, "sql cloud").map((icon) => icon.id);
    expect(forward).toContain("gcp-databases-cloud-sql");
    expect(new Set(forward)).toEqual(new Set(reverse));
  });

  it("ranks an exact name match first", () => {
    expect(searchIcons(CLOUD_ICONS.gcp, "bigquery")[0].name).toBe("BigQuery");
  });

  it("returns everything for an empty query and nothing for nonsense", () => {
    expect(searchIcons(CLOUD_ICONS.gcp, "  ")).toHaveLength(CLOUD_ICONS.gcp.length);
    expect(searchIcons(CLOUD_ICONS.gcp, "zzzz-not-a-service")).toEqual([]);
  });
});
