"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Compass, Calendar, MapPin, Sparkles, ArrowRight, Check } from "lucide-react";
import { ApiClient } from "@/lib/api";
import { City } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function CreateTripPage() {
  const router = useRouter();
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>("");
  const [formData, setFormData] = useState({
    name: "Summer European Expedition",
    description: "Multi-city journey exploring historic landmarks, museums, and local cuisine.",
    startDate: "2026-09-10",
    endDate: "2026-09-18",
    coverImageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80",
    isPublic: true,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    ApiClient.getCities({ sort_by: "popularity" })
      .then((data) => {
        setCities(data);
        if (data.length > 0) {
          setSelectedCityId(data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let start = formData.startDate;
    let end = formData.endDate;

    if (start && end && new Date(start) > new Date(end)) {
      alert("Error: Start Date cannot be after End Date.");
      return;
    }

    setIsLoading(true);

    try {
      // 1. Create Trip
      const createdTrip = await ApiClient.createTrip({
        name: formData.name,
        description: formData.description,
        cover_image_url: formData.coverImageUrl,
        start_date: start,
        end_date: end,
        status: "upcoming",
        is_public: formData.isPublic,
      });

      // 2. Add first stop if city selected
      if (selectedCityId) {
        await ApiClient.addStop(createdTrip.id, {
          city_id: selectedCityId,
          arrival_date: start,
          departure_date: end,
          order_index: 1,
          budget: 1000,
          notes: "Initial destination stop",
        });
      }

      router.push(`/trips/${createdTrip.id}/build`);
    } catch (err: any) {
      alert(`Could not create trip: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl space-y-8 animate-fade-in">
        {/* Header */}
        <div className="border-b border-slate-800 pb-6 space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-accent-400" />
            <span>Screen 4: Plan New Trip Wizard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Plan a New Journey
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Set your dates, starting destination, and name your trip to build a day-by-day itinerary.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Trip Name & Image */}
          <div className="space-y-4">
            <Input
              label="Trip Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="E.g. Swiss Alps & Milan Explorer"
              required
            />

            <Input
              label="Cover Photo URL"
              value={formData.coverImageUrl}
              onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Description / Trip Goals
              </label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Dates & Primary Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
            />
            <Input
              label="End Date"
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              required
            />
          </div>

          {/* Suggestions for Places in Pattern (Mockup Screen 4) */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Select Initial Primary City / Stop
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {cities.slice(0, 8).map((city) => {
                const isSelected = selectedCityId === city.id;
                return (
                  <div
                    key={city.id}
                    onClick={() => {
                      setSelectedCityId(city.id);
                      if (city.image_url) {
                        setFormData((prev) => ({ ...prev, coverImageUrl: city.image_url || prev.coverImageUrl }));
                      }
                    }}
                    className={`cursor-pointer rounded-xl p-3 border text-left transition-all ${
                      isSelected
                        ? "bg-brand-500/20 border-brand-500 text-white ring-1 ring-brand-500 shadow-md"
                        : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold truncate">{city.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-brand-400" />}
                    </div>
                    <span className="text-[10px] text-slate-500 block truncate">{city.country}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push("/dashboard")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              className="px-8"
            >
              <span>Save & Build Itinerary</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
