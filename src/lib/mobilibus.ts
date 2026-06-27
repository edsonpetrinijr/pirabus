import type { Route, Timetable, TripStop, Vehicle } from "@/types/api";

const BASE = "https://mobilibus.com/api";
const PROJECT_ID = 654;

export async function getRoutes(): Promise<Route[]> {
  const res = await fetch(`${BASE}/routes?origin=web&project_id=${PROJECT_ID}`, {
    next: { revalidate: 3600 },
  });
  const raw = await res.json();
  return raw.map((r: { routeId: number; shortName: string; longName: string }) => ({
    id: r.routeId,
    lineNumber: r.shortName,
    name: r.longName,
  }));
}

export async function getTimetable(routeId: number): Promise<Timetable> {
  const res = await fetch(
    `${BASE}/timetable?origin=web&v=2&project_id=${PROJECT_ID}&route_id=${routeId}`,
    { next: { revalidate: 3600 } }
  );
  const data = await res.json();
  return data.timetable;
}

export async function getTripDetails(tripId: number): Promise<TripStop[]> {
  const res = await fetch(`${BASE}/trip-details?origin=web&v=2&trip_id=${tripId}`, {
    next: { revalidate: 86400 },
  });
  const data = await res.json();
  return data.stops.map((s: { stopId: number; name: string; lat: number; lng: number }) => ({
    stopId: s.stopId,
    name: s.name,
    lat: s.lat,
    lng: s.lng,
  }));
}

export async function getVehicles(routeId: number, tripId: number): Promise<Vehicle[]> {
  const res = await fetch(
    `${BASE}/vehicles?origin=web&trip_id=${tripId}&route_id=${routeId}`,
    { cache: "no-store" }
  );
  const data = await res.json();
  return data;
}
