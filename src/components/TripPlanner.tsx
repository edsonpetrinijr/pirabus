"use client";
import { useState } from "react";
import { StopSearch } from "./StopSearch";
import type { Stop, PlannerResult, PlannerRoute } from "@/types/api";

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function RouteResult({ route }: { route: PlannerRoute }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-green-400 font-semibold text-sm">Saída {formatTime(route.DtSaida)}</span>
        <span className="text-red-400 font-semibold text-sm">Chegada {formatTime(route.DtChegada)}</span>
      </div>
      <div className="space-y-2">
        {route.Passos.map((step, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
              {i + 1}
            </span>
            <div>
              <span className="text-white">Linha {step.IdLinha}</span>
              <span className="text-slate-500 ml-2 text-xs">
                {formatTime(step.DtSaida)} → {formatTime(step.DtChegada)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TripPlanner() {
  const [origin, setOrigin] = useState<Stop | null>(null);
  const [dest, setDest] = useState<Stop | null>(null);
  const [result, setResult] = useState<PlannerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function plan() {
    if (!origin || !dest) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/planner", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ originId: origin.stopId, destId: dest.stopId }),
      });
      if (!res.ok) throw new Error("Planejador indisponível");
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <StopSearch label="De (origem)" onSelect={setOrigin} />
      <StopSearch label="Para (destino)" onSelect={setDest} />

      <button
        onClick={plan}
        disabled={!origin || !dest || loading}
        className="w-full py-3 rounded-xl bg-blue-500 text-white font-semibold disabled:opacity-40 hover:bg-blue-400 transition-colors"
      >
        {loading ? "Buscando..." : "Planejar rota"}
      </button>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {result?.Rotas && result.Rotas.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-slate-400">{result.Rotas.length} opção(ões) encontrada(s)</p>
          {result.Rotas.map((r, i) => <RouteResult key={i} route={r} />)}
        </div>
      )}

      {result?.Rotas?.length === 0 && (
        <p className="text-center text-slate-500 text-sm">Nenhuma rota encontrada</p>
      )}
    </div>
  );
}
