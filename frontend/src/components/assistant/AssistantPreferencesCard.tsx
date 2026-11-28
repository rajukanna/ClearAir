import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { formatInr } from "@/utils/formatIndia";

interface AssistantPreferencesCardProps {
  title: string;
  languageNative: string;
  priority: "affordability" | "convenience" | "impact";
  householdSize: number;
  budgetInr: number;
  commuteMethod: string;
  onChangePriority: (v: "affordability" | "convenience" | "impact") => void;
  onChangeHouseholdSize: (v: number) => void;
  onChangeBudgetInr: (v: number) => void;
  onChangeCommuteMethod: (v: string) => void;
}

/** Personalization inputs passed alongside Gemini environmental queries. */
export function AssistantPreferencesCard({
  title,
  languageNative,
  priority,
  householdSize,
  budgetInr,
  commuteMethod,
  onChangePriority,
  onChangeHouseholdSize,
  onChangeBudgetInr,
  onChangeCommuteMethod,
}: AssistantPreferencesCardProps) {
  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-soft text-forest">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-900">{title}</h1>
          <p className="text-xs text-slate-500">Responding in {languageNative}</p>
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <label htmlFor="ai-priority" className="block text-xs font-semibold text-slate-700 mb-1">
            Recommendation Priority
          </label>
          <select
            id="ai-priority"
            value={priority}
            onChange={(e) => onChangePriority(e.target.value as "affordability" | "convenience" | "impact")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="affordability">Affordability First (₹ Budget Friendly)</option>
            <option value="convenience">Daily Convenience</option>
            <option value="impact">Maximum Pollution &amp; Emission Impact</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="ai-household" className="block text-xs font-semibold text-slate-700 mb-1">
              Household Size
            </label>
            <input
              id="ai-household"
              type="number"
              min={1}
              max={20}
              value={householdSize}
              onChange={(e) => onChangeHouseholdSize(Number(e.target.value) || 1)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ai-budget" className="block text-xs font-semibold text-slate-700 mb-1">
              Monthly Budget ({formatInr(budgetInr)})
            </label>
            <input
              id="ai-budget"
              type="number"
              min={0}
              step={500}
              value={budgetInr}
              onChange={(e) => onChangeBudgetInr(Number(e.target.value) || 0)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ai-commute" className="block text-xs font-semibold text-slate-700 mb-1">
            Primary Commute
          </label>
          <select
            id="ai-commute"
            value={commuteMethod}
            onChange={(e) => onChangeCommuteMethod(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            <option value="metro">Metro / Local Train</option>
            <option value="bus">Public / Electric Bus</option>
            <option value="two_wheeler">Two-Wheeler</option>
            <option value="car">Car / Carpool</option>
            <option value="wfh">Work From Home</option>
          </select>
        </div>
      </div>
    </Card>
  );
}
