import Image from "next/image";

import type { Character } from "@/features/character-explorer/types";

interface SelectedCharacterChipProps {
  character?: Character;
  onClear?: () => void;
}

export function SelectedCharacterChip({ character, onClear }: SelectedCharacterChipProps) {
  if (!character) return null;

  return (
    <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-50 py-1 pr-2 pl-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
      <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full">
        <Image
          src={character.image}
          alt=""
          fill
          sizes="20px"
          className="object-cover"
          unoptimized
          loading="lazy"
        />
      </span>
      <span className="truncate">{character.name}</span>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label={`Deseleccionar ${character.name}`}
          className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-emerald-200/50 dark:hover:bg-emerald-500/20"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3">
            <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" />
          </svg>
        </button>
      )}
    </span>
  );
}
