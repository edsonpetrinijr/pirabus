import type { Route } from "@/types/api";

const KEY = "pirabus:favorites";

export function getFavorites(): Route[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addFavorite(route: Route): void {
  const favs = getFavorites();
  if (!favs.find((f) => f.id === route.id)) {
    localStorage.setItem(KEY, JSON.stringify([...favs, route]));
  }
}

export function removeFavorite(id: number): void {
  const favs = getFavorites().filter((f) => f.id !== id);
  localStorage.setItem(KEY, JSON.stringify(favs));
}

export function isFavorite(id: number): boolean {
  return getFavorites().some((f) => f.id === id);
}
