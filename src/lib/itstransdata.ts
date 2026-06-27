import type { PlannerResult } from "@/types/api";

const BASE = "https://its00237.itstransdata.com:8237/RestLibrary";

export async function planRoute(
  originId: number,
  destId: number,
  date?: string
): Promise<PlannerResult> {
  const res = await fetch(`${BASE}/RotaService/Buscar`, {
    method: "POST",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      Data: date ?? new Date().toISOString(),
      Pontos: [],
      Duracoes: [],
      IdPontoDestino: destId,
      IdPontoOrigem: originId,
      LatitudeFinal: 0,
      LatitudeInicial: 0,
      LongitudeFinal: 0,
      LongitudeInicial: 0,
    }),
    cache: "no-store",
  });
  return res.json();
}
