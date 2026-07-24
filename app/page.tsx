import { Suspense } from "react";

import { CharacterExplorer } from "@/features/character-explorer/components/CharacterExplorer";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-8 lg:h-full lg:overflow-hidden lg:py-6">
      <header className="shrink-0">
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
          Rick &amp; Morty Explorer
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Elegí un personaje en cada sección para ver qué episodios comparten.
        </p>
      </header>

      {/* CharacterExplorer reads useSearchParams() (for the shareable-URL
          state), which the App Router requires to sit inside a Suspense
          boundary. */}
      <Suspense fallback={null}>
        <CharacterExplorer />
      </Suspense>
    </main>
  );
}
