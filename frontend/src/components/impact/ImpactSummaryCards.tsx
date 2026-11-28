import { Card } from "@/components/ui/primitives";
import { ImpactSummary } from "@/types";
import { formatIndianNumber } from "@/utils/formatIndia";

interface ImpactSummaryCardsProps {
  summary: ImpactSummary;
}

/** Three KPI summary cards showing total, weekly, and monthly CO2 avoidance metrics. */
export function ImpactSummaryCards({ summary }: ImpactSummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="p-5 bg-[#C5EE63] border-[#A3D443]">
        <div className="text-xs font-bold uppercase text-slate-900">Total CO2 Avoided</div>
        <div className="text-3xl font-extrabold text-slate-950 mt-1 tabular-nums">
          {formatIndianNumber(summary.total_co2_avoided_kg)} kg
        </div>
        <div className="text-xs text-slate-800 mt-1">{summary.total_actions} logged sustainable actions</div>
      </Card>
      <Card className="p-5">
        <div className="text-xs font-bold uppercase text-slate-500">This Week (IST)</div>
        <div className="text-3xl font-extrabold text-forest mt-1 tabular-nums">
          {formatIndianNumber(summary.weekly_co2_avoided_kg)} kg
        </div>
        <div className="text-xs text-slate-500 mt-1">Rolling 7-day progress</div>
      </Card>
      <Card className="p-5">
        <div className="text-xs font-bold uppercase text-slate-500">This Month (IST)</div>
        <div className="text-3xl font-extrabold text-skyaccent mt-1 tabular-nums">
          {formatIndianNumber(summary.monthly_co2_avoided_kg)} kg
        </div>
        <div className="text-xs text-slate-500 mt-1">Current calendar month</div>
      </Card>
    </div>
  );
}
