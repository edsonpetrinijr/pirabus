import stops from "@/data/stops.json";
import type { Stop } from "@/types/api";

const data = stops as Stop[];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.toLowerCase().trim() ?? "";
  if (q.length < 2) return Response.json([]);

  const seen = new Set<string>();
  const filtered = data
    .filter((s) => {
      if (!s.name.toLowerCase().includes(q)) return false;
      if (seen.has(s.name)) return false;
      seen.add(s.name);
      return true;
    })
    .slice(0, 20);

  return Response.json(filtered);
}
