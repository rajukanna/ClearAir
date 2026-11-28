import React from "react";
import { PlusCircle, TrendingUp } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { ImpactSummary } from "@/types";

interface ImpactActionFormProps {
  title: string;
  isAuthenticated: boolean;
  factors: ImpactSummary["factors"];
  actionType: string;
  quantity: number;
  description: string;
  submitting: boolean;
  error: string | null;
  onChangeActionType: (value: string) => void;
  onChangeQuantity: (value: number) => void;
  onChangeDescription: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

/** Form card to log sustainable transport and energy-saving habits with emission assumptions. */
export function ImpactActionForm({
  title,
  isAuthenticated,
  factors,
  actionType,
  quantity,
  description,
  submitting,
  error,
  onChangeActionType,
  onChangeQuantity,
  onChangeDescription,
  onSubmit,
}: ImpactActionFormProps) {
  const selectedFactor = factors[actionType];

  return (
    <Card className="lg:col-span-5 p-5 space-y-4">
      <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-forest" /> {title}
      </h1>

      {!isAuthenticated && (
        <div className="rounded-2xl bg-skyaccent-soft border border-skyaccent/30 p-3 text-xs text-slate-800">
          Sign in on the <strong>Settings</strong> page to record your sustainable actions and earn achievements.
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-3 text-sm">
        <div>
          <label htmlFor="impact-action-type" className="block text-xs font-semibold text-slate-700 mb-1">
            Sustainable Action
          </label>
          <select
            id="impact-action-type"
            value={actionType}
            onChange={(e) => onChangeActionType(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          >
            {Object.entries(factors).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="impact-qty" className="block text-xs font-semibold text-slate-700 mb-1">
            Quantity ({selectedFactor?.unit ?? "units"})
          </label>
          <input
            id="impact-qty"
            type="number"
            min={0.5}
            step={0.5}
            value={quantity}
            onChange={(e) => onChangeQuantity(Number(e.target.value) || 1)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="impact-desc" className="block text-xs font-semibold text-slate-700 mb-1">
            Note (optional)
          </label>
          <input
            id="impact-desc"
            type="text"
            value={description}
            onChange={(e) => onChangeDescription(e.target.value)}
            placeholder="e.g., Took Hyderabad Metro to Hitec City"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
          />
        </div>

        {selectedFactor && (
          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-100">
            <strong>Calculation Assumption:</strong> {selectedFactor.assumption} ({selectedFactor.co2_kg_per_unit} kg CO2/
            {selectedFactor.unit})
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
            {error}
          </div>
        )}

        <Button type="submit" disabled={!isAuthenticated || submitting} className="w-full">
          <PlusCircle className="h-4 w-4" />
          {submitting ? "Saving..." : "Log Sustainable Action"}
        </Button>
      </form>
    </Card>
  );
}
