import { createBrowserRouter } from "react-router";
import { Layout } from "./layout/Layout";
import { HomePage } from "../pages/HomePage";
import SearchPage from "../pages/SearchPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "/recherche", element: <SearchPage /> },
    ],
  },
]);
