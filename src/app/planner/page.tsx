import { TripPlanner } from "@/components/TripPlanner";

export default function PlannerPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">🗺️ Planejar viagem</h1>
        <p className="text-slate-400 text-sm mt-1">Escolha origem e destino para ver as melhores rotas</p>
      </div>
      <TripPlanner />
    </div>
  );
}
