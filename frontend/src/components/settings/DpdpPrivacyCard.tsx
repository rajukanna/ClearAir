import { Download, Shield, Trash2 } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

interface DpdpPrivacyCardProps {
  confirmDeleteOpen: boolean;
  onExport: () => void;
  onOpenConfirmDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}

/** DPDP Act 2023 data-access (JSON export) and right-to-erasure controls. */
export function DpdpPrivacyCard({
  confirmDeleteOpen,
  onExport,
  onOpenConfirmDelete,
  onCancelDelete,
  onConfirmDelete,
}: DpdpPrivacyCardProps) {
  return (
    <Card className="p-5 space-y-3">
      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <Shield className="h-4 w-4 text-forest" /> DPDP Act 2023 Privacy Controls
      </h2>
      <p className="text-xs text-slate-600">
        ClearAir AI India stores only minimal user-supplied data. You may export a JSON copy or permanently erase your account at any time.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" size="sm" onClick={onExport}>
          <Download className="h-4 w-4" /> Export My Data (JSON)
        </Button>
        <Button variant="danger" size="sm" onClick={onOpenConfirmDelete}>
          <Trash2 className="h-4 w-4" /> Erase Account &amp; Data
        </Button>
      </div>
      {confirmDeleteOpen && (
        <div
          role="alertdialog"
          aria-label="Confirm Account Erasure"
          className="rounded-2xl border border-red-300 bg-red-50 p-3 text-xs space-y-2"
        >
          <p className="font-semibold text-red-950">
            Permanently delete your account, saved locations, and logged sustainability actions?
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="danger" onClick={onConfirmDelete}>
              Confirm Permanent Erasure
            </Button>
            <Button size="sm" variant="outline" onClick={onCancelDelete}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
