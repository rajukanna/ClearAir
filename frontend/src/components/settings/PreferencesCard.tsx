import React from "react";
import { UserCheck } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { LANGUAGE_META } from "@/locales/translations";
import { CityOption, SupportedLanguageCode, UserPreferences } from "@/types";

interface PreferencesCardProps {
  prefs: UserPreferences;
  cities: CityOption[];
  languages: typeof LANGUAGE_META;
  onChange: (next: UserPreferences) => void;
  onSave: (e: React.FormEvent) => void;
}

/** Household location, language, and monthly INR budget personalization card. */
export function PreferencesCard({
  prefs,
  cities,
  languages,
  onChange,
  onSave,
}: PreferencesCardProps) {
  return (
    <Card className="p-5 space-y-4">
      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <UserCheck className="h-4 w-4 text-forest" /> Household &amp; AI Personalization
      </h2>
      <form onSubmit={onSave} className="space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pref-city" className="block text-xs font-semibold text-slate-700 mb-1">
              Home City
            </label>
            <select
              id="pref-city"
              value={prefs.city_id}
              onChange={(e) => onChange({ ...prefs, city_id: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.city}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pref-lang" className="block text-xs font-semibold text-slate-700 mb-1">
              Language
            </label>
            <select
              id="pref-lang"
              value={prefs.preferred_language}
              onChange={(e) =>
                onChange({ ...prefs, preferred_language: e.target.value as SupportedLanguageCode })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
            >
              {Object.entries(languages).map(([code, meta]) => (
                <option key={code} value={code}>
                  {meta.native} ({meta.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pref-locality" className="block text-xs font-semibold text-slate-700 mb-1">
              Locality
            </label>
            <input
              id="pref-locality"
              type="text"
              value={prefs.locality}
              onChange={(e) => onChange({ ...prefs, locality: e.target.value })}
              placeholder="e.g., Indiranagar / Madhapur"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
          <div>
            <label htmlFor="pref-budget" className="block text-xs font-semibold text-slate-700 mb-1">
              Monthly Budget (₹)
            </label>
            <input
              id="pref-budget"
              type="number"
              min={0}
              value={prefs.monthly_budget_inr}
              onChange={(e) => onChange({ ...prefs, monthly_budget_inr: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
            />
          </div>
        </div>

        <Button type="submit">Save Preferences</Button>
      </form>
    </Card>
  );
}
