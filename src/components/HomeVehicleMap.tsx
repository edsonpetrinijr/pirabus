"use client";
import { useState, useEffect, useRef } from "react";
import { getFavorites } from "@/lib/favorites";
import type { Route } from "@/types/api";

interface VehicleWithMeta {
  vehicleId: string;
  lat: number;
  lng: number;
  heading: number;
  delay: number;
  routeId: number;
}

// Distinct colors for each favorite line
const LINE_COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ec4899", "#8b5cf6"];

function busIconSvg(heading: number, color: string, delayed: boolean): string {
  const c = delayed ? "#f97316" : color;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
    <g transform="rotate(${heading}, 14, 14)">
      <circle cx="14" cy="14" r="12" fill="${c}" fill-opacity="0.9" stroke="white" stroke-width="2"/>
      <polygon points="14,4 10,20 14,17 18,20" fill="white"/>
    </g>
  </svg>`;
}

export function HomeVehicleMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<unknown>(null);
  const vehicleLayerRef = useRef<unknown>(null);
  const [favorites, setFavorites] = useState<Route[]>([]);
  const [vehicles, setVehicles] = useState<VehicleWithMeta[]>([]);
  const [liveCount, setLiveCount] = useState(0);

  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  useEffect(() => {
    if (favorites.length === 0) return;

    async function fetchAll() {
      const results = await Promise.allSettled(
        favorites.map((f) =>
          fetch(`/api/vehicles-by-route?routeId=${f.id}`)
            .then((r) => r.json())
            .then((vs: VehicleWithMeta[]) => vs)
        )
      );
      const all: VehicleWithMeta[] = [];
      results.forEach((r) => {
        if (r.status === "fulfilled" && Array.isArray(r.value)) all.push(...r.value);
      });
      setVehicles(all);
      setLiveCount(all.length);
    }

    fetchAll();
    const interval = setInterval(fetchAll, 15_000);
    return () => clearInterval(interval);
  }, [favorites]);

  // Initialize map — depends on favorites so it runs AFTER the map div appears in DOM
  useEffect(() => {
    if (favorites.length === 0 || !mapRef.current || mapInstance.current) return;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (cancelled || mapInstance.current) return;

      const map = L.map(mapRef.current!, { zoomControl: false, attributionControl: false })
        .setView([-22.7253, -47.6476], 13);
      mapInstance.current = map;

      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19, subdomains: "abcd",
      }).addTo(map);

      const vGroup = L.layerGroup().addTo(map);
      vehicleLayerRef.current = vGroup;
    })();

    return () => {
      cancelled = true;
      if (mapInstance.current) {
        (mapInstance.current as { remove: () => void }).remove();
        mapInstance.current = null;
        vehicleLayerRef.current = null;
      }
    };
  }, [favorites]);

  // Update vehicle markers
  useEffect(() => {
    if (!mapInstance.current || !vehicleLayerRef.current) return;

    (async () => {
      const L = (await import("leaflet")).default;
      const group = vehicleLayerRef.current as ReturnType<typeof L.layerGroup>;
      group.clearLayers();

      vehicles.forEach((v, i) => {
        const favIdx = favorites.findIndex((f) => f.id === v.routeId);
        const color = LINE_COLORS[favIdx % LINE_COLORS.length] ?? "#3b82f6";
        const delayed = v.delay > 120;

        const icon = L.divIcon({
          html: busIconSvg(v.heading, color, delayed),
          className: "",
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const fav = favorites.find((f) => f.id === v.routeId);
        L.marker([v.lat, v.lng], { icon })
          .addTo(group)
          .bindPopup(`<b>${fav?.lineNumber ?? v.routeId} — ${fav?.name ?? ""}</b><br/>Atraso: ${Math.round(v.delay / 60)} min`);
      });
    })();
  }, [vehicles, favorites]);

  if (favorites.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center space-y-2">
        <p className="text-2xl">🚌</p>
        <p className="text-white font-medium">Acompanhe seus ônibus ao vivo</p>
        <p className="text-slate-400 text-sm">Adicione linhas aos favoritos ⭐ para ver a posição em tempo real aqui</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Ao vivo</h2>
        {liveCount > 0 && (
          <span className="text-xs text-green-400">🟢 {liveCount} ônibus</span>
        )}
      </div>
      <div ref={mapRef} className="w-full h-56 rounded-xl overflow-hidden" />
      <div className="flex gap-2 flex-wrap mt-1">
        {favorites.map((f, i) => (
          <span key={f.id} className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: `${LINE_COLORS[i % LINE_COLORS.length]}22`, color: LINE_COLORS[i % LINE_COLORS.length] }}>
            {f.lineNumber}
          </span>
        ))}
      </div>
    </div>
  );
}
