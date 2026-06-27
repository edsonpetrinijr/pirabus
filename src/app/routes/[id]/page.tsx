import { getTimetable, getRoutes, getTripDetails } from "@/lib/mobilibus";
import { NextDeparture } from "@/components/NextDeparture";
import { TimetableView } from "@/components/TimetableView";
import { RouteMap } from "@/components/RouteMap";
import { LiveRouteMap } from "@/components/LiveRouteMap";
import Link from "next/link";
import type { TripStop } from "@/types/api";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function RoutePage({ params }: Props) {
  const { id } = await params;
  const routeId = Number(id);

  const [timetable, routes] = await Promise.all([
    getTimetable(routeId).catch(() => null),
    getRoutes().catch(() => []),
  ]);

  const route = routes.find((r) => r.id === routeId);

  let stops: TripStop[] = [];
  try {
    const firstTripId = timetable?.trips?.[0]?.tripId;
    if (firstTripId) stops = await getTripDetails(firstTripId);
  } catch {
    // map stays empty
  }

  if (!timetable) {
    return (
      <div className="space-y-4">
        <Link href="/routes" className="text-blue-400 text-sm">← Linhas</Link>
        <p className="text-red-400">Falha ao carregar linha. Tente novamente.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/routes" className="text-slate-400 hover:text-white transition-colors text-xl">←</Link>
        <div>
          {route && <span className="text-xs text-blue-400 font-mono font-semibold">{route.lineNumber}</span>}
          <h1 className="text-lg font-bold text-white leading-tight">
            {route?.name ?? `Linha ${routeId}`}
          </h1>
        </div>
      </div>

      <NextDeparture directions={timetable.directions} />

      {stops.length > 0 && (
        <LiveRouteMap stops={stops} routeId={routeId} routeColor="#3b82f6" />
      )}

      <div>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Horários</h2>
        <TimetableView directions={timetable.directions} />
      </div>
    </div>
  );
}
