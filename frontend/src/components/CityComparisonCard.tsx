import { MapPin } from "lucide-react";
import { NearbyCityAqi } from "@/types";
import { getCpcbVisualMeta } from "@/utils/formatIndia";

interface Props {
  city: NearbyCityAqi;
  onSelect: (cityId: string) => void;
}

/** Crisp bento location card with pill progress gauges inspired by the UI reference. */
export function CityComparisonCard({ city, onSelect }: Props) {
  const meta = getCpcbVisualMeta(city.color_token);
  const aqiPct = city.aqi !== null ? Math.min(100, Math.max(8, (city.aqi / 500) * 100)) : 0;
  const pm25Pct = city.pm25 !== null ? Math.min(100, Math.max(8, (city.pm25 / 250) * 100)) : 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(city.city_id)}
      className="w-full text-left rounded-3xl border border-slate-200 bg-white p-4 shadow-sm hover:border-forest/50 hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B2220] text-[#BBE85D]">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="font-bold text-slate-900 text-sm">{city.city}</div>
            <div className="text-xs text-slate-500">
              {city.state} • ~{city.distance_km} km away
            </div>
          </div>
        </div>
        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
          {meta.symbol} {city.category}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-[11px] text-slate-500">CPCB AQI</div>
          <div className="text-sm font-bold text-slate-900 mb-1 tabular-nums">
            {city.aqi ?? "N/A"}
          </div>
          <div
            role="progressbar"
            aria-label={`${city.city} CPCB AQI`}
            aria-valuenow={city.aqi ?? 0}
            aria-valuemin={0}
            aria-valuemax={500}
            className="h-3.5 w-full rounded-full border border-slate-200 bg-slate-50 p-0.5"
          >
            <div
              className={`h-full rounded-full ${meta.barClass}`}
              style={{ width: `${aqiPct}%` }}
            />
          </div>
        </div>

        <div>
          <div className="text-[11px] text-slate-500">PM2.5 (µg/m³)</div>
          <div className="text-sm font-bold text-slate-900 mb-1 tabular-nums">
            {city.pm25 !== null ? city.pm25 : "N/A"}
          </div>
          <div
            role="progressbar"
            aria-label={`${city.city} PM2.5`}
            aria-valuenow={city.pm25 ?? 0}
            aria-valuemin={0}
            aria-valuemax={250}
            className="h-3.5 w-full rounded-full border border-slate-200 bg-slate-50 p-0.5"
          >
            <div
              className="h-full rounded-full bg-skyaccent"
              style={{ width: `${pm25Pct}%` }}
            />
          </div>
        </div>
      </div>
    </button>
  );
}
