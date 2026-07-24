"use client";

import { useUrlParams } from "@/features/character-explorer/hooks/useUrlParams";
import { CharacterSection } from "@/features/character-explorer/components/character/CharacterSection";
import { EpisodesPanel } from "@/features/character-explorer/components/episodes/EpisodesPanel";

function toOptionalId(value: string | null): number | undefined {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function CharacterExplorer() {
  const { searchParams, updateParams } = useUrlParams();

  const char1Id = toOptionalId(searchParams.get("char1"));
  const char2Id = toOptionalId(searchParams.get("char2"));

  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:min-h-0 lg:flex-[3] lg:grid-cols-2 lg:gap-8">
        <CharacterSection
          sectionNumber={1}
          selectedId={char1Id}
          onSelect={(id) => updateParams({ char1: id !== undefined ? String(id) : undefined })}
        />
        <CharacterSection
          sectionNumber={2}
          selectedId={char2Id}
          onSelect={(id) => updateParams({ char2: id !== undefined ? String(id) : undefined })}
        />
      </div>

      <div className="lg:min-h-0 lg:flex-[2]">
        <EpisodesPanel char1Id={char1Id} char2Id={char2Id} />
      </div>
    </>
  );
}
