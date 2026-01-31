import { createBrowserRouter } from "react-router";
import { Layout } from "../pages/layout/Layout";
import { HomePage } from "../pages/HomePage";
import SearchPage from "../pages/SearchPage";
import AdvancedSearchPage from "../pages/AdvancedSearchPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "/recherche", element: <SearchPage /> },
      { path: "/recherche-avancee", element: <AdvancedSearchPage /> },
      { path: "/livre/works/:bookId", element: <div>Détails du livre à venir</div> }, // a faire
    ],
  },
]);
