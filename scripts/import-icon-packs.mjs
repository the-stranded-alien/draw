// Imports the extra icon packs into public/icon-packs and writes src/lib/iconPacks/*.json.
//
//   Kubernetes: community icon set (Apache-2.0 or CC-BY-4.0), copied byte for byte.
//   Generic: Lucide outline icons (ISC), with the stroke color fixed so they render as images.
//   Tech: Simple Icons brand logos (CC0 data; logos are trademarks of their owners), unmodified
//         paths filled with each brand's published color. Brands that Simple Icons doesn't publish
//         get a neutral, labeled placeholder with no logo artwork.
//
// Usage (each source is an unpacked package or checkout):
//   node scripts/import-icon-packs.mjs --simple-icons <simple-icons pkg> --lucide <lucide-static pkg> --kubernetes <kubernetes/community>
//
// Get them with: npm pack simple-icons@<v> lucide-static@<v>, and a sparse clone of kubernetes/community (icons/svg).

import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GENERIC, KUBERNETES, PLACEHOLDERS, TECH_DOMAINS } from "./icon-packs.config.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, all) => (value.startsWith("--") ? [...pairs, [value.slice(2), all[index + 1]]] : pairs), []));
for (const key of ["simple-icons", "lucide", "kubernetes"]) if (!args[key]) throw new Error(`Missing --${key}`);

const publicDir = (pack) => path.join(root, "public/icon-packs", pack);
const catalogFile = (pack) => path.join(root, "src/lib/iconPacks", `${pack}.json`);
const fresh = async (dir) => { await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true }); };
const escapeXml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function kubernetes() {
  const out = publicDir("kubernetes");
  await fresh(out);
  const icons = [];
  for (const [group, names] of Object.entries(KUBERNETES)) {
    const variant = group === "control_plane_components" ? "labeled" : "unlabeled";
    for (const [file, name] of Object.entries(names)) {
      const target = `${group === "resources" ? "" : `${group.split("_")[0]}-`}${file}.svg`;
      await copyFile(path.join(args.kubernetes, "icons/svg", group, variant, `${file}.svg`), path.join(out, target));
      icons.push({
        id: `k8s:${target.replace(/\.svg$/, "")}`, name, src: `/icon-packs/kubernetes/${target}`,
        category: group === "resources" ? "Resources" : group === "control_plane_components" ? "Control plane" : "Infrastructure",
        keywords: `kubernetes k8s ${file} ${name.toLowerCase()}`,
      });
    }
  }
  return icons;
}

async function generic() {
  const out = publicDir("generic");
  await fresh(out);
  const icons = [];
  for (const [category, names] of Object.entries(GENERIC)) {
    for (const name of names) {
      const svg = (await readFile(path.join(args.lucide, "icons", `${name}.svg`), "utf8")).replace(/stroke="currentColor"/g, 'stroke="#343a40"');
      await writeFile(path.join(out, `${name}.svg`), svg);
      const label = name.replace(/-\d$/, "").replace(/-/g, " ").replace(/^./, (letter) => letter.toUpperCase());
      icons.push({ id: `generic:${name}`, name: label, category, src: `/icon-packs/generic/${name}.svg`, keywords: `${label.toLowerCase()} ${category.toLowerCase()}` });
    }
  }
  return icons;
}

