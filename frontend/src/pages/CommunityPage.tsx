import React, { useEffect, useState } from "react";
import { Flag, Heart, MessageSquarePlus, Users, X } from "lucide-react";
import { Badge, Button, Card, Skeleton } from "@/components/ui/primitives";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { api } from "@/services/api";
import { CommunityPost } from "@/types";

const CATEGORIES = [
  { id: "all", label: "All Initiatives" },
  { id: "apartment_challenge", label: "Apartment Challenges" },
  { id: "school", label: "School Eco-Clubs" },
  { id: "plantation", label: "Tree Plantation" },
  { id: "cleanliness", label: "Neighborhood Cleanliness" },
  { id: "awareness", label: "Public Awareness" },
];

export function CommunityPage() {
  const { user } = useAuth();
  const { cities, selectedCityId } = useLocationContext();
  const { t } = useLanguage();

  const [filterCity, setFilterCity] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [postCategory, setPostCategory] = useState("apartment_challenge");
  const [postCityId, setPostCityId] = useState(selectedCityId);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [reportingPostId, setReportingPostId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState("");

  const loadPosts = async () => {
    setLoading(true);
    try {
      const res = await api.getCommunityPosts(filterCity, filterCategory);
      setPosts(res.posts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts();
  }, [filterCity, filterCategory]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await api.createCommunityPost({
        city_id: postCityId,
        category: postCategory,
        title,
        content,
      });
      setTitle("");
      setContent("");
      setStatusMsg("Community initiative published!");
      await loadPosts();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not publish post.");
    }
  };

  const handleLike = async (id: number) => {
    const res = await api.likeCommunityPost(id);
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likes_count: res.likes_count } : p)));
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingPostId || reportReason.trim().length < 5) return;
    const res = await api.reportCommunityPost(reportingPostId, reportReason.trim());
    setStatusMsg(res.message);
    setReportingPostId(null);
    setReportReason("");
    await loadPosts();
  };

  return (
    <div className="space-y-5">
      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-5 w-5 text-forest" /> {t.communityTitle}
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            City-based clean-air groups, RWA no-idling challenges, school awareness &amp; tree drives.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter community posts by city"
            value={filterCity}
            onChange={(e) => setFilterCity(e.target.value)}
            className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
          >
            <option value="all">All Indian Cities</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.city}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter community posts by category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {statusMsg && (
        <div role="status" className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs text-emerald-900">
          {statusMsg}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* New Initiative Form */}
        <Card className="lg:col-span-4 p-5 space-y-3 h-fit">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquarePlus className="h-4 w-4 text-forest" /> Share Local Initiative
          </h2>
          {!user && (
            <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-200">
              Sign in on Settings to post your neighborhood, school, or apartment community drive.
            </p>
          )}
          <form onSubmit={handleCreatePost} className="space-y-3 text-sm">
            <select
              aria-label="Initiative city"
              value={postCityId}
              onChange={(e) => setPostCityId(e.target.value)}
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
              onChange={(e) => setPostCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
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
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g., Sunday Cycling Club in Pune)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            />

            <textarea
              aria-label="Initiative description"
              required
              minLength={10}
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Describe the clean-air activity and how neighbors can join..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            />

            {errorMsg && (
              <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                {errorMsg}
              </div>
            )}

            <Button type="submit" disabled={!user} className="w-full">
              Publish Initiative
            </Button>
          </form>
        </Card>

        {/* Community Feed */}
        <div className="lg:col-span-8 space-y-4">
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : posts.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500">
              No initiatives match this filter yet.
            </Card>
          ) : (
            posts.map((post) => (
              <Card key={post.id} className="p-5 space-y-2.5">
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
                      onClick={() => void handleLike(post.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Heart className="h-3.5 w-3.5" /> {post.likes_count}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReportingPostId(post.id);
                        setReportReason("");
                      }}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-red-700"
                    >
                      <Flag className="h-3.5 w-3.5" /> Report
                    </button>
                  </div>
                </div>

                {reportingPostId === post.id && (
                  <form
                    onSubmit={handleSubmitReport}
                    className="mt-2 rounded-2xl border border-red-200 bg-red-50/70 p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-red-950">
                      <span>Report Post for Moderation</span>
                      <button
                        type="button"
                        aria-label="Cancel report"
                        onClick={() => setReportingPostId(null)}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      aria-label="Moderation report reason"
                      type="text"
                      required
                      minLength={5}
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Describe reason (e.g., spam, unsafe advice, misinformation)..."
                      className="w-full rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs"
                    />
                    <Button type="submit" size="sm" variant="danger">
                      Submit Moderation Report
                    </Button>
                  </form>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
