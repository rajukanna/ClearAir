import React, { useEffect, useState } from "react";
import {
  AlertsCard,
  AuthCard,
  DpdpPrivacyCard,
  PreferencesCard,
  SavedLocationsCard,
} from "@/components/settings";
import { getErrorMessage } from "@/utils/errors";
import { Card } from "@/components/ui/primitives";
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
      setAuthError(getErrorMessage(err, "Failed to save location."));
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
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          {statusMsg}
        </div>
      )}
      {authError && (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-900"
        >
          {authError}
        </div>
      )}

      {!user ? (
        <AuthCard
          selectedCityId={selectedCityId}
          language={language}
          onLogin={login}
          onRegister={register}
          onSuccess={(msg) => setStatusMsg(msg)}
          onError={(msg) => setAuthError(msg || null)}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {prefs && (
            <PreferencesCard
              prefs={prefs}
              cities={cities}
              languages={languages}
              onChange={setPrefs}
              onSave={handleSavePrefs}
            />
          )}

          <SavedLocationsCard
            cities={cities}
            savedLocations={savedLocations}
            newLocLabel={newLocLabel}
            newLocCity={newLocCity}
            newLocPin={newLocPin}
            onChangeLabel={setNewLocLabel}
            onChangeCity={setNewLocCity}
            onChangePin={setNewLocPin}
            onAdd={handleAddLocation}
            onDelete={(id) => api.deleteSavedLocation(id).then(() => refreshSavedLocations())}
          />

          {alerts && (
            <AlertsCard alerts={alerts} onChange={setAlerts} onSave={handleSaveAlerts} />
          )}

          <DpdpPrivacyCard
            confirmDeleteOpen={confirmDeleteOpen}
            onExport={() => void handleExportDpdp()}
            onOpenConfirmDelete={() => setConfirmDeleteOpen(true)}
            onCancelDelete={() => setConfirmDeleteOpen(false)}
            onConfirmDelete={() => void handleConfirmDeleteAccount()}
          />
        </div>
      )}
    </div>
  );
}
