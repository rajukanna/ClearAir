import { Badge, Card } from "@/components/ui/primitives";
import { AirQualityData } from "@/types";
import { getCpcbVisualMeta } from "@/utils/formatIndia";

interface AqiOverviewCardProps {
  airQuality: AirQualityData;
  cpcbIndexLabel: string;
}

/** Primary city CPCB AQI summary card with raw pollutant table and unavailable-sensor notice. */
export function AqiOverviewCard({ airQuality, cpcbIndexLabel }: AqiOverviewCardProps) {
  const meta = getCpcbVisualMeta(airQuality.color_token);
  const pollutantItems = [
    { label: "PM2.5", data: airQuality.pollutants.pm25 },
    { label: "PM10", data: airQuality.pollutants.pm10 },
    { label: "NO2", data: airQuality.pollutants.no2 },
    { label: "SO2", data: airQuality.pollutants.so2 },
    { label: "CO", data: airQuality.pollutants.co },
    { label: "O3", data: airQuality.pollutants.o3 },
    { label: "NH3", data: airQuality.pollutants.nh3 },
  ];

  return (
    <Card className="lg:col-span-5 p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {airQuality.city}, {airQuality.state}
            </h1>
            <p className="text-xs text-slate-500">Station: {airQuality.station_name}</p>
          </div>
          <Badge className={meta.badgeClass}>
            <span>{meta.symbol}</span>
            <span>
              {airQuality.category} ({airQuality.status})
            </span>
          </Badge>
        </div>

        <div className="my-4 flex items-baseline gap-4 rounded-2xl bg-slate-50 p-4 border border-slate-100">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {cpcbIndexLabel}
            </div>
            <div className="text-5xl font-extrabold tracking-tight text-slate-900 tabular-nums">
              {airQuality.aqi ?? "N/A"}
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{airQuality.advisory}</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Pollutant</span>
            <span>Concentration</span>
          </div>
          {pollutantItems.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-sm even:bg-slate-50"
            >
              <span className="font-medium text-slate-700">{item.label}</span>
              <span className="font-semibold tabular-nums text-slate-900">
                {item.data.value !== null ? (
                  `${item.data.value} ${item.data.unit}`
                ) : (
                  <span className="text-xs font-normal text-slate-500">Unavailable</span>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>

      {airQuality.unavailable_pollutants.length > 0 && (
        <p className="mt-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2">
          Unavailable sensors from current provider: {airQuality.unavailable_pollutants.join(", ")}.
        </p>
      )}
    </Card>
  );
}
