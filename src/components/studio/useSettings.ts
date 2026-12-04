"use client";

import { useCallback, useEffect, useState } from "react";
import { accentVariants } from "@/lib/color";
import { DEFAULT_SETTINGS, loadSettings, saveSettings, themeBase } from "@/lib/preferences";
import type { ResolvedTheme, Settings, ThemeBase } from "@/lib/preferences";

const prefersDark = () => typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Settings state, persisted on change and applied to <html> as data attributes. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [systemDark, setSystemDark] = useState(prefersDark);
  const [systemReduce, setSystemReduce] = useState(prefersReducedMotion);

  useEffect(() => {
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onDark = () => setSystemDark(dark.matches);
    const onMotion = () => setSystemReduce(motion.matches);
    dark.addEventListener("change", onDark);
    motion.addEventListener("change", onMotion);
    return () => { dark.removeEventListener("change", onDark); motion.removeEventListener("change", onMotion); };
  }, []);

  const resolvedTheme: ResolvedTheme = settings.theme === "system" ? (systemDark ? "dark" : "light") : settings.theme;
  const base: ThemeBase = themeBase(resolvedTheme);
  const reduceMotion = settings.motion === "reduce" || (settings.motion === "system" && systemReduce);

  useEffect(() => {
    const root = document.documentElement.dataset;
    root.theme = resolvedTheme;
    root.base = base;
    root.accent = settings.accent;
    root.corners = settings.corners;
    root.density = settings.density;
    root.motion = reduceMotion ? "reduce" : "full";
    // A custom accent is set inline, which takes precedence over the [data-accent] rules.
    const style = document.documentElement.style;
    if (settings.accent === "custom") {
      const variant = accentVariants(settings.customAccent)[base];
      style.setProperty("--fb-accent", variant.accent);
      style.setProperty("--fb-accent-2", variant.accent2);
    } else {
      style.removeProperty("--fb-accent");
      style.removeProperty("--fb-accent-2");
    }
  }, [base, reduceMotion, resolvedTheme, settings.accent, settings.customAccent, settings.corners, settings.density]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const reset = useCallback((keys: (keyof Settings)[]) => {
    update(Object.fromEntries(keys.map((key) => [key, DEFAULT_SETTINGS[key]])) as Partial<Settings>);
  }, [update]);

  /** Replaces settings wholesale (after restoring a backup). */
  const reload = useCallback(() => setSettings(loadSettings()), []);

  return { settings, update, reset, reload, resolvedTheme, base };
}

export type SettingsController = ReturnType<typeof useSettings>;
