"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Calendar as CalendarIcon, Clock, DollarSign, ArrowLeft, Layers, Plus } from "lucide-react";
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
    return <div className="py-20 text-center text-slate-400 text-xs">Loading calendar grid...</div>;
  }

  const sortedDates = Object.keys(calendarData).sort();
  const activeItems = selectedDate ? calendarData[selectedDate] || [] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href={`/trips/${tripId}`}
              className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Itinerary
            </Link>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Calendar & Timeline Schedule</h1>
          <p className="text-xs text-slate-400 mt-1">
            Visual day-by-day calendar view for {trip.name} ({formatIndianDate(trip.start_date)} to {formatIndianDate(trip.end_date)})
          </p>
        </div>

        <Link
          href={`/trips/${tripId}/build`}
          className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold text-xs shadow-md transition-all self-start sm:self-auto"
        >
          <span>Open in Builder</span>
        </Link>
      </div>

      {/* Calendar Grid Selector (Mockup Screen 11) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Dates Ribbon */}
        <div className="lg:col-span-1 glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-brand-400" />
            <span>Trip Itinerary Dates</span>
          </h2>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {sortedDates.map((dateStr, idx) => {
              const count = (calendarData[dateStr] || []).length;
              const isSelected = selectedDate === dateStr;

              return (
                <div
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? "bg-brand-500/20 border-brand-500 text-white shadow-sm ring-1 ring-brand-500"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold block text-white">Day {idx + 1}</span>
                    <span className="text-[11px] text-slate-400">{formatIndianDate(dateStr)}</span>
                  </div>
                  <Badge variant={count > 0 ? "brand" : "neutral"}>
                    {count} {count === 1 ? "Item" : "Items"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>

        {/* Timeline Detail of Selected Date */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs text-brand-400 font-semibold uppercase tracking-wider">
                Schedule Details
              </span>
              <h3 className="text-xl font-bold text-white tracking-tight">{formatIndianDate(selectedDate)}</h3>
            </div>
            <Link
              href={`/trips/${tripId}/build`}
              className="text-xs font-semibold text-brand-400 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add to this date
            </Link>
          </div>

          {activeItems.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">
              No items scheduled on {selectedDate}. Use the builder to add activities or transport!
            </div>
          ) : (
            <div className="relative pl-6 border-l-2 border-brand-500/30 space-y-6">
              {activeItems.map((item, idx) => (
                <div key={item.id || idx} className="relative group">
                  {/* Timeline dot */}
                  <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-brand-500 border-4 border-slate-950 ring-2 ring-brand-500/40" />

                  <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 hover:border-brand-500/40 transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="brand">{item.item_type}</Badge>
                      <span className="text-sm font-bold text-emerald-400">
                        ${item.estimated_cost}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white">{item.title}</h4>

                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      {item.start_time && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-brand-400" />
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
