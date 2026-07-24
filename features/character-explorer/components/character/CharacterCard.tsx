import Image from "next/image";

import { cn } from "@/shared/lib/utils";
import type { Character } from "@/features/character-explorer/types";

import { StatusDot } from "./StatusDot";

interface CharacterCardProps {
  character: Character;
  isSelected: boolean;
  onSelect: () => void;
  priority?: boolean;
  // Resolved by the parent's useImagesReady() preload pass - by the time a
  // card renders, its avatar has already loaded (or exhausted retries), so
  // there's no retry logic left to own here.
  imageFailed?: boolean;
}

export function CharacterCard({
  character,
  isSelected,
  onSelect,
  priority,
  imageFailed,
}: CharacterCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border-2 bg-white text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:bg-zinc-900",
        isSelected
          ? "border-emerald-500 ring-2 ring-emerald-500/40"
          : "border-transparent hover:border-zinc-200 dark:hover:border-zinc-700",
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        {imageFailed ? (
          <div
            aria-hidden="true"
            title="No se pudo cargar la imagen"
            className="flex h-full w-full items-center justify-center"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-10 w-10 text-zinc-400 dark:text-zinc-600"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-5-5L5 21" />
            </svg>
          </div>
        ) : (
          <Image
            src={character.image}
            alt=""
            width={300}
            height={300}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
            priority={priority}
            unoptimized
          />
        )}
        {isSelected && (
          <span className="absolute top-2 right-2 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-semibold text-white shadow">
            Seleccionado
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1 p-3">
        <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          {character.name}
        </p>
        <div className="flex flex-col items-start gap-1">
          <span className="flex max-w-full items-center gap-1.5 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            <StatusDot status={character.status} />
            <span className="truncate">{character.status}</span>
          </span>
          <span className="max-w-full truncate rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            {character.species}
          </span>
        </div>
      </div>
    </button>
  );
}
