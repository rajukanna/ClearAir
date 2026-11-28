import { NavLink } from "react-router-dom";
import { LogIn, LogOut, LucideIcon, Wind } from "lucide-react";

export interface SidebarNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarNavLinksProps {
  items: SidebarNavItem[];
  onNavigate?: () => void;
}

/** Shared navigation link list used by both desktop sidebar and mobile drawer. */
export function SidebarNavLinks({ items, onNavigate }: SidebarNavLinksProps) {
  return (
    <nav className="space-y-1.5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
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
  );
}

interface SidebarAuthActionProps {
  isAuthenticated: boolean;
  onSignOut: () => void;
  onSignIn: () => void;
}

/** Shared authentication footer action for desktop sidebar and mobile drawer. */
export function SidebarAuthAction({ isAuthenticated, onSignOut, onSignIn }: SidebarAuthActionProps) {
  if (isAuthenticated) {
    return (
      <button
        type="button"
        onClick={onSignOut}
        className="flex w-full items-center gap-2.5 rounded-full px-4 py-2.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        <span>Sign Out</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onSignIn}
      className="flex w-full items-center gap-2.5 rounded-full bg-white/10 px-4 py-2.5 text-sm text-white hover:bg-white/20"
    >
      <LogIn className="h-4 w-4 text-[#BBE85D]" aria-hidden="true" />
      <span>Sign In / Register</span>
    </button>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#BBE85D] text-slate-950">
        <Wind className="h-5 w-5" aria-hidden="true" />
      </div>
      {compact ? (
        <span className="font-bold">ClearAir AI India</span>
      ) : (
        <div>
          <div className="text-base font-bold tracking-tight text-white">ClearAir AI</div>
          <div className="text-[11px] font-medium text-[#BBE85D]">India Edition</div>
        </div>
      )}
    </div>
  );
}
