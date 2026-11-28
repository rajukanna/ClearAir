import React, { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { CommunityPostCard } from "@/components/community/CommunityPostCard";
import { CommunityPostForm } from "@/components/community/CommunityPostForm";
import { Card, Skeleton } from "@/components/ui/primitives";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { api } from "@/services/api";
import { CommunityPost } from "@/types";
import { getErrorMessage } from "@/utils/errors";

const CATEGORIES = [
  { id: "all", label: "All Initiatives" },
  { id: "apartment_challenge", label: "Apartment Challenges" },
  { id: "school", label: "School Eco-Clubs" },
  { id: "plantation", label: "Tree Plantation" },
  { id: "cleanliness", label: "Neighborhood Cleanliness" },
  { id: "awareness", label: "Public Awareness" },
];

/** Indian city-based clean-air community initiatives hub with safe UGC moderation. */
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
      setErrorMsg(getErrorMessage(err, "Could not publish post."));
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
        <CommunityPostForm
          isAuthenticated={Boolean(user)}
          cities={cities}
          categories={CATEGORIES}
          postCityId={postCityId}
          postCategory={postCategory}
          title={title}
          content={content}
          errorMsg={errorMsg}
          onChangeCity={setPostCityId}
          onChangeCategory={setPostCategory}
          onChangeTitle={setTitle}
          onChangeContent={setContent}
          onSubmit={handleCreatePost}
        />

        <div className="lg:col-span-8 space-y-4">
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : posts.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500">
              No initiatives match this filter yet.
            </Card>
          ) : (
            posts.map((post) => (
              <CommunityPostCard
                key={post.id}
                post={post}
                isReporting={reportingPostId === post.id}
                reportReason={reportReason}
                onLike={(id) => void handleLike(id)}
                onStartReport={(id) => {
                  setReportingPostId(id);
                  setReportReason("");
                }}
                onCancelReport={() => setReportingPostId(null)}
                onChangeReportReason={setReportReason}
                onSubmitReport={handleSubmitReport}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
