"use client";
import { useNextDeparture } from "@/hooks/useNextDeparture";
import { formatMinutes } from "@/lib/time";
import type { Direction } from "@/types/api";

export function NextDeparture({ directions }: { directions: Direction[] }) {
  const next = useNextDeparture(directions);

  if (!next) {
    return (
      <div className="rounded-xl bg-white/5 border border-white/10 p-4 text-center text-slate-400 text-sm">
        Sem mais ônibus hoje nessa linha
      </div>
    );
  }

  const { departure, minutesAway, directionDesc } = next;
  const urgent = minutesAway <= 5;

  return (
    <div className={`rounded-xl border p-4 ${urgent ? "bg-orange-500/10 border-orange-500/30" : "bg-green-500/10 border-green-500/30"}`}>
      <p className="text-xs text-slate-400 mb-1">Próxima saída — {directionDesc}</p>
      <div className="flex items-end gap-3">
        <span className={`text-4xl font-bold tabular-nums ${urgent ? "text-orange-400" : "text-green-400"}`}>
          {departure.dep}
        </span>
        <span className={`text-lg mb-1 ${urgent ? "text-orange-300" : "text-green-300"}`}>
          em {formatMinutes(minutesAway)}
        </span>
      </div>
      <p className="text-xs text-slate-500 mt-1">Chegada: {departure.arr}</p>
    </div>
  );
}
