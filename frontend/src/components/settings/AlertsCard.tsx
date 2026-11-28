import React from "react";
import { Bell } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { AlertSettings } from "@/types";

interface AlertsCardProps {
  alerts: AlertSettings;
  onChange: (next: AlertSettings) => void;
  onSave: (e: React.FormEvent) => void;
}

/** Custom CPCB AQI and PM2.5 pollution alert thresholds form. */
export function AlertsCard({ alerts, onChange, onSave }: AlertsCardProps) {
  return (
    <Card className="p-5 space-y-3">
      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <Bell className="h-4 w-4 text-forest" /> Custom Pollution Alerts
      </h2>
      <form onSubmit={onSave} className="space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="alert-aqi" className="block text-xs font-semibold text-slate-700 mb-1">
              AQI Threshold
            </label>
            <input
              id="alert-aqi"
              type="number"
              min={50}
              max={500}
              value={alerts.aqi_threshold}
              onChange={(e) => onChange({ ...alerts, aqi_threshold: Number(e.target.value) || 201 })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>
          <div>
            <label htmlFor="alert-pm25" className="block text-xs font-semibold text-slate-700 mb-1">
              PM2.5 Threshold (µg/m³)
            </label>
            <input
              id="alert-pm25"
              type="number"
              min={10}
              max={500}
              value={alerts.pm25_threshold}
              onChange={(e) => onChange({ ...alerts, pm25_threshold: Number(e.target.value) || 90 })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={alerts.browser_notifications_enabled}
            onChange={(e) => onChange({ ...alerts, browser_notifications_enabled: e.target.checked })}
          />
          Enable browser notifications (only with explicit browser permission)
        </label>
        <Button type="submit" size="sm">
          Save Alert Rules
        </Button>
      </form>
    </Card>
  );
}
