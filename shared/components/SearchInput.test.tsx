import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SearchInput } from "./SearchInput";

describe("SearchInput", () => {
  it("renders with placeholder and aria-label", () => {
    render(<SearchInput value="" onChange={() => {}} label="Buscar personaje" />);

    const input = screen.getByRole("searchbox");
    expect(input).toHaveAttribute("placeholder", "Buscar por nombre...");
    expect(input).toHaveAttribute("aria-label", "Buscar personaje");
  });

  it("displays the provided value", () => {
    render(<SearchInput value="rick" onChange={() => {}} label="Buscar" />);

    expect(screen.getByRole("searchbox")).toHaveValue("rick");
  });

  it("calls onChange when the user types", async () => {
    const onChange = jest.fn();
    render(<SearchInput value="" onChange={onChange} label="Buscar" />);

    await userEvent.type(screen.getByRole("searchbox"), "morty");

    expect(onChange).toHaveBeenCalledTimes(5);
    expect(onChange).toHaveBeenLastCalledWith("y");
  });

  it("shows clear button when value is not empty", () => {
    render(<SearchInput value="rick" onChange={() => {}} label="Buscar" />);

    expect(screen.getByRole("button", { name: "Limpiar búsqueda" })).toBeInTheDocument();
  });

  it("hides clear button when value is empty", () => {
    render(<SearchInput value="" onChange={() => {}} label="Buscar" />);

    expect(screen.queryByRole("button", { name: "Limpiar búsqueda" })).not.toBeInTheDocument();
  });

  it("clears the value when clear button is clicked", async () => {
    const onChange = jest.fn();
    render(<SearchInput value="rick" onChange={onChange} label="Buscar" />);

    await userEvent.click(screen.getByRole("button", { name: "Limpiar búsqueda" }));
    expect(onChange).toHaveBeenCalledWith("");
  });
});
