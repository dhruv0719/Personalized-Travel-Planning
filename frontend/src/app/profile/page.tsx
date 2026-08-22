"use client";

import React, { useState, useEffect } from "react";
import { User, Mail, Phone, MapPin, Edit3, Save, Calendar, Compass } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { ApiClient } from "@/lib/api";
import { Trip } from "@/lib/types";
import { TripCard } from "@/components/trips/TripCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-fade-in">
      {/* Profile Overview Card (Mockup Screen 7) */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            <img
              src={user?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300"}
              alt={user?.full_name || "Profile"}
              className="w-24 h-24 rounded-2xl object-cover border-2 border-brand-500/60 shadow-lg shadow-brand-500/20"
            />
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-black text-white">{user?.full_name || "Explorer"}</h1>
              <p className="text-xs text-brand-400 font-medium">{user?.email}</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400 pt-1">
                {user?.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-brand-400" />
                    {user.city}, {user.country}
                  </span>
                )}
                {user?.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-accent-400" />
                    {user.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Button
            variant={isEditing ? "secondary" : "outline"}
            size="sm"
            onClick={() => setIsEditing(!isEditing)}
          >
            <Edit3 className="w-4 h-4 mr-1.5" />
            <span>{isEditing ? "Close Edit" : "Edit Profile"}</span>
          </Button>
        </div>

        {/* Edit Form */}
        {isEditing && (
          <form onSubmit={handleSave} className="mt-8 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <Button type="submit" variant="primary" size="sm">
                <Save className="w-4 h-4 mr-1.5" />
                <span>Save Profile Changes</span>
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Preplanned Trips Section (Mockup Screen 7) */}
      <div className="space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-5 h-5 text-brand-400" />
            <span>Preplanned Trips</span>
          </h2>
          <p className="text-xs text-slate-400">Upcoming and draft itineraries in preparation</p>
        </div>

        {preplannedTrips.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No upcoming preplanned trips.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {preplannedTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>

      {/* Previous Trips Section (Mockup Screen 7) */}
      <div className="space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Compass className="w-5 h-5 text-accent-400" />
            <span>Previous Trips</span>
          </h2>
          <p className="text-xs text-slate-400">Past journeys and archived itineraries</p>
        </div>

        {previousTrips.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No completed trips yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {previousTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
