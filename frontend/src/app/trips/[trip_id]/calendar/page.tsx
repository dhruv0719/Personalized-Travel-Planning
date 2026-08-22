"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Calendar as CalendarIcon, Clock, DollarSign, ArrowLeft, Layers, Plus, Plane, Home, Utensils, Camera, Crown } from "lucide-react";
import { ApiClient } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { formatIndianDate } from "@/lib/date";

export default function TripCalendarPage() {
  const params = useParams();
  const tripId = params.trip_id as string;

  const [calendarData, setCalendarData] = useState<Record<string, any[]>>({});
  const [trip, setTrip] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCalendar = async () => {
      try {
        const [cal, tripData] = await Promise.all([
          ApiClient.getTripCalendar(tripId),
          ApiClient.getTrip(tripId),
        ]);
        setCalendarData(cal);
        setTrip(tripData);
        const dates = Object.keys(cal);
        if (dates.length > 0) {
          setSelectedDate(dates[0]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCalendar();
  }, [tripId]);

  if (isLoading || !trip) {
    return <div className="py-20 text-center text-slate-400 text-xs">Loading VIP calendar grid...</div>;
  }

  const sortedDates = Object.keys(calendarData).sort();
  const activeItems = selectedDate ? calendarData[selectedDate] || [] : [];

  const getItemTypeIcon = (type: string) => {
    switch ((type || "").toLowerCase()) {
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-slate-800 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 mb-1">
            <Link
              href={`/trips/${tripId}`}
              className="text-sm text-gold-400 hover:text-gold-300 font-bold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Itinerary
            </Link>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">Calendar & Timeline Schedule</h1>
          <p className="text-sm sm:text-base text-slate-300">
            Visual day-by-day calendar view for {trip.name} ({formatIndianDate(trip.start_date)} to {formatIndianDate(trip.end_date)})
          </p>
        </div>

        <Link
          href={`/trips/${tripId}/build`}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-gold-400 to-amber-500 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black text-sm shadow-xl shadow-gold-500/20 transition-all self-start sm:self-auto"
        >
          <span>Open in Builder</span>
        </Link>
      </div>

      {/* Calendar Grid Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Dates Ribbon */}
        <div className="lg:col-span-1 glass-panel rounded-3xl p-7 border border-white/10 space-y-5 shadow-2xl">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-gold-400" />
            <span>Trip Itinerary Dates</span>
          </h2>

          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {sortedDates.map((dateStr, idx) => {
              const count = (calendarData[dateStr] || []).length;
              const isSelected = selectedDate === dateStr;

              return (
                <div
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between shadow-md ${
                    isSelected
                      ? "bg-gradient-to-r from-brand-500/25 to-gold-500/25 border-gold-500 text-white shadow-xl ring-2 ring-gold-500/50 scale-[1.02]"
                      : "bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold block text-white">Day {idx + 1}</span>
                    <span className="text-xs text-slate-300">{formatIndianDate(dateStr)}</span>
                  </div>
                  <Badge variant={count > 0 ? "gold" : "neutral"}>
                    {count} {count === 1 ? "Item" : "Items"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>

        {/* Timeline Detail of Selected Date */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-7 sm:p-9 border border-white/10 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-5">
            <div className="space-y-0.5">
              <span className="text-xs text-gold-400 font-extrabold uppercase tracking-wider">
                Schedule Details
              </span>
              <h3 className="text-2xl font-black text-white tracking-tight">{formatIndianDate(selectedDate)}</h3>
            </div>
            <Link
              href={`/trips/${tripId}/build`}
              className="text-sm font-bold text-gold-400 hover:underline flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add to this date
            </Link>
          </div>

          {activeItems.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">
              No items scheduled on {selectedDate}. Use the builder to add activities or transport!
            </div>
          ) : (
            <div className="relative pl-6 border-l-2 border-gold-500/40 space-y-6">
              {activeItems.map((item, idx) => (
                <div key={item.id || idx} className="relative group">
                  {/* Timeline dot */}
                  <div className="absolute -left-[31px] top-2 w-3.5 h-3.5 rounded-full bg-gold-400 border-4 border-slate-950 ring-2 ring-gold-500/50 shadow-gold-glow" />

                  <div className="bg-slate-900/90 rounded-2xl p-5 border border-white/10 hover:border-gold-500/40 transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                        {getItemTypeIcon(item.item_type)}
                        <span>{item.item_type}</span>
                      </span>
                      <span className="text-sm font-black text-gold-400">
                        ${item.estimated_cost}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white group-hover:text-gold-300 transition-colors">{item.title}</h4>

                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      {item.start_time && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-royal-400" />
                          {item.start_time.slice(0, 5)} - {item.end_time?.slice(0, 5)}
                        </span>
                      )}
                      <span>City: {item.city_name || "Trip Stop"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
