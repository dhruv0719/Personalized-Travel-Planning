"use client";

import React, { useEffect, useState } from "react";
import { Users, Heart, MessageSquare, Search, PlusCircle, Sparkles, Send } from "lucide-react";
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
    try {
      const res = await ApiClient.likeCommunityPost(postId);
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, likes_count: res.likes_count } : p))
      );
    } catch (e) {
      console.error(e);
    } finally {
      setLikingPostId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="brand">Community Hub</Badge>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Traveler Community & Stories</h1>
          <p className="text-xs text-slate-400 mt-1">
            Exchange tips, discover hidden viewpoints, and get inspired by peer itineraries.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsCreateModalOpen(true)}
          className="self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4 mr-1" />
          <span>Share Travel Story</span>
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search travel stories, destinations, tips..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
        />
      </div>

      {/* Posts Feed */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-400 text-xs">Loading community feed...</div>
      ) : posts.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800 space-y-4">
          <Users className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No community stories found</h3>
          <p className="text-xs text-slate-400">Be the first traveler to share hidden gems or tips with the community!</p>
          <Button variant="primary" onClick={() => setIsCreateModalOpen(true)}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            <span>Share Your First Story</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <div
              key={post.id}
              className="glass-card rounded-2xl overflow-hidden group border border-slate-800 flex flex-col justify-between"
            >
              {post.image_url && (
                <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                  <img
                    src={post.image_url}
                    alt={post.title}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80";
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                </div>
              )}

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-white group-hover:text-brand-300 transition-colors break-words break-all">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-4 break-words">
                    {post.content}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center space-x-2 min-w-0">
                    <img
                      src={post.author?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60"}
                      alt="Author"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60";
                      }}
                      className="w-6 h-6 rounded-full border border-brand-500/50 object-cover shrink-0"
                    />
                    <span className="text-[11px] font-semibold text-slate-300 truncate">
                      {post.author?.full_name || "Explorer"}
                    </span>
                  </div>

                  <button
                    onClick={() => handleLike(post.id)}
                    disabled={likingPostId === post.id}
                    className="flex items-center gap-1 text-slate-400 hover:text-red-400 disabled:opacity-50 transition-colors px-2 py-1 rounded-lg hover:bg-slate-800"
                  >
                    <Heart className="w-3.5 h-3.5 text-accent-400 fill-accent-400/20" />
                    <span className="font-semibold text-white">{post.likes_count}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Create Post */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Share Your Travel Experience"
      >
        <form onSubmit={handleCreatePost} className="space-y-4">
          <Input
            label="Story Title"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            placeholder="E.g. Hidden sunset cafe overlooking the Colosseum"
            required
          />

          <Input
            label="Cover Image URL"
            value={postImageUrl}
            onChange={(e) => setPostImageUrl(e.target.value)}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Story Content & Recommendations
            </label>
            <textarea
              rows={4}
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="Share the details, how to get there, ticket prices, and tips..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              required
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? "Publishing..." : "Publish Story"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
