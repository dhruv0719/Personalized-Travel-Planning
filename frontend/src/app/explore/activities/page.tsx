"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Clock, DollarSign, Sparkles, Filter, Plus, ArrowLeft, Crown } from "lucide-react";
import { ApiClient } from "@/lib/api";
import { Activity, Trip } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatIndianDate } from "@/lib/date";

export default function ExploreActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCityId, setSelectedCityId] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Add to Trip Modal
  const [selectedActivityForTrip, setSelectedActivityForTrip] = useState<Activity | null>(null);
  const [userTrips, setUserTrips] = useState<Trip[]>([]);
  const [targetTripId, setTargetTripId] = useState("");

  const categories = [
    { label: "All Experiences", value: "all" },
    { label: "🏛️ Sightseeing", value: "Sightseeing" },
    { label: "🍽️ Food & Dining", value: "Food" },
    { label: "🏄‍♂️ Adventure", value: "Adventure" },
    { label: "🎨 Culture", value: "Culture" },
    { label: "🌲 Nature", value: "Nature" },
  ];

  useEffect(() => {
    let initialCityId = "";
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      initialCityId = urlParams.get("city_id") || "";
      if (initialCityId) setSelectedCityId(initialCityId);
    }

    const fetchActivities = async () => {
      setIsLoading(true);
      try {
        const data = await ApiClient.getActivities({
          search: search || undefined,
          city_id: initialCityId || selectedCityId || undefined,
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in bg-black">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="gold">Curated Experiences & Tours</Badge>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Search Activities & Tours</h1>
          <p className="text-sm text-slate-300 mt-1">
            Browse things to do categorized by interest, budget, and estimated duration.
          </p>
        </div>
        <Link
          href="/explore/cities"
          className="flex items-center gap-1.5 text-xs text-gold-400 hover:text-gold-300 font-bold self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cities Directory</span>
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === cat.value
                ? "bg-gradient-to-r from-gold-400 to-amber-500 text-black font-black shadow-gold-glow"
                : "bg-neutral-900 text-slate-300 hover:text-white border border-neutral-800 hover:border-neutral-700"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel rounded-2xl p-4 border border-neutral-800 bg-black">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search activity name (e.g. Amber Fort, Taj Mahal, Eiffel Tower, Parasailing)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500"
          />
        </div>
      </div>

      {/* Activity Cards List */}
      {isLoading ? (
        <div className="py-24 text-center text-slate-300 text-sm">
          <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Loading curated activities...</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-20 text-slate-300 text-sm bg-neutral-950 rounded-3xl border border-neutral-800">
          No activities found matching criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {activities.map((act) => (
            <div
              key={act.id}
              className="glass-card rounded-3xl overflow-hidden group border border-neutral-800 flex flex-col justify-between hover:border-gold-500/50 transition-all shadow-2xl bg-black hover:scale-[1.01]"
            >
              <div className="relative h-60 w-full overflow-hidden">
                <img
                  src={act.image_url || "https://images.unsplash.com/photo-1543349689-9a4d426bee8e?w=600"}
                  alt={act.name}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
                <div className="absolute top-4 left-4">
                  <span className="text-xs font-black uppercase px-3 py-1 rounded-full bg-black/85 text-emerald-300 border border-emerald-500/40 shadow-md">
                    {act.category}
                  </span>
                </div>
                <div className="absolute bottom-4 right-4 text-base font-black text-gold-400 bg-black/90 px-3.5 py-1.5 rounded-2xl border border-gold-500/40 shadow-lg">
                  ${act.estimated_cost}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-white group-hover:text-gold-300 transition-colors">
                    {act.name}
                  </h3>
                  <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">
                    {act.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-neutral-800 flex items-center justify-between text-sm text-slate-300">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Clock className="w-4 h-4 text-royal-400" />
                    {act.duration_minutes || 120} mins
                  </span>
                  <span className="text-emerald-400 font-extrabold">{act.popularity_score}% Rating</span>
                </div>

                <Button
                  variant="gold"
                  size="md"
                  className="w-full text-sm font-black py-3 rounded-2xl shadow-md"
                  onClick={() => handleOpenAddToTrip(act)}
                >
                  <Plus className="w-4 h-4 mr-1.5" />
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
            Select which trip you want to schedule <strong className="text-gold-300">{selectedActivityForTrip?.name}</strong> into:
          </p>

          <select
            value={targetTripId}
            onChange={(e) => setTargetTripId(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
          >
            {userTrips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({formatIndianDate(t.start_date)})
              </option>
            ))}
          </select>

          <div className="pt-3 flex justify-end gap-2 border-t border-neutral-800">
            <Button variant="ghost" onClick={() => setSelectedActivityForTrip(null)}>
              Cancel
            </Button>
            <Button variant="gold" onClick={handleConfirmAddToTrip}>
              Open in Itinerary Builder
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
