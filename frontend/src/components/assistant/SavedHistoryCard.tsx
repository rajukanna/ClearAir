import { History, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { SavedChatMessage } from "@/types";

interface SavedHistoryCardProps {
  messages: SavedChatMessage[];
  onClearHistory: () => void;
}

/** Authenticated session transcript history card with one-click DPDP clear control. */
export function SavedHistoryCard({ messages, onClearHistory }: SavedHistoryCardProps) {
  if (messages.length === 0) return null;

  return (
    <Card className="p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <History className="h-4 w-4 text-forest" /> Recent Saved Session History
        </h2>
        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear History
        </button>
      </div>
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className="rounded-xl bg-slate-50 px-3 py-2 text-xs border border-slate-100">
            <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
              <span className="uppercase font-bold">{m.role}</span>
              <span>{m.created_display_ist}</span>
            </div>
            <p className="text-slate-800">{m.content}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
