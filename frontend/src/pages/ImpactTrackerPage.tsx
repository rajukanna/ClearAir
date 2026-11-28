import React, { useEffect, useState } from "react";
import { Award, Info, PlusCircle, Trash2, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button, Card, Skeleton } from "@/components/ui/primitives";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { api } from "@/services/api";
import { ImpactSummary } from "@/types";
import { getErrorMessage } from "@/utils/errors";
import { formatIndianNumber } from "@/utils/formatIndia";

export function ImpactTrackerPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [summary, setSummary] = useState<ImpactSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionType, setActionType] = useState("metro_commute");
  const [quantity, setQuantity] = useState(10);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const data = await api.getImpactSummary();
      setSummary(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSummary();
  }, [user]);

  const handleLogAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.logImpactAction({ action_type: actionType, quantity, description });
      setDescription("");
      await loadSummary();
    } catch (err) {
      setError(getErrorMessage(err, "Could not log action. Please sign in first."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.deleteImpactAction(id);
    await loadSummary();
  };

  if (loading && !summary) {
    return <Skeleton className="h-96 w-full" />;
  }

  if (!summary) return null;

  const selectedFactor = summary.factors[actionType];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5 bg-[#C5EE63] border-[#A3D443]">
          <div className="text-xs font-bold uppercase text-slate-900">Total CO2 Avoided</div>
          <div className="text-3xl font-extrabold text-slate-950 mt-1 tabular-nums">
            {formatIndianNumber(summary.total_co2_avoided_kg)} kg
          </div>
          <div className="text-xs text-slate-800 mt-1">{summary.total_actions} logged sustainable actions</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-bold uppercase text-slate-500">This Week (IST)</div>
          <div className="text-3xl font-extrabold text-forest mt-1 tabular-nums">
            {formatIndianNumber(summary.weekly_co2_avoided_kg)} kg
          </div>
          <div className="text-xs text-slate-500 mt-1">Rolling 7-day progress</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-bold uppercase text-slate-500">This Month (IST)</div>
          <div className="text-3xl font-extrabold text-skyaccent mt-1 tabular-nums">
            {formatIndianNumber(summary.monthly_co2_avoided_kg)} kg
          </div>
          <div className="text-xs text-slate-500 mt-1">Current calendar month</div>
        </Card>
      </div>

      {/* Scientific Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
        <p>{summary.scientific_disclaimer}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Log Action Form */}
        <Card className="lg:col-span-5 p-5 space-y-4">
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-forest" /> {t.impactTrackerTitle}
          </h1>

          {!user && (
            <div className="rounded-2xl bg-skyaccent-soft border border-skyaccent/30 p-3 text-xs text-slate-800">
              Sign in on the <strong>Settings</strong> page to record your sustainable actions and earn achievements.
            </div>
          )}

          <form onSubmit={handleLogAction} className="space-y-3 text-sm">
            <div>
              <label htmlFor="impact-action-type" className="block text-xs font-semibold text-slate-700 mb-1">
                Sustainable Action
              </label>
              <select
                id="impact-action-type"
                value={actionType}
                onChange={(e) => setActionType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                {Object.entries(summary.factors).map(([key, meta]) => (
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
                onChange={(e) => setQuantity(Number(e.target.value) || 1)}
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
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Took Hyderabad Metro to Hitec City"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              />
            </div>

            {selectedFactor && (
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-100">
                <strong>Calculation Assumption:</strong> {selectedFactor.assumption} (
                {selectedFactor.co2_kg_per_unit} kg CO2/{selectedFactor.unit})
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                {error}
              </div>
            )}

            <Button type="submit" disabled={!user || submitting} className="w-full">
              <PlusCircle className="h-4 w-4" />
              {submitting ? "Saving..." : "Log Sustainable Action"}
            </Button>
          </form>
        </Card>

        {/* Weekly Chart & Achievements */}
        <div className="lg:col-span-7 space-y-5">
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900 mb-4">7-Day CO2 Avoided (kg)</h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.weekly_series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date_ist" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="co2_kg" fill="#166534" radius={[8, 8, 0, 0]} name="CO2 Avoided (kg)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Award className="h-4 w-4 text-forest" /> Environmental Achievements
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {summary.achievements.map((b) => (
                <div
                  key={b.id}
                  className={`rounded-2xl border p-3 ${
                    b.unlocked ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50 opacity-75"
                  }`}
                >
                  <div className="text-sm font-bold text-slate-900">
                    {b.unlocked ? "✓ " : ""}
                    {b.title}
                  </div>
                  <div className="text-xs text-slate-600">{b.target}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Actions */}
      {summary.recent_actions.length > 0 && (
        <Card className="p-5">
          <h2 className="text-base font-bold text-slate-900 mb-3">Recent Logged Actions</h2>
          <div className="divide-y divide-slate-100">
            {summary.recent_actions.map((act) => (
              <div key={act.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div>
                  <div className="font-semibold text-slate-900">{act.description}</div>
                  <div className="text-xs text-slate-500">
                    {act.date_ist} • {act.quantity} {act.unit}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-forest tabular-nums">{act.co2_avoided_kg} kg CO2</span>
                  <button
                    type="button"
                    aria-label="Delete logged action"
                    onClick={() => void handleDelete(act.id)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
