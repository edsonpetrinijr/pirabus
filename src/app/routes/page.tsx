"use client";
import { useState, useEffect } from "react";
import { Search, X, Bus } from "lucide-react";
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
    <div className="min-h-screen pb-14">
      {/* Header */}
      <header className="px-4 pt-6 pb-4 bg-[#0f172a]">
        <h1 className="text-xl font-semibold text-[#f1f5f9] mb-4">Linhas</h1>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
          <input
            type="text"
            placeholder="Número ou nome da linha..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-10 bg-white/5 border border-white/10 rounded-lg text-[#f1f5f9] placeholder:text-[#94a3b8] focus:outline-none focus:ring-1 focus:ring-[#3b82f6] transition-shadow"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#f1f5f9] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <div className="px-4">
        {loading && (
          <div className="space-y-px bg-[#1e293b] rounded-lg overflow-hidden">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[56px] bg-[#1e293b] animate-pulse border-b border-[rgba(255,255,255,0.08)] last:border-0" />
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Bus className="w-10 h-10 text-[#475569] mb-3" />
            <p className="text-sm text-[#475569]">Nenhuma linha encontrada</p>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="bg-[#1e293b] rounded-lg overflow-hidden">
            {filtered.map((route, idx) => (
              <div
                key={route.id}
                className={idx < filtered.length - 1 ? "border-b border-[rgba(255,255,255,0.08)]" : ""}
              >
                <RouteCard route={route} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
