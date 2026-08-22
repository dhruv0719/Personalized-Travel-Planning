"use client";

import React from "react";
import Link from "next/link";
import { Calendar, MapPin, DollarSign, ArrowRight, Share2, Trash2, Crown, Sparkles } from "lucide-react";
import { Trip } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { formatIndianDate } from "@/lib/date";
import { formatCurrency } from "@/lib/currency";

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

  const formatDate = (dateStr: string) => formatIndianDate(dateStr);

  return (
    <div className="glass-card rounded-3xl overflow-hidden flex flex-col group border border-white/10 hover:border-gold-500/40 transition-all duration-300 shadow-2xl hover:shadow-vip-card bg-black">
      {/* Cover Image Header */}
      <div className="relative h-56 w-full overflow-hidden bg-slate-900">
        <img
          src={trip.cover_image_url || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80"}
          alt={trip.name}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80";
          }}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        
        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          {getStatusBadge(trip.status)}
          {trip.is_public && (
            <span className="text-xs uppercase font-extrabold tracking-wider px-3 py-1 rounded-full bg-slate-950/85 text-gold-300 backdrop-blur-md border border-gold-500/40 flex items-center gap-1.5 shadow-lg">
              <Crown className="w-3.5 h-3.5 text-gold-400" /> VIP Shared
            </span>
          )}
        </div>

        {/* Date Overlay */}
        <div className="absolute bottom-3.5 left-4 right-4 flex items-center text-sm text-slate-100 font-bold drop-shadow">
          <Calendar className="w-4 h-4 text-gold-400 mr-2 shrink-0" />
          <span>{formatDate(trip.start_date)} - {formatDate(trip.end_date)}</span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-gold-300 transition-colors line-clamp-1 break-words">
            {trip.name}
          </h3>
          {trip.description && (
            <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed break-words">
              {trip.description}
            </p>
          )}
        </div>

        {/* Highlights Bar */}
        <div className="flex items-center justify-between pt-3.5 border-t border-slate-800/80 text-sm text-slate-300">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-brand-300 font-bold">
              <MapPin className="w-4 h-4 text-brand-400" />
              <span>{trip.stop_count || 1} {trip.stop_count === 1 ? "Destination Stop" : "Destinations"}</span>
            </div>
            {trip.total_budget !== undefined && trip.total_budget > 0 && (
              <div className="flex items-center gap-1 text-gold-400 font-black">
                <DollarSign className="w-4 h-4 text-gold-400" />
                <span>{formatCurrency(trip.total_budget)}</span>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-1.5">
            {onShare && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onShare(trip.id);
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-gold-300 hover:bg-slate-800/90 transition-colors"
                title="Share trip link"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onDelete(trip.id);
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800/90 transition-colors"
                title="Delete trip"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Action Button */}
        <Link
          href={`/trips/${trip.id}`}
          className="w-full mt-2 py-3 rounded-2xl bg-slate-900/90 hover:bg-gradient-to-r hover:from-gold-400 hover:to-amber-500 text-slate-200 hover:text-slate-950 font-black text-sm border border-slate-700/80 hover:border-transparent transition-all duration-200 flex items-center justify-center gap-2 group/btn shadow-md"
        >
          <span>View Detailed Itinerary</span>
          <ArrowRight className="w-4 h-4 text-gold-400 group-hover/btn:text-slate-950 group-hover/btn:translate-x-1 transition-all" />
        </Link>
      </div>
    </div>
  );
};
