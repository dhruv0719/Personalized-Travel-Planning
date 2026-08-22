"use client";

import React, { useState, useEffect } from "react";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Edit3, 
  Save, 
  Calendar, 
  Compass, 
  Crown, 
  ThumbsUp, 
  Sparkles, 
  Globe, 
  Heart,
  Layers,
  Award
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { ApiClient } from "@/lib/api";
import { Trip } from "@/lib/types";
import { TripCard } from "@/components/trips/TripCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    city: "",
    country: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || "",
        phone: user.phone || "",
        city: user.city || "",
        country: user.country || "",
      });
    }
    ApiClient.getTrips().then(setTrips).catch(() => {});
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUser(formData);
    setIsEditing(false);
  };

  const preplannedTrips = trips.filter((t) => t.status === "upcoming" || t.status === "draft");
  const previousTrips = trips.filter((t) => t.status === "completed");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in bg-black">
      {/* Profile Overview Card */}
      <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-neutral-800 shadow-2xl bg-black">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 text-center sm:text-left">
            {/* Traveler Avatar with Big Like Symbol Badge */}
            <div className="relative">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-4 border-gold-400 shadow-2xl shadow-gold-500/30 relative group bg-neutral-900">
                <img
                  src={user?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400"}
                  alt={user?.full_name || "Profile"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>
              
              {/* Big Like / VIP Badge on Avatar */}
              <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-gold-400 via-amber-500 to-gold-400 text-black rounded-2xl p-2 font-black shadow-xl flex items-center gap-1 border-2 border-black">
                <ThumbsUp className="w-5 h-5 fill-black text-black" />
                <span className="text-xs font-black">PRO</span>
              </div>
              <Crown className="w-7 h-7 text-gold-400 absolute -top-3 -left-3 drop-shadow-lg" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-center sm:justify-start gap-3">
                <h1 className="text-3xl sm:text-4xl font-black text-white">{user?.full_name || "Explorer"}</h1>
                <Badge variant="gold">Global VIP Traveler</Badge>
              </div>
              <p className="text-sm text-gold-400 font-extrabold">{user?.email}</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-5 text-sm text-slate-300 pt-1 font-medium">
                {user?.city && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    {user.city}, {user.country || "Earth"}
                  </span>
                )}
                {user?.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-gold-400" />
                    {user.phone}
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <Award className="w-4 h-4" /> Level 5 Explorer
                </span>
              </div>
            </div>
          </div>

          <Button
            variant={isEditing ? "secondary" : "gold"}
            size="md"
            onClick={() => setIsEditing(!isEditing)}
            className="text-sm font-black px-6 py-3 rounded-2xl shadow-md"
          >
            <Edit3 className="w-4 h-4 mr-2" />
            <span>{isEditing ? "Close Edit" : "Edit Profile"}</span>
          </Button>
        </div>

        {/* Traveler Stats Bar */}
        <div className="mt-8 pt-6 border-t border-neutral-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-gold-400">{trips.length}</span>
            <span className="text-xs uppercase font-bold text-slate-400 block">Trips Planned</span>
          </div>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">18+</span>
            <span className="text-xs uppercase font-bold text-slate-400 block">Cities Explored</span>
          </div>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-brand-300">42</span>
            <span className="text-xs uppercase font-bold text-slate-400 block">Sights Scheduled</span>
          </div>
          <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-rose-400">250+</span>
            <span className="text-xs uppercase font-bold text-slate-400 block">Community Likes</span>
          </div>
        </div>

        {/* Edit Form */}
        {isEditing && (
          <form onSubmit={handleSave} className="mt-8 pt-6 border-t border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-5 animate-fade-in">
            <Input
              label="Full Name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              required
            />
            <Input
              label="Phone Number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <Input
              label="City"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
            <Input
              label="Country"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant="gold" size="md" className="px-8 font-black">
                <Save className="w-4 h-4 mr-2" />
                <span>Save Profile Changes</span>
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Preplanned Trips Section */}
      <div className="space-y-6">
        <div className="border-b border-neutral-800 pb-4">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Calendar className="w-6 h-6 text-gold-400" />
            <span>Preplanned Journeys ({preplannedTrips.length})</span>
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">Upcoming and draft itineraries in preparation</p>
        </div>

        {preplannedTrips.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400 bg-neutral-950 rounded-3xl border border-neutral-800">
            No upcoming preplanned trips. Click "Plan New Trip" to get started.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {preplannedTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>

      {/* Previous Trips Section */}
      <div className="space-y-6">
        <div className="border-b border-neutral-800 pb-4">
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-emerald-400" />
            <span>Previous Journeys ({previousTrips.length})</span>
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">Past journeys and archived itineraries</p>
        </div>

        {previousTrips.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400 bg-neutral-950 rounded-3xl border border-neutral-800">
            No completed trips yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {previousTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
