"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { useCharacterQuery } from "@/features/character-explorer/hooks/useCharacterQuery";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { useImagesReady } from "@/features/character-explorer/hooks/useImagesReady";
import { useUrlParams } from "@/features/character-explorer/hooks/useUrlParams";
import { getCharacters } from "@/features/character-explorer/api/rickandmorty";
import { cn } from "@/shared/lib/utils";
import type { Character } from "@/features/character-explorer/types";

import { CharacterCard } from "./CharacterCard";

interface CharacterSectionProps {
  sectionNumber: 1 | 2;
  selectedId?: number;
  onSelect: (id: number) => void;
}

const SEARCH_DEBOUNCE_MS = 400;
// Matches the API's actual page size, so the very first (uncached) load's
// skeleton is the same height as the real grid that replaces it - otherwise
// the grid visibly shrinks then grows again.
const SKELETON_COUNT = 20;
// First row of cards is above the fold at every breakpoint (3-4 cols) - load
// those eagerly so Next doesn't pick one as the LCP element and lazy-load it.
const ABOVE_FOLD_CARD_COUNT = 4;

function toPositiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function CharacterSection({ sectionNumber, selectedId, onSelect }: CharacterSectionProps) {
  const { searchParams, updateParams } = useUrlParams();

  const pageKey = `page${sectionNumber}`;
  const searchKey = `q${sectionNumber}`;

  const page = toPositiveInt(searchParams.get(pageKey), 1);
  const urlSearch = searchParams.get(searchKey) ?? "";

  // The input's own value is local state for instant typing feedback; only
  // the debounced value gets written back to the URL (see effect below), and
  // it's what's seeded here so a shared link with `?q1=rick` restores it.
  const [search, setSearch] = useState(urlSearch);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  // Commits the debounced search to the URL (and resets to page 1) once it
  // settles - skipping the first run so loading a shared link doesn't
  // immediately rewrite the URL it was just opened from.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    updateParams({ [searchKey]: debouncedSearch || undefined, [pageKey]: undefined });
    // Only the debounced value committing should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const {
    data,
    isLoading,
    isFetching,
    isError: isListError,
  } = useQuery({
    queryKey: ["characters", page, debouncedSearch],
    queryFn: () => getCharacters(page, debouncedSearch || undefined),
    // Keeps the previous page's data around while the next page fetches -
    // combined with the image preload below, that lets the grid keep
    // showing the last complete page instead of a half-loaded new one.
    placeholderData: keepPreviousData,
  });

  const results = data?.results ?? [];
  const totalPages = data?.info.pages ?? 0;

  // Waits for every avatar in `results` to finish loading (or exhaust its
  // retries) before the grid below is allowed to switch over to it - avoids
  // revealing cards one by one, or a broken-image icon flashing mid-retry.
  const { ready: imagesReady, failed: failedImageUrls } = useImagesReady(
    results.map((character) => character.image),
  );

  // The last page that was fully ready (data + every avatar) to show. Stays
  // put - dimmed via `isPending` below - while a newer page is fetched and
  // its images preload, instead of reverting to a skeleton. Adjusted during
  // render (React's pattern for state that mirrors a changing value) rather
  // than in an effect, since committing it is conditional on `imagesReady`.
  const [displayed, setDisplayed] = useState<{ data: typeof data; results: Character[] }>({
    data: undefined,
    results: [],
  });
  if (imagesReady && displayed.data !== data) {
    setDisplayed({ data, results });
  }
  const displayedResults = displayed.results;

  const isPending = isFetching || !imagesReady;
  const isInitialLoad = isLoading || (displayedResults.length === 0 && !isListError && isPending);

  // Reuses whatever's already cached from any list query (this page, another
  // page, another section's search, ...) before fetching this character by id.
  const { data: selectedCharacter } = useCharacterQuery(selectedId);

  function goToPage(newPage: number) {
    updateParams({ [pageKey]: newPage > 1 ? String(newPage) : undefined });
  }

  const statusMessage = isInitialLoad
    ? "Cargando personajes…"
    : isListError
      ? "No pudimos cargar los personajes."
      : displayedResults.length === 0
        ? "No se encontraron personajes."
        : `${displayedResults.length} personajes encontrados, página ${page} de ${totalPages || 1}.`;

  const searchInput = (
    <input
      type="search"
      value={search}
      onChange={(event) => setSearch(event.target.value)}
      placeholder="Buscar por nombre..."
      aria-label={`Buscar personaje en Character #${sectionNumber}`}
      className="w-full shrink-0 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
    />
  );

  const cardsGrid = (
    <div
      className={cn(
        "grid grid-cols-3 gap-2 transition-opacity duration-150 sm:grid-cols-4 lg:min-h-0 lg:flex-1 lg:auto-rows-min lg:grid-cols-4 lg:gap-3 lg:overflow-y-auto lg:pr-1",
        !isInitialLoad && isPending && "opacity-60",
      )}
    >
      {isInitialLoad &&
        Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="aspect-[3/4] animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800"
          />
        ))}
      {!isInitialLoad && isListError && (
        <p className="col-span-full py-6 text-center text-sm text-red-600 dark:text-red-400">
          No pudimos cargar los personajes. Probá de nuevo.
        </p>
      )}
      {!isInitialLoad && !isListError && displayedResults.length === 0 && (
        <p className="col-span-full py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          No se encontraron personajes.
        </p>
      )}
      {!isInitialLoad &&
        !isListError &&
        displayedResults.map((character, index) => (
          <CharacterCard
            key={character.id}
            character={character}
            isSelected={character.id === selectedId}
            onSelect={() => onSelect(character.id)}
            priority={index < ABOVE_FOLD_CARD_COUNT}
            imageFailed={failedImageUrls.has(character.image)}
          />
        ))}
    </div>
  );

  const paginationNav = (
    <nav
      aria-label={`Paginación Character #${sectionNumber}`}
      className="flex shrink-0 items-center justify-between text-sm text-zinc-600 dark:text-zinc-400"
    >
      {page > 1 ? (
        <button
          type="button"
          onClick={() => goToPage(page - 1)}
          disabled={isPending}
          title={isPending ? "Esperando la página anterior…" : undefined}
          className="rounded-md border border-zinc-300 px-3 py-1.5 font-medium hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent dark:border-zinc-700 dark:hover:bg-zinc-800 dark:disabled:hover:bg-transparent"
        >
          ← Anterior
        </button>
      ) : (
        <span />
      )}
      <span className="flex items-center gap-1.5">
        Página {page} de {totalPages || 1}
        {isPending && !isInitialLoad && (
          <span
            aria-hidden="true"
            className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
      </span>
      {page < totalPages ? (
        <button
          type="button"
          onClick={() => goToPage(page + 1)}
          disabled={isPending}
          title={isPending ? "Esperando la página siguiente…" : undefined}
          className="rounded-md border border-zinc-300 px-3 py-1.5 font-medium hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent dark:border-zinc-700 dark:hover:bg-zinc-800 dark:disabled:hover:bg-transparent"
        >
          Siguiente →
        </button>
      ) : (
        <span />
      )}
    </nav>
  );

  return (
    <section
      aria-label={`Character #${sectionNumber}`}
      className="lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:gap-2"
    >
      {/* Concise status for screen readers - the visible grid itself isn't a
          live region, since re-announcing 20 card names on every change would
          be noisy. */}
      <p aria-live="polite" className="sr-only">
        {statusMessage}
      </p>

      {/* Mobile/tablet: native accordion, closed by default once a character is
          picked so the episodes panel doesn't require scrolling past the grid
          to reach. Keyed on selection so `open` re-evaluates on every pick
          instead of only on first mount. */}
      <details key={selectedId ?? "none"} open={!selectedId} className="group lg:hidden">
        <summary className="flex list-none items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-900">
          <span className="flex-1 truncate text-sm font-bold text-zinc-900 dark:text-zinc-50">
            Character #{sectionNumber}
            {selectedCharacter && (
              <span className="ml-1 font-normal text-zinc-600 dark:text-zinc-400">
                · {selectedCharacter.name}
              </span>
            )}
          </span>
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.293l3.71-4.06a.75.75 0 1 1 1.11 1.01l-4.25 4.65a.75.75 0 0 1-1.11 0l-4.25-4.65a.75.75 0 0 1 .02-1.06Z"
              clipRule="evenodd"
            />
          </svg>
        </summary>
        <div className="flex flex-col gap-3 pt-3">
          {searchInput}
          {cardsGrid}
          {paginationNav}
        </div>
      </details>

      {/* Desktop: always expanded, side by side (unchanged) */}
      <div className="hidden lg:flex lg:h-full lg:min-h-0 lg:flex-1 lg:flex-col lg:gap-2">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Character #{sectionNumber}
          </h2>
          {selectedCharacter && (
            <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-50 py-1 pr-3 pl-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={selectedCharacter.image}
                  alt=""
                  fill
                  sizes="20px"
                  className="object-cover"
                  unoptimized
                />
              </span>
              <span className="truncate">{selectedCharacter.name}</span>
            </div>
          )}
        </div>
        {searchInput}
        {cardsGrid}
        {paginationNav}
      </div>
    </section>
  );
}
