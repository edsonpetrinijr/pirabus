import type { Departure, Service } from "@/types/api";

function toMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function getNextDeparture(departures: Departure[]): Departure | null {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const upcoming = departures.filter((d) => toMin(d.dep) > nowMin);
  if (upcoming.length === 0) return null;
  return upcoming.reduce((a, b) => (toMin(a.dep) < toMin(b.dep) ? a : b));
}

export function minutesUntil(dep: string): number {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return toMin(dep) - nowMin;
}

export function todayDayIndex(): number {
  return new Date().getDay(); // 0=Sun, 6=Sat
}

export function getTodayServices(services: Service[]): Service[] {
  const day = todayDayIndex();
  return services.filter((s) => s.days[day]);
}

export function formatMinutes(min: number): string {
  if (min <= 0) return "agora";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h}h` : `${h}h${m}min`;
}
