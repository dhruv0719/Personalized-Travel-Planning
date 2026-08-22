"use client";

import React, { useEffect, useState } from "react";
import { 
  Users, 
  Heart, 
  MessageSquare, 
  Search, 
  PlusCircle, 
  Sparkles, 
  Send, 
  Crown, 
  Share2, 
  MapPin, 
  ThumbsUp,
  Flame,
  Bookmark,
  Calendar
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { CommunityPost } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

export default function CommunityPage() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [search, setSearch] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [likingPostId, setLikingPostId] = useState<string | null>(null);

  // Form
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postImageUrl, setPostImageUrl] = useState("https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80");

  const loadPosts = async () => {
    try {
      const data = await ApiClient.getCommunityPosts({ search: search || undefined });
      setPosts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, [search]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await ApiClient.createCommunityPost({
        title: postTitle,
        content: postContent,
        image_url: postImageUrl,
      });
      setIsCreateModalOpen(false);
      setPostTitle("");
      setPostContent("");
      await loadPosts();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (likingPostId === postId) return;
    setLikingPostId(postId);

    const isAlreadyLiked = likedPosts[postId];
    setLikedPosts((prev) => ({ ...prev, [postId]: !isAlreadyLiked }));
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likes_count: isAlreadyLiked ? Math.max(0, p.likes_count - 1) : p.likes_count + 1 }
          : p
      )
    );

    try {
      await ApiClient.likeCommunityPost(postId);
    } catch (e) {
      console.error(e);
    } finally {
      setLikingPostId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in bg-black">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-neutral-800 space-y-6 shadow-2xl bg-black">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="gold">VIP Global Explorer Hub</Badge>
              <span className="text-xs text-slate-400 font-medium">Stories & Itinerary Highlights</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">Traveler Community & Stories</h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Exchange secret viewpoints, discover hidden rooftop cafes, and get inspired by peer travelers from around the globe.
            </p>
          </div>

          <Button
            variant="gold"
            size="lg"
            onClick={() => setIsCreateModalOpen(true)}
            className="self-start sm:self-auto px-8 py-4 text-sm font-black rounded-2xl shadow-xl shadow-gold-500/20"
          >
            <PlusCircle className="w-5 h-5 mr-2" />
            <span>Share Travel Story</span>
          </Button>
        </div>

        {/* Search & Topic Filters */}
        <div className="pt-4 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search stories, hidden spots, Tokyo, Santorini..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-700 rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-300 overflow-x-auto w-full sm:w-auto pb-1">
            <span className="text-gold-400 font-black flex items-center gap-1 shrink-0">
              <Flame className="w-4 h-4 text-gold-400" /> Trending:
            </span>
            <button onClick={() => setSearch("Santorini")} className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-gold-400 transition-colors shrink-0">#Santorini</button>
            <button onClick={() => setSearch("Tokyo")} className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-gold-400 transition-colors shrink-0">#Tokyo</button>
            <button onClick={() => setSearch("Kutch")} className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-gold-400 transition-colors shrink-0">#RannOfKutch</button>
            <button onClick={() => setSearch("Switzerland")} className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-gold-400 transition-colors shrink-0">#SwissAlps</button>
            <button onClick={() => setSearch("")} className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-slate-500 text-slate-400 transition-colors shrink-0">Clear</button>
          </div>
        </div>
      </div>

      {/* Posts Feed Grid */}
      {isLoading ? (
        <div className="py-24 text-center text-slate-300 text-sm">
          <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Loading community stories...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 text-slate-300 text-sm bg-neutral-950 rounded-3xl border border-neutral-800 space-y-4">
          <Users className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No community stories found</h3>
          <p className="text-xs text-slate-400">Be the first traveler to share hidden gems or tips with the community!</p>
          <Button variant="gold" onClick={() => setIsCreateModalOpen(true)}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            <span>Share Your First Story</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => {
            const isLiked = likedPosts[post.id];
            return (
              <div
                key={post.id}
                className="glass-card rounded-3xl overflow-hidden group border border-neutral-800 flex flex-col justify-between hover:border-gold-500/50 transition-all shadow-2xl bg-black hover:scale-[1.01]"
              >
                {post.image_url && (
                  <div className="relative h-64 w-full overflow-hidden bg-neutral-950">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80";
                      }}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <span className="text-xs font-black uppercase px-3 py-1 rounded-full bg-black/85 text-emerald-400 border border-emerald-500/40 shadow-md">
                        Travel Story
                      </span>
                    </div>
                    <div className="absolute top-4 right-4">
                      <button
                        onClick={() => handleLike(post.id)}
                        disabled={likingPostId === post.id}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md border font-black text-xs shadow-lg transition-all ${
                          isLiked
                            ? "bg-rose-500 text-white border-rose-400 scale-105 shadow-rose-500/30"
                            : "bg-black/80 text-white border-white/20 hover:border-gold-400 hover:text-gold-300"
                        }`}
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? "fill-white" : ""}`} />
                        <span>{post.likes_count}</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2.5">
                    <h3 className="text-xl font-black text-white group-hover:text-gold-300 transition-colors leading-snug break-words">
                      {post.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal line-clamp-4 break-words">
                      {post.content}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-neutral-800 flex items-center justify-between text-xs sm:text-sm text-slate-300">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={post.author?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                          alt="Author"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100";
                          }}
                          className="w-8 h-8 rounded-full border-2 border-gold-400 object-cover"
                        />
                        <div className="absolute -bottom-1 -right-1 bg-gold-400 text-black rounded-full p-0.5 shadow-sm">
                          <ThumbsUp className="w-2.5 h-2.5" />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-white block truncate">
                          {post.author?.full_name || "Global Explorer"}
                        </span>
                        <span className="text-[11px] text-emerald-400 font-semibold block">Verified Traveler</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleLike(post.id)}
                      disabled={likingPostId === post.id}
                      className={`flex items-center gap-1.5 font-bold transition-colors px-3 py-1.5 rounded-xl border shrink-0 ${
                        isLiked ? "bg-rose-500/20 text-rose-300 border-rose-500/40" : "bg-neutral-900 text-slate-300 hover:text-gold-300 border-neutral-800"
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? "fill-rose-500 text-rose-500" : "text-slate-400"}`} />
                      <span>{post.likes_count} Likes</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Create Community Post */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Share Your Travel Story"
      >
        <form onSubmit={handleCreatePost} className="space-y-5">
          <Input
            label="Story Title / Headline"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            placeholder="E.g. Secret Sunset Spot in Oia without the crowds"
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Story / Tips / Hidden Highlights
            </label>
            <textarea
              rows={4}
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="Share what you discovered, recommended timings, best local food spots, and insider advice..."
              className="w-full bg-neutral-900 border border-neutral-700 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500"
              required
            />
          </div>

          <Input
            label="Cover Photo URL (High-Res Image)"
            value={postImageUrl}
            onChange={(e) => setPostImageUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            required
          />

          {postImageUrl && (
            <div className="relative h-36 w-full rounded-2xl overflow-hidden border border-neutral-700 bg-neutral-950">
              <img src={postImageUrl} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}

          <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
            <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" className="px-6 font-black" disabled={isSubmitting}>
              {isSubmitting ? "Publishing..." : "Publish Story"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
