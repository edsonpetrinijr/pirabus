"use client";
import { useState, useEffect } from "react";
import { RouteMap } from "./RouteMap";
import type { TripStop } from "@/types/api";

interface Vehicle {
  vehicleId: string;
  lat: number;
  lng: number;
  heading: number;
  delay: number;
  percTravelled: number;
  positionTime: string;
}

export function LiveRouteMap({
  stops,
  routeId,
  routeColor,
}: {
  stops: TripStop[];
  routeId: number;
  routeColor?: string;
}) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    async function fetchVehicles() {
      try {
        const res = await fetch(`/api/vehicles-by-route?routeId=${routeId}`);
        if (res.ok) setVehicles(await res.json());
      } catch {
        // silent — vehicles optional
      }
    }

    fetchVehicles();
    const interval = setInterval(fetchVehicles, 15_000);
    return () => clearInterval(interval);
  }, [routeId]);

  return (
    <div className="space-y-1">
      <RouteMap stops={stops} routeColor={routeColor} vehicles={vehicles} routeId={routeId} />
      {vehicles.length > 0 && (
        <p className="text-xs text-slate-500 text-right">
          🟢 {vehicles.length} ônibus ao vivo · atualiza a cada 15s
        </p>
      )}
    </div>
  );
}
