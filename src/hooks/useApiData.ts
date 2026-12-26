import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest, ApiError } from "@/lib/api";

/**
 * Loads `path` with GET when the component mounts and again whenever `path` changes.
 * Pass `null` to skip loading (for example when creating a new item that has nothing to fetch yet).
 * `reload()` fetches again (after a save or delete). A slower, older response never overwrites a newer one.
 */
export function useApiData<T>(path: string | null) {
  const [data, setData] = useState<T | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(path !== null);
  const latest = useRef(0);

  const load = useCallback(async () => {
    const id = ++latest.current;
    if (path === null) {
      setData(undefined);
      setError(undefined);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const result = await apiRequest<T>(path);
      if (id !== latest.current) return;
      setData(result);
      setError(undefined);
    } catch (err) {
      if (id !== latest.current) return;
      setError(err instanceof ApiError ? err.message : "Could not load this. Check your connection and try again.");
    } finally {
      if (id === latest.current) setIsLoading(false);
    }
  }, [path]);

  useEffect(() => {
    const currentLatest = latest;
    void load();
    return () => {
      currentLatest.current++;
    };
  }, [load]);

  return { data, error, isLoading, reload: load };
}
