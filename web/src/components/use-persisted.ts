"use client";

import { useCallback, useEffect, useState } from "react";

/** État mémorisé dans le navigateur. La valeur initiale sert au rendu serveur, la valeur mémorisée la remplace après l'affichage. */
export function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique du stockage local après l'hydratation
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      /* stockage indisponible : on garde la valeur par défaut */
    }
  }, [key]);
  const update = useCallback((next: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      try { localStorage.setItem(key, JSON.stringify(resolved)); } catch { /* ignoré */ }
      return resolved;
    });
  }, [key]);
  return [value, update] as const;
}
