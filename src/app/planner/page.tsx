import { TripPlanner } from "@/components/TripPlanner";

export default function PlannerPage() {
  return (
    <div className="min-h-screen pb-14">
      <header className="px-4 pt-6 pb-4">
        <h1 className="text-xl font-semibold text-[#f1f5f9]">Planejar viagem</h1>
        <p className="text-xs text-[#94a3b8] mt-1">Origem → Destino com horários reais</p>
      </header>
      <div className="px-4">
        <TripPlanner />
      </div>
    </div>
  );
}
