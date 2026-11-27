import { useEffect, useState } from "react";
import { AlertCircle, ShieldCheck } from "lucide-react";
import { Badge, Card, Skeleton } from "@/components/ui/primitives";
import { useLanguage } from "@/contexts/LanguageContext";
import { api } from "@/services/api";
import { IndoorSolution } from "@/types";

const TIERS = ["All", "Free", "Low Cost", "Moderate Cost", "Premium"];

export function IndoorHubPage() {
  const { t } = useLanguage();
  const [tier, setTier] = useState("All");
  const [solutions, setSolutions] = useState<IndoorSolution[]>([]);
  const [plantsNote, setPlantsNote] = useState("");
  const [costDisclaimer, setCostDisclaimer] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getIndoorSolutions(tier)
      .then((res) => {
        setSolutions(res.solutions);
        setPlantsNote(res.plants_scientific_note);
        setCostDisclaimer(res.cost_disclaimer);
      })
      .finally(() => setLoading(false));
  }, [tier]);

  return (
    <div className="space-y-5">
      <Card className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-forest" /> {t.indoorSolutions}
          </h1>
          <p className="text-xs text-slate-600 mt-1">{costDisclaimer}</p>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Affordability Filter">
          {TIERS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={tier === item}
              onClick={() => setTier(item)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                tier === item
                  ? "bg-[#1B2220] text-[#BBE85D] border-[#1B2220]"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </Card>

      {plantsNote && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <p>{plantsNote}</p>
        </div>
      )}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {solutions.map((sol) => (
            <Card key={sol.id} className="p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <Badge
                    className={
                      sol.tier === "Free"
                        ? "bg-[#C5EE63] text-slate-950 border-[#A3D443]"
                        : sol.tier === "Low Cost"
                        ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                        : sol.tier === "Moderate Cost"
                        ? "bg-skyaccent-soft text-sky-900 border-sky-300"
                        : "bg-slate-100 text-slate-900 border-slate-300"
                    }
                  >
                    {sol.tier}
                  </Badge>
                  <span className="text-sm font-bold text-forest tabular-nums">{sol.cost_label}</span>
                </div>
                <h2 className="text-base font-bold text-slate-900">{sol.title}</h2>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{sol.what_it_does}</p>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
                <div className="flex flex-wrap gap-1.5">
                  <span className="font-semibold text-slate-700">Addresses:</span>
                  {sol.pollutants.map((p) => (
                    <span
                      key={p}
                      className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {p}
                    </span>
                  ))}
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Room Suitability:</span>{" "}
                  <span className="text-slate-600">{sol.room_suitability}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Maintenance:</span>{" "}
                  <span className="text-slate-600">{sol.maintenance}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
