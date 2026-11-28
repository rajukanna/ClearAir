import { MapPin } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { CityPreviewItem } from "@/types";
import { getCpcbVisualMeta } from "@/utils/formatIndia";

interface LandingCityPreviewCardProps {
  previews: CityPreviewItem[];
  loading: boolean;
  onSelectCity: (cityId: string) => void;
}

/** Dark contrast hero bento card previewing CPCB AQI readings for major Indian cities. */
export function LandingCityPreviewCard({ previews, loading, onSelectCity }: LandingCityPreviewCardProps) {
  return (
    <Card className="p-5 bg-[#1B2220] text-white border-0 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold">Indian Cities AQI Preview</h2>
          <p className="text-xs text-slate-300">Official CPCB National AQI Scale (IST)</p>
        </div>
        <span className="rounded-full bg-[#BBE85D] px-2.5 py-1 text-[11px] font-bold text-slate-950">
          {previews[0]?.data_mode ?? "CPCB"}
        </span>
      </div>
      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-12 rounded-2xl bg-white/10 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {previews.map((c) => {
            const meta = getCpcbVisualMeta(c.color_token);
            return (
              <button
                key={c.city_id}
                type="button"
                onClick={() => onSelectCity(c.city_id)}
                className="rounded-2xl bg-white/10 p-3 text-left hover:bg-white/15 transition-colors border border-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#BBE85D]" /> {c.city}
                  </span>
                  <span className="text-base font-bold tabular-nums">{c.aqi ?? "N/A"}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">
                    {meta.symbol} {c.category}
                  </span>
                  <span className="text-slate-300">PM2.5: {c.pm25 ?? "N/A"}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}
