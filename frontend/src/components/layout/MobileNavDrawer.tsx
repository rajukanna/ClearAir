import { X } from "lucide-react";
import { BrandMark, SidebarAuthAction, SidebarNavItem, SidebarNavLinks } from "@/components/SidebarNav";

interface MobileNavDrawerProps {
  isOpen: boolean;
  navItems: SidebarNavItem[];
  isAuthenticated: boolean;
  onClose: () => void;
  onSignOut: () => void;
  onSignIn: () => void;
}

/** Accessible slide-over navigation drawer displayed on mobile viewports. */
export function MobileNavDrawer({
  isOpen,
  navItems,
  isAuthenticated,
  onClose,
  onSignOut,
  onSignIn,
}: MobileNavDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation"
      className="fixed inset-0 z-50 lg:hidden flex"
    >
      <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-72 bg-[#1B2220] text-white p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-6">
            <BrandMark compact />
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={onClose}
              className="rounded-lg p-1.5 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <SidebarNavLinks items={navItems} onNavigate={onClose} />
        </div>

        <SidebarAuthAction
          isAuthenticated={isAuthenticated}
          onSignOut={() => {
            onSignOut();
            onClose();
          }}
          onSignIn={() => {
            onSignIn();
            onClose();
          }}
        />
      </div>
    </div>
  );
}
