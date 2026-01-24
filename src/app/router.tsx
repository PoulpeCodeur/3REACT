import { createBrowserRouter } from "react-router";
import { Layout } from "./layout/Layout";
import { HomePage } from "../pages/HomePage";

//Router minimal, juste une route pour test
export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [{ index: true, element: <HomePage /> }],
  },
]);
