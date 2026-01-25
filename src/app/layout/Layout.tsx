import { Outlet } from "react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";
import "../../styles/Layout.css";

// Layout, structure globale du site : Header + contenu + Footer

export function Layout() {
  return (
    <div className="app">
      <Header />
      <main className="app_main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}