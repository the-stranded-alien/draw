"use client";

import { useCallback, useState } from "react";
import { PREF_KEYS, isStringArray, readJsonPref, writePref } from "@/lib/preferences";

const RECENT_LIMIT = 24;

/** Favorite and recently used cloud icons, shared across providers and persisted locally. */
export function useIconPrefs() {
  const [favorites, setFavorites] = useState<string[]>(() => readJsonPref(PREF_KEYS.favoriteIcons, [], isStringArray));
  const [recents, setRecents] = useState<string[]>(() => readJsonPref(PREF_KEYS.recentIcons, [], isStringArray));

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id];
      writePref(PREF_KEYS.favoriteIcons, JSON.stringify(next));
      return next;
    });
  }, []);

  const pushRecent = useCallback((id: string) => {
    setRecents((current) => {
      const next = [id, ...current.filter((entry) => entry !== id)].slice(0, RECENT_LIMIT);
      writePref(PREF_KEYS.recentIcons, JSON.stringify(next));
      return next;
    });
  }, []);

  /** Re-reads both lists, e.g. after restoring a backup. */
  const reload = useCallback(() => {
    setFavorites(readJsonPref(PREF_KEYS.favoriteIcons, [], isStringArray));
    setRecents(readJsonPref(PREF_KEYS.recentIcons, [], isStringArray));
  }, []);

  return { favorites, recents, toggleFavorite, pushRecent, reload };
}
