import React from "react";
import { MapPin, Trash2 } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { CityOption, SavedLocation } from "@/types";

interface SavedLocationsCardProps {
  cities: CityOption[];
  savedLocations: SavedLocation[];
  newLocLabel: string;
  newLocCity: string;
  newLocPin: string;
  onChangeLabel: (v: string) => void;
  onChangeCity: (v: string) => void;
  onChangePin: (v: string) => void;
  onAdd: (e: React.FormEvent) => void;
  onDelete: (id: number) => void;
}

/** Family and travel Indian locations manager with 6-digit PIN validation. */
export function SavedLocationsCard({
  cities,
  savedLocations,
  newLocLabel,
  newLocCity,
  newLocPin,
  onChangeLabel,
  onChangeCity,
  onChangePin,
  onAdd,
  onDelete,
}: SavedLocationsCardProps) {
  return (
    <Card className="p-5 space-y-4">
      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <MapPin className="h-4 w-4 text-forest" /> Saved Family &amp; Travel Locations
      </h2>
      <form onSubmit={onAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
        <input
          aria-label="Location label"
          type="text"
          required
          placeholder="Label (e.g. Parents)"
          value={newLocLabel}
          onChange={(e) => onChangeLabel(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2"
        />
        <select
          aria-label="Saved location city"
          value={newLocCity}
          onChange={(e) => onChangeCity(e.target.value)}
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
          onChange={(e) => onChangePin(e.target.value)}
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
              onClick={() => onDelete(loc.id)}
              className="text-slate-500 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}
