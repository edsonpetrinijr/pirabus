"use client";
import { useState, useEffect } from "react";
import { RouteCard } from "@/components/RouteCard";
import type { Route } from "@/types/api";

export default function RoutesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/routes")
      .then((r) => r.json())
      .then((data) => setRoutes(data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = routes.filter(
    (r) =>
      r.name.toLowerCase().includes(query.toLowerCase()) ||
      r.lineNumber.includes(query)
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-white">Linhas</h1>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por nome ou número..."
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
      />

      {loading && (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 rounded-xl bg-white/5 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && (
        <div className="space-y-2">
          {filtered.length === 0 && (
            <p className="text-slate-500 text-sm text-center py-8">Nenhuma linha encontrada</p>
          )}
          {filtered.map((route) => (
            <RouteCard key={route.id} route={route} />
          ))}
        </div>
      )}
    </div>
  );
}
