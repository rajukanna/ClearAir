import { useEffect, useState } from "react";
import { CloudRain, Flame, Leaf, Sun, TrainFront, Wind } from "lucide-react";
import { Badge, Card, Skeleton } from "@/components/ui/primitives";
import { useLocationContext } from "@/contexts/LocationContext";
import { api } from "@/services/api";
import { SeasonalInfo, TransportOption } from "@/types";

export function SustainableLivingPage() {
  const { selectedCityId } = useLocationContext();
  const [distanceKm, setDistanceKm] = useState(12);
  const [cityName, setCityName] = useState("");
  const [cityAqi, setCityAqi] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [options, setOptions] = useState<TransportOption[]>([]);
  const [seasons, setSeasons] = useState<SeasonalInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getCityTransport(selectedCityId, distanceKm),
      api.getSeasonalAwareness(),
    ])
      .then(([tr, se]) => {
        setCityName(tr.city);
        setCityAqi(tr.aqi);
        setNote(tr.baseline_assumptions.availability_note);
        setOptions(tr.options);
        setSeasons(se.seasons);
      })
      .finally(() => setLoading(false));
  }, [selectedCityId, distanceKm]);

  const seasonIcons: Record<string, typeof Wind> = {
    "winter-smog": Wind,
    "diwali-pollution": Flame,
    "crop-residue": Leaf,
    "summer-dust": Sun,
    monsoon: CloudRain,
  };

  if (loading && options.length === 0) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="space-y-6">
      {/* City-Aware Sustainable Transportation */}
      <section className="space-y-4">
        <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <TrainFront className="h-5 w-5 text-forest" /> Sustainable Transportation — {cityName}
            </h1>
            <p className="text-xs text-slate-600 mt-1">{note}</p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="commute-dist" className="text-xs font-semibold text-slate-700">
              One-way trip (km):
            </label>
            <input
              id="commute-dist"
              type="number"
              min={1}
              max={150}
              value={distanceKm}
              onChange={(e) => setDistanceKm(Math.max(1, Math.min(150, Number(e.target.value) || 1)))}
              className="w-20 rounded-full border border-slate-300 px-3 py-1.5 text-sm font-semibold text-center"
            />
          </div>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {options.map((opt) => (
            <Card key={opt.mode} className="p-4 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <Badge className="bg-mint-soft text-forest border-forest/20 uppercase">{opt.type}</Badge>
                  <span className="text-xs font-bold text-forest tabular-nums">
                    Saves {opt.co2_saved_vs_petrol_car_kg} kg CO2
                  </span>
                </div>
                <h2 className="text-sm font-bold text-slate-900">{opt.mode}</h2>
                <div className="text-[11px] text-slate-500 mb-2">{opt.operator}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{opt.note}</p>
              </div>

              <div className="border-t border-slate-100 pt-2.5 text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Trip footprint ({distanceKm} km):</span>
                  <span className="font-semibold text-slate-800">{opt.estimated_co2_kg} kg CO2</span>
                </div>
                <div className="text-slate-700">
                  <strong>AQI Fit ({cityAqi ?? "N/A"}):</strong> {opt.aqi_suitability}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Indian Seasonal Pollution Awareness */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Indian Seasonal Pollution Awareness</h2>
          <p className="text-xs text-slate-600">
            Understand regional drivers and practical household protection across India&apos;s five pollution seasons.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {seasons.map((s) => {
            const Icon = seasonIcons[s.id] ?? Wind;
            return (
              <Card key={s.id} className="p-5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B2220] text-[#BBE85D]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{s.season}</h3>
                    <div className="text-xs text-slate-500">{s.regions}</div>
                  </div>
                </div>

                <div className="text-xs">
                  <div className="font-semibold text-slate-700 mb-1">Key Drivers:</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                    {s.drivers.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700 border border-slate-100">
                  <strong>Health & Exposure Note:</strong> {s.health_risk}
                </div>

                <div className="text-xs">
                  <div className="font-semibold text-forest mb-1">Practical Actions:</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                    {s.practical_actions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
