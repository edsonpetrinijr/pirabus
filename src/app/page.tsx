import Link from "next/link";
import { Settings, Route, ChevronRight } from "lucide-react";
import { getRoutes } from "@/lib/mobilibus";
import { RouteCard } from "@/components/RouteCard";
import { HomeVehicleMap } from "@/components/HomeVehicleMap";
import type { Route as BusRoute } from "@/types/api";

export default async function Home() {
  let routes: BusRoute[] = [];
  let error = false;

  try {
    routes = await getRoutes();
  } catch {
    error = true;
  }

  return (
    <div className="min-h-screen pb-14">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-4 py-3 bg-[#1e293b] border-b border-[rgba(255,255,255,0.08)] sticky top-0 z-40">
        <div className="flex items-baseline gap-2">
          <h1 className="mono text-base font-bold text-[#f1f5f9]">PiraBus</h1>
          <span className="text-xs text-[#94a3b8]">Piracicaba</span>
        </div>
        <button className="w-10 h-10 flex items-center justify-center text-[#94a3b8] hover:text-[#f1f5f9] transition-colors">
          <Settings className="w-5 h-5" />
        </button>
      </header>

      <div className="space-y-4 p-4">
        {/* Live Vehicle Map */}
        <section className="relative w-full h-[200px] rounded-lg overflow-hidden">
          <HomeVehicleMap />
        </section>

        {/* Quick Action Card */}
        <Link
          href="/planner"
          className="flex items-center gap-3 p-4 rounded-lg bg-[#3b82f6]/[0.08] border border-[#3b82f6]/20 hover:border-[#3b82f6]/40 transition-colors"
        >
          <Route className="w-5 h-5 text-[#3b82f6] flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#f1f5f9]">Planejar viagem</p>
            <p className="text-xs text-[#94a3b8]">Origem → Destino com horários</p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#94a3b8] flex-shrink-0" />
        </Link>

        {/* Lines List */}
        <section>
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-[11px] font-semibold tracking-wider uppercase text-[#94a3b8]">
              Linhas
            </h2>
            {!error && (
              <span className="mono text-xs text-[#94a3b8] bg-[#1e293b] px-2 py-0.5 rounded">
                {routes.length}
              </span>
            )}
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400 text-sm text-center">
              Falha ao carregar linhas. Verifique sua conexão.
            </div>
          )}

          {!error && (
            <div className="bg-[#1e293b] rounded-lg overflow-hidden">
              {routes.map((route, idx) => (
                <div
                  key={route.id}
                  className={idx < routes.length - 1 ? "border-b border-[rgba(255,255,255,0.08)]" : ""}
                >
                  <RouteCard route={route} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
