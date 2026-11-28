import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Bot, Leaf, Sparkles, Wind } from "lucide-react";
import { LandingCityPreviewCard, LandingFeaturesGrid } from "@/components/landing";
import { Button, Card } from "@/components/ui/primitives";
import { useLocationContext } from "@/contexts/LocationContext";
import { api } from "@/services/api";
import { CityPreviewItem } from "@/types";

const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    lead: "Select or detect your Indian city / PIN code",
    body: "to view CPCB AQI, weather, and nearby monitoring stations in IST.",
  },
  {
    step: 2,
    lead: "Get personalized Gemini AI guidance",
    body: "adapted to your language, family size, commute mode, and monthly budget in ₹.",
  },
  {
    step: 3,
    lead: "Follow daily routines & track sustainable habits",
    body: "across metro, bus, carpooling, and zero-waste-burning actions.",
  },
];

/** Public landing page introducing ClearAir AI India and live CPCB city previews. */
export function LandingPage() {
  const navigate = useNavigate();
  const { setSelectedCityId } = useLocationContext();
  const [previews, setPreviews] = useState<CityPreviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getLandingPreview()
      .then((res) => setPreviews(res.cities))
      .catch(() => setPreviews([]))
      .finally(() => setLoading(false));
  }, []);

  const openCityDashboard = (cityId: string) => {
    setSelectedCityId(cityId);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F4F6F5] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B2220] text-[#BBE85D]">
              <Wind className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900">ClearAir AI India</span>
              <span className="hidden sm:inline-block ml-2 rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-semibold text-forest">
                CPCB NAQI Ready
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => navigate("/assistant")}>
              Ask Gemini AI
            </Button>
            <Button onClick={() => navigate("/dashboard")}>
              Open Dashboard <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-mint-soft px-3.5 py-1.5 text-xs font-semibold text-forest">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Built for Indian Households, Schools &amp; Communities
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Breathe Smarter. <span className="text-forest">Live Cleaner.</span> Build a Healthier India.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 max-w-2xl">
                Navigate winter smog, construction dust, traffic emissions, and seasonal haze using India&apos;s official
                CPCB Air Quality Index, multilingual Gemini AI guidance in 10 Indian languages, and affordable
                solutions priced in ₹.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button size="lg" onClick={() => navigate("/dashboard")}>
                  Get Started — Check Your City <ArrowRight className="h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate("/assistant")}>
                  <Bot className="h-4 w-4 text-forest" /> Try Multilingual AI Assistant
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <LandingCityPreviewCard previews={previews} loading={loading} onSelectCity={openCityDashboard} />
            </div>
          </div>
        </section>

        <LandingFeaturesGrid />

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">How ClearAir AI India Works</h2>
              <ol className="space-y-3 text-sm text-slate-700">
                {HOW_IT_WORKS_STEPS.map((item) => (
                  <li key={item.step} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-white text-xs font-bold">
                      {item.step}
                    </span>
                    <span>
                      <strong>{item.lead}</strong> {item.body}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="p-6 bg-[#C5EE63] border-[#A3D443] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                  <Leaf className="h-4 w-4" /> Community &amp; Household Action
                </div>
                <h2 className="text-2xl font-bold text-slate-950 mb-2">
                  Every Household Habit Counts — Backed by Transparent Science
                </h2>
                <p className="text-sm text-slate-900/85 mb-4">
                  Whether shifting a 10 km solo car commute to Delhi/Hyderabad/Bengaluru Metro or adopting wet-mopping to
                  cut indoor dust resuspension, ClearAir AI India equips families with practical, verified steps.
                </p>
              </div>
              <div>
                <Button variant="primary" size="lg" onClick={() => navigate("/dashboard")}>
                  Launch ClearAir Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
