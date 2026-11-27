import { AirQualityData } from "@/types";
import { getCpcbVisualMeta } from "@/utils/formatIndia";

interface Props {
  airQuality: AirQualityData;
}

/** Signature Mint-Lime CPCB Sub-Index visualization card inspired by modern environmental telemetry UI. */
export function CpcbBlockChartCard({ airQuality }: Props) {
  const keys = [
    { key: "pm25", label: "PM2.5" },
    { key: "pm10", label: "PM10" },
    { key: "no2", label: "NO2" },
    { key: "so2", label: "SO2" },
    { key: "co", label: "CO" },
    { key: "o3", label: "O3" },
  ] as const;

  const meta = getCpcbVisualMeta(airQuality.color_token);

  return (
    <section
      aria-label="CPCB Pollutant Sub-Index Breakdown"
      className="rounded-3xl border border-[#A3D443] bg-[#C5EE63] p-5 text-slate-900 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-slate-900" aria-hidden="true" />
          <h2 className="text-base font-bold tracking-tight">CPCB Sub-Index Breakdown</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-slate-900/20 bg-white/70 px-3 py-1 text-xs font-semibold">
            {airQuality.city}, {airQuality.state}
          </span>
          <span className="rounded-full border border-slate-900/20 bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
            {meta.symbol} {airQuality.category} ({airQuality.aqi ?? "N/A"})
          </span>
        </div>
      </div>

      {/* Stacked rounded block bars */}
      <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-52 pt-4 pb-2 px-1">
        {keys.map(({ key, label }) => {
          const reading = airQuality.pollutants[key];
          const sub = reading?.sub_index ?? null;
          // Map 0..500 CPCB sub-index to 1..5 blocks
          const filledBlocks = sub === null ? 0 : Math.max(1, Math.min(5, Math.ceil(sub / 100)));

          return (
            <div
              key={key}
              aria-label={`${label} CPCB sub-index ${sub !== null ? sub : "unavailable"}`}
              className="flex flex-col items-center justify-end h-full gap-1.5"
            >
              {/* Top dark value pill */}
              <div className="rounded-xl bg-[#1E2422] px-2.5 py-1 text-xs font-bold text-white tabular-nums shadow-sm">
                {sub !== null ? sub : "N/A"}
              </div>
              {/* Stacked rounded blocks */}
              <div className="flex flex-col-reverse gap-1 w-full max-w-[46px]">
                {[1, 2, 3, 4, 5].map((blockIdx) => {
                  const active = blockIdx <= filledBlocks;
                  return (
                    <div
                      key={blockIdx}
                      className={
                        active
                          ? "h-6 rounded-xl bg-slate-900/80 transition-all"
                          : "h-6 rounded-xl bg-slate-900/10"
                      }
                      style={
                        active
                          ? { opacity: 0.45 + blockIdx * 0.11 }
                          : undefined
                      }
                      aria-hidden="true"
                    />
                  );
                })}
              </div>
              <span className="text-[11px] font-semibold text-slate-900 mt-1">{label}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-900/85 border-t border-slate-900/10 pt-2.5">
        <span>
          Scale: <strong>{airQuality.aqi_scale}</strong>
        </span>
        <span>
          Prominent: <strong>{airQuality.prominent_pollutant ?? "N/A"}</strong>
        </span>
      </div>
    </section>
  );
}
