import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router";

import SearchPage from "../../pages/SearchPage";
import { searchBooks } from "../../services/openlibrary";

vi.mock("../../services/openlibrary", () => ({
  searchBooks: vi.fn(),
}));

vi.mock("../../components/BookCard", () => ({
  BookCard: ({ book }: any) => <div data-testid="book-card">{book.title}</div>,
}));

vi.mock("../../components/Pagination", () => ({
  Pagination: ({ currentPage, totalPages }: any) => (
    <div data-testid="pagination">
      page {currentPage} / {totalPages}
    </div>
  ),
}));

vi.mock("../../components/ErrorMessage", () => ({
  ErrorMessage: ({ message }: any) => <div role="alert">{message}</div>,
}));

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.clearAllMocks();
});

function renderWithRouter(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/search" element={<SearchPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("SearchPage", () => {
  it("fetches and displays results when q is present", async () => {
    (searchBooks as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      docs: [
        { key: "/works/1", title: "Harry Potter 1" },
        { key: "/works/2", title: "Harry Potter 2" },
      ],
      numFound: 40, 
    });

    renderWithRouter("/search?q=harry&page=1");

    expect(screen.getByText(/Search Results/i)).toBeInTheDocument();
    expect(screen.getByText("harry")).toBeInTheDocument();

 
    await waitFor(() => {
      expect(searchBooks).toHaveBeenCalledWith("harry", 1, 20);
    });

    const cards = await screen.findAllByTestId("book-card");
    expect(cards).toHaveLength(2);
    expect(screen.getByText("Harry Potter 1")).toBeInTheDocument();
    expect(screen.getByText("Harry Potter 2")).toBeInTheDocument();

    expect(screen.getByTestId("pagination")).toHaveTextContent("page 1 / 2");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("displays an error if searchBooks fails", async () => {
    (searchBooks as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error("boom")
    );

    renderWithRouter("/search?q=harry&page=1");

    await waitFor(() => {
      expect(searchBooks).toHaveBeenCalledWith("harry", 1, 20);
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Error during search"
    );

    expect(screen.queryByTestId("book-card")).not.toBeInTheDocument();
  });

  it("does not call searchBooks if q is empty", async () => {
    renderWithRouter("/search?q=");

    expect(searchBooks).not.toHaveBeenCalled();

    expect(screen.queryByText(/No results/i)).not.toBeInTheDocument();
  });
});
