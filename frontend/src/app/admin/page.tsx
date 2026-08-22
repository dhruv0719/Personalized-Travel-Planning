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
  Sparkles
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
    return <div className="py-20 text-center text-slate-400 text-xs">Loading analytics dashboard...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="warning">Screen 12: Admin Analytics</Badge>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-brand-400" />
            <span>Platform Overview & Usage Trends</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor app adoption, destination popularity, and traveler itinerary creation statistics.
          </p>
        </div>
      </div>

      {/* Metrics Row (Mockup Screen 12) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Registered Explorers</span>
            <Users className="w-4 h-4 text-brand-400" />
          </div>
          <div className="text-2xl font-black text-white">{analytics.total_users}</div>
          <span className="text-[11px] text-emerald-400 font-semibold">+18% this month</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Trips Created</span>
            <Compass className="w-4 h-4 text-accent-400" />
          </div>
          <div className="text-2xl font-black text-white">{analytics.total_trips}</div>
          <span className="text-[11px] text-emerald-400 font-semibold">+24% new plans</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">City Stops Connected</span>
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{analytics.total_stops}</div>
          <span className="text-[11px] text-slate-400 font-medium">Multi-city routes</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Scheduled Activities</span>
            <ActivityIcon className="w-4 h-4 text-pink-400" />
          </div>
          <div className="text-2xl font-black text-white">{analytics.total_activities_planned}</div>
          <span className="text-[11px] text-brand-400 font-semibold">Tours & Events</span>
        </div>
      </div>

      {/* Analytics Visuals & Popular Lists (Mockup Screen 12) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Cities */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-400" />
            <span>Top Visited Cities</span>
          </h2>

          <div className="space-y-3">
            {analytics.popular_cities.map((c, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/80"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 text-center font-bold text-slate-500 text-xs">{i + 1}</span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{c.name}</h4>
                    <span className="text-[11px] text-slate-400">{c.country}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-brand-400">{c.score}% Score</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Activities */}
        <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <ActivityIcon className="w-4 h-4 text-accent-400" />
            <span>Top Booked Experiences</span>
          </h2>

          <div className="space-y-3">
            {analytics.popular_activities.map((a, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/80"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 text-center font-bold text-slate-500 text-xs">{i + 1}</span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{a.name}</h4>
                    <span className="text-[11px] text-slate-400">{a.category}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-accent-400">{a.score}% Score</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
