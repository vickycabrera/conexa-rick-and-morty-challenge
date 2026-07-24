"use client";

import { useEffect, useRef, useState } from "react";

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 700;
// A full page is ~20 avatars. Firing all of them at once (even split across
// only 2 sections) is exactly the kind of burst that gets the public API to
// 429 in the first place - `unoptimized` only moved where that burst comes
// from (browser vs. our server), it didn't shrink it. Capping how many load
// at once per section keeps the actual request volume down.
const PRELOAD_CONCURRENCY = 4;

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await fn(items[current]);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function preloadOne(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    let attempt = 0;

    function attemptLoad() {
      const img = new window.Image();
      img.onload = () => resolve(true);
      img.onerror = () => {
        if (attempt < MAX_RETRIES) {
          attempt += 1;
          setTimeout(attemptLoad, RETRY_DELAY_MS * attempt);
        } else {
          resolve(false);
        }
      };
      img.src = attempt === 0 ? url : `${url}?retry=${attempt}`;
    }

    attemptLoad();
  });
}

interface ImagesReadyState {
  key: string;
  ready: boolean;
  failed: Set<string>;
}

/**
 * Preloads a set of image URLs (same retry-on-429 policy used for the JSON
 * endpoints) and only reports "ready" once every one of them has settled -
 * loaded, or given up after retrying. Lets a grid stay in its skeleton state
 * until all of its avatars are ready, instead of revealing cards one by one
 * as each image happens to finish (or showing a broken-image icon while a
 * retry is still in flight).
 */
export function useImagesReady(urls: string[]) {
  const key = urls.join(",");
  const [state, setState] = useState<ImagesReadyState>(() => ({
    key,
    ready: urls.length === 0,
    failed: new Set(),
  }));

  // Adjust state during render when the url set changes (React's blessed
  // pattern for this - see "Adjusting state when a prop changes" in the
  // React docs), instead of an effect whose only job would be mirroring a
  // prop back into state.
  if (state.key !== key) {
    setState({ key, ready: urls.length === 0, failed: new Set() });
  }

  const requestId = useRef(0);

  useEffect(() => {
    if (urls.length === 0) return;

    const id = ++requestId.current;

    mapWithConcurrency(
      urls,
      PRELOAD_CONCURRENCY,
      async (url) => [url, await preloadOne(url)] as const,
    ).then((results) => {
      if (requestId.current !== id) return;
      setState({
        key,
        ready: true,
        failed: new Set(results.filter(([, ok]) => !ok).map(([url]) => url)),
      });
    });
    // `key` is a stable, content-derived stand-in for `urls`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { ready: state.ready && state.key === key, failed: state.failed };
}
