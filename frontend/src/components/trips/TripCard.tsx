"use client";

import React from "react";
import Link from "next/link";
import { Calendar, MapPin, DollarSign, ArrowRight, Share2, Trash2, Crown, Sparkles } from "lucide-react";
import { Trip } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

interface TripCardProps {
  trip: Trip;
  onDelete?: (id: string) => void;
  onShare?: (id: string) => void;
}

export const TripCard: React.FC<TripCardProps> = ({ trip, onDelete, onShare }) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ongoing":
        return <Badge variant="gold">Active Explorer</Badge>;
      case "upcoming":
        return <Badge variant="brand">Upcoming Journey</Badge>;
      case "completed":
        return <Badge variant="neutral">Archived</Badge>;
      default:
        return <Badge variant="warning">Draft</Badge>;
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="glass-card rounded-3xl overflow-hidden flex flex-col group border border-white/10 hover:border-gold-500/40 transition-all duration-300 shadow-xl hover:shadow-vip-card">
      {/* Cover Image Header */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-900">
        <img
          src={trip.cover_image_url || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80"}
          alt={trip.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        
        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
          {getStatusBadge(trip.status)}
          {trip.is_public && (
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-slate-950/80 text-gold-300 backdrop-blur-md border border-gold-500/30 flex items-center gap-1">
              <Crown className="w-2.5 h-2.5 text-gold-400" /> VIP Shared
            </span>
          )}
        </div>

        {/* Date Overlay */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center text-xs text-slate-200 font-medium">
          <Calendar className="w-3.5 h-3.5 text-gold-400 mr-1.5 shrink-0" />
          <span>{formatDate(trip.start_date)} - {formatDate(trip.end_date)}</span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-white group-hover:text-gold-300 transition-colors line-clamp-1">
            {trip.name}
          </h3>
          {trip.description && (
            <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
              {trip.description}
            </p>
          )}
        </div>

        {/* Highlights Bar */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs text-slate-400">
          <div className="flex items-center gap-1 text-brand-300 font-semibold">
            <MapPin className="w-3.5 h-3.5 text-brand-400" />
            <span>{trip.stop_count || 1} {trip.stop_count === 1 ? "Destination" : "Destinations"}</span>
          </div>

          <div className="flex items-center space-x-1">
            {onShare && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onShare(trip.id);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-gold-300 hover:bg-slate-800/80 transition-colors"
                title="Share trip link"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onDelete(trip.id);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-slate-800/80 transition-colors"
                title="Delete trip"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            href={`/trips/${trip.id}`}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-xs font-bold text-slate-200 border border-slate-700/80 transition-all hover:border-slate-600"
          >
            <span>Overview</span>
          </Link>
          <Link
            href={`/trips/${trip.id}/build`}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-brand-500/20 via-royal-500/20 to-gold-500/20 hover:from-brand-500/30 hover:to-gold-500/30 text-gold-300 border border-gold-500/40 text-xs font-bold transition-all shadow-sm"
          >
            <span>Itinerary</span>
            <ArrowRight className="w-3 h-3 text-gold-400" />
          </Link>
        </div>
      </div>
    </div>
  );
};
