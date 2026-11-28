import React from "react";
import { Bell, Compass, Globe, MapPin, Menu, Search } from "lucide-react";
import { CityOption, SupportedLanguageCode } from "@/types";
import { getIstTodayDisplay } from "@/utils/formatIndia";

interface AppHeaderProps {
  searchQuery: string;
  searchPlaceholder: string;
  detectLabel: string;
  selectedCityId: string;
  cities: CityOption[];
  language: SupportedLanguageCode;
  languages: Record<SupportedLanguageCode, { name: string; native: string }>;
  searchError: string | null;
  detectStatus: string | null;
  onOpenMobileMenu: () => void;
  onChangeSearchQuery: (value: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  onDetectLocation: () => void;
  onSelectCityId: (cityId: string) => void;
  onSelectLanguage: (language: SupportedLanguageCode) => void;
  onOpenSettings: () => void;
}

/** Global top utility bar featuring city/PIN search, GPS detection, IST badge, and language selector. */
export function AppHeader({
  searchQuery,
  searchPlaceholder,
  detectLabel,
  selectedCityId,
  cities,
  language,
  languages,
  searchError,
  detectStatus,
  onOpenMobileMenu,
  onChangeSearchQuery,
  onSearchSubmit,
  onDetectLocation,
  onSelectCityId,
  onSelectLanguage,
  onOpenSettings,
}: AppHeaderProps) {
  return (
    <header className="p-3 sm:p-5 pb-0">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white px-4 py-3 border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <button
            type="button"
            aria-label="Open menu"
            onClick={onOpenMobileMenu}
            className="lg:hidden rounded-full border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>

          <form onSubmit={onSearchSubmit} className="relative flex-1 max-w-md">
            <label htmlFor="global-city-search" className="sr-only">
              {searchPlaceholder}
            </label>
            <input
              id="global-city-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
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
            onClick={onDetectLocation}
            title={detectLabel}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-mint-soft hover:border-forest/40"
          >
            <Compass className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
            <span>{detectLabel}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800">
            <MapPin className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
            <label htmlFor="top-city-select" className="sr-only">
              Select Indian City
            </label>
            <select
              id="top-city-select"
              value={selectedCityId}
              onChange={(e) => onSelectCityId(e.target.value)}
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

          <div className="hidden md:flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
            <span>{getIstTodayDisplay()} (IST)</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800">
            <Globe className="h-3.5 w-3.5 text-skyaccent" aria-hidden="true" />
            <label htmlFor="language-select" className="sr-only">
              Select Indian Language
            </label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => onSelectLanguage(e.target.value as SupportedLanguageCode)}
              className="bg-transparent font-semibold text-slate-900 focus:outline-none"
            >
              {Object.entries(languages).map(([code, meta]) => (
                <option key={code} value={code}>
                  {meta.native}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            aria-label="Notification & Alert Settings"
            onClick={onOpenSettings}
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
  );
}
