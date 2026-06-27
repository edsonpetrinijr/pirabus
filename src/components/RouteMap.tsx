"use client";
import { useEffect, useRef, useState } from "react";
import type { TripStop } from "@/types/api";

interface VehicleMarker {
  lat: number;
  lng: number;
  heading: number;
  vehicleId: string;
  delay: number;
}

interface Props {
  stops: TripStop[];
  routeColor?: string;
  vehicles?: VehicleMarker[];
  routeId?: number;
}

// Bus arrow SVG icon rotated by heading
function busIconSvg(heading: number, delayed: boolean): string {
  const color = delayed ? "#f97316" : "#22c55e";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
    <g transform="rotate(${heading}, 14, 14)">
      <circle cx="14" cy="14" r="12" fill="${color}" fill-opacity="0.9" stroke="white" stroke-width="2"/>
      <polygon points="14,4 10,20 14,17 18,20" fill="white"/>
    </g>
  </svg>`;
}

export function RouteMap({ stops, routeColor = "#3b82f6", vehicles = [], routeId }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<unknown>(null);
  const vehicleLayerRef = useRef<unknown>(null);
  const [loading, setLoading] = useState(!!routeId);

  useEffect(() => {
    if (!mapRef.current || stops.length === 0) return;

    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      if (cancelled) return;

      if (mapInstance.current) {
        (mapInstance.current as { remove: () => void }).remove();
      }

      const map = L.map(mapRef.current!, {
        zoomControl: true,
        attributionControl: false,
      }).setView([stops[0].lat, stops[0].lng], 14);

      mapInstance.current = map;

      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        subdomains: "abcd",
      }).addTo(map);

      // Try OSRM road-following geometry, fall back to straight lines
      let latlngs: [number, number][] = stops.map((s) => [s.lat, s.lng]);

      if (routeId) {
        try {
          const res = await fetch(`/api/route-geometry?routeId=${routeId}`);
          if (res.ok) {
            const data = await res.json();
            if (data.geometry?.length > 0) {
              latlngs = data.geometry;
            }
          }
        } catch {
          // fall back to straight lines
        }
        if (!cancelled) setLoading(false);
      }

      if (cancelled) return;

      L.polyline(latlngs, { color: routeColor, weight: 4, opacity: 0.9 }).addTo(map);

      // Stop markers
      stops.forEach((stop) => {
        L.circleMarker([stop.lat, stop.lng], {
          radius: 5,
          color: routeColor,
          fillColor: "#0f172a",
          fillOpacity: 1,
          weight: 2,
        }).addTo(map).bindPopup(`<b>${stop.name}</b>`);
      });

      // Terminal markers
      L.circleMarker([stops[0].lat, stops[0].lng], {
        radius: 8, color: "#22c55e", fillColor: "#22c55e", fillOpacity: 0.9, weight: 2,
      }).addTo(map).bindPopup(`<b>Início: ${stops[0].name}</b>`);

      const last = stops[stops.length - 1];
      L.circleMarker([last.lat, last.lng], {
        radius: 8, color: "#ef4444", fillColor: "#ef4444", fillOpacity: 0.9, weight: 2,
      }).addTo(map).bindPopup(`<b>Fim: ${last.name}</b>`);

      map.fitBounds(L.latLngBounds(latlngs), { padding: [20, 20] });

      // Vehicle layer
      const vGroup = L.layerGroup().addTo(map);
      vehicleLayerRef.current = vGroup;

      map.on("remove", () => { cancelled = true; });
    })();

    return () => {
      cancelled = true;
      if (mapInstance.current) {
        (mapInstance.current as { remove: () => void }).remove();
        mapInstance.current = null;
      }
    };
  }, [stops, routeColor, routeId]);

  // Update vehicle markers when vehicles prop changes
  useEffect(() => {
    if (!mapInstance.current || !vehicleLayerRef.current) return;

    (async () => {
      const L = (await import("leaflet")).default;
      const group = vehicleLayerRef.current as ReturnType<typeof L.layerGroup>;
      group.clearLayers();

      vehicles.forEach((v) => {
        const delayed = v.delay > 60;
        const icon = L.divIcon({
          html: busIconSvg(v.heading, delayed),
          className: "",
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        L.marker([v.lat, v.lng], { icon })
          .addTo(group)
          .bindPopup(`<b>Ônibus ${v.vehicleId}</b><br/>Atraso: ${Math.round(v.delay / 60)} min`);
      });
    })();
  }, [vehicles]);

  return (
    <div className="relative">
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/80 rounded-xl">
          <span className="text-slate-400 text-sm">Carregando trajeto...</span>
        </div>
      )}
      <div ref={mapRef} className="w-full h-72 rounded-xl overflow-hidden" />
    </div>
  );
}
