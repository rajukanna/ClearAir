import React from "react";
import { MessageSquarePlus } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { CityOption } from "@/types";

interface CommunityPostFormProps {
  isAuthenticated: boolean;
  cities: CityOption[];
  categories: Array<{ id: string; label: string }>;
  postCityId: string;
  postCategory: string;
  title: string;
  content: string;
  errorMsg: string | null;
  onChangeCity: (v: string) => void;
  onChangeCategory: (v: string) => void;
  onChangeTitle: (v: string) => void;
  onChangeContent: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

/** Form card for publishing neighborhood, school, or RWA clean-air initiatives. */
export function CommunityPostForm({
  isAuthenticated,
  cities,
  categories,
  postCityId,
  postCategory,
  title,
  content,
  errorMsg,
  onChangeCity,
  onChangeCategory,
  onChangeTitle,
  onChangeContent,
  onSubmit,
}: CommunityPostFormProps) {
  return (
    <Card className="lg:col-span-4 p-5 space-y-3 h-fit">
      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <MessageSquarePlus className="h-4 w-4 text-forest" /> Share Local Initiative
      </h2>
      {!isAuthenticated && (
        <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-200">
          Sign in on Settings to post your neighborhood, school, or apartment community drive.
        </p>
      )}
      <form onSubmit={onSubmit} className="space-y-3 text-sm">
        <select
          aria-label="Initiative city"
          value={postCityId}
          onChange={(e) => onChangeCity(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
        >
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.city} ({c.state})
            </option>
          ))}
        </select>

        <select
          aria-label="Initiative category"
          value={postCategory}
          onChange={(e) => onChangeCategory(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
        >
          {categories
            .filter((c) => c.id !== "all")
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
        </select>

        <input
          aria-label="Initiative title"
          type="text"
          required
          minLength={4}
          value={title}
          onChange={(e) => onChangeTitle(e.target.value)}
          placeholder="Title (e.g., Sunday Cycling Club in Pune)"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
        />

        <textarea
          aria-label="Initiative description"
          required
          minLength={10}
          rows={4}
          value={content}
          onChange={(e) => onChangeContent(e.target.value)}
          placeholder="Describe the clean-air activity and how neighbors can join..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
        />

        {errorMsg && (
          <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
            {errorMsg}
          </div>
        )}

        <Button type="submit" disabled={!isAuthenticated} className="w-full">
          Publish Initiative
        </Button>
      </form>
    </Card>
  );
}
