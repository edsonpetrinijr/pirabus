import { planRoute } from "@/lib/itstransdata";

export async function POST(req: Request) {
  const { originId, destId, date } = await req.json();
  if (!originId || !destId)
    return Response.json({ error: "originId and destId required" }, { status: 400 });

  try {
    const result = await planRoute(originId, destId, date);
    return Response.json(result);
  } catch {
    return Response.json({ error: "Planejador indisponível" }, { status: 502 });
  }
}
