import { Trash2 } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { ImpactSummary } from "@/types";

interface RecentActionsListProps {
  actions: ImpactSummary["recent_actions"];
  onDelete: (id: number) => void;
}

/** List of recently logged sustainable actions with CO2 impact and delete controls. */
export function RecentActionsList({ actions, onDelete }: RecentActionsListProps) {
  if (actions.length === 0) return null;

  return (
    <Card className="p-5">
      <h2 className="text-base font-bold text-slate-900 mb-3">Recent Logged Actions</h2>
      <div className="divide-y divide-slate-100">
        {actions.map((act) => (
          <div key={act.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
            <div>
              <div className="font-semibold text-slate-900">{act.description}</div>
              <div className="text-xs text-slate-500">
                {act.date_ist} • {act.quantity} {act.unit}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-bold text-forest tabular-nums">{act.co2_avoided_kg} kg CO2</span>
              <button
                type="button"
                aria-label="Delete logged action"
                onClick={() => onDelete(act.id)}
                className="text-slate-400 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
