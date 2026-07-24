"use client";

import { useEffect, useRef } from "react";

import { useCharacterQuery } from "@/features/character-explorer/hooks/useCharacterQuery";
import { useSearchWithUrlSync } from "@/features/character-explorer/hooks/useSearchWithUrlSync";
import { useCharacterList } from "@/features/character-explorer/hooks/useCharacterList";

import { SearchInput } from "@/shared/components/SearchInput";
import { CharacterGrid } from "./CharacterGrid";
import { Pagination } from "@/shared/components/Pagination";
import { SelectedCharacterChip } from "./SelectedCharacterChip";

interface CharacterSectionProps {
  sectionNumber: 1 | 2;
  selectedId?: number;
  onSelect: (id: number | undefined) => void;
}

export function CharacterSection({ sectionNumber, selectedId, onSelect }: CharacterSectionProps) {
  const { search, setSearch, page, goToPage } = useSearchWithUrlSync(sectionNumber);
  const {
    characters,
    totalPages,
    isLoading,
    isPending,
    isError: isListError,
    refetch,
  } = useCharacterList(page, search || undefined);

  const { data: selectedCharacter } = useCharacterQuery(selectedId);

  const gridRef = useRef<HTMLDivElement>(null);
  const isInitialLoad = isLoading || (characters.length === 0 && !isListError && isPending);

  useEffect(() => {
    gridRef.current?.scrollTo({ top: 0 });
  }, [page, search]);

  const statusMessage = isInitialLoad
    ? "Cargando personajes…"
    : isListError
      ? "No pudimos cargar los personajes."
      : characters.length === 0
        ? "No se encontraron personajes."
        : `${characters.length} personajes encontrados, página ${page} de ${totalPages || 1}.`;

  const searchInput = (
    <SearchInput
      value={search}
      onChange={setSearch}
      label={`Buscar personaje en Character #${sectionNumber}`}
    />
  );

  const characterGrid = (
    <CharacterGrid
      ref={gridRef}
      characters={characters}
      selectedId={selectedId}
      onSelect={onSelect}
      isLoading={isLoading}
      isError={isListError}
      isPending={isPending}
      onRetry={() => refetch()}
    />
  );

  const pagination = !isListError && (
    <Pagination
      page={page}
      totalPages={totalPages}
      isPending={isPending}
      isInitialLoad={isInitialLoad}
      onPrev={() => goToPage(page - 1)}
      onNext={() => goToPage(page + 1)}
      label={`Paginación Character #${sectionNumber}`}
    />
  );

  return (
    <section
      aria-label={`Character #${sectionNumber}`}
      className="lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:gap-2"
    >
      <p aria-live="polite" className="sr-only">
        {statusMessage}
      </p>

      {/* Mobile/tablet */}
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
          {selectedCharacter && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onSelect(undefined);
              }}
              aria-label={`Deseleccionar ${selectedCharacter.name}`}
              className="rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-700 dark:hover:text-zinc-300"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5">
                <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" />
              </svg>
            </button>
          )}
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
          {characterGrid}
          {pagination}
        </div>
      </details>

      {/* Desktop */}
      <div className="hidden lg:flex lg:h-full lg:min-h-0 lg:flex-1 lg:flex-col lg:gap-2">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Character #{sectionNumber}
          </h2>
          <SelectedCharacterChip character={selectedCharacter} onClear={() => onSelect(undefined)} />
        </div>
        {searchInput}
        {characterGrid}
        {pagination}
      </div>
    </section>
  );
}
