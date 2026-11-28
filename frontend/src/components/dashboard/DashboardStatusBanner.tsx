import { Info, RefreshCw } from "lucide-react";
import { AirQualityData } from "@/types";

interface DashboardStatusBannerProps {
  airQuality: AirQualityData;
  demoText: string;
  liveText: string;
  onRefresh: () => void;
}

/** Displays LIVE vs DEMO data provenance, IST update time, freshness, and manual refresh. */
export function DashboardStatusBanner({
  airQuality,
  demoText,
  liveText,
  onRefresh,
}: DashboardStatusBannerProps) {
  return (
    <div
      role="status"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs font-medium ${
        airQuality.is_demo
          ? "border-amber-300 bg-amber-50 text-amber-950"
          : "border-emerald-300 bg-emerald-50 text-emerald-950"
      }`}
    >
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          <strong>[{airQuality.data_mode}]</strong>{" "}
          {airQuality.is_demo ? demoText : liveText} • Source: {airQuality.source} • Freshness:{" "}
          <span className="uppercase font-semibold">{airQuality.freshness}</span> ({airQuality.updated_display_ist})
        </span>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 font-semibold hover:bg-white"
      >
        <RefreshCw className="h-3 w-3" /> Refresh
      </button>
    </div>
  );
}
