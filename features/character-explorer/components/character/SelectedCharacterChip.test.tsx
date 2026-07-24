import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { Character } from "@/features/character-explorer/types";

import { SelectedCharacterChip } from "./SelectedCharacterChip";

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

describe("SelectedCharacterChip", () => {
  it("renders the character name and image", () => {
    render(<SelectedCharacterChip character={character} />);

    expect(screen.getByText("Rick Sanchez")).toBeInTheDocument();
    expect(document.querySelector("img[alt='']")).toBeInTheDocument();
  });

  it("renders nothing when character is undefined", () => {
    const { container } = render(<SelectedCharacterChip />);
    expect(container.firstChild).toBeNull();
  });

  it("calls onClear when the clear button is clicked", async () => {
    const onClear = jest.fn();
    render(<SelectedCharacterChip character={character} onClear={onClear} />);

    await userEvent.click(screen.getByRole("button", { name: /deseleccionar rick sanchez/i }));

    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("does not render the clear button when onClear is not provided", () => {
    render(<SelectedCharacterChip character={character} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
