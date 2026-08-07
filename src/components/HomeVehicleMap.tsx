"use client";
import { useState, useEffect, useRef } from "react";

interface VehicleWithMeta {
  vehicleId: string;
  lat: number;
  lng: number;
  heading: number;
  delay: number;
  lineNumber: string;
  routeId: number;
}

// Deterministic color from line number string
function lineColor(lineNumber: string): string {
  const colors = ["#3b82f6", "#22c55e", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4", "#f97316", "#84cc16"];
  let h = 0;
  for (let i = 0; i < lineNumber.length; i++) h = (h * 31 + lineNumber.charCodeAt(i)) & 0xffff;
  return colors[h % colors.length];
}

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
  const [vehicles, setVehicles] = useState<VehicleWithMeta[]>([]);
  const [liveCount, setLiveCount] = useState(0);
  const [loading, setLoading] = useState(true);

  async function fetchAll() {
    try {
      const res = await fetch("/api/vehicles-all");
      const vs: VehicleWithMeta[] = await res.json();
      if (Array.isArray(vs)) {
        setVehicles(vs);
        setLiveCount(vs.length);
      }
    } catch {
      // silently ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Initialize map once
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;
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
  }, []);

  // Update vehicle markers
  useEffect(() => {
    if (!mapInstance.current || !vehicleLayerRef.current) return;

    (async () => {
      const L = (await import("leaflet")).default;
      const group = vehicleLayerRef.current as ReturnType<typeof L.layerGroup>;
      group.clearLayers();

      vehicles.forEach((v) => {
        const color = lineColor(v.lineNumber);
        const delayed = v.delay > 120;

        const icon = L.divIcon({
          html: busIconSvg(v.heading, color, delayed),
          className: "",
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        L.marker([v.lat, v.lng], { icon })
          .addTo(group)
          .bindPopup(`<b>Linha ${v.lineNumber}</b>${delayed ? "<br/>⚠️ Atrasado " + Math.round(v.delay / 60) + " min" : ""}`);
      });
    })();
  }, [vehicles]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />

      {/* Live badge */}
      <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-[#0f172a]/80 px-2 py-1 rounded z-[1000]">
        <div className="w-1.5 h-1.5 rounded-full bg-[#06b6d4] animate-pulse" />
        <span className="mono text-[10px] text-[#06b6d4] tracking-wide">AO VIVO</span>
        {!loading && liveCount > 0 && (
          <span className="mono text-[10px] text-[#94a3b8] ml-1">{liveCount} ônibus</span>
        )}
      </div>

      {loading && (
        <div className="absolute inset-0 bg-[#1e293b] flex items-center justify-center">
          <span className="text-xs text-[#94a3b8]">Carregando mapa...</span>
        </div>
      )}
    </div>
  );
}
