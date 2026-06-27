import Link from "next/link";
import { getRoutes } from "@/lib/mobilibus";
import { RouteCard } from "@/components/RouteCard";
import type { Route } from "@/types/api";

async function FavoriteSection() {
  // Rendered server-side — favorites read client-side in RouteCard
  return null;
}

export default async function Home() {
  let routes: Route[] = [];
  let error = false;

  try {
    routes = await getRoutes();
  } catch {
    error = true;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">🚌 PiraBus</h1>
        <p className="text-slate-400 text-sm mt-1">Transporte público de Piracicaba</p>
      </div>

      <Link
        href="/planner"
        className="flex items-center gap-3 rounded-xl bg-blue-500/10 border border-blue-500/30 px-4 py-4 hover:bg-blue-500/20 transition-colors"
      >
        <span className="text-2xl">🗺️</span>
        <div>
          <p className="text-white font-semibold">Planejar viagem</p>
          <p className="text-slate-400 text-xs">Origem → Destino com horários</p>
        </div>
        <span className="ml-auto text-slate-400">›</span>
      </Link>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
            Todas as linhas
          </h2>
          <span className="text-xs text-slate-500">{routes.length} linhas</span>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400 text-sm text-center">
            Falha ao carregar linhas. Verifique sua conexão.
          </div>
        )}

        <div className="space-y-2">
          {routes.map((route) => (
            <RouteCard key={route.id} route={route} />
          ))}
        </div>
      </div>
    </div>
  );
}
