import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";

import * as rickandmorty from "@/features/character-explorer/api/rickandmorty";
import type { Character, Episode } from "@/features/character-explorer/types";

import { EpisodesPanel } from "./EpisodesPanel";

jest.mock("@/features/character-explorer/api/rickandmorty", () => ({
  ...jest.requireActual("@/features/character-explorer/api/rickandmorty"),
  getCharacterById: jest.fn(),
  getEpisodesByIds: jest.fn(),
}));

function makeCharacter(id: number, episodeIds: number[]): Character {
  return {
    id,
    name: `Character ${id}`,
    status: "Alive",
    species: "Human",
    type: "",
    gender: "Male",
    image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
    episode: episodeIds.map((epId) => `https://rickandmortyapi.com/api/episode/${epId}`),
  };
}

function makeEpisode(id: number, name: string): Episode {
  return { id, name, air_date: "January 1, 2020", episode: `S01E0${id}`, characters: [] };
}

function renderWithClient(ui: ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe("EpisodesPanel", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows the gating message when no character, or only one, is selected", () => {
    const { rerender } = renderWithClient(<EpisodesPanel />);
    expect(
      screen.getByText(/para ver sus episodios/, { selector: "p:not(.sr-only)" }),
    ).toBeInTheDocument();

    rerender(
      <QueryClientProvider client={new QueryClient()}>
        <EpisodesPanel char1Id={1} />
      </QueryClientProvider>,
    );
    expect(
      screen.getByText(/para ver sus episodios/, { selector: "p:not(.sr-only)" }),
    ).toBeInTheDocument();
    expect(rickandmorty.getCharacterById).not.toHaveBeenCalled();
  });

  it("splits episodes into only1/shared/only2 once both characters resolve", async () => {
    (rickandmorty.getCharacterById as jest.Mock).mockImplementation((id: number) =>
      Promise.resolve(id === 1 ? makeCharacter(1, [1, 2]) : makeCharacter(6, [2, 3])),
    );
    (rickandmorty.getEpisodesByIds as jest.Mock).mockResolvedValue([
      makeEpisode(1, "Pilot"),
      makeEpisode(2, "Total Rickall"),
      makeEpisode(3, "Pickle Rick"),
    ]);

    renderWithClient(<EpisodesPanel char1Id={1} char2Id={6} />);

    await waitFor(() => expect(screen.getByText(/Pilot/)).toBeInTheDocument());
    expect(screen.getByText(/Total Rickall/)).toBeInTheDocument();
    expect(screen.getByText(/Pickle Rick/)).toBeInTheDocument();

    expect(screen.getByText(/Character #1 - Only Episodes/)).toHaveTextContent("(1)");
    expect(screen.getByText(/Shared Episodes/)).toHaveTextContent("(1)");
    expect(screen.getByText(/Character #2 - Only Episodes/)).toHaveTextContent("(1)");
  });

  it("shows an error state with a retry button when a query fails, and refetches on click", async () => {
    (rickandmorty.getCharacterById as jest.Mock).mockRejectedValue(new Error("boom"));

    renderWithClient(<EpisodesPanel char1Id={1} char2Id={6} />);

    await waitFor(() =>
      expect(
        screen.getByText(/exceso de tráfico/, { selector: "p:not(.sr-only)" }),
      ).toBeInTheDocument(),
    );

    (rickandmorty.getCharacterById as jest.Mock).mockClear();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(rickandmorty.getCharacterById).toHaveBeenCalled();
  });
});
