import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router";

import BookPage from "../BookPage";
import { getWork, getAuthor } from "../../services/openlibrary";

vi.mock("../../services/openlibrary", () => ({
  getWork: vi.fn(),
  getAuthor: vi.fn(),
}));

vi.mock("../../services/wikipedia", () => ({
  getBestWikipediaData: vi.fn(),
}));

import { getBestWikipediaData } from "../../services/wikipedia";

vi.mock("../../components/ErrorMessage", () => ({
  ErrorMessage: ({ message, onRetry }: any) => (
    <div>
      <div role="alert">{message}</div>
      {onRetry && (
        <button onClick={onRetry} aria-label="retry">
          Retry
        </button>
      )}
    </div>
  ),
}));

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.clearAllMocks();
});

function renderBookPage(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/book/:bookId" element={<BookPage />} />
        {/* route sans id pour tester "bookId undefined" */}
        <Route path="/book" element={<BookPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("BookPage", () => {
  it("affiche une erreur si bookId est absent (sécurité/qualité)", async () => {
    renderBookPage("/book");

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid book ID");

    expect(getWork).not.toHaveBeenCalled();
    expect(getAuthor).not.toHaveBeenCalled();
  });

  it("charge le work, les auteurs, et affiche Wikipedia quand bookId est valide", async () => {
    (getWork as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      title: "The Hobbit",
      covers: [123],
      first_publish_date: "1937",
      authors: [{ author: { key: "/authors/OL1A" } }],
      subjects: ["Fantasy", "Adventure"],
      description: "A great book",
    });

    (getAuthor as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      name: "J.R.R. Tolkien",
    });

    (getBestWikipediaData as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      title: "The Hobbit",
      lang: "en",
      extract: "The Hobbit is a children's fantasy novel...",
      url: "https://en.wikipedia.org/wiki/The_Hobbit",
      thumbnail: "https://example.com/thumb.jpg",
    });

    renderBookPage("/book/OL123W");

    expect(screen.getByText(/Loading/i)).toBeInTheDocument();

    expect(await screen.findByText("The Hobbit")).toBeInTheDocument();

    expect(await screen.findByText(/By J\.R\.R\. Tolkien/i)).toBeInTheDocument();

    expect(getWork).toHaveBeenCalledWith("OL123W");
    expect(getAuthor).toHaveBeenCalledWith("/authors/OL1A");

    await waitFor(() => {
      expect(getBestWikipediaData).toHaveBeenCalledWith("The Hobbit", "J.R.R. Tolkien", "en");
    });

    expect(await screen.findByText(/Read on Wikipedia/i)).toBeInTheDocument();
    expect(screen.getByText(/The Hobbit is a children's fantasy novel/i)).toBeInTheDocument();
  });

  it("affiche 'Book not found' si getWork échoue et Retry relance le fetch", async () => {
    const user = userEvent.setup();

    (getWork as unknown as ReturnType<typeof vi.fn>)
      .mockRejectedValueOnce(new Error("404"))
      .mockResolvedValueOnce({
        title: "Recovered Book",
        covers: [],
        authors: [],
        subjects: [],
        description: "ok",
      });

    (getBestWikipediaData as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(null);

    renderBookPage("/book/NOPE");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Book not found. Check the ID or try searching again."
    );

    await user.click(screen.getByRole("button", { name: /retry/i }));

    expect(await screen.findByText("Recovered Book")).toBeInTheDocument();

    expect(getWork).toHaveBeenCalledTimes(2);
  });
});
