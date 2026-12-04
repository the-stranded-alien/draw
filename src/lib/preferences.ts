// Browser-local preferences. Every key is prefixed with `forgeboard-` and is
// included in workspace backups (see localWorkspace.ts).

export type CanvasStyle = "precise" | "sketch";
export type ThemeId = "system" | "light" | "paper" | "arctic" | "dark" | "midnight" | "carbon";
export type ResolvedTheme = Exclude<ThemeId, "system">;
export type ThemeBase = "light" | "dark";
export type Accent = "teal" | "blue" | "indigo" | "violet" | "pink" | "orange" | "lime" | "custom";
export type Provider = "aws" | "azure" | "gcp";

export type Settings = {
  version: 1;
  // Appearance
  theme: ThemeId;
  accent: Accent;
  /** The picked color when accent is "custom"; variants are derived for each theme. */
  customAccent: string;
  corners: "sharp" | "rounded";
  density: "compact" | "comfortable";
  motion: "system" | "reduce" | "full";
  // Canvas
  canvasStyle: CanvasStyle;
  font: "sans" | "hand" | "code";
  arrowType: "elbow" | "round" | "sharp";
  strokeWidth: 1 | 2 | 4;
  canvasBackground: string;
  /** A backdrop drawn behind the canvas: plain color, a dot grid, or blueprint. Display only. */
  canvasPattern: "plain" | "dots" | "blueprint";
  showMinimap: boolean;
  gridOnNewBoards: boolean;
  snapOnNewBoards: boolean;
  // Library
  provider: Provider;
  iconSize: 48 | 64 | 96;
  labelIcons: boolean;
  showRecents: boolean;
  showClassicShapes: boolean;
  /** Generated diagrams and imports show brand logos for names like “Kafka” or “Postgres”. */
  matchTechLogos: boolean;
  // Behavior
  openLibraryOnStart: boolean;
  showEmptyGuide: boolean;
  confirmClear: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  version: 1,
  theme: "light",
  accent: "teal",
  customAccent: "#0f766e",
  corners: "sharp",
  density: "comfortable",
  motion: "system",
  canvasStyle: "precise",
  font: "sans",
  arrowType: "elbow",
  strokeWidth: 2,
  canvasBackground: "#ffffff",
  canvasPattern: "plain",
  showMinimap: false,
  gridOnNewBoards: false,
  snapOnNewBoards: true,
  provider: "aws",
  iconSize: 64,
  labelIcons: true,
  showRecents: true,
  showClassicShapes: false,
  matchTechLogos: true,
  openLibraryOnStart: true,
  showEmptyGuide: true,
  confirmClear: true,
};

export const THEMES: { id: ThemeId; label: string; base: ThemeBase | "auto"; swatch: [string, string, string] }[] = [
  { id: "system", label: "System", base: "auto", swatch: ["#ffffff", "#16191e", "#8a929d"] },
  { id: "light", label: "Light", base: "light", swatch: ["#ffffff", "#f4f5f7", "#16181d"] },
  { id: "paper", label: "Paper", base: "light", swatch: ["#fffdf8", "#f3efe7", "#1f1a14"] },
  { id: "arctic", label: "Arctic", base: "light", swatch: ["#fbfcfe", "#e6ecf4", "#0f1a2a"] },
  { id: "dark", label: "Dark", base: "dark", swatch: ["#16191e", "#0d0f12", "#eceef1"] },
  { id: "midnight", label: "Midnight", base: "dark", swatch: ["#0e1424", "#070b16", "#e8edf8"] },
  { id: "carbon", label: "Carbon", base: "dark", swatch: ["#0a0a0a", "#000000", "#fafafa"] },
];

export const ACCENTS: { id: Exclude<Accent, "custom">; label: string; color: string; color2: string }[] = [
  { id: "teal", label: "Teal", color: "#0f766e", color2: "#0e7490" },
  { id: "blue", label: "Blue", color: "#2563eb", color2: "#4f46e5" },
  { id: "indigo", label: "Indigo", color: "#4f46e5", color2: "#7c3aed" },
  { id: "violet", label: "Violet", color: "#7c3aed", color2: "#be185d" },
  { id: "pink", label: "Pink", color: "#be185d", color2: "#c2410c" },
  { id: "orange", label: "Orange", color: "#c2410c", color2: "#a16207" },
  { id: "lime", label: "Lime", color: "#4d7c0f", color2: "#0f766e" },
];

export const themeBase = (theme: ResolvedTheme): ThemeBase =>
  theme === "dark" || theme === "midnight" || theme === "carbon" ? "dark" : "light";

export const PREF_KEYS = {
  settings: "forgeboard-settings",
  libraryItems: "forgeboard-library-items",
  libraryMeta: "forgeboard-library-meta",
  favoriteIcons: "forgeboard-favorite-aws-icons",
  recentIcons: "forgeboard-recent-aws-icons",
  // Read only, to migrate from the first shell version.
  legacyTheme: "forgeboard-theme",
  legacyCanvasStyle: "forgeboard-canvas-style",
} as const;

export function readPref(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function writePref(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* Storage full or blocked: keep the in-memory value. */ }
}

export function readJsonPref<T>(key: string, fallback: T, guard: (value: unknown) => value is T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return guard(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((entry) => typeof entry === "string");

/** Loads settings, filling gaps with defaults and migrating the older single-value keys. */
export function loadSettings(): Settings {
  const stored = readJsonPref<Partial<Settings>>(PREF_KEYS.settings, {}, (value): value is Partial<Settings> => !!value && typeof value === "object");
  const migrated: Partial<Settings> = {};
  if (!readPref(PREF_KEYS.settings)) {
    if (readPref(PREF_KEYS.legacyTheme) === "dark") migrated.theme = "dark";
    if (readPref(PREF_KEYS.legacyCanvasStyle) === "sketch") { migrated.canvasStyle = "sketch"; migrated.font = "hand"; migrated.arrowType = "round"; }
  }
  const merged = { ...DEFAULT_SETTINGS, ...migrated, ...stored, version: 1 as const };
  // Drop values that no longer exist (e.g. a removed theme) rather than breaking the UI.
  if (!THEMES.some((theme) => theme.id === merged.theme)) merged.theme = DEFAULT_SETTINGS.theme;
  if (merged.accent !== "custom" && !ACCENTS.some((accent) => accent.id === merged.accent)) merged.accent = DEFAULT_SETTINGS.accent;
  if (typeof merged.customAccent !== "string" || !/^#[0-9a-f]{6}$/i.test(merged.customAccent)) merged.customAccent = DEFAULT_SETTINGS.customAccent;
  return merged;
}

export const saveSettings = (settings: Settings) => writePref(PREF_KEYS.settings, JSON.stringify(settings));

export const CANVAS_BACKGROUNDS = [
  { name: "White", color: "#ffffff" },
  { name: "Paper", color: "#f8f7f3" },
  { name: "Cool grey", color: "#f1f4f7" },
  { name: "Blueprint", color: "#eef4ff" },
  { name: "Ink", color: "#121417" },
];
