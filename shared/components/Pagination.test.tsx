import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Pagination } from "./Pagination";

const defaultProps = {
  page: 1,
  totalPages: 5,
  isPending: false,
  isInitialLoad: false,
  onPrev: jest.fn(),
  onNext: jest.fn(),
  label: "Paginación",
};

describe("Pagination", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows page 1 of 5", () => {
    render(<Pagination {...defaultProps} />);
    expect(screen.getByText("Página 1 de 5")).toBeInTheDocument();
  });

  it("hides Previous button on page 1", () => {
    render(<Pagination {...defaultProps} page={1} />);
    expect(screen.queryByText("← Anterior")).not.toBeInTheDocument();
  });

  it("shows Previous button when page > 1", () => {
    render(<Pagination {...defaultProps} page={2} />);
    expect(screen.getByText("← Anterior")).toBeInTheDocument();
  });

  it("hides Next button on last page", () => {
    render(<Pagination {...defaultProps} page={5} totalPages={5} />);
    expect(screen.queryByText("Siguiente →")).not.toBeInTheDocument();
  });

  it("shows Next button when page < totalPages", () => {
    render(<Pagination {...defaultProps} page={1} totalPages={5} />);
    expect(screen.getByText("Siguiente →")).toBeInTheDocument();
  });

  it("calls onPrev when Previous is clicked", async () => {
    const onPrev = jest.fn();
    render(<Pagination {...defaultProps} page={2} onPrev={onPrev} />);

    await userEvent.click(screen.getByText("← Anterior"));
    expect(onPrev).toHaveBeenCalledTimes(1);
  });

  it("calls onNext when Next is clicked", async () => {
    const onNext = jest.fn();
    render(<Pagination {...defaultProps} page={1} onNext={onNext} />);

    await userEvent.click(screen.getByText("Siguiente →"));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("disables buttons when isPending", () => {
    render(<Pagination {...defaultProps} page={2} isPending />);

    expect(screen.getByText("← Anterior")).toBeDisabled();
    expect(screen.getByText("Siguiente →")).toBeDisabled();
  });

  it("shows a spinner when fetching (not initial load)", () => {
    const { container } = render(
      <Pagination {...defaultProps} isPending isInitialLoad={false} />,
    );
    expect(container.querySelector(".animate-spin")).toBeInTheDocument();
  });

  it("hides spinner during initial load", () => {
    const { container } = render(
      <Pagination {...defaultProps} isPending isInitialLoad />,
    );
    expect(container.querySelector(".animate-spin")).not.toBeInTheDocument();
  });
});
