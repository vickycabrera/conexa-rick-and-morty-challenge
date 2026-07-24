"use client";

import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { useCharacterQuery } from "@/features/character-explorer/hooks/useCharacterQuery";
import { computeEpisodeGroups } from "@/features/character-explorer/lib/episodes";
import { extractIdFromUrl, getEpisodesByIds } from "@/features/character-explorer/api/rickandmorty";

import { EpisodeColumn } from "./EpisodeColumn";

interface EpisodesPanelProps {
  char1Id?: number;
  char2Id?: number;
}

function EpisodesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:h-full">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-40 animate-pulse rounded-xl bg-zinc-200 lg:h-full dark:bg-zinc-800"
        />
      ))}
    </div>
  );
}

export function EpisodesPanel({ char1Id, char2Id }: EpisodesPanelProps) {
  const bothSelected = Boolean(char1Id && char2Id);

  // Reuses whatever's already cached from any list query in either section
  // before fetching each character by id.
  const character1Query = useCharacterQuery(char1Id, { enabled: bothSelected });
  const character2Query = useCharacterQuery(char2Id, { enabled: bothSelected });

  const character1EpisodeIds = character1Query.data?.episode.map(extractIdFromUrl) ?? [];
  const character2EpisodeIds = character2Query.data?.episode.map(extractIdFromUrl) ?? [];
  const allEpisodeIds = [...character1EpisodeIds, ...character2EpisodeIds];

  const episodesQuery = useQuery({
    queryKey: ["episodes", allEpisodeIds],
    queryFn: () => getEpisodesByIds(allEpisodeIds),
    enabled: bothSelected && allEpisodeIds.length > 0,
  });

  const isLoading =
    bothSelected &&
    (character1Query.isLoading || character2Query.isLoading || episodesQuery.isLoading);
  const hasError =
    bothSelected && (character1Query.isError || character2Query.isError || episodesQuery.isError);

  // Screen-reader-only status announcement mirroring whichever visible state
  // renders below - purely for non-visual users, since the states below
  // already communicate this visually.
  const statusMessage = !bothSelected
    ? "Seleccioná un personaje en ambas secciones para ver sus episodios."
    : isLoading
      ? "Cargando episodios…"
      : hasError
        ? "No pudimos cargar los episodios."
        : "Episodios cargados.";

  let content: ReactNode;

  if (!bothSelected) {
    content = (
      <div className="flex items-center justify-center rounded-xl border border-dashed border-zinc-300 p-6 lg:h-full dark:border-zinc-700">
        <p className="text-center text-zinc-500 dark:text-zinc-400">
          Seleccioná un personaje en <strong>Character #1</strong> y en{" "}
          <strong>Character #2</strong> para ver sus episodios.
        </p>
      </div>
    );
  } else if (isLoading) {
    content = <EpisodesSkeleton />;
  } else if (hasError) {
    content = (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-red-300 p-6 text-center lg:h-full dark:border-red-700">
        <p className="text-sm text-red-600 dark:text-red-400">
          No pudimos cargar los episodios. La API pública puede rechazar pedidos temporalmente por
          exceso de tráfico.
        </p>
        <button
          type="button"
          onClick={() => {
            character1Query.refetch();
            character2Query.refetch();
            episodesQuery.refetch();
          }}
          className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Reintentar
        </button>
      </div>
    );
  } else {
    const { only1, shared, only2 } = computeEpisodeGroups(
      character1EpisodeIds,
      character2EpisodeIds,
      episodesQuery.data ?? [],
    );

    content = (
      <section
        aria-label="Episodios"
        className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:h-full lg:min-h-0"
      >
        <EpisodeColumn
          title="Character #1 - Only Episodes"
          episodes={only1}
          accentClassName="bg-sky-600"
        />
        <EpisodeColumn
          title="Character #1 & #2 - Shared Episodes"
          episodes={shared}
          accentClassName="bg-emerald-600"
        />
        <EpisodeColumn
          title="Character #2 - Only Episodes"
          episodes={only2}
          accentClassName="bg-fuchsia-600"
        />
      </section>
    );
  }

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {statusMessage}
      </p>
      {content}
    </>
  );
}
