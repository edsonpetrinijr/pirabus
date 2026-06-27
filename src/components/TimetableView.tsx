"use client";
import { useState } from "react";
import { todayDayIndex } from "@/lib/time";
import type { Direction } from "@/types/api";

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function TimetableView({ directions }: { directions: Direction[] }) {
  const today = todayDayIndex();
  const [activeDir, setActiveDir] = useState(0);

  const dir = directions[activeDir];
  if (!dir) return null;

  return (
    <div className="space-y-4">
      {directions.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {directions.map((d, i) => (
            <button
              key={i}
              onClick={() => setActiveDir(i)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                i === activeDir
                  ? "bg-blue-500 text-white"
                  : "bg-white/5 text-slate-400 hover:bg-white/10"
              }`}
            >
              {d.desc}
            </button>
          ))}
        </div>
      )}

      {dir.services.map((service, si) => {
        const activeDays = DAYS.filter((_, i) => service.days[i]);
        const isToday = service.days[today];

        return (
          <div key={si} className={`rounded-xl border p-4 ${isToday ? "border-blue-500/30 bg-blue-500/5" : "border-white/10 bg-white/5"}`}>
            <p className="text-xs font-medium mb-3 text-slate-400">
              {isToday && <span className="text-blue-400 mr-1">● Hoje · </span>}
              {activeDays.join(", ")}
            </p>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
              {service.departures.map((dep, di) => (
                <span
                  key={di}
                  className="text-xs text-center bg-white/5 rounded-md py-1 px-1.5 text-slate-300 tabular-nums"
                >
                  {dep.dep}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
