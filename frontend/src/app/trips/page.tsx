"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Search, Compass, Share2, Crown } from "lucide-react";
import { ApiClient } from "@/lib/api";
import { Trip } from "@/lib/types";
import { TripCard } from "@/components/trips/TripCard";
import { Button } from "@/components/ui/Button";

export default function TripsListingPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "ongoing" | "upcoming" | "completed">("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadTrips = async () => {
    try {
      const data = await ApiClient.getTrips();
      setTrips(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const handleDeleteTrip = async (id: string) => {
    if (!confirm("Are you sure you want to delete this trip?")) return;
    try {
      await ApiClient.deleteTrip(id);
      await loadTrips();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleShareTrip = async (id: string) => {
    try {
      const res = await ApiClient.createShareLink(id);
      const url = `${window.location.origin}${res.public_url}`;
      navigator.clipboard.writeText(url);
      alert(`Public share link copied to clipboard!\n${url}`);
    } catch (e: any) {
      alert(e.message);
    }
  };

  const filteredTrips = trips.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(search.toLowerCase()));

    if (!matchesSearch) return false;
    if (activeTab === "all") return true;
    return t.status === activeTab;
  });

  const ongoingTrips = trips.filter((t) => t.status === "ongoing");
  const upcomingTrips = trips.filter((t) => t.status === "upcoming");
  const completedTrips = trips.filter((t) => t.status === "completed");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">My Trips & Itineraries</h1>
          <p className="text-sm sm:text-base text-slate-300">
            Access, build, and organize your active, upcoming, and archived travel plans.
          </p>
        </div>
        <Link
          href="/trips/new"
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-gold-400 via-amber-500 to-gold-400 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black text-sm shadow-xl shadow-gold-500/20 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Plan New Journey</span>
        </Link>
      </div>

      {/* Segmented Tab Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex items-center p-1.5 rounded-2xl bg-slate-900 border border-slate-800 w-full sm:w-auto shadow-md">
          {[
            { key: "all", label: `All (${trips.length})` },
            { key: "ongoing", label: `Active (${ongoingTrips.length})` },
            { key: "upcoming", label: `Upcoming (${upcomingTrips.length})` },
            { key: "completed", label: `Archived (${completedTrips.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all ${
                activeTab === tab.key
                  ? "bg-gradient-to-r from-gold-400 to-amber-500 text-slate-950 shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search your journeys by name or destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-gold-500 shadow-inner"
          />
        </div>
      </div>

      {/* Trips Grid */}
      {isLoading ? (
        <div className="py-24 text-center text-slate-400 text-sm">
          <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Loading your journeys...</p>
        </div>
      ) : filteredTrips.length === 0 ? (
        <div className="glass-panel rounded-3xl p-14 text-center border border-white/10 space-y-5 shadow-2xl">
          <Compass className="w-16 h-16 text-gold-400/60 mx-auto" />
          <h3 className="text-xl font-bold text-white">No trips found in this category</h3>
          <p className="text-sm text-slate-300 max-w-md mx-auto">Ready to embark on a new luxury adventure? Pick a starting city or choose from our 1-click curated templates.</p>
          <Link
            href="/trips/new"
            className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-gold-400 to-amber-500 text-slate-950 font-black text-sm shadow-lg hover:scale-105 transition-all"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Create Journey</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTrips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onDelete={handleDeleteTrip}
              onShare={handleShareTrip}
            />
          ))}
        </div>
      )}
    </div>
  );
}
