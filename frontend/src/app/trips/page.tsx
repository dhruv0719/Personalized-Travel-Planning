"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Search, Compass, Share2 } from "lucide-react";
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
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">My Trips</h1>
          <p className="text-xs text-slate-400 mt-1">
            Access, build, and organize your ongoing, upcoming, and completed travel plans.
          </p>
        </div>
        <Link
          href="/trips/new"
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs shadow-lg shadow-brand-500/20 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Plan New Trip</span>
        </Link>
      </div>

      {/* Segmented Tab Filter & Search Bar (Mockup Screen 6) */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 w-full sm:w-auto">
          {[
            { key: "all", label: `All (${trips.length})` },
            { key: "ongoing", label: `Ongoing (${ongoingTrips.length})` },
            { key: "upcoming", label: `Upcoming (${upcomingTrips.length})` },
            { key: "completed", label: `Completed (${completedTrips.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === tab.key
                  ? "bg-brand-500 text-slate-950 shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search trips..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Trips Grid */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-400 text-xs">Loading trips...</div>
      ) : filteredTrips.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800 space-y-4">
          <Compass className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No trips found in this category</h3>
          <p className="text-xs text-slate-400">Ready to embark on a new adventure?</p>
          <Link
            href="/trips/new"
            className="inline-flex items-center space-x-2 px-5 py-2 rounded-lg bg-brand-500 text-slate-950 font-bold text-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Trip</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
