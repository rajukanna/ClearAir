import React, { useEffect, useState } from "react";
import { Info } from "lucide-react";
import {
  ImpactActionForm,
  ImpactSummaryCards,
  ImpactTrendAndBadges,
  RecentActionsList,
} from "@/components/impact";
import { Skeleton } from "@/components/ui/primitives";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { api } from "@/services/api";
import { ImpactSummary } from "@/types";
import { getErrorMessage } from "@/utils/errors";

/** Sustainability impact tracker page displaying CO2 avoidance trends, logging form, and badges. */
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
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load impact summary."));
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
    setError(null);
    try {
      await api.deleteImpactAction(id);
      await loadSummary();
    } catch (err) {
      setError(getErrorMessage(err, "Could not remove logged action."));
    }
  };

  if (loading && !summary) {
    return <Skeleton className="h-96 w-full" />;
  }

  if (!summary) return null;

  return (
    <div className="space-y-5">
      <ImpactSummaryCards summary={summary} />

      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
        <p>{summary.scientific_disclaimer}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <ImpactActionForm
          title={t.impactTrackerTitle}
          isAuthenticated={Boolean(user)}
          factors={summary.factors}
          actionType={actionType}
          quantity={quantity}
          description={description}
          submitting={submitting}
          error={error}
          onChangeActionType={setActionType}
          onChangeQuantity={setQuantity}
          onChangeDescription={setDescription}
          onSubmit={handleLogAction}
        />

        <ImpactTrendAndBadges weeklySeries={summary.weekly_series} achievements={summary.achievements} />
      </div>

      <RecentActionsList actions={summary.recent_actions} onDelete={(id) => void handleDelete(id)} />
    </div>
  );
}
