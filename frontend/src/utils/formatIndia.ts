/** Indian formatting helpers: INR (₹), IST time, and accessible CPCB AQI badges (never color-only). */

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatIndianNumber(val: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(val);
}

export function getIstTodayDisplay(): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());
}

export interface CpcbVisualMeta {
  badgeClass: string;
  barClass: string;
  borderClass: string;
  textClass: string;
  symbol: string;
  label: string;
}

export function getCpcbVisualMeta(colorToken: string): CpcbVisualMeta {
  switch (colorToken) {
    case "good":
      return {
        badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
        barClass: "bg-emerald-600",
        borderClass: "border-emerald-300",
        textClass: "text-emerald-800",
        symbol: "●",
        label: "Good (0–50)",
      };
    case "satisfactory":
      return {
        badgeClass: "bg-lime-100 text-lime-900 border-lime-300",
        barClass: "bg-lime-600",
        borderClass: "border-lime-300",
        textClass: "text-lime-800",
        symbol: "◐",
        label: "Satisfactory (51–100)",
      };
    case "moderate":
      return {
        badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
        barClass: "bg-amber-500",
        borderClass: "border-amber-300",
        textClass: "text-amber-800",
        symbol: "▲",
        label: "Moderate (101–200)",
      };
    case "poor":
      return {
        badgeClass: "bg-orange-100 text-orange-950 border-orange-300",
        barClass: "bg-orange-600",
        borderClass: "border-orange-300",
        textClass: "text-orange-800",
        symbol: "◆",
        label: "Poor (201–300)",
      };
    case "very_poor":
      return {
        badgeClass: "bg-red-100 text-red-900 border-red-300",
        barClass: "bg-red-600",
        borderClass: "border-red-300",
        textClass: "text-red-800",
        symbol: "■",
        label: "Very Poor (301–400)",
      };
    case "severe":
      return {
        badgeClass: "bg-rose-200 text-rose-950 border-rose-500",
        barClass: "bg-rose-800",
        borderClass: "border-rose-500",
        textClass: "text-rose-900",
        symbol: "✖",
        label: "Severe (401–500)",
      };
    default:
      return {
        badgeClass: "bg-slate-100 text-slate-800 border-slate-300",
        barClass: "bg-slate-400",
        borderClass: "border-slate-300",
        textClass: "text-slate-700",
        symbol: "?",
        label: "Unavailable",
      };
  }
}
