export interface Route {
  id: number;
  lineNumber: string;
  name: string;
}

export interface Stop {
  stopId: number;
  name: string;
  lat: number;
  lng: number;
}

export interface Departure {
  dep: string;
  arr: string;
}

export interface Service {
  days: boolean[];
  departures: Departure[];
}

export interface Direction {
  desc: string;
  services: Service[];
}

export interface Trip {
  tripId: number;
}

export interface Timetable {
  directions: Direction[];
  trips?: Trip[];
}

export interface TripStop {
  stopId: number;
  name: string;
  lat: number;
  lng: number;
}

export interface Vehicle {
  vehicleId: string;
  lat: number;
  lng: number;
  heading: number;
  delay: number;
  percTravelled: number;
  positionTime: string;
}

export interface PlannerStep {
  IdOrigem: number;
  IdDestino: number;
  IdLinha: number;
  IdTrajeto: number;
  Sentido: boolean;
  DtSaida: string;
  DtChegada: string;
  NumeroLinha: string;
  Destino: string;
}

export interface PlannerRoute {
  IdOrigem: number;
  IdDestino: number;
  DtSaida: string;
  DtChegada: string;
  TarifaTotal: string;
  Passos: PlannerStep[];
  WalkToStopMin: number;
  WalkFromStopMin: number;
  BoardingStop: { name: string; lat: number; lng: number } | null;
  AlightingStop: { name: string; lat: number; lng: number } | null;
}

export interface PlannerResult {
  Rotas: PlannerRoute[];
}
