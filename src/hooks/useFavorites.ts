"use client";
import { useState, useEffect, useCallback } from "react";
import { getFavorites, addFavorite, removeFavorite, isFavorite } from "@/lib/favorites";
import type { Route } from "@/types/api";

export function useFavorites() {
  const [favorites, setFavorites] = useState<Route[]>([]);

  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  const toggle = useCallback((route: Route) => {
    if (isFavorite(route.id)) {
      removeFavorite(route.id);
    } else {
      addFavorite(route);
    }
    setFavorites(getFavorites());
  }, []);

  const check = useCallback((id: number) => favorites.some((f) => f.id === id), [favorites]);

  return { favorites, toggle, isFavorite: check };
}
