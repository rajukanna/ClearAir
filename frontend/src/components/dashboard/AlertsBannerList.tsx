import { BellRing, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { PollutionAlert } from "@/types";

interface AlertsBannerListProps {
  alerts: PollutionAlert[];
  notifStatus: string | null;
  onEnableBrowserAlerts: () => void;
}

/** Accessible alert banner stack for Poor/Very Poor/Severe AQI and PM2.5 warnings. */
export function AlertsBannerList({
  alerts,
  notifStatus,
  onEnableBrowserAlerts,
}: AlertsBannerListProps) {
  if (alerts.length === 0) return null;
  return (
    <section aria-label="Pollution Alerts" className="space-y-2">
      {alerts.slice(0, 2).map((al, i) => (
        <div
          key={i}
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-950"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-5 w-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-sm font-bold">{al.title}</div>
              <div className="text-xs text-red-900">{al.message}</div>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={onEnableBrowserAlerts}>
            <BellRing className="h-3.5 w-3.5" /> Browser Alerts
          </Button>
        </div>
      ))}
      {notifStatus && <p className="text-xs text-slate-600 px-1">{notifStatus}</p>}
    </section>
  );
}
