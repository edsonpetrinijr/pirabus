import { getTimetable, getVehicles } from "@/lib/mobilibus";

export interface VehicleWithMeta {
  vehicleId: string;
  lat: number;
  lng: number;
  heading: number;
  delay: number;
  percTravelled: number;
  positionTime: string;
  routeId: number;
  tripId: number;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const routeId = Number(searchParams.get("routeId"));
  if (!routeId) return Response.json({ error: "routeId required" }, { status: 400 });

  try {
    const timetable = await getTimetable(routeId);
    const trips = timetable?.trips ?? [];

    // Fetch vehicles for all trips in parallel
    const results = await Promise.allSettled(
      trips.map((t) => getVehicles(routeId, t.tripId))
    );

    const vehicles: VehicleWithMeta[] = [];
    results.forEach((r, i) => {
      if (r.status === "fulfilled" && Array.isArray(r.value)) {
        r.value.forEach((v) => {
          vehicles.push({ ...v, routeId, tripId: trips[i].tripId });
        });
      }
    });

    return Response.json(vehicles, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}
