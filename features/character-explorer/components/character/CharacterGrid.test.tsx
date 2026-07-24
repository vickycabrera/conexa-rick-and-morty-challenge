import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";

import type { Character } from "@/features/character-explorer/types";

import { CharacterGrid } from "./CharacterGrid";

const character: Character = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  type: "",
  gender: "Male",
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: [],
};

function renderWithClient(ui: ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

const defaultProps = {
  characters: [] as Character[],
  onSelect: jest.fn(),
  isLoading: false,
  isError: false,
  isPending: false,
  onRetry: jest.fn(),
};

describe("CharacterGrid", () => {
  beforeEach(() => jest.clearAllMocks());

  it("shows skeleton placeholders on initial load", () => {
    const { container } = renderWithClient(
      <CharacterGrid {...defaultProps} isLoading isPending />,
    );

    const skeletons = container.querySelectorAll(".animate-pulse");
    expect(skeletons.length).toBe(20);
  });

  it("shows error message and retry button on error", () => {
    renderWithClient(<CharacterGrid {...defaultProps} isError />);

    expect(screen.getByText(/No pudimos cargar los personajes/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
  });

  it("calls onRetry when retry button is clicked", async () => {
    const onRetry = jest.fn();
    renderWithClient(<CharacterGrid {...defaultProps} isError onRetry={onRetry} />);

    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows empty state when no characters", () => {
    renderWithClient(<CharacterGrid {...defaultProps} />);

    expect(screen.getByText("No se encontraron personajes.")).toBeInTheDocument();
  });

  it("renders character cards", () => {
    renderWithClient(<CharacterGrid {...defaultProps} characters={[character]} />);

    expect(screen.getByText("Rick Sanchez")).toBeInTheDocument();
    expect(screen.getByText("Alive")).toBeInTheDocument();
  });

  it("marks the selected character", () => {
    renderWithClient(
      <CharacterGrid {...defaultProps} characters={[character]} selectedId={1} />,
    );

    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });

  it("calls onSelect when a card is clicked", async () => {
    const onSelect = jest.fn();
    renderWithClient(
      <CharacterGrid {...defaultProps} characters={[character]} onSelect={onSelect} />,
    );

    await userEvent.click(screen.getByText("Rick Sanchez"));
    expect(onSelect).toHaveBeenCalledWith(1);
  });
});
