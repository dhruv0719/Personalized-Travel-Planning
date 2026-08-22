"use client";

import React, { useEffect, useState } from "react";
import { 
  ShieldCheck, 
  Users, 
  MapPin, 
  Compass, 
  TrendingUp, 
  Activity as ActivityIcon, 
  Calendar,
  Layers,
  Sparkles,
  Crown
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { AdminAnalytics } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    ApiClient.getAdminAnalytics()
      .then(setAnalytics)
      .catch((e) => console.error(e))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading || !analytics) {
    return <div className="py-20 text-center text-slate-400 text-xs">Loading VIP analytics dashboard...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="gold">Platform Intelligence Suite</Badge>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-gold-400" />
            <span>Platform Overview & Usage Trends</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor app adoption, destination popularity, and traveler itinerary creation statistics.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-2 hover:border-gold-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Registered Explorers</span>
            <Users className="w-4 h-4 text-gold-400" />
          </div>
          <div className="text-3xl font-black text-white">{analytics.total_users}</div>
          <span className="text-[11px] text-brand-300 font-bold">+18% this month</span>
        </div>

        <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-2 hover:border-brand-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Trips Created</span>
            <Compass className="w-4 h-4 text-brand-400" />
          </div>
          <div className="text-3xl font-black text-white">{analytics.total_trips}</div>
          <span className="text-[11px] text-brand-300 font-bold">+24% new plans</span>
        </div>

        <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-2 hover:border-royal-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">City Stops Connected</span>
            <MapPin className="w-4 h-4 text-royal-400" />
          </div>
          <div className="text-3xl font-black text-white">{analytics.total_stops}</div>
          <span className="text-[11px] text-slate-400 font-medium">Multi-city routes</span>
        </div>

        <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-2 hover:border-gold-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Scheduled Activities</span>
            <ActivityIcon className="w-4 h-4 text-accent-400" />
          </div>
          <div className="text-3xl font-black text-white">{analytics.total_activities_planned}</div>
          <span className="text-[11px] text-gold-400 font-bold">Tours & Events</span>
        </div>
      </div>

      {/* Analytics Visuals & Popular Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Cities */}
        <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-white/10 space-y-4 shadow-xl">
          <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-400" />
            <span>Top Visited Cities</span>
          </h2>

          <div className="space-y-3">
            {analytics.popular_cities.map((c, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-brand-500/30 transition-all"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 text-center font-black text-gold-400 text-xs">#{i + 1}</span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{c.name}</h4>
                    <span className="text-[11px] text-slate-400">{c.country}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-brand-300 bg-brand-500/10 px-2.5 py-1 rounded-lg border border-brand-500/30">{c.score}% Score</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Activities */}
        <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-white/10 space-y-4 shadow-xl">
          <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <ActivityIcon className="w-4 h-4 text-gold-400" />
            <span>Top Booked Experiences</span>
          </h2>

          <div className="space-y-3">
            {analytics.popular_activities.map((a, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-gold-500/30 transition-all"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 text-center font-black text-gold-400 text-xs">#{i + 1}</span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{a.name}</h4>
                    <span className="text-[11px] text-slate-400">{a.category}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-gold-400 bg-gold-500/10 px-2.5 py-1 rounded-lg border border-gold-500/30">{a.score}% Score</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