function placeholderSvg(name) {
  const initials = name.split(/\s+/).filter((word) => /^[A-Za-z0-9]/.test(word)).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="12" fill="#f1f3f5" stroke="#868e96" stroke-width="2" stroke-dasharray="5 4"/><text x="32" y="40" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="#495057">${escapeXml(initials)}</text></svg>\n`;
}

async function tech() {
  const out = publicDir("tech");
  await fresh(out);
  const data = JSON.parse(await readFile(path.join(args["simple-icons"], "data/simple-icons.json"), "utf8"));
  const bySlug = new Map(data.map((entry) => [entry.slug, entry]));
  const icons = new Map();
  const missing = [];
  const restricted = [];
  for (const [domain, { slugs }] of Object.entries(TECH_DOMAINS)) {
    for (const slug of slugs) {
      const existing = icons.get(slug);
      if (existing) { if (!existing.categories.includes(domain)) existing.categories.push(domain); continue; }
      const entry = bySlug.get(slug);
      if (!entry) { missing.push(`${domain}/${slug}`); continue; }
      // Non-commercial or no-derivatives artwork can't be offered for any diagram: use a labeled placeholder.
      if (/-(NC|ND)\b|NC-|ND-/.test(entry.license?.type ?? "")) {
        restricted.push(`${entry.title} (${entry.license.type})`);
        await writeFile(path.join(out, `placeholder-${slug}.svg`), placeholderSvg(entry.title));
        icons.set(slug, { id: `tech:placeholder-${slug}`, name: entry.title, category: domain, categories: [domain], src: `/icon-packs/tech/placeholder-${slug}.svg`, keywords: `${entry.title} ${slug}`.toLowerCase(), placeholder: true });
        continue;
      }
      const svg = (await readFile(path.join(args["simple-icons"], "icons", `${slug}.svg`), "utf8")).replace("<svg ", `<svg fill="#${entry.hex}" `);
      await writeFile(path.join(out, `${slug}.svg`), svg);
      const aliases = [...(entry.aliases?.aka ?? []), ...(entry.aliases?.dup?.map((dup) => dup.title) ?? [])];
      icons.set(slug, {
        id: `tech:${slug}`, name: entry.title, category: domain, categories: [domain], src: `/icon-packs/tech/${slug}.svg`, color: `#${entry.hex}`,
        keywords: `${entry.title} ${slug} ${aliases.join(" ")}`.toLowerCase(), ...(entry.guidelines ? { guidelines: entry.guidelines } : {}),
        ...(entry.license ? { license: entry.license.type === "custom" ? entry.license.url : entry.license.type } : {}), source: entry.source,
      });
    }
  }
  for (const item of PLACEHOLDERS) {
    if (icons.has(item.id) || bySlug.has(item.id)) continue;
    await writeFile(path.join(out, `placeholder-${item.id}.svg`), placeholderSvg(item.name));
    icons.set(item.id, {
      id: `tech:placeholder-${item.id}`, name: item.name, category: item.domain, categories: [item.domain], src: `/icon-packs/tech/placeholder-${item.id}.svg`,
      keywords: `${item.name} ${item.keywords}`.toLowerCase(), placeholder: true,
    });
  }
  if (missing.length) console.log(`Not in Simple Icons (skipped): ${missing.join(", ")}`);
  if (restricted.length) console.log(`Placeholders for restrictive licenses: ${restricted.join(", ")}`);
  await writeNotices([...icons.values()]);
  return [...icons.values()];
}

/** Rewrites the generated tech logo section of THIRD_PARTY_NOTICES.md. */
async function writeNotices(icons) {
  const file = path.join(root, "THIRD_PARTY_NOTICES.md");
  const start = "<!-- tech-logos:start -->";
  const end = "<!-- tech-logos:end -->";
  const licensed = icons.filter((icon) => icon.license).sort((a, b) => a.name.localeCompare(b.name));
  const section = [
    start,
    "Logos with their own license, as recorded by Simple Icons (name: license, source):",
    "",
    ...licensed.map((icon) => `- ${icon.name}: ${icon.license}, ${icon.source}`),
    end,
  ].join("\n");
  const text = await readFile(file, "utf8");
  await writeFile(file, text.includes(start) ? text.replace(new RegExp(`${start}[\\s\\S]*?${end}`), section) : `${text.trimEnd()}\n\n${section}\n`);
}

await mkdir(path.join(root, "src/lib/iconPacks"), { recursive: true });
for (const [pack, run] of [["kubernetes", kubernetes], ["generic", generic], ["tech", tech]]) {
  const icons = await run();
  await writeFile(catalogFile(pack), `${JSON.stringify(icons, null, 1)}\n`);
  console.log(`${pack}: ${icons.length} icons`);
}
