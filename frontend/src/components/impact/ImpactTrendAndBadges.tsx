import { Award } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/primitives";
import { ImpactSummary } from "@/types";

interface ImpactTrendAndBadgesProps {
  weeklySeries: ImpactSummary["weekly_series"];
  achievements: ImpactSummary["achievements"];
}

/** Rolling 7-day CO2 avoidance bar chart paired with unlocked environmental achievement cards. */
export function ImpactTrendAndBadges({ weeklySeries, achievements }: ImpactTrendAndBadgesProps) {
  return (
    <div className="lg:col-span-7 space-y-5">
      <Card className="p-5">
        <h2 className="text-base font-bold text-slate-900 mb-4">7-Day CO2 Avoided (kg)</h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklySeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="date_ist" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="co2_kg" fill="#166534" radius={[8, 8, 0, 0]} name="CO2 Avoided (kg)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Award className="h-4 w-4 text-forest" /> Environmental Achievements
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {achievements.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-3 ${
                b.unlocked ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50 opacity-75"
              }`}
            >
              <div className="text-sm font-bold text-slate-900">
                {b.unlocked ? "✓ " : ""}
                {b.title}
              </div>
              <div className="text-xs text-slate-600">{b.target}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
