"use client";
import { useState, useRef, useEffect } from "react";
import type { PlannerResult, PlannerRoute } from "@/types/api";

interface GeoResult {
  lat: number;
  lng: number;
  label: string;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function durationMin(from: string, to: string): number {
  return Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60000);
}

function WalkSegment({ minutes, stopName, direction }: { minutes: number; stopName?: string | null; direction: "to" | "from" }) {
  if (minutes === 0) return null;
  return (
    <div className="flex items-center gap-2 text-sm text-slate-400">
      <span className="w-7 h-7 rounded-full bg-slate-700 text-slate-300 text-xs flex items-center justify-center flex-shrink-0">🚶</span>
      <div className="flex-1">
        <span>{direction === "to" ? "Caminhar até" : "Caminhar de"}</span>
        {stopName && <span className="text-slate-300 ml-1 font-medium">{stopName}</span>}
      </div>
      <span className="text-xs text-slate-500">{minutes} min</span>
    </div>
  );
}

function RouteResult({ route, arrivalTarget }: { route: PlannerRoute; arrivalTarget?: string }) {
  const late = arrivalTarget && new Date(route.DtChegada) > new Date(arrivalTarget);
  const busDuration = durationMin(route.DtSaida, route.DtChegada);
  const totalMin = busDuration + (route.WalkToStopMin ?? 0) + (route.WalkFromStopMin ?? 0);

  return (
    <div className={`rounded-xl border p-4 space-y-3 ${late ? "border-red-500/30 bg-red-500/5" : "border-white/10 bg-white/5"}`}>
      <div className="flex items-center justify-between">
        <div>
          <span className="text-green-400 font-bold text-lg">{formatTime(route.DtSaida)}</span>
          <span className="text-slate-500 text-sm mx-2">→</span>
          <span className="text-red-400 font-bold text-lg">{formatTime(route.DtChegada)}</span>
        </div>
        <span className="text-xs text-slate-400 bg-white/5 px-2 py-1 rounded-lg">
          {totalMin} min · {route.Passos.map(p => p.NumeroLinha).join(" + ")}
        </span>
      </div>

      <div className="space-y-2">
        <WalkSegment minutes={route.WalkToStopMin ?? 0} stopName={route.BoardingStop?.name} direction="to" />

        {route.Passos.map((step, i) => (
          <div key={i} className="flex items-start gap-2 text-sm">
            <span className="mt-0.5 min-w-[2.5rem] h-7 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold flex items-center justify-center flex-shrink-0 px-1">
              {step.NumeroLinha}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-white font-semibold">Linha {step.NumeroLinha}</span>
                <span className="text-xs text-slate-500 tabular-nums">
                  {formatTime(step.DtSaida)} → {formatTime(step.DtChegada)}
                </span>
                <span className="text-xs text-slate-500 ml-auto">{durationMin(step.DtSaida, step.DtChegada)} min</span>
              </div>
              {step.Destino && (
                <p className="text-xs text-slate-500 truncate">sentido {step.Destino}</p>
              )}
            </div>
          </div>
        ))}

        <WalkSegment minutes={route.WalkFromStopMin ?? 0} stopName={route.AlightingStop?.name} direction="from" />
      </div>

      {late && (
        <p className="text-xs text-red-400">⚠️ Chega após o horário desejado</p>
      )}
    </div>
  );
}

function AddressInput({ label, onSelect }: { label: string; onSelect: (g: GeoResult) => void }) {
  const [value, setValue] = useState("");
  const [selected, setSelected] = useState<GeoResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function geocode(q: string) {
    if (q.length < 5) return;
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      const data: GeoResult | null = await res.json();
      if (data) {
        setSelected(data);
        setValue(data.label);
        onSelect(data);
        setError(false);
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(v: string) {
    setValue(v);
    setSelected(null);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => geocode(v), 600);
  }

  return (
    <div>
      <label className="text-xs text-slate-400 mb-1 block">{label}</label>
      <div className="relative">
        <input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Ex: Rua Terra Roxa, 285"
          className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none pr-10 ${
            error ? "border-red-500/50" : selected ? "border-green-500/50" : "border-white/10 focus:border-blue-500"
          }`}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm">
          {loading ? "⏳" : selected ? "✅" : error ? "❌" : ""}
        </span>
      </div>
      {error && <p className="text-xs text-red-400 mt-1">Endereço não encontrado. Tente ser mais específico.</p>}
      {selected && <p className="text-xs text-slate-500 mt-1 truncate">{selected.label}</p>}
    </div>
  );
}

export function TripPlanner() {
  const [origin, setOrigin] = useState<GeoResult | null>(null);
  const [dest, setDest] = useState<GeoResult | null>(null);
  const [arrivalTime, setArrivalTime] = useState("");
  const [result, setResult] = useState<PlannerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Default arrival time to now + 1h
  useEffect(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1);
    setArrivalTime(d.toTimeString().slice(0, 5));
  }, []);

  async function plan() {
    if (!origin || !dest) return;
    setLoading(true);
    setError(null);
    setResult(null);

    // Build arrivalTime as today's date + selected time
    let arrivalISO: string | undefined;
    if (arrivalTime) {
      const [h, m] = arrivalTime.split(":").map(Number);
      const d = new Date();
      d.setHours(h, m, 0, 0);
      arrivalISO = d.toISOString();
    }

    try {
      const res = await fetch("/api/planner", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          originLat: origin.lat,
          originLng: origin.lng,
          destLat: dest.lat,
          destLng: dest.lng,
          arrivalTime: arrivalISO,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Erro");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }

  const routes = result?.Rotas ?? [];
  // Sort by latest departure (more time at home)
  const sorted = [...routes].sort(
    (a, b) => new Date(b.DtSaida).getTime() - new Date(a.DtSaida).getTime()
  );

  return (
    <div className="space-y-4">
      <AddressInput label="🚶 De (endereço de origem)" onSelect={setOrigin} />
      <AddressInput label="📍 Para (endereço de destino)" onSelect={setDest} />

      <div>
        <label className="text-xs text-slate-400 mb-1 block">🕐 Preciso chegar até</label>
        <input
          type="time"
          value={arrivalTime}
          onChange={(e) => setArrivalTime(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500"
        />
      </div>

      <button
        onClick={plan}
        disabled={!origin || !dest || loading}
        className="w-full py-3 rounded-xl bg-blue-500 text-white font-semibold disabled:opacity-40 hover:bg-blue-400 transition-colors"
      >
        {loading ? "Calculando rotas..." : "Planejar viagem"}
      </button>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {result && sorted.length === 0 && (
        <p className="text-center text-slate-500 text-sm py-4">
          Nenhuma rota encontrada que chegue a tempo. Tente um horário mais tarde.
        </p>
      )}

      {sorted.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">{sorted.length} opção(ões) · ordenado por saída mais tarde</p>
            {arrivalTime && (
              <p className="text-xs text-blue-400">chegar até {arrivalTime}</p>
            )}
          </div>
          {sorted.map((r, i) => (
            <RouteResult key={i} route={r} arrivalTarget={result && arrivalTime ? new Date().toDateString() + " " + arrivalTime : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
