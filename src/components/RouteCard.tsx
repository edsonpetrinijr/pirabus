"use client";
import Link from "next/link";
import type { Route } from "@/types/api";
import { useFavorites } from "@/hooks/useFavorites";
import { LineChip } from "@/components/LineChip";
import { Star } from "lucide-react";

export function RouteCard({ route }: { route: Route }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(route.id);

  return (
    <div className="flex items-center gap-3 px-3 py-3 hover:bg-white/[0.04] transition-colors">
      <LineChip lineNumber={route.lineNumber} />
      <Link href={`/routes/${route.id}`} className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[#f1f5f9] truncate">{route.name}</p>
      </Link>
      <button
        onClick={() => toggle(route)}
        aria-label={fav ? "Remover favorito" : "Adicionar favorito"}
        className={`w-10 h-10 flex items-center justify-center transition-colors ${
          fav ? "text-[#f59e0b]" : "text-[#475569] hover:text-[#94a3b8]"
        }`}
      >
        <Star className={`w-4 h-4 ${fav ? "fill-current" : ""}`} />
      </button>
    </div>
  );
}
