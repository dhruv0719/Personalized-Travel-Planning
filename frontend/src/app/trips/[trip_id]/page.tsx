"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { 
  Calendar, 
  MapPin, 
  Clock, 
  DollarSign, 
  Share2, 
  Layers, 
  PieChart, 
  CalendarDays,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { TripItineraryResponse, Trip } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatIndianDate } from "@/lib/date";
import { formatCurrency } from "@/lib/currency";

export default function TripOverviewPage() {
  const params = useParams();
  const tripId = params.trip_id as string;

  const [itinerary, setItinerary] = useState<TripItineraryResponse | null>(null);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [itin, tripData] = await Promise.all([
          ApiClient.getTripItinerary(tripId),
          ApiClient.getTrip(tripId),
        ]);
        setItinerary(itin);
        setTrip(tripData);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [tripId]);

  const handleShare = async () => {
    try {
      const res = await ApiClient.createShareLink(tripId);
      const url = `${window.location.origin}${res.public_url}`;
      navigator.clipboard.writeText(url);
      alert(`Public read-only link copied!\n${url}`);
    } catch (e: any) {
      alert(e.message);
    }
  };

  if (isLoading || !itinerary) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-slate-400">
        Loading itinerary view...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="brand">Day-by-Day Itinerary</Badge>
              {trip?.is_public && <Badge variant="neutral">Public</Badge>}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">{itinerary.trip_name}</h1>
            <p className="text-xs text-slate-400">
              Total Estimated Activity Cost: <strong className="text-emerald-400">{formatCurrency(itinerary.total_estimated_cost)}</strong> • {itinerary.days.length} Days
            </p>
          </div>

          {/* Quick Action Navigation */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/trips/${tripId}/build`}
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs shadow-md shadow-brand-500/20 transition-all flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Edit / Builder</span>
            </Link>
            <Link
              href={`/trips/${tripId}/budget`}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <PieChart className="w-3.5 h-3.5 text-accent-400" />
              <span>Budget Breakdown</span>
            </Link>
            <Link
              href={`/trips/${tripId}/calendar`}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <CalendarDays className="w-3.5 h-3.5 text-emerald-400" />
              <span>Calendar Grid</span>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              className="text-xs"
            >
              <Share2 className="w-3.5 h-3.5 mr-1" />
              <span>Share Trip</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Day-by-Day Timeline List (Mockup Screen 9: Day 1, Day 2, Physical activity, Expense) */}
      <div className="space-y-6">
        {itinerary.days.map((day) => (
          <div
            key={day.day_number}
            className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4"
          >
            {/* Day Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-500 text-white font-black flex items-center justify-center text-sm shadow-md">
                  D{day.day_number}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Day {day.day_number}</span>
                    <span className="text-xs font-normal text-brand-400">({day.city_name})</span>
                  </h3>
                  <span className="text-xs text-slate-400">{formatIndianDate(day.date)}</span>
                </div>
              </div>

              <div className="text-xs text-slate-400">
                Day Estimated Total: <strong className="text-emerald-400">{formatCurrency(day.total_cost)}</strong>
              </div>
            </div>

            {/* Activities Scheduled this Day */}
            <div className="space-y-3 pt-1">
              {day.items.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 italic">
                  No scheduled activities for this day yet. Add some in the builder!
                </p>
              ) : (
                day.items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-900/70 rounded-xl p-4 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:border-brand-500/30 transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-brand-500/20 text-brand-300">
                          {item.item_type}
                        </span>
                        {item.start_time && (
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-brand-400" />
                            {item.start_time.slice(0, 5)} - {item.end_time?.slice(0, 5)}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white">{item.title}</h4>
                      {item.description && (
                        <p className="text-xs text-slate-400">{item.description}</p>
                      )}
                    </div>

                    <div className="text-right sm:shrink-0">
                      <span className={`text-sm font-bold block ${Number(item.estimated_cost) === 0 ? "text-slate-400" : "text-emerald-400"}`}>
                        {Number(item.estimated_cost) === 0 ? "Free ($0.00)" : formatCurrency(item.estimated_cost)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
