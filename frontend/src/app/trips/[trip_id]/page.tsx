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
  ArrowRight,
  Crown,
  CheckCircle2,
  Plane,
  Home,
  Utensils,
  Camera,
  Sun,
  Shield,
  Printer,
  Compass,
  CheckSquare
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { TripItineraryResponse, Trip } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function TripOverviewPage() {
  const params = useParams();
  const tripId = params.trip_id as string;

  const [itinerary, setItinerary] = useState<TripItineraryResponse | null>(null);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [checkedList, setCheckedList] = useState<Record<string, boolean>>({
    "Passport & Travel Visa": true,
    "Universal Travel Adapter": true,
    "International Travel Insurance": true,
    "Hotel & Flight Confirmations": true,
    "Local Currency Cash": false,
  });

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
      alert(`VIP Public Read-Only Link Copied!\n${url}`);
    } catch (e: any) {
      alert(e.message);
    }
  };

  const toggleCheck = (item: string) => {
    setCheckedList((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const getItemTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "transport":
        return <Plane className="w-3.5 h-3.5 text-royal-400" />;
      case "hotel":
        return <Home className="w-3.5 h-3.5 text-gold-400" />;
      case "meal":
        return <Utensils className="w-3.5 h-3.5 text-accent-400" />;
      default:
        return <Camera className="w-3.5 h-3.5 text-brand-400" />;
    }
  };

  if (isLoading || !itinerary) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-slate-400">
        <div className="w-10 h-10 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p>Loading VIP itinerary view...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="gold">Day-by-Day Itinerary</Badge>
              {trip?.is_public && <Badge variant="neutral">VIP Public</Badge>}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">{itinerary.trip_name}</h1>
            <p className="text-xs text-slate-300">
              Total Estimated Activity Cost: <strong className="text-gold-400 font-extrabold">${itinerary.total_estimated_cost}</strong> • {itinerary.days.length} Days Experience
            </p>
          </div>

          {/* Quick Action Navigation */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => window.print()}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
              title="Print Itinerary"
            >
              <Printer className="w-4 h-4" />
            </button>
            <Link
              href={`/trips/${tripId}/build`}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black text-xs shadow-lg shadow-gold-500/20 transition-all flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Edit / Builder</span>
            </Link>
            <Link
              href={`/trips/${tripId}/budget`}
              className="px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-xs font-bold text-slate-200 border border-slate-700/80 flex items-center gap-1.5 transition-colors"
            >
              <PieChart className="w-3.5 h-3.5 text-gold-400" />
              <span>Budget Breakdown</span>
            </Link>
            <Link
              href={`/trips/${tripId}/calendar`}
              className="px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-xs font-bold text-slate-200 border border-slate-700/80 flex items-center gap-1.5 transition-colors"
            >
              <CalendarDays className="w-3.5 h-3.5 text-brand-400" />
              <span>Calendar Grid</span>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              className="text-xs font-bold"
            >
              <Share2 className="w-3.5 h-3.5 mr-1 text-gold-400" />
              <span>Share Trip</span>
            </Button>
          </div>
        </div>

        {/* Global Logistics Quick Bar */}
        <div className="pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <Sun className="w-4 h-4 text-amber-400" />
            <div>
              <span className="text-[10px] text-slate-500 block">Forecast</span>
              <span className="font-bold text-white">22°C Clear Sky</span>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <Clock className="w-4 h-4 text-royal-400" />
            <div>
              <span className="text-[10px] text-slate-500 block">Timezone</span>
              <span className="font-bold text-white">GMT+2 (CEST)</span>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <DollarSign className="w-4 h-4 text-gold-400" />
            <div>
              <span className="text-[10px] text-slate-500 block">Primary Currency</span>
              <span className="font-bold text-white">EUR (€) / USD</span>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <Shield className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-[10px] text-slate-500 block">Safety & Advisory</span>
              <span className="font-bold text-emerald-400">Level 1 (Normal)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Day-by-Day Timeline List */}
        <div className="lg:col-span-2 space-y-6">
          {itinerary.days.map((day) => (
            <div
              key={day.day_number}
              className="glass-card rounded-3xl p-6 sm:p-7 border border-white/10 space-y-4 hover:border-gold-500/30 shadow-xl"
            >
              {/* Day Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 via-royal-600 to-gold-500 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
                    D{day.day_number}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                      <span>Day {day.day_number}</span>
                      <span className="text-xs font-semibold text-gold-300">({day.city_name})</span>
                    </h3>
                    <span className="text-xs text-slate-400">{day.date}</span>
                  </div>
                </div>

                <div className="text-xs text-slate-300">
                  Day Estimated Total: <strong className="text-gold-400 font-extrabold">${day.total_cost}</strong>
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
                      className="bg-slate-900/80 rounded-2xl p-4 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:border-gold-500/30 transition-all"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                            {getItemTypeIcon(item.item_type)}
                            <span>{item.item_type}</span>
                          </span>
                          {item.start_time && (
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-royal-400" />
                              {item.start_time.slice(0, 5)} - {item.end_time?.slice(0, 5)}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-white group-hover:text-gold-300 transition-colors">{item.title}</h4>
                        {item.description && (
                          <p className="text-xs text-slate-400">{item.description}</p>
                        )}
                      </div>

                      <div className="text-right sm:shrink-0">
                        <span className="text-sm font-black text-gold-400 block">
                          ${item.estimated_cost}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Travel Preparation & Checklist Sidebar */}
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4 shadow-xl">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-gold-400" />
              <span>Expedition Checklist</span>
            </h3>
            <p className="text-xs text-slate-400">Keep essential travel documents and bookings confirmed.</p>
            <div className="space-y-2.5 pt-2">
              {Object.entries(checkedList).map(([task, done]) => (
                <div
                  key={task}
                  onClick={() => toggleCheck(task)}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    done
                      ? "bg-brand-500/15 border-brand-500/40 text-slate-200"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span className={`text-xs font-medium ${done ? "line-through text-slate-400" : ""}`}>{task}</span>
                  <CheckCircle2 className={`w-4 h-4 ${done ? "text-brand-400" : "text-slate-600"}`} />
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-3 shadow-xl">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <Compass className="w-4 h-4 text-royal-400" />
              <span>Emergency & Concierge</span>
            </h3>
            <p className="text-xs text-slate-400">Local emergency services & embassy contacts.</p>
            <div className="space-y-2 pt-1 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">EU Emergency Number</span>
                <span className="font-bold text-white">112</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">US Global Hotline</span>
                <span className="font-bold text-white">+1 (202) 501-4444</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">GlobeTrotter VIP Cloud</span>
                <span className="font-bold text-gold-400">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
