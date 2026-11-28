import React, { useEffect, useRef, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  Bot,
  CalendarCheck2,
  Home,
  Leaf,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { BrandMark, SidebarAuthAction, SidebarNavItem, SidebarNavLinks } from "@/components/SidebarNav";
import { AppHeader } from "@/components/layout/AppHeader";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { api } from "@/services/api";
import { getErrorMessage } from "@/utils/errors";

/** Responsive application shell with desktop sidebar, mobile drawer, and top utility bar. */
export function AppLayout() {
  const { user, logout } = useAuth();
  const { language, setLanguage, t, languages } = useLanguage();
  const { selectedCityId, setSelectedCityId, cities, detectMyLocation } = useLocationContext();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [detectStatus, setDetectStatus] = useState<string | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const navItems: SidebarNavItem[] = [
    { to: "/dashboard", label: t.navDashboard, icon: Home },
    { to: "/assistant", label: t.navAssistant, icon: Bot },
    { to: "/planner", label: t.navPlanner, icon: CalendarCheck2 },
    { to: "/indoor", label: t.navIndoor, icon: ShieldCheck },
    { to: "/sustainable", label: t.navSustainable, icon: Leaf },
    { to: "/impact", label: t.navImpact, icon: TrendingUp },
    { to: "/community", label: t.navCommunity, icon: Users },
    { to: "/settings", label: t.navSettings, icon: Settings },
  ];

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);
    const q = searchQuery.trim();
    if (!q) return;
    try {
      const res = await api.getCities({ q });
      if (res.cities.length > 0) {
        setSelectedCityId(res.cities[0].id);
        setSearchQuery("");
      }
    } catch (err) {
      setSearchError(getErrorMessage(err, "City or PIN not found"));
    }
  };

  const handleDetectLocation = async () => {
    setSearchError(null);
    setDetectStatus("Detecting...");
    try {
      const msg = await detectMyLocation();
      setDetectStatus(`Detected: ${msg}`);
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
      statusTimerRef.current = window.setTimeout(() => setDetectStatus(null), 4000);
    } catch (err) {
      setDetectStatus(null);
      setSearchError(getErrorMessage(err, "Location access unavailable"));
    }
  };

  const currentCity = cities.find((c) => c.id === selectedCityId);
  const guestSubtitle = currentCity ? `${currentCity.city}, ${currentCity.state}` : "Guest Explorer";

  return (
    <div className="min-h-screen bg-[#E7ECEA] p-0 sm:p-3 lg:p-5">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-[1440px] min-h-[calc(100vh-2.5rem)] rounded-none sm:rounded-[32px] bg-[#F4F6F5] shadow-xl overflow-hidden border border-white/60">
        <aside
          aria-label="Primary Navigation"
          className="hidden lg:flex lg:w-64 lg:flex-col justify-between bg-[#1B2220] text-slate-100 p-5 shrink-0"
        >
          <div>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2.5 mb-6 text-left w-full rounded-xl p-1 hover:bg-white/5"
            >
              <BrandMark />
            </button>

            <div className="mb-6 rounded-2xl bg-white/5 p-3.5 text-center border border-white/10">
              <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-forest text-white font-bold text-sm">
                {user ? user.full_name.slice(0, 2).toUpperCase() : "IN"}
              </div>
              <div className="text-sm font-semibold text-white truncate">
                {user ? user.full_name : "Indian Household"}
              </div>
              <div className="text-xs text-slate-300 truncate">{user ? user.email : guestSubtitle}</div>
            </div>

            <SidebarNavLinks items={navItems} />
          </div>

          <div className="pt-4 border-t border-white/10">
            <SidebarAuthAction
              isAuthenticated={Boolean(user)}
              onSignOut={logout}
              onSignIn={() => navigate("/settings")}
            />
          </div>
        </aside>

        <MobileNavDrawer
          isOpen={mobileMenuOpen}
          navItems={navItems}
          isAuthenticated={Boolean(user)}
          onClose={() => setMobileMenuOpen(false)}
          onSignOut={logout}
          onSignIn={() => navigate("/settings")}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <AppHeader
            searchQuery={searchQuery}
            searchPlaceholder={t.searchPlaceholder}
            detectLabel={t.detectLocation}
            selectedCityId={selectedCityId}
            cities={cities}
            language={language}
            languages={languages}
            searchError={searchError}
            detectStatus={detectStatus}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onChangeSearchQuery={setSearchQuery}
            onSearchSubmit={handleCitySearch}
            onDetectLocation={handleDetectLocation}
            onSelectCityId={setSelectedCityId}
            onSelectLanguage={setLanguage}
            onOpenSettings={() => navigate("/settings")}
          />

          <main id="main-content" className="flex-1 p-3 sm:p-5 space-y-5 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
