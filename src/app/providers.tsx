import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

//QueryClient, gestion des requêtes, gère le cache, loading, erreurs, retry...

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      // Evite de re-fetch à chaque fois qu'on reviens sur l'onglet
      refetchOnWindowFocus: false,
    },
  },
});

// AppProviders c'est le composant qui englobe toute l'app et donne accès à React Query

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}