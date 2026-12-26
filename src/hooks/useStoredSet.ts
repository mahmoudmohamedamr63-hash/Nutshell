import { useCallback, useEffect, useState } from "react";

/**
 * A set of ids kept in localStorage under `key`.
 * It starts from `initial` and switches to the stored value after mount, so the server and the
 * first client render produce the same markup.
 */
export function useStoredSet(key: string, initial: readonly string[] = []) {
  const [items, setItems] = useState<ReadonlySet<string>>(() => new Set(initial));

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) setItems(new Set(JSON.parse(raw) as string[]));
    } catch {
      // Storage is blocked or holds something unreadable: keep the initial set.
    }
  }, [key]);

  const toggle = useCallback(
    (id: string) => {
      const next = new Set(items);
      if (!next.delete(id)) next.add(id);
      setItems(next);
      try {
        window.localStorage.setItem(key, JSON.stringify([...next]));
      } catch {
        // Quota exceeded or storage blocked: the change still applies for this visit.
      }
    },
    [items, key]
  );

  return [items, toggle] as const;
}
