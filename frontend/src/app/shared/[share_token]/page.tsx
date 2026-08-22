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
      // Clone complete trip with all stops and activities into user's account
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

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-400">Loading public shared itinerary...</p>
      </div>
    );
  }

  if (errorMessage || !tripData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto border border-red-500/30">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-white">Trip Link Unavailable</h2>
        <p className="text-sm text-slate-400">
          {errorMessage || "This shared itinerary link has expired, was revoked by the owner, or does not exist."}
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-brand-500 text-slate-950 font-bold text-xs shadow-lg shadow-brand-500/20"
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Cover Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-slate-800 p-8 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-transparent z-10" />
        <img
          src={tripData.cover_image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200"}
          alt={tripData.name}
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="relative z-20 space-y-4 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold border border-brand-500/30">
            <Share2 className="w-3.5 h-3.5 text-accent-400" />
            <span>Shared by {tripData.author_name}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {tripData.name}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {tripData.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button variant="primary" onClick={handleCopyTrip}>
              <Copy className="w-4 h-4 mr-1.5" />
              <span>Clone & Customize This Trip</span>
            </Button>
            <Button variant="secondary" onClick={handleCopyLink}>
              {copied ? <Check className="w-4 h-4 mr-1.5 text-emerald-400" /> : <Share2 className="w-4 h-4 mr-1.5" />}
              <span>{copied ? "Link Copied!" : "Share Link"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Itinerary Timeline */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white tracking-tight">Trip Day Schedule</h2>

        {days.map((day: any) => (
          <div key={day.day_number} className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-brand-500/20 text-brand-300 font-bold flex items-center justify-center text-sm border border-brand-500/40">
                  D{day.day_number}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Day {day.day_number} - <span className="text-brand-400">{day.city_name}</span>
                  </h3>
                  <span className="text-xs text-slate-400">{formatIndianDate(day.date)}</span>
                </div>
              </div>
              <span className="text-xs font-semibold text-emerald-400">${day.total_cost}</span>
            </div>

            <div className="space-y-2">
              {day.items.map((item: any) => (
                <div key={item.id} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="brand">{item.item_type}</Badge>
                      <span className="text-xs font-semibold text-white">{item.title}</span>
                    </div>
                    {item.description && <p className="text-[11px] text-slate-400">{item.description}</p>}
                  </div>
                  <span className="text-xs font-bold text-emerald-400">${item.estimated_cost}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
