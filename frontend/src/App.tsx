import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Skeleton } from "@/components/ui/primitives";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { LocationProvider } from "@/contexts/LocationContext";
import { AppLayout } from "@/layouts/AppLayout";

const LandingPage = lazy(() => import("@/pages/LandingPage").then((m) => ({ default: m.LandingPage })));
const DashboardPage = lazy(() => import("@/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const AssistantPage = lazy(() => import("@/pages/AssistantPage").then((m) => ({ default: m.AssistantPage })));
const PlannerPage = lazy(() => import("@/pages/PlannerPage").then((m) => ({ default: m.PlannerPage })));
const IndoorHubPage = lazy(() => import("@/pages/IndoorHubPage").then((m) => ({ default: m.IndoorHubPage })));
const SustainableLivingPage = lazy(() =>
  import("@/pages/SustainableLivingPage").then((m) => ({ default: m.SustainableLivingPage }))
);
const ImpactTrackerPage = lazy(() =>
  import("@/pages/ImpactTrackerPage").then((m) => ({ default: m.ImpactTrackerPage }))
);
const CommunityPage = lazy(() => import("@/pages/CommunityPage").then((m) => ({ default: m.CommunityPage })));
const SettingsPage = lazy(() => import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage })));

function PageLoader() {
  return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-12 w-64" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/assistant" element={<AssistantPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/indoor" element={<IndoorHubPage />} />
          <Route path="/sustainable" element={<SustainableLivingPage />} />
          <Route path="/impact" element={<ImpactTrackerPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <LocationProvider>
            <AppRoutes />
          </LocationProvider>
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
