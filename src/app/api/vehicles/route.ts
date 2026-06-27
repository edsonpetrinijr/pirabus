import { getVehicles } from "@/lib/mobilibus";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const routeId = Number(searchParams.get("routeId"));
  const tripId = Number(searchParams.get("tripId"));
  if (!routeId || !tripId)
    return Response.json({ error: "routeId and tripId required" }, { status: 400 });

  try {
    const vehicles = await getVehicles(routeId, tripId);
    return Response.json(vehicles);
  } catch {
    return Response.json({ error: "Falha ao buscar veículos" }, { status: 502 });
  }
}
