import { ArrowRight, Bot, CloudSun, Droplets, Thermometer, Wind } from "lucide-react";
import { Button, Card, Skeleton } from "@/components/ui/primitives";
import { AssistantResponse, WeatherData } from "@/types";

interface WeatherAndInsightGridProps {
  weather: WeatherData;
  insight: AssistantResponse | null;
  onAskAi: () => void;
  onOpenIndoor: () => void;
}

/** Side-by-side IST weather conditions card and Gemini daily environmental insight card. */
export function WeatherAndInsightGrid({
  weather,
  insight,
  onAskAi,
  onOpenIndoor,
}: WeatherAndInsightGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <CloudSun className="h-4 w-4 text-skyaccent" /> Local Weather (IST)
          </h2>
          <span className="text-[11px] text-slate-500">{weather.is_demo ? "DEMO" : "LIVE"}</span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-slate-50 p-2.5">
            <Thermometer className="mx-auto h-4 w-4 text-amber-600 mb-1" />
            <div className="text-base font-bold tabular-nums">{weather.temp_c}°C</div>
            <div className="text-[11px] text-slate-500">Temp</div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-2.5">
            <Droplets className="mx-auto h-4 w-4 text-skyaccent mb-1" />
            <div className="text-base font-bold tabular-nums">{weather.humidity}%</div>
            <div className="text-[11px] text-slate-500">Humidity</div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-2.5">
            <Wind className="mx-auto h-4 w-4 text-forest mb-1" />
            <div className="text-base font-bold tabular-nums">{weather.wind_kph}</div>
            <div className="text-[11px] text-slate-500">km/h {weather.wind_dir}</div>
          </div>
        </div>
        <div className="mt-2.5 text-xs text-slate-600">
          Condition: <strong>{weather.condition}</strong> • Source: {weather.source}
        </div>
      </Card>

      <Card className="p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Bot className="h-4 w-4 text-forest" /> Gemini Daily Insight
            </h2>
            {insight && (
              <span className="text-[10px] rounded-full bg-mint-soft px-2 py-0.5 font-semibold text-forest">
                {insight.is_fallback ? "Offline Guide" : insight.model_used}
              </span>
            )}
          </div>
          {insight ? (
            <p className="text-xs text-slate-700 leading-relaxed line-clamp-4">
              {insight.summary} {insight.outdoor_advice}
            </p>
          ) : (
            <Skeleton className="h-16 w-full" />
          )}
        </div>
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={onAskAi}>
            Ask AI <ArrowRight className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="outline" onClick={onOpenIndoor}>
            Indoor Solutions (₹)
          </Button>
        </div>
      </Card>
    </div>
  );
}
