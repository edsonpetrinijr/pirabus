"use client";
import { useState, useEffect } from "react";
import { getNextDeparture, getTodayServices, minutesUntil } from "@/lib/time";
import type { Direction, Departure } from "@/types/api";

export function useNextDeparture(directions: Direction[]) {
  const [next, setNext] = useState<{ departure: Departure; minutesAway: number; directionDesc: string } | null>(null);

  useEffect(() => {
    function compute() {
      for (const dir of directions) {
        const todayServices = getTodayServices(dir.services);
        for (const service of todayServices) {
          const dep = getNextDeparture(service.departures);
          if (dep) {
            setNext({
              departure: dep,
              minutesAway: minutesUntil(dep.dep),
              directionDesc: dir.desc,
            });
            return;
          }
        }
      }
      setNext(null);
    }

    compute();
    const interval = setInterval(compute, 60_000);
    return () => clearInterval(interval);
  }, [directions]);

  return next;
}
