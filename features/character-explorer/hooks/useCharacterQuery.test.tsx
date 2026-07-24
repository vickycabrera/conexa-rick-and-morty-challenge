import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import * as rickandmorty from "@/features/character-explorer/api/rickandmorty";
import type { Character } from "@/features/character-explorer/types";

import { useCharacterQuery } from "./useCharacterQuery";

jest.mock("@/features/character-explorer/api/rickandmorty", () => ({
  getCharacterById: jest.fn(),
}));

const rickFromList: Character = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  type: "",
  gender: "Male",
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: [],
};

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

function newQueryClient() {
  // Mirrors app/providers.tsx's staleTime - without it, this isolated
  // QueryClient defaults to staleTime: 0 and immediately background-refetches
  // even data seeded via `initialData`, which isn't how the real app behaves.
  return new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 60 * 60 * 1000 } },
  });
}

describe("useCharacterQuery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("reuses a character already cached from a list query, without fetching by id", async () => {
    const queryClient = newQueryClient();
    queryClient.setQueryData(["characters", 1, ""], {
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [rickFromList],
    });

    const { result } = renderHook(() => useCharacterQuery(1), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.data).toEqual(rickFromList));
    expect(rickandmorty.getCharacterById).not.toHaveBeenCalled();
  });

  it("fetches by id when the character isn't in any cached list", async () => {
    const queryClient = newQueryClient();
    (rickandmorty.getCharacterById as jest.Mock).mockResolvedValue(rickFromList);

    const { result } = renderHook(() => useCharacterQuery(1), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.data).toEqual(rickFromList));
    expect(rickandmorty.getCharacterById).toHaveBeenCalledWith(1, expect.any(AbortSignal));
  });

  it("does not fetch when disabled", () => {
    const queryClient = newQueryClient();

    const { result } = renderHook(() => useCharacterQuery(1, { enabled: false }), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.data).toBeUndefined();
    expect(rickandmorty.getCharacterById).not.toHaveBeenCalled();
  });

  it("does nothing when id is undefined", () => {
    const queryClient = newQueryClient();

    const { result } = renderHook(() => useCharacterQuery(undefined), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.data).toBeUndefined();
    expect(rickandmorty.getCharacterById).not.toHaveBeenCalled();
  });
});
