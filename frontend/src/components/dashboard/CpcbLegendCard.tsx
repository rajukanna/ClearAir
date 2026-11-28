import { Card } from "@/components/ui/primitives";
import { getCpcbVisualMeta } from "@/utils/formatIndia";

const CPCB_LEGEND = [
  { range: "0–50", category: "Good", status: "Healthy", token: "good" },
  { range: "51–100", category: "Satisfactory", status: "Acceptable", token: "satisfactory" },
  { range: "101–200", category: "Moderate", status: "Caution", token: "moderate" },
  { range: "201–300", category: "Poor", status: "Unhealthy", token: "poor" },
  { range: "301–400", category: "Very Poor", status: "Highly Unhealthy", token: "very_poor" },
  { range: "401–500", category: "Severe", status: "Hazardous", token: "severe" },
] as const;

/** Reference legend for India's 6-tier CPCB National Air Quality Index scale. */
export function CpcbLegendCard() {
  return (
    <Card className="p-4">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
        India CPCB National Air Quality Index Standards
      </h2>
      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {CPCB_LEGEND.map((item) => {
          const v = getCpcbVisualMeta(item.token);
          return (
            <div key={item.category} className={`rounded-2xl border p-2.5 text-xs ${v.badgeClass}`}>
              <div className="font-bold">
                {v.symbol} {item.range}
              </div>
              <div className="font-semibold">{item.category}</div>
              <div className="text-[11px] opacity-85">{item.status}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
