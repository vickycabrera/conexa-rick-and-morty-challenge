"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getCharacterById } from "@/features/character-explorer/api/rickandmorty";
import type { CharacterListResponse } from "@/features/character-explorer/types";

interface UseCharacterQueryOptions {
  enabled?: boolean;
}

/**
 * Fetches a single character by id, but first checks every already-cached
 * character list query (any page, any search, from either section) for a
 * match - React Query's cache is shared app-wide, so a character fetched as
 * part of a list doesn't need a separate request just because a different
 * part of the UI wants it by id.
 */
export function useCharacterQuery(id: number | undefined, options: UseCharacterQueryOptions = {}) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["character", id],
    queryFn: ({ signal }) => getCharacterById(id as number, signal),
    enabled: Boolean(id) && (options.enabled ?? true),
    initialData: () => {
      if (!id) return undefined;

      const cachedLists = queryClient.getQueriesData<CharacterListResponse>({
        queryKey: ["characters"],
      });

      for (const [, listData] of cachedLists) {
        const match = listData?.results.find((character) => character.id === id);
        if (match) return match;
      }

      return undefined;
    },
  });
}
