"use client";

import { useEffect, useRef, useState } from "react";

import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { useUrlParams } from "@/features/character-explorer/hooks/useUrlParams";

const SEARCH_DEBOUNCE_MS = 400;

function toPositiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function useSearchWithUrlSync(sectionNumber: 1 | 2) {
  const { searchParams, updateParams } = useUrlParams();

  const pageKey = `page${sectionNumber}`;
  const searchKey = `q${sectionNumber}`;

  const page = toPositiveInt(searchParams.get(pageKey), 1);
  const urlSearch = searchParams.get(searchKey) ?? "";

  const [search, setSearch] = useState(urlSearch);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const isFirstRender = useRef(true);
  const updateParamsRef = useRef(updateParams);

  // Keep the ref in sync after each render (not during render, which the
  // react-hooks/refs rule flags as impure) so the effect below can always
  // call the latest `updateParams` without needing it in its own deps.
  useEffect(() => {
    updateParamsRef.current = updateParams;
  });

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    updateParamsRef.current({ [searchKey]: debouncedSearch || undefined, [pageKey]: undefined });
  }, [debouncedSearch, searchKey, pageKey]);

  function goToPage(newPage: number) {
    updateParams({ [pageKey]: newPage > 1 ? String(newPage) : undefined });
  }

  return { search, setSearch, debouncedSearch, page, goToPage };
}
