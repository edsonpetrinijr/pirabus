import { getTimetable } from "@/lib/mobilibus";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("routeId"));
  if (!id) return Response.json({ error: "routeId required" }, { status: 400 });

  try {
    const timetable = await getTimetable(id);
    return Response.json(timetable);
  } catch {
    return Response.json({ error: "Falha ao buscar horários" }, { status: 502 });
  }
}
