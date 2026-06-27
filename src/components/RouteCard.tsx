"use client";
import Link from "next/link";
import type { Route } from "@/types/api";
import { useFavorites } from "@/hooks/useFavorites";

export function RouteCard({ route }: { route: Route }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(route.id);

  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3 hover:bg-white/10 transition-colors">
      <span className="flex-shrink-0 w-12 h-12 rounded-lg bg-blue-500/20 text-blue-400 font-bold text-sm flex items-center justify-center text-center leading-tight">
        {route.lineNumber}
      </span>
      <Link href={`/routes/${route.id}`} className="flex-1 min-w-0">
        <p className="text-white font-medium truncate">{route.name}</p>
      </Link>
      <button
        onClick={() => toggle(route)}
        aria-label={fav ? "Remover favorito" : "Adicionar favorito"}
        className="text-xl transition-transform active:scale-75"
      >
        {fav ? "⭐" : "☆"}
      </button>
    </div>
  );
}
