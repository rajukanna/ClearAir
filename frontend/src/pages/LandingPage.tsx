import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  CalendarCheck2,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wind,
} from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { api } from "@/services/api";
import { CityPreviewItem } from "@/types";
import { getCpcbVisualMeta } from "@/utils/formatIndia";
import { useLocationContext } from "@/contexts/LocationContext";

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
      {/* Header */}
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
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-mint-soft px-3.5 py-1.5 text-xs font-semibold text-forest">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Built for Indian Households, Schools & Communities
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

            {/* City-Based AQI Preview Bento */}
            <div className="lg:col-span-5">
              <Card className="p-5 bg-[#1B2220] text-white border-0 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-bold">Indian Cities AQI Preview</h2>
                    <p className="text-xs text-slate-400">Official CPCB National AQI Scale (IST)</p>
                  </div>
                  <span className="rounded-full bg-[#BBE85D] px-2.5 py-1 text-[11px] font-bold text-slate-950">
                    {previews[0]?.data_mode ?? "CPCB"}
                  </span>
                </div>
                {loading ? (
                  <div className="space-y-2.5">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="h-12 rounded-2xl bg-white/10 animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {previews.map((c) => {
                      const meta = getCpcbVisualMeta(c.color_token);
                      return (
                        <button
                          key={c.city_id}
                          type="button"
                          onClick={() => openCityDashboard(c.city_id)}
                          className="rounded-2xl bg-white/10 p-3 text-left hover:bg-white/15 transition-colors border border-white/10"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-[#BBE85D]" /> {c.city}
                            </span>
                            <span className="text-base font-bold tabular-nums">{c.aqi ?? "N/A"}</span>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[11px]">
                            <span className="text-slate-300">
                              {meta.symbol} {c.category}
                            </span>
                            <span className="text-slate-400">PM2.5: {c.pm25 ?? "N/A"}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </section>

        {/* Key Features */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Designed Specifically for Indian Realities</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Wind,
                title: "CPCB National AQI Intelligence",
                desc: "Authentic 6-tier CPCB scale (Good to Severe), raw pollutant breakdown (PM2.5, PM10, NO2, SO2, CO, O3, NH3), station attribution, and honest Demo/Live indicators.",
              },
              {
                icon: Bot,
                title: "Multilingual Gemini AI Companion",
                desc: "Ask questions in English, हिन्दी, తెలుగు, தமிழ், ಕನ್ನಡ, മലയാളം, मराठी, বাংলা, ગુજરાતી, or ਪੰਜਾਬੀ with budget-aware household advice.",
              },
              {
                icon: CalendarCheck2,
                title: "India-Specific Daily Planner",
                desc: "Morning, afternoon, evening, and night clean-air checklists tailored for school kids, office commuters, seniors, homemakers, and outdoor workers.",
              },
              {
                icon: ShieldCheck,
                title: "Affordable Indoor Air Hub (₹)",
                desc: "Prioritizes Free and Low-Cost habits like wet mopping, kitchen exhausts, and smoke reduction before moderate HEPA options.",
              },
              {
                icon: TrendingUp,
                title: "Transparent Impact Tracker",
                desc: "Track metro, bus, carpool, and electricity savings with clear emission-factor math—without ever conflating CO2 with local PM2.5.",
              },
              {
                icon: Users,
                title: "Indian Community Hub",
                desc: "Connect with apartment RWAs, school eco-clubs, tree plantation drives, and ward-level clean-street challenges with safe reporting.",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="p-5">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-soft text-forest">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1.5">{f.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* How It Works & Environmental Impact */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">How ClearAir AI India Works</h2>
              <ol className="space-y-3 text-sm text-slate-700">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-white text-xs font-bold">
                    1
                  </span>
                  <span>
                    <strong>Select or detect your Indian city / PIN code</strong> to view CPCB AQI, weather, and nearby monitoring stations in IST.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-white text-xs font-bold">
                    2
                  </span>
                  <span>
                    <strong>Get personalized Gemini AI guidance</strong> adapted to your language, family size, commute mode, and monthly budget in ₹.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-white text-xs font-bold">
                    3
                  </span>
                  <span>
                    <strong>Follow daily routines & track sustainable habits</strong> across metro, bus, carpooling, and zero-waste-burning actions.
                  </span>
                </li>
              </ol>
            </Card>

            <Card className="p-6 bg-[#C5EE63] border-[#A3D443] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                  <Leaf className="h-4 w-4" /> Community & Household Action
                </div>
                <h2 className="text-2xl font-bold text-slate-950 mb-2">
                  Every Household Habit Counts — Backed by Transparent Science
                </h2>
                <p className="text-sm text-slate-900/85 mb-4">
                  Whether shifting a 10 km solo car commute to Delhi/Hyderabad/Bengaluru Metro or adopting wet-mopping to cut indoor dust resuspension, ClearAir AI India equips families with practical, verified steps.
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
