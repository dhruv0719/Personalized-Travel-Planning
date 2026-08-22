"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Compass, 
  PlusCircle, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  Search,
  Filter,
  ArrowUpDown
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { Trip, City } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { TripCard } from "@/components/trips/TripCard";
import { Button } from "@/components/ui/Button";

export default function DashboardPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [tripData, cityData] = await Promise.all([
          ApiClient.getTrips(),
          ApiClient.getCities({ sort_by: "popularity" })
        ]);
        setTrips(tripData);
        setCities(cityData.slice(0, 4));
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredTrips = trips.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    (t.description && t.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-fade-in">
      {/* Dashboard Banner Hero */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-slate-950/80 to-slate-950/60 z-10" />
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600&auto=format&fit=crop&q=80"
          alt="GlobeTrotter Travel"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 max-w-2xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold border border-brand-500/30">
            <Sparkles className="w-3.5 h-3.5 text-accent-400" />
            <span>Welcome back, {user?.full_name || "Explorer"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Where to next?
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Organize multi-city routes, track budgets effortlessly, and share day-by-day itineraries with companions.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/trips/new"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-400 hover:to-brand-500 text-slate-950 font-bold text-sm shadow-lg shadow-brand-500/20 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Plan New Trip</span>
            </Link>
            <Link
              href="/explore/cities"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-semibold text-sm border border-slate-700 transition-all"
            >
              <Compass className="w-4 h-4 text-brand-400" />
              <span>Explore Destinations</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Search & Quick Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl glass-panel border border-slate-800/80">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search trips, places, or itineraries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Link
            href="/trips"
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 border border-slate-800 rounded-xl transition-colors"
          >
            All Trips ({trips.length})
          </Link>
        </div>
      </div>

      {/* Top Regional Selections */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Top Regional Selections</h2>
            <p className="text-xs text-slate-400">Popular destinations trending this week</p>
          </div>
          <Link href="/explore/cities" className="text-xs font-semibold text-brand-400 hover:underline">
            See all
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cities.map((city) => (
            <Link
              key={city.id}
              href={`/explore/cities?country=${encodeURIComponent(city.country)}`}
              className="glass-card rounded-2xl overflow-hidden group border border-slate-800/80 hover:border-brand-500/40 transition-all flex flex-col justify-between"
            >
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src={city.image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600"}
                  alt={city.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3">
                  <h4 className="text-base font-bold text-white">{city.name}</h4>
                  <span className="text-[11px] text-brand-400 font-medium">{city.country}</span>
                </div>
              </div>
              <div className="p-3 text-xs text-slate-400 flex items-center justify-between">
                <span>Cost Index: {city.cost_index}/100</span>
                <span className="text-brand-400 font-semibold">{city.popularity_score}% Popular</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* User's Recent Trips */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Your Trips & Itineraries</h2>
            <p className="text-xs text-slate-400">Manage, build, and view your travel itineraries</p>
          </div>
          <Link href="/trips/new" className="text-xs font-semibold text-brand-400 hover:underline">
            + Plan New Trip
          </Link>
        </div>

        {filteredTrips.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800 space-y-4">
            <Compass className="w-12 h-12 text-slate-600 mx-auto animate-spin-slow" />
            <h3 className="text-lg font-bold text-white">No trips created yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Start building your first custom multi-city itinerary now!
            </p>
            <Link
              href="/trips/new"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-brand-500 text-slate-950 font-bold text-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Your First Trip</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
