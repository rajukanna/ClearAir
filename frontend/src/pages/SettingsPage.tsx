import React, { useEffect, useState } from "react";
import { Bell, Download, MapPin, Shield, Trash2, UserCheck } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { api } from "@/services/api";
import { AlertSettings, UserPreferences } from "@/types";
import { requestBrowserNotificationPermission } from "@/utils/notifications";

export function SettingsPage() {
  const { user, login, register, logout, updatePreferences } = useAuth();
  const { language, setLanguage, languages, t } = useLanguage();
  const { cities, selectedCityId, savedLocations, refreshSavedLocations } = useLocationContext();

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [consentDpdp, setConsentDpdp] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [alerts, setAlerts] = useState<AlertSettings | null>(null);

  const [newLocLabel, setNewLocLabel] = useState("");
  const [newLocCity, setNewLocCity] = useState(selectedCityId);
  const [newLocPin, setNewLocPin] = useState("");
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setPrefs(user.preferences);
      api.getAlertSettings().then(setAlerts).catch(() => setAlerts(null));
    } else {
      setPrefs(null);
      setAlerts(null);
    }
  }, [user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setStatusMsg(null);
    try {
      if (authMode === "login") {
        await login(email, password);
        setStatusMsg("Signed in successfully.");
      } else {
        await register({
          email,
          full_name: fullName,
          password,
          consent_dpdp: consentDpdp,
          preferred_city_id: selectedCityId,
          preferred_language: language,
        });
        setStatusMsg("Account created with DPDP Act 2023 consent.");
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed.");
    }
  };

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prefs) return;
    await updatePreferences(prefs);
    setLanguage(prefs.preferred_language);
    setStatusMsg("Personalization preferences saved.");
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      await api.addSavedLocation({ city_id: newLocCity, label: newLocLabel, pincode: newLocPin });
      setNewLocLabel("");
      setNewLocPin("");
      await refreshSavedLocations();
      setStatusMsg("Family/travel location saved.");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Failed to save location.");
    }
  };

  const handleSaveAlerts = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alerts) return;
    if (alerts.browser_notifications_enabled) {
      await requestBrowserNotificationPermission();
    }
    const updated = await api.updateAlertSettings(alerts);
    setAlerts(updated);
    setStatusMsg("Pollution alert settings updated.");
  };

  const handleExportDpdp = async () => {
    const data = await api.exportPrivacyData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clearair-dpdp-personal-data.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmDeleteAccount = async () => {
    await api.deleteAccount();
    setConfirmDeleteOpen(false);
    logout();
    setStatusMsg("Account and personal data permanently erased.");
  };

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <h1 className="text-xl font-bold text-slate-900">{t.settingsTitle}</h1>
        <p className="text-xs text-slate-600 mt-1">
          Manage your profile, AI personalization, family locations, pollution alerts, and Digital Personal Data Protection (DPDP) Act, 2023 rights.
        </p>
      </Card>

      {statusMsg && (
        <div role="status" className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-900">
          {statusMsg}
        </div>
      )}
      {authError && (
        <div role="alert" className="rounded-2xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-900">
          {authError}
        </div>
      )}

      {!user ? (
        <Card className="p-6 max-w-lg">
          <div className="flex gap-2 mb-4">
            <Button variant={authMode === "login" ? "primary" : "outline"} onClick={() => setAuthMode("login")}>
              Sign In
            </Button>
            <Button variant={authMode === "register" ? "primary" : "outline"} onClick={() => setAuthMode("register")}>
              Create Account
            </Button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3 text-sm">
            {authMode === "register" && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700 mb-1">
                Password (min 8 characters)
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            {authMode === "register" && (
              <label className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 border border-slate-200">
                <input
                  type="checkbox"
                  checked={consentDpdp}
                  onChange={(e) => setConsentDpdp(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I consent to ClearAir AI India storing my minimal environmental preferences in compliance with the{" "}
                  <strong>Digital Personal Data Protection Act, 2023</strong>. I can export or delete my data anytime.
                </span>
              </label>
            )}

            <Button type="submit" className="w-full">
              {authMode === "login" ? "Sign In" : "Register Account"}
            </Button>
          </form>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {prefs && (
            <Card className="p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-forest" /> Household &amp; AI Personalization
              </h2>
              <form onSubmit={handleSavePrefs} className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="pref-city" className="block text-xs font-semibold text-slate-700 mb-1">Home City</label>
                    <select
                      id="pref-city"
                      value={prefs.city_id}
                      onChange={(e) => setPrefs({ ...prefs, city_id: e.target.value })}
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
                    <label htmlFor="pref-lang" className="block text-xs font-semibold text-slate-700 mb-1">Language</label>
                    <select
                      id="pref-lang"
                      value={prefs.preferred_language}
                      onChange={(e) =>
                        setPrefs({ ...prefs, preferred_language: e.target.value as UserPreferences["preferred_language"] })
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
                    <label htmlFor="pref-locality" className="block text-xs font-semibold text-slate-700 mb-1">Locality</label>
                    <input
                      id="pref-locality"
                      type="text"
                      value={prefs.locality}
                      onChange={(e) => setPrefs({ ...prefs, locality: e.target.value })}
                      placeholder="e.g., Indiranagar / Madhapur"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label htmlFor="pref-budget" className="block text-xs font-semibold text-slate-700 mb-1">Monthly Budget (₹)</label>
                    <input
                      id="pref-budget"
                      type="number"
                      min={0}
                      value={prefs.monthly_budget_inr}
                      onChange={(e) => setPrefs({ ...prefs, monthly_budget_inr: Number(e.target.value) || 0 })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
                    />
                  </div>
                </div>

                <Button type="submit">Save Preferences</Button>
              </form>
            </Card>
          )}

          <Card className="p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-forest" /> Saved Family &amp; Travel Locations
            </h2>
            <form onSubmit={handleAddLocation} className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
              <input
                aria-label="Location label"
                type="text"
                required
                placeholder="Label (e.g. Parents)"
                value={newLocLabel}
                onChange={(e) => setNewLocLabel(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2"
              />
              <select
                aria-label="Saved location city"
                value={newLocCity}
                onChange={(e) => setNewLocCity(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2"
              >
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.city}
                  </option>
                ))}
              </select>
              <input
                aria-label="6-digit Indian PIN code"
                type="text"
                maxLength={6}
                placeholder="PIN (6 digits)"
                value={newLocPin}
                onChange={(e) => setNewLocPin(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2"
              />
              <Button type="submit" size="sm" className="sm:col-span-3">
                Add Location
              </Button>
            </form>

            <div className="divide-y divide-slate-100 text-sm">
              {savedLocations.map((loc) => (
                <div key={loc.id} className="flex items-center justify-between py-2">
                  <span>
                    <strong>{loc.label}</strong>: {loc.city_name}, {loc.state}{" "}
                    {loc.pincode ? `(PIN ${loc.pincode})` : ""}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove saved location"
                    onClick={() => api.deleteSavedLocation(loc.id).then(() => refreshSavedLocations())}
                    className="text-slate-500 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </Card>

          {alerts && (
            <Card className="p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bell className="h-4 w-4 text-forest" /> Custom Pollution Alerts
              </h2>
              <form onSubmit={handleSaveAlerts} className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="alert-aqi" className="block text-xs font-semibold text-slate-700 mb-1">AQI Threshold</label>
                    <input
                      id="alert-aqi"
                      type="number"
                      min={50}
                      max={500}
                      value={alerts.aqi_threshold}
                      onChange={(e) => setAlerts({ ...alerts, aqi_threshold: Number(e.target.value) || 201 })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label htmlFor="alert-pm25" className="block text-xs font-semibold text-slate-700 mb-1">PM2.5 Threshold (µg/m³)</label>
                    <input
                      id="alert-pm25"
                      type="number"
                      min={10}
                      max={500}
                      value={alerts.pm25_threshold}
                      onChange={(e) => setAlerts({ ...alerts, pm25_threshold: Number(e.target.value) || 90 })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={alerts.browser_notifications_enabled}
                    onChange={(e) => setAlerts({ ...alerts, browser_notifications_enabled: e.target.checked })}
                  />
                  Enable browser notifications (only with explicit browser permission)
                </label>
                <Button type="submit" size="sm">
                  Save Alert Rules
                </Button>
              </form>
            </Card>
          )}

          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Shield className="h-4 w-4 text-forest" /> DPDP Act 2023 Privacy Controls
            </h2>
            <p className="text-xs text-slate-600">
              ClearAir AI India stores only minimal user-supplied data. You may export a JSON copy or permanently erase your account at any time.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" onClick={() => void handleExportDpdp()}>
                <Download className="h-4 w-4" /> Export My Data (JSON)
              </Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDeleteOpen(true)}>
                <Trash2 className="h-4 w-4" /> Erase Account &amp; Data
              </Button>
            </div>
            {confirmDeleteOpen && (
              <div role="alertdialog" aria-label="Confirm Account Erasure" className="rounded-2xl border border-red-300 bg-red-50 p-3 text-xs space-y-2">
                <p className="font-semibold text-red-950">
                  Permanently delete your account, saved locations, and logged sustainability actions?
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="danger" onClick={() => void handleConfirmDeleteAccount()}>
                    Confirm Permanent Erasure
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setConfirmDeleteOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
