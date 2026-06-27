import { getTripDetails } from "@/lib/mobilibus";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("tripId"));
  if (!id) return Response.json({ error: "tripId required" }, { status: 400 });

  try {
    const stops = await getTripDetails(id);
    return Response.json(stops);
  } catch {
    return Response.json({ error: "Falha ao buscar trajeto" }, { status: 502 });
  }
}
