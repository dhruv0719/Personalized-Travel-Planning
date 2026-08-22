"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Compass, 
  MapPin, 
  Calendar, 
  DollarSign, 
  ArrowRight, 
  Sparkles, 
  Users, 
  CheckCircle2, 
  Globe2,
  ChevronRight
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { City, CommunityPost } from "@/lib/types";

export default function LandingPage() {
  const [popularCities, setPopularCities] = useState<City[]>([]);
  const [recentStories, setRecentStories] = useState<CommunityPost[]>([]);

  useEffect(() => {
    ApiClient.getCities({ sort_by: "popularity" })
      .then((cities) => setPopularCities(cities.slice(0, 4)))
      .catch(() => {});

    ApiClient.getCommunityPosts()
      .then((posts) => setRecentStories(posts.slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full glass-panel border border-brand-500/30 text-brand-300 text-xs font-semibold animate-fade-in shadow-inner">
              <Sparkles className="w-3.5 h-3.5 text-accent-400" />
              <span>Next-Gen Travel Planning & Dynamic Itineraries</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
              Design your dream trip,{" "}
              <span className="bg-gradient-to-r from-brand-400 via-teal-300 to-accent-400 bg-clip-text text-transparent">
                stop by stop.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              GlobeTrotter simplifies complex multi-city journeys with intelligent day-wise itineraries, automatic budget breakdowns, calendar sync, and collaborative sharing.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
              <Link
                href="/trips/new"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500 text-slate-950 font-bold text-sm shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2 transform hover:-translate-y-0.5 transition-all"
              >
                <Compass className="w-4 h-4" />
                <span>Plan a New Trip</span>
              </Link>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-semibold text-sm border border-slate-700/80 flex items-center justify-center gap-2 transition-all"
              >
                <span>View Dashboard</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>

        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-brand-500/10 blur-[120px] pointer-events-none -z-0" />
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-16 border-t border-slate-900 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Multi-City Sequencing</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Add stops, reorder destination flow seamlessly with drag & drop, and keep day counts perfectly aligned.
              </p>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-accent-500/15 border border-accent-500/30 flex items-center justify-center text-accent-400">
                <DollarSign className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Automated Cost Breakdown</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Real-time tracking of transport, stays, dining, and activities with daily average spend calculation.
              </p>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Interactive Calendar Grid</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Visualize scheduled time slots, morning-to-night activity flows, and export shareable public links.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Top Regional Selections */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">
              Top Regional Selections
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Curated global destinations ready to be added to your custom itinerary
            </p>
          </div>
          <Link
            href="/explore/cities"
            className="flex items-center text-xs font-semibold text-brand-400 hover:text-brand-300 gap-1"
          >
            <span>Explore all cities</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularCities.map((city) => (
            <Link
              key={city.id}
              href={`/explore/cities?country=${encodeURIComponent(city.country)}`}
              className="glass-card rounded-2xl overflow-hidden group border border-slate-800/80 flex flex-col justify-between"
            >
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={city.image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600"}
                  alt={city.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <h4 className="text-lg font-bold text-white">{city.name}</h4>
                  <span className="text-xs text-brand-400 font-medium">{city.country}</span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {city.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Community Spotlight */}
      <section className="py-16 border-t border-slate-900 bg-slate-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <Users className="w-6 h-6 text-brand-400" />
                Community Itineraries & Stories
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Real travelers sharing itineraries and secret vantage points
              </p>
            </div>
            <Link
              href="/community"
              className="flex items-center text-xs font-semibold text-brand-400 hover:text-brand-300 gap-1"
            >
              <span>View Community Feed</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentStories.map((post) => (
              <div key={post.id} className="glass-card rounded-2xl p-5 border border-slate-800/80 flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="text-base font-bold text-white line-clamp-1">{post.title}</h4>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                    {post.content}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-500">
                  <span>By {post.author?.full_name || "GlobeTrotter Explorer"}</span>
                  <span className="text-brand-400 font-semibold">❤️ {post.likes_count} likes</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
