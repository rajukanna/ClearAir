import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/services/api";
import { CityOption, SavedLocation } from "@/types";
import { useAuth } from "./AuthContext";

interface LocationContextValue {
  selectedCityId: string;
  setSelectedCityId: (cityId: string) => void;
  cities: CityOption[];
  savedLocations: SavedLocation[];
  refreshSavedLocations: () => Promise<void>;
  detectMyLocation: () => Promise<string>;
}

const STORAGE_CITY_KEY = "clearair_city_id";

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [selectedCityId, setSelectedCityIdState] = useState<string>(
    () => localStorage.getItem(STORAGE_CITY_KEY) || "delhi"
  );
  const [cities, setCities] = useState<CityOption[]>([]);
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([]);

  useEffect(() => {
    api.getCities().then((res) => setCities(res.cities)).catch(() => setCities([]));
  }, []);

  const refreshSavedLocations = async () => {
    if (!user) {
      setSavedLocations([]);
      return;
    }
    try {
      const rows = await api.getSavedLocations();
      setSavedLocations(rows);
    } catch {
      setSavedLocations([]);
    }
  };

  useEffect(() => {
    void refreshSavedLocations();
    if (user?.preferences?.city_id && !localStorage.getItem(STORAGE_CITY_KEY)) {
      setSelectedCityIdState(user.preferences.city_id);
    }
  }, [user]);

  const setSelectedCityId = (cityId: string) => {
    setSelectedCityIdState(cityId);
    localStorage.setItem(STORAGE_CITY_KEY, cityId);
  };

  const detectMyLocation = async (): Promise<string> => {
    if (!navigator.geolocation) {
      throw new Error("Geolocation is not supported by your browser.");
    }
    const coords = await new Promise<GeolocationCoordinates>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve(pos.coords),
        (err) => reject(new Error(err.message || "Location permission denied.")),
        { timeout: 8000 }
      );
    });
    const nearest = await api.geolocate(coords.latitude, coords.longitude);
    setSelectedCityId(nearest.city_id);
    return `${nearest.city}, ${nearest.state} (${nearest.distance_km} km away)`;
  };

  return (
    <LocationContext.Provider
      value={{
        selectedCityId,
        setSelectedCityId,
        cities,
        savedLocations,
        refreshSavedLocations,
        detectMyLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useLocationContext must be used inside LocationProvider");
  return ctx;
}
