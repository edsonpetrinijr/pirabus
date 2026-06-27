// itstransdata rejects ISO dates with 'Z' suffix — must use local datetime string
function toLocalDateString(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Walking at 5 km/h → minutes
function walkMinutes(km: number): number {
  return Math.round((km / 5) * 60);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { originLat, originLng, destLat, destLng, arrivalTime } = body;

  if (!originLat || !originLng || !destLat || !destLng) {
    return Response.json({ error: "originLat/Lng and destLat/Lng required" }, { status: 400 });
  }

  const baseDate = arrivalTime ? new Date(arrivalTime) : new Date();
  if (arrivalTime) {
    baseDate.setHours(baseDate.getHours() - 2);
  }

  try {
    const res = await fetch(
      "https://its00237.itstransdata.com:8237/RestLibrary/RotaService/Buscar",
      {
        method: "POST",
        headers: { "content-type": "application/json;charset=UTF-8" },
        body: JSON.stringify({
          Data: toLocalDateString(baseDate),
          Pontos: null,
          Duracoes: null,
          IdPontoDestino: 0,
          IdPontoOrigem: 0,
          LatitudeFinal: destLat,
          LatitudeInicial: originLat,
          LongitudeFinal: destLng,
          LongitudeInicial: originLng,
        }),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const text = await res.text();
      console.error("itstransdata error:", res.status, text.slice(0, 200));
      return Response.json({ error: "Planejador indisponível" }, { status: 502 });
    }

    const text = await res.text();
    const clean = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
    const data = JSON.parse(clean);

    if (arrivalTime && data.Rotas) {
      const target = new Date(arrivalTime).getTime();
      data.Rotas = data.Rotas.filter(
        (r: { DtChegada: string }) => new Date(r.DtChegada).getTime() <= target
      );
    }

    // Build lookup maps
    const pontoMap = new Map<number, { Latitude: number; Longitude: number; Descricao: string }>(
      (data.Pontos ?? []).map((p: { Id: number; Latitude: number; Longitude: number; Descricao: string }) => [p.Id, p])
    );

    // Trajeto key: IdLinha-IdTrajeto → { NumeroLinha, NomePontoPorSentido (direction terminal) }
    type TrajetoInfo = { NumeroLinha: string; NomePontoPorSentido: string; NomeTrajeto: string };
    const trajetoMap = new Map<string, TrajetoInfo>(
      (data.Trajetos ?? []).map((t: TrajetoInfo & { IdLinha: number; IdTrajeto: number }) => [
        `${t.IdLinha}-${t.IdTrajeto}`,
        { NumeroLinha: String(parseInt(t.NumeroLinha, 10)), NomePontoPorSentido: t.NomePontoPorSentido, NomeTrajeto: t.NomeTrajeto },
      ])
    );

    if (data.Rotas) {
      type RawPasso = { IdOrigem: number; IdDestino: number; IdLinha: number; IdTrajeto: number; DtSaida: string; DtChegada: string };
      data.Rotas = data.Rotas.map((rota: { Passos: RawPasso[] }) => {
        const firstStep = rota.Passos[0];
        const lastStep = rota.Passos[rota.Passos.length - 1];
        const boardingStop = pontoMap.get(firstStep?.IdOrigem);
        const alightingStop = pontoMap.get(lastStep?.IdDestino);

        const walkToStopKm = boardingStop
          ? haversineKm(originLat, originLng, boardingStop.Latitude, boardingStop.Longitude) : 0;
        const walkFromStopKm = alightingStop
          ? haversineKm(alightingStop.Latitude, alightingStop.Longitude, destLat, destLng) : 0;

        const enrichedPassos = rota.Passos.map((p) => {
          const t = trajetoMap.get(`${p.IdLinha}-${p.IdTrajeto}`);
          return { ...p, NumeroLinha: t?.NumeroLinha ?? String(p.IdLinha), Destino: t?.NomePontoPorSentido ?? "" };
        });

        return {
          ...rota,
          Passos: enrichedPassos,
          WalkToStopMin: walkMinutes(walkToStopKm),
          WalkFromStopMin: walkMinutes(walkFromStopKm),
          BoardingStop: boardingStop ? { name: boardingStop.Descricao, lat: boardingStop.Latitude, lng: boardingStop.Longitude } : null,
          AlightingStop: alightingStop ? { name: alightingStop.Descricao, lat: alightingStop.Latitude, lng: alightingStop.Longitude } : null,
        };
      });
    }

    return Response.json(data);
  } catch (e) {
    console.error("planner error:", e);
    return Response.json({ error: "Planejador indisponível" }, { status: 502 });
  }
}
