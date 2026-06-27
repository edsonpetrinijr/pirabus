"use client";
import { useState, useEffect } from "react";
import type { Vehicle } from "@/types/api";

export function useVehicles(routeId: number, tripId: number | null) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    if (!tripId) return;

    async function fetch_() {
      const res = await fetch(`/api/vehicles?routeId=${routeId}&tripId=${tripId}`);
      if (res.ok) setVehicles(await res.json());
    }

    fetch_();
    const interval = setInterval(fetch_, 15_000);
    return () => clearInterval(interval);
  }, [routeId, tripId]);

  return vehicles;
}
