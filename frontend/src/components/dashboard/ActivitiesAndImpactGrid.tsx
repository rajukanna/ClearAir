import { ArrowRight, CalendarCheck2, TrendingUp } from "lucide-react";
import { Button, Card, Skeleton } from "@/components/ui/primitives";
import { DailyRoutineResponse, ImpactSummary } from "@/types";
import { formatIndianNumber } from "@/utils/formatIndia";

interface ActivitiesAndImpactGridProps {
  routine: DailyRoutineResponse | null;
  impact: ImpactSummary | null;
  onOpenPlanner: () => void;
  onOpenImpact: () => void;
}

/** Dashboard summary cards for today's recommended routine items and CO2 impact progress. */
export function ActivitiesAndImpactGrid({
  routine,
  impact,
  onOpenPlanner,
  onOpenImpact,
}: ActivitiesAndImpactGridProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CalendarCheck2 className="h-4 w-4 text-forest" /> Recommended Activities Today
            </h2>
            {routine && (
              <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-semibold text-forest">
                {routine.completed_items}/{routine.total_items} done
              </span>
            )}
          </div>
          {routine ? (
            <ul className="space-y-2 text-xs text-slate-700">
              {routine.items.slice(0, 3).map((it) => (
                <li key={it.item_key} className="rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
                  <strong className="text-slate-900">{it.period}:</strong> {it.title} — {it.detail}
                </li>
              ))}
            </ul>
          ) : (
            <Skeleton className="h-28 w-full" />
          )}
        </div>
        <div className="mt-3">
          <Button size="sm" variant="outline" onClick={onOpenPlanner}>
            Open Full Daily Planner <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </Card>

      <Card className="p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-forest" /> Sustainability Progress
            </h2>
            <span className="text-xs text-slate-500">Transparent CO2 Estimates</span>
          </div>
          {impact ? (
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-[#C5EE63]/40 p-3">
                <div className="text-xl font-extrabold text-slate-950 tabular-nums">
                  {formatIndianNumber(impact.weekly_co2_avoided_kg)} kg
                </div>
                <div className="text-[11px] text-slate-700">This Week</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <div className="text-xl font-extrabold text-forest tabular-nums">
                  {formatIndianNumber(impact.monthly_co2_avoided_kg)} kg
                </div>
                <div className="text-[11px] text-slate-600">This Month</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <div className="text-xl font-extrabold text-skyaccent tabular-nums">
                  {impact.total_actions}
                </div>
                <div className="text-[11px] text-slate-600">Actions Logged</div>
              </div>
            </div>
          ) : (
            <Skeleton className="h-24 w-full" />
          )}
          <p className="mt-3 text-[11px] text-slate-500">
            Note: CO2 avoided tracks greenhouse gas savings, distinct from local ambient PM2.5/PM10 levels.
          </p>
        </div>
        <div className="mt-3">
          <Button size="sm" variant="outline" onClick={onOpenImpact}>
            Log Eco Action <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
