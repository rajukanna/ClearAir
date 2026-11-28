import { Card } from "@/components/ui/primitives";
import { AssistantResponse } from "@/types";

interface AssistantResponseCardProps {
  question: string;
  response: AssistantResponse;
  outdoorLabel: string;
}

/** Structured Gemini environmental recommendation card with AQI context badge and caution notice. */
export function AssistantResponseCard({
  question,
  response,
  outdoorLabel,
}: AssistantResponseCardProps) {
  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="font-bold text-slate-900 text-sm">&ldquo;{question}&rdquo;</div>
        <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest">
          CPCB AQI {response.aqi_context_used.aqi ?? "N/A"} ({response.aqi_context_used.data_mode}) •{" "}
          {response.is_fallback ? "Offline Fallback" : response.model_used}
        </span>
      </div>

      <p className="text-sm text-slate-800 leading-relaxed">{response.summary}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
          <div className="text-xs font-bold uppercase text-forest mb-1">{outdoorLabel}</div>
          <p className="text-xs text-slate-700 leading-relaxed">{response.outdoor_advice}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
          <div className="text-xs font-bold uppercase text-skyaccent mb-1">Commute &amp; Exposure Tip</div>
          <p className="text-xs text-slate-700 leading-relaxed">{response.commute_tip}</p>
        </div>
      </div>

      <div>
        <div className="text-xs font-bold uppercase text-slate-600 mb-2">Recommended Household Actions</div>
        <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
          {response.indoor_actions.map((act, i) => (
            <li key={i}>{act}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950 border border-amber-200/70">
        {response.health_caution}
      </div>
    </Card>
  );
}
