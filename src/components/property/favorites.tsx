"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";

type FavoritesContextValue = {
  ids: string[];
  ready: boolean;
  toggle: (propertyId: string) => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[] | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/favorites")
      .then((response) => response.json())
      .then((data: { ids?: string[] }) => {
        if (active) setIds(data.ids ?? []);
      })
      .catch(() => {
        if (active) setIds([]);
      });
    return () => {
      active = false;
    };
  }, []);

  async function toggle(propertyId: string) {
    const current = ids ?? [];
    setIds(current.includes(propertyId) ? current.filter((id) => id !== propertyId) : [...current, propertyId]);
    const response = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId }),
    });
    if (!response.ok) return;
    const data = (await response.json()) as { ids?: string[] };
    setIds(data.ids ?? []);
  }

  return <FavoritesContext.Provider value={{ ids: ids ?? [], ready: ids !== null, toggle }}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("Favoritos indisponíveis neste trecho da página.");
  return context;
}

export function FavoriteButton({ propertyId }: { propertyId: string }) {
  const router = useRouter();
  const { ids, toggle } = useFavorites();
  const active = ids.includes(propertyId);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Remover dos favoritos" : "Favoritar imóvel"}
      onClick={async (event) => {
        event.preventDefault();
        event.stopPropagation();
        await toggle(propertyId);
        router.refresh();
      }}
      className={`inline-flex h-11 w-11 items-center justify-center border transition ${active ? "border-ink bg-ink text-paper" : "border-line bg-white text-ink hover:border-ink"}`}
    >
      <Heart className="h-4 w-4" fill={active ? "currentColor" : "none"} />
    </button>
  );
}
