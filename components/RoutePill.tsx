import { stages } from "@/config/discipleship";

export function RoutePill({ active }: { active?: string }) {
  return (
    <div className="route-strip" aria-label="Ruta de discipulado IPC">
      {stages.map((stage, index) => (
        <div className={`route-step ${active === stage.key ? "active" : ""}`} key={stage.key}>
          <span>{index + 1}</span>
          <strong>{stage.name}</strong>
        </div>
      ))}
    </div>
  );
}
