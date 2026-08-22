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
  Camera,
  AlertTriangle,
  ArrowLeft
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatIndianDate } from "@/lib/date";
import { formatCurrency } from "@/lib/currency";

export default function PublicSharedTripPage() {
  const params = useParams();
  const router = useRouter();
  const shareToken = params.share_token as string;

  const [tripData, setTripData] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isCloning, setIsCloning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    ApiClient.getSharedTrip(shareToken)
      .then(setTripData)
      .catch((e) => {
        console.error(e);
        setErrorMessage(e.message || "Shared trip link is invalid, expired, or deactivated.");
      })
      .finally(() => setIsLoading(false));
  }, [shareToken]);

  const handleCopyTrip = async () => {
    if (!tripData) return;
    setIsCloning(true);
    try {
      const cloned = await ApiClient.cloneSharedTrip(shareToken);
      alert("Trip cloned successfully into your GlobeTrotter account!");
      router.push(`/trips/${cloned.id}/build`);
    } catch (e: any) {
      alert(`Could not clone trip: ${e.message}. Please make sure you are logged in.`);
    } finally {
      setIsCloning(false);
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

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-400 font-bold">Loading public VIP itinerary...</p>
      </div>
    );
  }

  if (errorMessage || !tripData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30 shadow-lg">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-black text-white">Trip Link Unavailable</h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          {errorMessage || "This shared itinerary link has expired, was revoked by the owner, or does not exist."}
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl bg-gold-400 text-slate-950 font-black text-sm shadow-xl shadow-gold-500/20"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  const days = tripData.itinerary?.days || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in bg-black">
      {/* Cover Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-neutral-800 p-8 sm:p-10 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10" />
        <img
          src={tripData.cover_image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200"}
          alt={tripData.name}
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="relative z-20 space-y-4 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-black border border-gold-500/40">
            <Crown className="w-3.5 h-3.5 text-gold-400" />
            <span>Shared VIP Itinerary by {tripData.author_name}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {tripData.name}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            {tripData.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button variant="gold" onClick={handleCopyTrip} isLoading={isCloning} className="font-black px-6 py-3 rounded-2xl shadow-md">
              <Copy className="w-4 h-4 mr-2" />
              <span>Clone & Customize This Trip</span>
            </Button>
            <Button variant="secondary" onClick={handleCopyLink} className="font-bold px-5 py-3 rounded-2xl">
              {copied ? <Check className="w-4 h-4 mr-2 text-emerald-400" /> : <Share2 className="w-4 h-4 mr-2 text-gold-400" />}
              <span>{copied ? "Link Copied!" : "Share Link"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Itinerary Timeline */}
      <div className="space-y-6">
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <Calendar className="w-6 h-6 text-gold-400" />
          <span>Day-by-Day Schedule</span>
        </h2>

        {days.map((day: any) => (
          <div key={day.day_number} className="glass-card rounded-3xl p-6 sm:p-7 border border-neutral-800 space-y-4 shadow-xl bg-black">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center space-x-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-gold-500 text-slate-950 font-black flex items-center justify-center text-sm shadow-md">
                  D{day.day_number}
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    Day {day.day_number} - <span className="text-gold-300 font-bold">{day.city_name}</span>
                  </h3>
                  <span className="text-xs text-slate-400 font-medium">{formatIndianDate(day.date)}</span>
                </div>
              </div>
              <span className="text-sm font-black text-gold-400">{formatCurrency(day.total_cost)}</span>
            </div>

            <div className="space-y-3">
              {day.items.map((item: any) => (
                <div key={item.id} className="p-4 bg-neutral-900 rounded-2xl border border-neutral-800 flex items-center justify-between shadow-sm">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] uppercase font-black px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {getItemTypeIcon(item.item_type)}
                        <span>{item.item_type}</span>
                      </span>
                      <span className="text-sm font-bold text-white">{item.title}</span>
                    </div>
                    {item.description && <p className="text-xs text-slate-300">{item.description}</p>}
                  </div>
                  <span className="text-sm font-black text-gold-400">{formatCurrency(item.estimated_cost)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
