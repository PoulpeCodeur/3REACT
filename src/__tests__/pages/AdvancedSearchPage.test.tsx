import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router";

import AdvancedSearchPage from "../../pages/AdvancedSearchPage";
import { advancedSearch } from "../../services/openlibrary";

vi.mock("../../services/openlibrary", () => ({
  advancedSearch: vi.fn(),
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
        <Route path="/advanced" element={<AdvancedSearchPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("AdvancedSearchPage", () => {
  it("submitting the form updates URL and calls advancedSearch with correct parameters", async () => {
    const user = userEvent.setup();

    (advancedSearch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      docs: [{ key: "/works/1", title: "The Hobbit" }],
      numFound: 1,
    });

    renderWithRouter("/advanced");

    await user.type(screen.getByPlaceholderText(/The Hobbit/i), "The Hobbit");
    await user.type(
      screen.getByPlaceholderText(/J\.R\.R\. Tolkien/i),
      "Tolkien"
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: /Language/i }),
      "eng"
    );
    await user.type(screen.getByPlaceholderText("1900"), "1937");
    await user.type(screen.getByPlaceholderText("2025"), "1950");

    await user.click(screen.getByRole("button", { name: /^Search$/i }));

    await waitFor(() => {
      expect(advancedSearch).toHaveBeenCalled();
    });

    expect(advancedSearch).toHaveBeenCalledWith({
      title: "The Hobbit",
      author: "Tolkien",
      isbn: undefined,
      subject: undefined,
      publisher: undefined,
      yearFrom: 1937,
      yearTo: 1950,
      language: "eng",
      page: 1,
      limit: 20,
    });

    expect(await screen.findAllByTestId("book-card")).toHaveLength(1);
    expect(screen.getByText("The Hobbit")).toBeInTheDocument();
  });

  it("displays pagination based on numFound", async () => {
    (advancedSearch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      docs: [
        { key: "/works/1", title: "Book A" },
        { key: "/works/2", title: "Book B" },
      ],
      numFound: 40, 
    });

    renderWithRouter("/advanced?title=test&page=1");

    await waitFor(() => {
      expect(advancedSearch).toHaveBeenCalledWith({
        title: "test",
        author: undefined,
        isbn: undefined,
        subject: undefined,
        publisher: undefined,
        yearFrom: undefined,
        yearTo: undefined,
        language: undefined,
        page: 1,
        limit: 20,
      });
    });

    const cards = await screen.findAllByTestId("book-card");
    expect(cards).toHaveLength(2);

    expect(screen.getByTestId("pagination")).toHaveTextContent("page 1 / 2");
  });

  it("displays an error if advancedSearch fails", async () => {
    (advancedSearch as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error("boom")
    );

    renderWithRouter("/advanced?title=test&page=1");

    await waitFor(() => {
      expect(advancedSearch).toHaveBeenCalled();
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Error during advanced search"
    );

    expect(screen.queryByTestId("book-card")).not.toBeInTheDocument();
  });
});
