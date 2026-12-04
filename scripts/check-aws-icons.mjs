import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(await readFile(path.join(root, "src/lib/awsIconCatalog.json"), "utf8"));
const iconRoot = path.join(root, "public/aws-icons");

async function collectSvgFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectSvgFiles(fullPath);
    return entry.isFile() && entry.name.endsWith(".svg") ? [fullPath] : [];
  }));
  return nested.flat();
}

const svgFiles = await collectSvgFiles(iconRoot);
const ids = new Set();
const catalogPaths = new Set();
const failures = [];

for (const icon of catalog) {
  if (!icon.id || ids.has(icon.id)) failures.push(`Missing or duplicate icon id: ${icon.id || "(empty)"}`);
  ids.add(icon.id);
  if (!icon.name || !icon.category) failures.push(`Missing name/category for ${icon.id}`);
  if (!icon.src?.startsWith("/aws-icons/") || !icon.src.endsWith(".svg")) {
    failures.push(`Unexpected icon path for ${icon.id}: ${icon.src}`);
    continue;
  }
  if (catalogPaths.has(icon.src)) failures.push(`Duplicate catalog path: ${icon.src}`);
  catalogPaths.add(icon.src);
  try {
    await stat(path.join(root, "public", icon.src.slice(1)));
  } catch {
    failures.push(`Missing SVG file: ${icon.src}`);
  }
}

const assetPaths = new Set(svgFiles.map((file) => `/aws-icons/${path.relative(iconRoot, file).split(path.sep).join("/")}`));
for (const assetPath of assetPaths) {
  if (!catalogPaths.has(assetPath)) failures.push(`SVG is missing from catalog: ${assetPath}`);
}

if (failures.length) {
  console.error(`AWS icon pack check failed (${failures.length} issue${failures.length === 1 ? "" : "s"}):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log(`AWS icon pack is consistent: ${catalog.length} catalog entries and ${svgFiles.length} SVG assets.`);
}
