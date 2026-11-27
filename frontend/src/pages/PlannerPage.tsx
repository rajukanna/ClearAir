import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { Card, Skeleton } from "@/components/ui/primitives";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { api } from "@/services/api";
import { DailyRoutineResponse, RoutineItem } from "@/types";

const LIFESTYLE_OPTIONS = [
  { id: "office", label: "Office Employee" },
  { id: "school", label: "School-Going Child" },
  { id: "college", label: "College Student" },
  { id: "wfh", label: "Work-From-Home" },
  { id: "senior", label: "Senior Citizen" },
  { id: "homemaker", label: "Homemaker" },
  { id: "outdoor_worker", label: "Outdoor Worker" },
];

const PERIOD_ICONS = {
  Morning: Sunrise,
  Afternoon: Sun,
  Evening: Sunset,
  Night: Moon,
};

export function PlannerPage() {
  const { selectedCityId } = useLocationContext();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [lifestyle, setLifestyle] = useState<string>(user?.preferences?.lifestyle_role ?? "office");
  const [routine, setRoutine] = useState<DailyRoutineResponse | null>(null);
  const [localDone, setLocalDone] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getDailyRoutine(selectedCityId, lifestyle)
      .then((res) => {
        setRoutine(res);
        const map: Record<string, boolean> = {};
        res.items.forEach((it) => {
          map[it.item_key] = it.completed;
        });
        setLocalDone(map);
      })
      .finally(() => setLoading(false));
  }, [selectedCityId, lifestyle]);

  const toggleItem = async (item: RoutineItem) => {
    const nextVal = !localDone[item.item_key];
    setLocalDone((prev) => ({ ...prev, [item.item_key]: nextVal }));
    if (user && routine) {
      try {
        await api.toggleRoutineItem({
          item_key: item.item_key,
          period: item.period,
          completed: nextVal,
          date_ist: routine.date_ist,
        });
      } catch {
        // Keep optimistic UI state
      }
    }
  };

  if (loading || !routine) {
    return <Skeleton className="h-80 w-full" />;
  }

  const completedCount = routine.items.filter((i) => localDone[i.item_key]).length;
  const pct = Math.round((completedCount / routine.items.length) * 100);
  const periods: Array<"Morning" | "Afternoon" | "Evening" | "Night"> = [
    "Morning",
    "Afternoon",
    "Evening",
    "Night",
  ];

  return (
    <div className="space-y-5">
      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t.dailyPlannerTitle}</h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Tailored for <strong>{routine.city_name}</strong> • CPCB AQI: <strong>{routine.aqi ?? "N/A"}</strong> (
            {routine.category}) • Date: {routine.date_ist} (IST)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="lifestyle-role" className="sr-only">
              Select Indian Daily Lifestyle
            </label>
            <select
              id="lifestyle-role"
              value={lifestyle}
              onChange={(e) => setLifestyle(e.target.value)}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium"
            >
              {LIFESTYLE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="rounded-2xl bg-[#C5EE63] px-4 py-2 text-xs font-bold text-slate-950">
            Progress: {completedCount}/{routine.items.length} ({pct}%)
          </div>
        </div>
      </Card>

      {!user && (
        <div className="rounded-2xl border border-skyaccent/30 bg-skyaccent-soft px-4 py-2.5 text-xs text-slate-800">
          Tip: Sign in on the Settings page to persist your daily routine progress across sessions.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {periods.map((period) => {
          const Icon = PERIOD_ICONS[period];
          const items = routine.items.filter((it) => it.period === period);
          return (
            <Card key={period} className="p-5 space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-soft text-forest">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="font-bold text-slate-900">{period}</h2>
              </div>

              <div className="space-y-2.5">
                {items.map((item) => {
                  const isDone = Boolean(localDone[item.item_key]);
                  return (
                    <button
                      key={item.item_key}
                      type="button"
                      onClick={() => void toggleItem(item)}
                      className={`w-full text-left rounded-2xl border p-3.5 transition-colors ${
                        isDone
                          ? "border-emerald-300 bg-emerald-50/70"
                          : "border-slate-200 bg-slate-50 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {isDone ? (
                          <CheckCircle2 className="h-5 w-5 text-forest shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span
                              className={`text-sm font-semibold ${
                                isDone ? "line-through text-slate-500" : "text-slate-900"
                              }`}
                            >
                              {item.title}
                            </span>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 border border-slate-200">
                              {item.affordability}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
