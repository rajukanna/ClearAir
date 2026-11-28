import React from "react";
import { Flag, Heart, X } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { CommunityPost } from "@/types";

interface CommunityPostCardProps {
  post: CommunityPost;
  isReporting: boolean;
  reportReason: string;
  onLike: (id: number) => void;
  onStartReport: (id: number) => void;
  onCancelReport: () => void;
  onChangeReportReason: (val: string) => void;
  onSubmitReport: (e: React.FormEvent) => void;
}

/** Community initiative card with likes and accessible inline moderation reporting. */
export function CommunityPostCard({
  post,
  isReporting,
  reportReason,
  onLike,
  onStartReport,
  onCancelReport,
  onChangeReportReason,
  onSubmitReport,
}: CommunityPostCardProps) {
  return (
    <Card className="p-5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge className="bg-mint-soft text-forest border-forest/20">{post.city_name}</Badge>
          <Badge className="bg-slate-100 text-slate-700 border-slate-200">
            {post.category.replace("_", " ")}
          </Badge>
        </div>
        <span className="text-[11px] text-slate-500">{post.created_display_ist}</span>
      </div>

      <h3 className="text-base font-bold text-slate-900">{post.title}</h3>
      <p className="text-sm text-slate-700 leading-relaxed">{post.content}</p>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
        <span>Posted by {post.author_name}</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onLike(post.id)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-rose-50 hover:text-rose-700"
          >
            <Heart className="h-3.5 w-3.5" /> {post.likes_count}
          </button>
          <button
            type="button"
            onClick={() => onStartReport(post.id)}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-red-700"
          >
            <Flag className="h-3.5 w-3.5" /> Report
          </button>
        </div>
      </div>

      {isReporting && (
        <form
          onSubmit={onSubmitReport}
          className="mt-2 rounded-2xl border border-red-200 bg-red-50/70 p-3 space-y-2 text-xs"
        >
          <div className="flex items-center justify-between font-semibold text-red-950">
            <span>Report Post for Moderation</span>
            <button type="button" aria-label="Cancel report" onClick={onCancelReport}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            aria-label="Moderation report reason"
            type="text"
            required
            minLength={5}
            value={reportReason}
            onChange={(e) => onChangeReportReason(e.target.value)}
            placeholder="Describe reason (e.g., spam, unsafe advice, misinformation)..."
            className="w-full rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs"
          />
          <Button type="submit" size="sm" variant="danger">
            Submit Moderation Report
          </Button>
        </form>
      )}
    </Card>
  );
}
