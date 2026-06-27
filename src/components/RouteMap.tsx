"use client";
import { useEffect, useRef } from "react";
import type { TripStop } from "@/types/api";

// Leaflet only runs client-side
export function RouteMap({ stops, routeColor = "#3b82f6" }: { stops: TripStop[]; routeColor?: string }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<unknown>(null);

  useEffect(() => {
    if (!mapRef.current || stops.length === 0) return;

    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      if (mapInstance.current) {
        (mapInstance.current as ReturnType<typeof L.map>).remove();
      }

      const map = L.map(mapRef.current!, {
        zoomControl: true,
        attributionControl: false,
      }).setView([stops[0].lat, stops[0].lng], 14);

      mapInstance.current = map;

      // CartoDB Dark Matter tiles
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        subdomains: "abcd",
      }).addTo(map);

      // Route polyline
      const latlngs = stops.map((s) => [s.lat, s.lng] as [number, number]);
      L.polyline(latlngs, { color: routeColor, weight: 4, opacity: 0.9 }).addTo(map);

      // Stop markers
      const stopIcon = L.circleMarker;
      stops.forEach((stop) => {
        stopIcon([stop.lat, stop.lng], {
          radius: 5,
          color: routeColor,
          fillColor: "#0f172a",
          fillOpacity: 1,
          weight: 2,
        })
          .addTo(map)
          .bindPopup(`<b>${stop.name}</b>`);
      });

      // First/last stop highlighted
      L.circleMarker([stops[0].lat, stops[0].lng], {
        radius: 8,
        color: "#22c55e",
        fillColor: "#22c55e",
        fillOpacity: 0.9,
        weight: 2,
      }).addTo(map).bindPopup(`<b>Início: ${stops[0].name}</b>`);

      const last = stops[stops.length - 1];
      L.circleMarker([last.lat, last.lng], {
        radius: 8,
        color: "#ef4444",
        fillColor: "#ef4444",
        fillOpacity: 0.9,
        weight: 2,
      }).addTo(map).bindPopup(`<b>Fim: ${last.name}</b>`);

      map.fitBounds(L.latLngBounds(latlngs), { padding: [20, 20] });
    })();

    return () => {
      if (mapInstance.current) {
        (mapInstance.current as { remove: () => void }).remove();
        mapInstance.current = null;
      }
    };
  }, [stops, routeColor]);

  return <div ref={mapRef} className="w-full h-72 rounded-xl overflow-hidden" />;
}
