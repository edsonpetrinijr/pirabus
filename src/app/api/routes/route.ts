import { getRoutes } from "@/lib/mobilibus";

export async function GET() {
  try {
    const routes = await getRoutes();
    return Response.json(routes);
  } catch {
    return Response.json({ error: "Falha ao buscar linhas" }, { status: 502 });
  }
}
