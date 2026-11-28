import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { CityComparisonCard } from "@/components/CityComparisonCard";
import { CpcbBlockChartCard } from "@/components/CpcbBlockChartCard";
import {
  ActivitiesAndImpactGrid,
  AlertsBannerList,
  AqiOverviewCard,
  CpcbLegendCard,
  DashboardStatusBanner,
  StateCityFilterBar,
  WeatherAndInsightGrid,
} from "@/components/dashboard";
import { Button, Card, Skeleton } from "@/components/ui/primitives";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { useDashboardData } from "@/hooks/useDashboardData";
import { requestBrowserNotificationPermission, sendLocalPollutionNotification } from "@/utils/notifications";

/** Primary city air quality, weather, AI insight, routine, and impact overview dashboard. */
export function DashboardPage() {
  const { selectedCityId, setSelectedCityId, cities, savedLocations } = useLocationContext();
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const {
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
  } = useDashboardData(selectedCityId, language, user);

  const [selectedState, setSelectedState] = useState<string>("All");
  const [showLegend, setShowLegend] = useState(false);
  const [notifStatus, setNotifStatus] = useState<string | null>(null);

  const uniqueStates = Array.from(new Set(cities.map((c) => c.state))).sort();
  const stateFilteredCities =
    selectedState === "All" ? cities : cities.filter((c) => c.state === selectedState);

  const handleStateChange = (stateName: string) => {
    setSelectedState(stateName);
    if (stateName !== "All") {
      const firstInState = cities.find((c) => c.state === stateName);
      if (firstInState) {
        setSelectedCityId(firstInState.id);
      }
    }
  };

  const handleEnableBrowserAlerts = async () => {
    const perm = await requestBrowserNotificationPermission();
    if (perm === "granted") {
      setNotifStatus("Browser alerts enabled for high-AQI warnings.");
      if (alerts.length > 0) {
        sendLocalPollutionNotification(alerts[0].title, alerts[0].message);
      }
    } else if (perm === "denied") {
      setNotifStatus("Browser notification permission was denied in browser settings.");
    } else {
      setNotifStatus("Browser notifications are not supported in this browser.");
    }
  };

  if (loading && !airQuality) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 w-full" />
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-5" />
          <Skeleton className="h-72 lg:col-span-7" />
        </div>
      </div>
    );
  }

  if (error || !airQuality || !weather) {
    return (
      <Card className="p-6 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-600 mb-2" />
        <h1 className="text-lg font-bold">Unable to load air quality data</h1>
        <p className="text-sm text-slate-600 mt-1 mb-4">{error}</p>
        <Button onClick={() => loadDashboard(true)}>Retry</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <DashboardStatusBanner
        airQuality={airQuality}
        demoText={t.demoBanner}
        liveText={t.liveBanner}
        onRefresh={() => loadDashboard(true)}
      />

      <StateCityFilterBar
        selectedState={selectedState}
        uniqueStates={uniqueStates}
        selectedCityId={selectedCityId}
        filteredCities={stateFilteredCities}
        savedLocations={savedLocations}
        showLegend={showLegend}
        onChangeState={handleStateChange}
        onChangeCityId={setSelectedCityId}
        onToggleLegend={() => setShowLegend((v) => !v)}
      />

      {showLegend && <CpcbLegendCard />}

      <AlertsBannerList
        alerts={alerts}
        notifStatus={notifStatus}
        onEnableBrowserAlerts={handleEnableBrowserAlerts}
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <AqiOverviewCard airQuality={airQuality} cpcbIndexLabel={t.cpcbIndex} />

        <div className="lg:col-span-7 space-y-5">
          <CpcbBlockChartCard airQuality={airQuality} />
          <WeatherAndInsightGrid
            weather={weather}
            insight={insight}
            onAskAi={() => navigate("/assistant")}
            onOpenIndoor={() => navigate("/indoor")}
          />
        </div>
      </div>

      <ActivitiesAndImpactGrid
        routine={routine}
        impact={impact}
        onOpenPlanner={() => navigate("/planner")}
        onOpenImpact={() => navigate("/impact")}
      />

      <section aria-label="Nearby Indian Cities Air Quality">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900">Nearby Indian Cities Comparison</h2>
          <span className="text-xs text-slate-500">Click any city card to switch station</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {nearby.map((city) => (
            <CityComparisonCard key={city.city_id} city={city} onSelect={setSelectedCityId} />
          ))}
        </div>
      </section>
    </div>
  );
}
