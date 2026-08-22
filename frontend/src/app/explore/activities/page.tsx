"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, Clock, DollarSign, Sparkles, Filter, Plus, ArrowLeft } from "lucide-react";
import { ApiClient } from "@/lib/api";
import { Activity, Trip } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatIndianDate } from "@/lib/date";

function ExploreActivitiesContent() {
  const searchParams = useSearchParams();
  const initialCityId = searchParams.get("city_id") || "";

  const [activities, setActivities] = useState<Activity[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCityId, setSelectedCityId] = useState(initialCityId);
  const [isLoading, setIsLoading] = useState(true);

  // Add to Trip Modal
  const [selectedActivityForTrip, setSelectedActivityForTrip] = useState<Activity | null>(null);
  const [userTrips, setUserTrips] = useState<Trip[]>([]);
  const [targetTripId, setTargetTripId] = useState("");

  useEffect(() => {
    const fetchActivities = async () => {
      setIsLoading(true);
      try {
        const data = await ApiClient.getActivities({
          search: search || undefined,
          city_id: selectedCityId || undefined,
          category: selectedCategory === "all" ? undefined : selectedCategory,
        });
        setActivities(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchActivities();
  }, [search, selectedCategory, selectedCityId]);

  const handleOpenAddToTrip = async (act: Activity) => {
    setSelectedActivityForTrip(act);
    try {
      const trips = await ApiClient.getTrips();
      setUserTrips(trips);
      if (trips.length > 0) {
        setTargetTripId(trips[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmAddToTrip = () => {
    if (!targetTripId) return;
    window.location.href = `/trips/${targetTripId}/build`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="accent">Screen 8: Activities & Sights</Badge>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Search Activities & Tours</h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse things to do categorized by interest, budget, and estimated duration.
          </p>
        </div>
        <Link
          href="/explore/cities"
          className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 font-semibold self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cities Directory</span>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search activity name (e.g. Eiffel Tower, Parasailing, Sushi)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Categories</option>
            <option value="Sightseeing">Sightseeing</option>
            <option value="Food">Food & Dining</option>
            <option value="Adventure">Adventure & Sports</option>
            <option value="Culture">Culture & History</option>
            <option value="Nature">Nature & Outdoors</option>
            <option value="Entertainment">Entertainment</option>
          </select>
        </div>
      </div>

      {/* Activity Cards List */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-400 text-xs">Loading activities...</div>
      ) : activities.length === 0 ? (
        <div className="text-center py-16 text-slate-500 text-xs">No activities found matching criteria.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map((act) => (
            <div
              key={act.id}
              className="glass-card rounded-2xl overflow-hidden group border border-slate-800 flex flex-col justify-between"
            >
              <div className="relative h-44 w-full overflow-hidden">
                <img
                  src={act.image_url || "https://images.unsplash.com/photo-1543349689-9a4d426bee8e?w=600"}
                  alt={act.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <Badge variant="accent">{act.category}</Badge>
                </div>
                <div className="absolute bottom-3 right-3 text-sm font-bold text-emerald-400 bg-slate-950/80 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                  ${act.estimated_cost}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-brand-300 transition-colors">
                    {act.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {act.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-brand-400" />
                    {act.duration_minutes || 120} mins
                  </span>
                  <span className="text-brand-400 font-semibold">{act.popularity_score}% Rating</span>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => handleOpenAddToTrip(act)}
                >
                  <Plus className="w-3.5 h-3.5 mr-1 text-brand-400" />
                  <span>Add to Trip Itinerary</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add to Trip */}
      <Modal
        isOpen={selectedActivityForTrip !== null}
        onClose={() => setSelectedActivityForTrip(null)}
        title="Add Activity to Trip"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-300">
            Select which trip you want to schedule <strong className="text-white">{selectedActivityForTrip?.name}</strong> into:
          </p>

          <select
            value={targetTripId}
            onChange={(e) => setTargetTripId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
          >
            {userTrips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({formatIndianDate(t.start_date)})
              </option>
            ))}
          </select>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
            <Button variant="ghost" onClick={() => setSelectedActivityForTrip(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmAddToTrip}>
              Open in Itinerary Builder
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function ExploreActivitiesPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs text-slate-400">Loading activities...</div>}>
      <ExploreActivitiesContent />
    </Suspense>
  );
}
