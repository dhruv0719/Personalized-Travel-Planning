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
import { formatIndianDate } from "@/lib/date";
import { formatCurrency } from "@/lib/currency";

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in bg-black">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-white/10 space-y-6 shadow-2xl bg-black">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <Badge variant="gold">Day-by-Day Itinerary</Badge>
              {trip?.is_public && <Badge variant="neutral">VIP Public</Badge>}
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">{itinerary.trip_name}</h1>
            <p className="text-sm text-slate-300">
              Total Estimated Activity Cost: <strong className="text-gold-400 font-bold">{formatCurrency(itinerary.total_estimated_cost || 0)}</strong> • {itinerary.days.length} Days
            </p>
          </div>

          {/* Quick Action Navigation */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => window.print()}
              className="p-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-slate-300 border border-neutral-800 transition-colors shadow-md"
              title="Print Itinerary"
            >
              <Printer className="w-5 h-5" />
            </button>
            <Link
              href={`/trips/${tripId}/build`}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-gold-400 to-amber-500 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black text-sm shadow-xl shadow-gold-500/20 transition-all flex items-center gap-2"
            >
              <Layers className="w-4 h-4" />
              <span>Edit / Builder</span>
            </Link>
            <Link
              href={`/trips/${tripId}/budget`}
              className="px-5 py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-sm font-bold text-slate-200 border border-neutral-700/80 flex items-center gap-2 transition-colors shadow-md"
            >
              <PieChart className="w-4 h-4 text-gold-400" />
              <span>Budget Breakdown</span>
            </Link>
            <Link
              href={`/trips/${tripId}/calendar`}
              className="px-5 py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-sm font-bold text-slate-200 border border-neutral-700/80 flex items-center gap-2 transition-colors shadow-md"
            >
              <CalendarDays className="w-4 h-4 text-brand-400" />
              <span>Calendar Grid</span>
            </Link>
            <Button
              variant="outline"
              size="md"
              onClick={handleShare}
              className="text-sm font-bold py-3 px-4 rounded-2xl border-neutral-700"
            >
              <Share2 className="w-4 h-4 mr-1.5 text-gold-400" />
              <span>Share Trip</span>
            </Button>
          </div>
        </div>

        {/* Global Logistics Quick Bar */}
        <div className="pt-6 border-t border-neutral-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm text-slate-300">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 shadow-sm">
            <Sun className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-500 block font-semibold">Forecast</span>
              <span className="font-bold text-white text-sm">22°C Clear Sky</span>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 shadow-sm">
            <Clock className="w-5 h-5 text-royal-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-500 block font-semibold">Timezone</span>
              <span className="font-bold text-white text-sm">GMT+2 (CEST)</span>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 shadow-sm">
            <DollarSign className="w-5 h-5 text-gold-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-500 block font-semibold">Primary Currency</span>
              <span className="font-bold text-white text-sm">EUR (€) / USD</span>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 shadow-sm">
            <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-500 block font-semibold">Safety & Advisory</span>
              <span className="font-bold text-emerald-400 text-sm">Level 1 (Normal)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Day-by-Day Timeline List */}
        <div className="lg:col-span-2 space-y-6">
          {itinerary.days.map((day) => (
            <div
              key={day.day_number}
              className="glass-card rounded-3xl p-6 sm:p-7 border border-neutral-800 space-y-5 shadow-xl bg-black"
            >
              {/* Day Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
                <div className="flex items-center space-x-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-gold-500 text-black font-black flex items-center justify-center text-base shadow-lg">
                    D{day.day_number}
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                      <span>Day {day.day_number}</span>
                      <span className="text-sm font-bold text-emerald-400">({day.city_name})</span>
                    </h3>
                    <span className="text-sm text-slate-400 font-medium">{day.date}</span>
                  </div>
                </div>

                <div className="text-sm text-slate-300 font-medium">
                  Day Estimated Total: <strong className="text-gold-400 font-black text-base">{formatCurrency(day.total_cost)}</strong>
                </div>
              </div>

              {/* Activities Scheduled this Day */}
              <div className="space-y-3.5 pt-1">
                {day.items.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 italic text-center border border-dashed border-neutral-800 rounded-2xl">
                    No scheduled activities for this day yet. Add some in the builder!
                  </p>
                ) : (
                  day.items.map((item) => (
                    <div
                      key={item.id}
                      className="bg-neutral-900 rounded-2xl p-5 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:border-gold-500/40 transition-all shadow-md"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center gap-1.5 text-xs uppercase font-black px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {getItemTypeIcon(item.item_type)}
                            <span>{item.item_type}</span>
                          </span>
                          {item.start_time && (
                            <span className="text-xs sm:text-sm text-slate-400 font-medium flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-royal-400" />
                              {item.start_time.slice(0, 5)} - {item.end_time?.slice(0, 5)}
                            </span>
                          )}
                        </div>
                        <h4 className="text-base font-bold text-white group-hover:text-gold-300 transition-colors">{item.title}</h4>
                        {item.description && (
                          <p className="text-sm text-slate-300">{item.description}</p>
                        )}
                      </div>

                      <div className="text-right sm:shrink-0">
                        <span className="text-base font-black text-gold-400 block">
                          {Number(item.estimated_cost) === 0 ? "Free" : formatCurrency(item.estimated_cost)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar: Quick Logistics Summary & Packing Checklist */}
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-neutral-800 space-y-4 shadow-xl bg-black">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-gold-400" />
              <span>Journey Highlights</span>
            </h3>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex justify-between py-2 border-b border-neutral-800">
                <span className="text-slate-400">Total Duration:</span>
                <strong className="text-white font-bold">{itinerary.days.length} Days</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-neutral-800">
                <span className="text-slate-400">Destination Stops:</span>
                <strong className="text-white font-bold">{trip?.stop_count || 1} Cities</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-neutral-800">
                <span className="text-slate-400">Total Estimated Cost:</span>
                <strong className="text-gold-400 font-black">{formatCurrency(itinerary.total_estimated_cost || 0)}</strong>
              </div>
            </div>
            <Link
              href={`/trips/${tripId}/budget`}
              className="w-full py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-sm font-bold text-gold-300 border border-neutral-700 transition-colors flex items-center justify-center gap-2"
            >
              <PieChart className="w-4 h-4 text-gold-400" />
              <span>Full Budget Breakdown</span>
            </Link>
          </div>

          {/* Packing Checklist */}
          <div className="glass-panel rounded-3xl p-6 border border-neutral-800 space-y-4 shadow-xl bg-black">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-emerald-400" />
              <span>Traveler Checklist</span>
            </h3>
            <div className="space-y-2.5 text-sm text-slate-300">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-slate-700 text-gold-500 focus:ring-gold-500 w-4 h-4" />
                <span>Passport & Visa Documents</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-slate-700 text-gold-500 focus:ring-gold-500 w-4 h-4" />
                <span>Flight & Hotel Confirmations</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" className="rounded border-slate-700 text-gold-500 focus:ring-gold-500 w-4 h-4" />
                <span>Universal Power Adapter</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" className="rounded border-slate-700 text-gold-500 focus:ring-gold-500 w-4 h-4" />
                <span>Local Currency / Travel Card</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
