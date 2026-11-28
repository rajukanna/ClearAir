import { ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { CityOption, SavedLocation } from "@/types";

interface StateCityFilterBarProps {
  selectedState: string;
  uniqueStates: string[];
  selectedCityId: string;
  filteredCities: CityOption[];
  savedLocations: SavedLocation[];
  showLegend: boolean;
  onChangeState: (stateName: string) => void;
  onChangeCityId: (cityId: string) => void;
  onToggleLegend: () => void;
}

/** State/UT selector, city picker, CPCB legend toggle, and quick saved family location pills. */
export function StateCityFilterBar({
  selectedState,
  uniqueStates,
  selectedCityId,
  filteredCities,
  savedLocations,
  showLegend,
  onChangeState,
  onChangeCityId,
  onToggleLegend,
}: StateCityFilterBarProps) {
  return (
    <>
      <Card className="p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700 flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-forest" /> State &amp; City Selector:
          </span>
          <label htmlFor="manual-state-select" className="sr-only">
            Filter by Indian State or Union Territory
          </label>
          <select
            id="manual-state-select"
            value={selectedState}
            onChange={(e) => onChangeState(e.target.value)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="All">All States / UTs</option>
            {uniqueStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <label htmlFor="manual-city-select" className="sr-only">
            Select city in chosen state
          </label>
          <select
            id="manual-city-select"
            value={selectedCityId}
            onChange={(e) => onChangeCityId(e.target.value)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900"
          >
            {filteredCities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.city} ({c.district})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onToggleLegend}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          CPCB Scale Reference {showLegend ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </Card>

      {savedLocations.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Saved Family Locations:</span>
          {savedLocations.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => onChangeCityId(loc.city_id)}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                selectedCityId === loc.city_id
                  ? "bg-forest text-white border-forest"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {loc.label}: {loc.city_name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
