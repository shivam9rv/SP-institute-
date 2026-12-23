import { useEffect, useState } from 'react';

export function useApi<T>(load: () => Promise<T>, reloadKey: unknown = 0) {
  const key = JSON.stringify(reloadKey);
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((next) => {
        if (!cancelled) {
          setData(next);
          setError('');
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load this page.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // Reload when the caller key or the manual retry counter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  return {
    data,
    error,
    loading,
    setData,
    reload: async () => {
      setLoading(true);
      setTick((value) => value + 1);
    },
  };
}
