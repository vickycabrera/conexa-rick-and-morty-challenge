"use client";

import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { getCharacters } from "@/features/character-explorer/api/rickandmorty";

export function useCharacterList(page: number, search?: string) {
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["characters", page, search],
    queryFn: ({ signal }) => getCharacters(page, search, signal),
    placeholderData: keepPreviousData,
  });

  const results = data?.results ?? [];
  const totalPages = data?.info.pages ?? 0;

  useEffect(() => {
    if (page < totalPages && !isFetching) {
      queryClient.prefetchQuery({
        queryKey: ["characters", page + 1, search],
        queryFn: ({ signal }) => getCharacters(page + 1, search, signal),
      });
    }
  }, [page, totalPages, search, queryClient, isFetching]);

  return {
    characters: results,
    totalPages,
    isLoading,
    isPending: isFetching,
    isError,
    refetch,
  };
}
