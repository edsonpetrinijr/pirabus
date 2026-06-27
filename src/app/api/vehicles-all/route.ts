import { getRoutes, getTimetable, getVehicles } from "@/lib/mobilibus";
import type { Vehicle } from "@/types/api";

export const dynamic = "force-dynamic";

interface VehicleWithMeta extends Vehicle {
  routeId: number;
  tripId: number;
  lineNumber: string;
  routeName: string;
}

export async function GET() {
  try {
    const routes = await getRoutes();

    // Fetch all timetables in parallel (cached 1h)
    const timetables = await Promise.allSettled(
      routes.map((r) => getTimetable(r.id).then((t) => ({ route: r, trips: t?.trips ?? [] })))
    );

    // Collect all (routeId, tripId) pairs
    const pairs: { routeId: number; tripId: number; lineNumber: string; routeName: string }[] = [];
    for (const result of timetables) {
      if (result.status === "fulfilled") {
        const { route, trips } = result.value;
        for (const trip of trips) {
          pairs.push({ routeId: route.id, tripId: trip.tripId, lineNumber: route.lineNumber, routeName: route.name });
        }
      }
    }

    // Fetch all vehicles in parallel (no-store)
    const vehicleResults = await Promise.allSettled(
      pairs.map(async (p) => {
        const vs: Vehicle[] = await getVehicles(p.routeId, p.tripId);
        return vs.map((v): VehicleWithMeta => ({ ...v, routeId: p.routeId, tripId: p.tripId, lineNumber: p.lineNumber, routeName: p.routeName }));
      })
    );

    const all: VehicleWithMeta[] = [];
    for (const r of vehicleResults) {
      if (r.status === "fulfilled" && Array.isArray(r.value)) {
        all.push(...r.value);
      }
    }

    return Response.json(all, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}
