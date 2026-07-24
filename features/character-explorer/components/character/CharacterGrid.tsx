import { forwardRef } from "react";

import { cn } from "@/shared/lib/utils";
import type { Character } from "@/features/character-explorer/types";

import { CharacterCard } from "./CharacterCard";

const SKELETON_COUNT = 20;
const ABOVE_FOLD_CARD_COUNT = 4;

interface CharacterGridProps {
  characters: Character[];
  selectedId?: number;
  onSelect: (id: number) => void;
  isLoading: boolean;
  isError: boolean;
  isPending: boolean;
  onRetry: () => void;
}

export const CharacterGrid = forwardRef<HTMLDivElement, CharacterGridProps>(
  function CharacterGrid({ characters, selectedId, onSelect, isLoading, isError, isPending, onRetry }, ref) {
    const isInitialLoad = isLoading || (characters.length === 0 && !isError && isPending);

    return (
      <div
        ref={ref}
        className={cn(
          "grid grid-cols-2 gap-2 transition-opacity duration-150 sm:grid-cols-2 lg:min-h-0 lg:flex-1 lg:auto-rows-min lg:grid-cols-3 lg:gap-3 lg:overflow-y-auto lg:pr-1",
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
        {!isInitialLoad && isError && (
          <div className="col-span-full flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">
              No pudimos cargar los personajes. Probá de nuevo.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Reintentar
            </button>
          </div>
        )}
        {!isInitialLoad && !isError && characters.length === 0 && (
          <p className="col-span-full py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No se encontraron personajes.
          </p>
        )}
        {!isInitialLoad &&
          !isError &&
          characters.map((character, index) => (
            <CharacterCard
              key={character.id}
              character={character}
              isSelected={character.id === selectedId}
              onSelect={() => onSelect(character.id)}
              priority={index < ABOVE_FOLD_CARD_COUNT}
            />
          ))}
      </div>
    );
  },
);
