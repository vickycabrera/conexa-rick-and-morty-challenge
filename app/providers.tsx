"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

// Characters and episodes are effectively immutable, so a long staleTime
// avoids refetching data we already have every time a query re-mounts.
const STALE_TIME_MS = 60 * 60 * 1000;

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: STALE_TIME_MS,
            // fetchJson already retries 429s internally with backoff, so
            // React Query doesn't need to layer its own retries on top.
            retry: false,
          },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
