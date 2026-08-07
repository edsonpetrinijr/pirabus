"use client";
import { useState } from "react";
import { NextDeparture } from "@/components/NextDeparture";
import { TimetableView } from "@/components/TimetableView";
import { LiveRouteMap } from "@/components/LiveRouteMap";
import type { Direction, TripStop } from "@/types/api";

type Tab = "schedule" | "stops" | "vehicles";

interface Props {
  directions: Direction[];
  stops: TripStop[];
  routeId: number;
  routeColor?: string;
}

export function RouteDetailTabs({ directions, stops, routeId, routeColor = "#3b82f6" }: Props) {
  const [tab, setTab] = useState<Tab>("schedule");

  const tabs: { key: Tab; label: string }[] = [
    { key: "schedule", label: "Horários" },
    { key: "stops", label: "Pontos" },
    { key: "vehicles", label: "Veículos ao vivo" },
  ];

  return (
    <>
      {/* Tabs bar */}
      <div className="flex border-b border-[rgba(255,255,255,0.08)] bg-[#1e293b]">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative ${
              tab === key ? "text-[#3b82f6]" : "text-[#94a3b8] hover:text-[#f1f5f9]"
            }`}
          >
            {label}
            {tab === key && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#3b82f6]" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-4">
        {tab === "schedule" && (
          <div className="space-y-4">
            <NextDeparture directions={directions} />
            <div>
              <h3 className="text-[11px] font-semibold tracking-wider uppercase text-[#94a3b8] mb-3">
                Todos os horários
              </h3>
              <TimetableView directions={directions} />
            </div>
          </div>
        )}

        {tab === "stops" && (
          <div>
            {stops.length === 0 ? (
              <p className="text-sm text-[#475569] text-center py-8">
                Pontos não disponíveis
              </p>
            ) : (
              <div className="space-y-0">
                {stops.map((stop, idx) => (
                  <div key={stop.stopId} className="flex gap-3 py-2">
                    <div className="flex flex-col items-center pt-1">
                      <div
                        className={`rounded-full flex-shrink-0 ${
                          idx === 0 || idx === stops.length - 1
                            ? "w-3.5 h-3.5 bg-[#3b82f6]"
                            : "w-2 h-2 bg-[#475569]"
                        }`}
                      />
                      {idx < stops.length - 1 && (
                        <div className="w-px flex-1 bg-[#334155] my-1" style={{ minHeight: "20px" }} />
                      )}
                    </div>
                    <p
                      className={`text-sm pb-2 leading-relaxed ${
                        idx === 0 || idx === stops.length - 1
                          ? "text-[#f1f5f9] font-semibold"
                          : "text-[#94a3b8]"
                      }`}
                    >
                      {stop.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "vehicles" && (
          <LiveRouteMap stops={stops} routeId={routeId} routeColor={routeColor} />
        )}
      </div>
    </>
  );
}
