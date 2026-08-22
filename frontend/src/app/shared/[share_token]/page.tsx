"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Compass, 
  Calendar, 
  MapPin, 
  Clock, 
  DollarSign, 
  Copy, 
  Share2, 
  Check, 
  Sparkles,
  Crown,
  Plane,
  Home,
  Utensils,
  Camera
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatIndianDate } from "@/lib/date";

export default function PublicSharedTripPage() {
  const params = useParams();
  const router = useRouter();
  const shareToken = params.share_token as string;

  const [tripData, setTripData] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    ApiClient.getSharedTrip(shareToken)
      .then(setTripData)
      .catch((e) => console.error(e))
      .finally(() => setIsLoading(false));
  }, [shareToken]);

  const handleCopyTrip = async () => {
    if (!tripData) return;
    try {
      // Clone trip into user's account
      const cloned = await ApiClient.createTrip({
        name: `Copy of ${tripData.name}`,
        description: tripData.description,
        cover_image_url: tripData.cover_image_url,
        start_date: tripData.start_date,
        end_date: tripData.end_date,
        status: "upcoming",
        is_public: false,
      });
      alert("Trip cloned successfully into your GlobeTrotter account!");
      router.push(`/trips/${cloned.id}/build`);
    } catch (e: any) {
      alert(`Could not clone trip: ${e.message}`);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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

  if (isLoading || !tripData) {
    return <div className="py-20 text-center text-slate-400 text-xs">Loading public VIP itinerary...</div>;
  }

  const days = tripData.itinerary?.days || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Cover Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/10 p-8 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-transparent z-10" />
        <img
          src={tripData.cover_image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200"}
          alt={tripData.name}
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="relative z-20 space-y-4 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-bold border border-gold-500/40">
            <Crown className="w-3.5 h-3.5 text-gold-400" />
            <span>Shared Itinerary by {tripData.author_name}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {tripData.name}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {tripData.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button variant="gold" onClick={handleCopyTrip}>
              <Copy className="w-4 h-4 mr-1.5" />
              <span>Clone & Customize This Trip</span>
            </Button>
            <Button variant="secondary" onClick={handleCopyLink}>
              {copied ? <Check className="w-4 h-4 mr-1.5 text-emerald-400" /> : <Share2 className="w-4 h-4 mr-1.5 text-gold-400" />}
              <span>{copied ? "Link Copied!" : "Share Link"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Itinerary Timeline */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white tracking-tight">Trip Day Schedule</h2>

        {days.map((day: any) => (
          <div key={day.day_number} className="glass-card rounded-3xl p-6 border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 via-royal-600 to-gold-500 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
                  D{day.day_number}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Day {day.day_number} - <span className="text-gold-300 font-semibold">{day.city_name}</span>
                  </h3>
                  <span className="text-xs text-slate-400">{formatIndianDate(day.date)}</span>
                </div>
              </div>
              <span className="text-xs font-bold text-gold-400">${day.total_cost}</span>
            </div>

            <div className="space-y-2.5">
              {day.items.map((item: any) => (
                <div key={item.id} className="p-3.5 bg-slate-900/80 rounded-2xl border border-white/10 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-brand-500/20 text-brand-300">
                        {getItemTypeIcon(item.item_type)}
                        <span>{item.item_type}</span>
                      </span>
                      <span className="text-xs font-semibold text-white">{item.title}</span>
                    </div>
                    {item.description && <p className="text-[11px] text-slate-400">{item.description}</p>}
                  </div>
                  <span className="text-xs font-black text-gold-400">${item.estimated_cost}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
