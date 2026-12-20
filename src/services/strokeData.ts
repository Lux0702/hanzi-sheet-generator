import type { StrokeData } from '../types';

const strokeCache = new Map<string, StrokeData | null>();
const inflight = new Map<string, Promise<StrokeData | null>>();

export async function fetchStrokeData(char: string): Promise<StrokeData | null> {
  if (!char) return null;
  if (strokeCache.has(char)) {
    return strokeCache.get(char) ?? null;
  }
  const existing = inflight.get(char);
  if (existing) return existing;

  const promise = (async () => {
    const encoded = encodeURIComponent(char);
    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const urls = isLocal
      ? [
          `/hanzi-data/${encoded}.json`,
          `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encoded}.json`,
        ]
      : [`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encoded}.json`];

    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const data = (await res.json()) as StrokeData;
          if (data && Array.isArray(data.strokes) && data.strokes.length > 0) {
            strokeCache.set(char, data);
            return data;
          }
        }
      } catch {
        // Try next URL
      }
    }

    strokeCache.set(char, null);
    return null;
  })().finally(() => {
    inflight.delete(char);
  });

  inflight.set(char, promise);
  return promise;
}

export async function prefetchStrokes(chars: string[]): Promise<Record<string, StrokeData | null>> {
  const unique = Array.from(new Set(chars.filter(Boolean)));
  const entries = await Promise.all(
    unique.map(async (ch) => [ch, await fetchStrokeData(ch)] as const)
  );
  return Object.fromEntries(entries);
}
