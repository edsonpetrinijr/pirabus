import { getTimetable, getRoutes, getTripDetails } from "@/lib/mobilibus";
import { RouteDetailTabs } from "@/components/RouteDetailTabs";
import { LineChip } from "@/components/LineChip";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
      <div className="min-h-screen pb-14">
        <header className="flex items-center gap-3 px-4 py-3 bg-[#1e293b] border-b border-[rgba(255,255,255,0.08)]">
          <Link
            href="/routes"
            className="w-10 h-10 flex items-center justify-center text-[#94a3b8] hover:text-[#f1f5f9] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <span className="text-sm text-[#94a3b8]">Linha não encontrada</span>
        </header>
        <div className="p-4">
          <p className="text-red-400 text-sm">Falha ao carregar linha. Tente novamente.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-14">
      {/* Header */}
      <header className="bg-[#1e293b] border-b border-[rgba(255,255,255,0.08)] sticky top-0 z-40">
        <div className="flex items-center gap-3 px-4 py-3">
          <Link
            href="/routes"
            className="w-10 h-10 flex items-center justify-center text-[#94a3b8] hover:text-[#f1f5f9] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          {route && <LineChip lineNumber={route.lineNumber} size="sm" />}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#f1f5f9] truncate">
              {route?.name ?? `Linha ${routeId}`}
            </p>
          </div>
        </div>
      </header>

      {/* Tabs + content */}
      <RouteDetailTabs
        directions={timetable.directions}
        stops={stops}
        routeId={routeId}
        routeColor="#3b82f6"
      />
    </div>
  );
}
