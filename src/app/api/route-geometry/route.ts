import { getTripDetails, getTimetable } from "@/lib/mobilibus";

async function getOsrmGeometry(stops: { lat: number; lng: number }[]): Promise<[number, number][]> {
  // OSRM expects lng,lat order
  const coords = stops.map((s) => `${s.lng},${s.lat}`).join(";");
  const res = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`,
    { next: { revalidate: 86400 } }
  );
  if (!res.ok) throw new Error("OSRM unavailable");
  const data = await res.json();
  if (data.code !== "Ok") throw new Error("OSRM no route");
  // OSRM returns [lng, lat] — convert to [lat, lng] for Leaflet
  return data.routes[0].geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const routeId = Number(searchParams.get("routeId"));
  if (!routeId) return Response.json({ error: "routeId required" }, { status: 400 });

  try {
    const timetable = await getTimetable(routeId);
    const firstTripId = timetable?.trips?.[0]?.tripId;
    if (!firstTripId) return Response.json({ error: "no trips" }, { status: 404 });

    const stops = await getTripDetails(firstTripId);
    const geometry = await getOsrmGeometry(stops);

    return Response.json({ geometry, stops });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}
