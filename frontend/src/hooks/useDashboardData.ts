import { useCallback, useEffect, useState } from "react";
import { api } from "@/services/api";
import { getErrorMessage } from "@/utils/errors";
import {
  AirQualityData,
  AssistantResponse,
  DailyRoutineResponse,
  ImpactSummary,
  NearbyCityAqi,
  PollutionAlert,
  UserProfile,
  WeatherData,
} from "@/types";

export function useDashboardData(
  selectedCityId: string,
  language: string,
  user: UserProfile | null
) {
  const [airQuality, setAirQuality] = useState<AirQualityData | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [nearby, setNearby] = useState<NearbyCityAqi[]>([]);
  const [alerts, setAlerts] = useState<PollutionAlert[]>([]);
  const [insight, setInsight] = useState<AssistantResponse | null>(null);
  const [routine, setRoutine] = useState<DailyRoutineResponse | null>(null);
  const [impact, setImpact] = useState<ImpactSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (refresh = false) => {
      setLoading(true);
      setError(null);
      try {
        const [aqiRes, alertRes] = await Promise.all([
          api.getCityAqi(selectedCityId, refresh),
          api.evaluateAlerts(selectedCityId),
        ]);
        setAirQuality(aqiRes.air_quality);
        setWeather(aqiRes.weather);
        setNearby(aqiRes.nearby_cities);
        setAlerts(alertRes.alerts);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load air quality data."));
      } finally {
        setLoading(false);
      }

      api.getDailyInsight(selectedCityId, language).then(setInsight).catch(() => setInsight(null));
      api
        .getDailyRoutine(selectedCityId, user?.preferences?.lifestyle_role ?? "office")
        .then(setRoutine)
        .catch(() => setRoutine(null));
      api.getImpactSummary().then(setImpact).catch(() => setImpact(null));
    },
    [selectedCityId, language, user?.preferences?.lifestyle_role]
  );

  useEffect(() => {
    void loadDashboard(false);
  }, [loadDashboard, user?.id]);

  return {
    airQuality,
    weather,
    nearby,
    alerts,
    insight,
    routine,
    impact,
    loading,
    error,
    reload: loadDashboard,
  };
}
