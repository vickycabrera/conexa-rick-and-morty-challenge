import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { Character } from "@/features/character-explorer/types";

import { CharacterCard } from "./CharacterCard";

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

describe("CharacterCard", () => {
  it("renders the character's name, status and species", () => {
    render(<CharacterCard character={character} isSelected={false} onSelect={() => {}} />);

    expect(screen.getByText("Rick Sanchez")).toBeInTheDocument();
    expect(screen.getByText("Alive")).toBeInTheDocument();
    expect(screen.getByText("Human")).toBeInTheDocument();
    // Decorative image (alt="") - the name is already visible text right next
    // to it, so it's intentionally excluded from the accessibility tree.
    expect(document.querySelector("img[alt='']")).toBeInTheDocument();
  });

  it("calls onSelect when clicked", async () => {
    const onSelect = jest.fn();
    render(<CharacterCard character={character} isSelected={false} onSelect={onSelect} />);

    await userEvent.click(screen.getByRole("button"));

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("shows a selected badge and aria-pressed when selected", () => {
    render(<CharacterCard character={character} isSelected={true} onSelect={() => {}} />);

    expect(screen.getByText("Seleccionado")).toBeInTheDocument();
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });

  it("does not show the selected badge when not selected", () => {
    render(<CharacterCard character={character} isSelected={false} onSelect={() => {}} />);

    expect(screen.queryByText("Seleccionado")).not.toBeInTheDocument();
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
  });

  it("shows a placeholder icon instead of the image when imageFailed is set", () => {
    render(
      <CharacterCard character={character} isSelected={false} onSelect={() => {}} imageFailed />,
    );

    expect(document.querySelector("img")).not.toBeInTheDocument();
    expect(document.querySelector("svg[viewBox='0 0 24 24']")).toBeInTheDocument();
  });
});
