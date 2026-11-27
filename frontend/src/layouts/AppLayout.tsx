import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  Bot,
  CalendarCheck2,
  Compass,
  Globe,
  Home,
  Leaf,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
  Wind,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { api } from "@/services/api";
import { SupportedLanguageCode } from "@/types";
import { getIstTodayDisplay } from "@/utils/formatIndia";

export function AppLayout() {
  const { user, logout } = useAuth();
  const { language, setLanguage, t, languages } = useLanguage();
  const { selectedCityId, setSelectedCityId, cities, detectMyLocation } = useLocationContext();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [detectStatus, setDetectStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const navItems = [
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
      setSearchError(err instanceof Error ? err.message : "City or PIN not found");
    }
  };

  const handleDetectLocation = async () => {
    setSearchError(null);
    setDetectStatus("Detecting...");
    try {
      const msg = await detectMyLocation();
      setDetectStatus(`Detected: ${msg}`);
      setTimeout(() => setDetectStatus(null), 4000);
    } catch (err) {
      setDetectStatus(null);
      setSearchError(err instanceof Error ? err.message : "Location access unavailable");
    }
  };

  const currentCity = cities.find((c) => c.id === selectedCityId);

  return (
    <div className="min-h-screen bg-[#E7ECEA] p-0 sm:p-3 lg:p-5">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-[1440px] min-h-[calc(100vh-2.5rem)] rounded-none sm:rounded-[32px] bg-[#F4F6F5] shadow-xl overflow-hidden border border-white/60">
        {/* Desktop Dark Slate-Forest Sidebar (matching reference aesthetic) */}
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
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#BBE85D] text-slate-950">
                <Wind className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-base font-bold tracking-tight text-white">ClearAir AI</div>
                <div className="text-[11px] font-medium text-[#BBE85D]">India Edition</div>
              </div>
            </button>

            {/* User / Household Card */}
            <div className="mb-6 rounded-2xl bg-white/5 p-3.5 text-center border border-white/10">
              <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-forest text-white font-bold text-sm">
                {user ? user.full_name.slice(0, 2).toUpperCase() : "IN"}
              </div>
              <div className="text-sm font-semibold text-white truncate">
                {user ? user.full_name : "Indian Household"}
              </div>
              <div className="text-xs text-slate-300 truncate">
                {user ? user.email : currentCity ? `${currentCity.city}, ${currentCity.state}` : "Guest Explorer"}
              </div>
            </div>

            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#BBE85D] text-slate-950 font-semibold shadow-sm"
                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-white/10">
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-2.5 rounded-full px-4 py-2.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/settings")}
                className="flex w-full items-center gap-2.5 rounded-full bg-white/10 px-4 py-2.5 text-sm text-white hover:bg-white/20"
              >
                <LogIn className="h-4 w-4 text-[#BBE85D]" aria-hidden="true" />
                <span>Sign In / Register</span>
              </button>
            )}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="fixed inset-0 z-50 lg:hidden flex"
          >
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-72 bg-[#1B2220] text-white p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#BBE85D] text-slate-950">
                      <Wind className="h-4 w-4" />
                    </div>
                    <span className="font-bold">ClearAir AI India</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg p-1.5 hover:bg-white/10"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="space-y-1.5">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium ${
                            isActive ? "bg-[#BBE85D] text-slate-950 font-semibold" : "text-slate-300 hover:bg-white/10"
                          }`
                        }
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </nav>
              </div>
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-full px-4 py-2 text-sm text-slate-300 hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    navigate("/settings");
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white"
                >
                  <LogIn className="h-4 w-4 text-[#BBE85D]" /> Sign In / Register
                </button>
              )}
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Utility Pill Bar (matching UI reference) */}
          <header className="p-3 sm:p-5 pb-0">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white px-4 py-3 border border-slate-200/80 shadow-sm">
              <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                <button
                  type="button"
                  aria-label="Open menu"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden rounded-full border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
                >
                  <Menu className="h-5 w-5" />
                </button>

                <form onSubmit={handleCitySearch} className="relative flex-1 max-w-md">
                  <label htmlFor="global-city-search" className="sr-only">
                    {t.searchPlaceholder}
                  </label>
                  <input
                    id="global-city-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-4 pr-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-forest focus:bg-white"
                  />
                  <button
                    type="submit"
                    aria-label="Search Indian city or PIN code"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-500 hover:text-forest"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </form>

                <button
                  type="button"
                  onClick={handleDetectLocation}
                  title={t.detectLocation}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-mint-soft hover:border-forest/40"
                >
                  <Compass className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                  <span>{t.detectLocation}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* City quick selector */}
                <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800">
                  <MapPin className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                  <label htmlFor="top-city-select" className="sr-only">
                    Select Indian City
                  </label>
                  <select
                    id="top-city-select"
                    value={selectedCityId}
                    onChange={(e) => setSelectedCityId(e.target.value)}
                    className="bg-transparent font-semibold text-slate-900 focus:outline-none"
                  >
                    {cities.length > 0 ? (
                      cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.city} ({c.state})
                        </option>
                      ))
                    ) : (
                      <option value="delhi">Delhi</option>
                    )}
                  </select>
                </div>

                {/* IST Date Pill */}
                <div className="hidden md:flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
                  <span>{getIstTodayDisplay()} (IST)</span>
                </div>

                {/* Language Selector Pill */}
                <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800">
                  <Globe className="h-3.5 w-3.5 text-skyaccent" aria-hidden="true" />
                  <label htmlFor="language-select" className="sr-only">
                    Select Indian Language
                  </label>
                  <select
                    id="language-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as SupportedLanguageCode)}
                    className="bg-transparent font-semibold text-slate-900 focus:outline-none"
                  >
                    {Object.entries(languages).map(([code, meta]) => (
                      <option key={code} value={code}>
                        {meta.native}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Alerts shortcut */}
                <button
                  type="button"
                  aria-label="Notification & Alert Settings"
                  onClick={() => navigate("/settings")}
                  className="rounded-full border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
                >
                  <Bell className="h-4 w-4" />
                </button>
              </div>
            </div>

            {(searchError || detectStatus) && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-2 rounded-2xl px-4 py-2 text-xs font-medium ${
                  searchError
                    ? "bg-red-50 text-red-800 border border-red-200"
                    : "bg-emerald-50 text-emerald-900 border border-emerald-200"
                }`}
              >
                {searchError || detectStatus}
              </div>
            )}
          </header>

          <main id="main-content" className="flex-1 p-3 sm:p-5 space-y-5 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
