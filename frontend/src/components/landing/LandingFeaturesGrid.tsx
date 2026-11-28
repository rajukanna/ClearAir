import { Bot, CalendarCheck2, LucideIcon, ShieldCheck, TrendingUp, Users, Wind } from "lucide-react";
import { Card } from "@/components/ui/primitives";

interface FeatureHighlight {
  icon: LucideIcon;
  title: string;
  desc: string;
}

const LANDING_FEATURES: FeatureHighlight[] = [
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
];

/** Feature showcase grid highlighting ClearAir AI India capabilities. */
export function LandingFeaturesGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">Designed Specifically for Indian Realities</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LANDING_FEATURES.map((f) => {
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
  );
}
