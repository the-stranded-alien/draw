// Saves and loads appearance settings as a small JSON theme file.

import { isHex } from "@/lib/color";
import { ACCENTS, THEMES } from "@/lib/preferences";
import type { Settings } from "@/lib/preferences";

export const THEME_FORMAT = "forgeboard-theme";
export const THEME_KEYS = ["theme", "accent", "customAccent", "corners", "density"] as const;
export type ThemeSettings = Pick<Settings, (typeof THEME_KEYS)[number]>;

export const exportThemeFile = (settings: Settings) =>
  JSON.stringify({ type: THEME_FORMAT, version: 1, ...Object.fromEntries(THEME_KEYS.map((key) => [key, settings[key]])) }, null, 2);

/** Reads a theme file, keeping only values Forgeboard knows. Throws on anything else. */
export function parseThemeFile(text: string): Partial<ThemeSettings> {
  let data: Record<string, unknown>;
  try { data = JSON.parse(text); } catch { throw new Error("This isn't a theme file."); }
  if (!data || data.type !== THEME_FORMAT) throw new Error("This isn't a Forgeboard theme file.");
  const theme: Partial<ThemeSettings> = {};
  if (THEMES.some((entry) => entry.id === data.theme)) theme.theme = data.theme as Settings["theme"];
  if (data.accent === "custom" || ACCENTS.some((entry) => entry.id === data.accent)) theme.accent = data.accent as Settings["accent"];
  if (isHex(data.customAccent)) theme.customAccent = (data.customAccent as string).toLowerCase();
  if (data.corners === "sharp" || data.corners === "rounded") theme.corners = data.corners;
  if (data.density === "compact" || data.density === "comfortable") theme.density = data.density;
  if (!Object.keys(theme).length) throw new Error("This theme file has no settings Forgeboard can use.");
  return theme;
}
