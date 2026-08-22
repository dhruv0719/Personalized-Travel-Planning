"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Compass, Calendar, MapPin, Sparkles, ArrowRight, Check, Crown, Zap } from "lucide-react";
import { ApiClient } from "@/lib/api";
import { City } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const PRESET_TEMPLATES = [
  {
    id: "rajasthan-royal",
    name: "Royal Rajasthan Palaces: Jaipur & Udaipur",
    cityName: "Jaipur",
    desc: "An 8-day royal expedition exploring Amber Fort, Hawa Mahal, Lake Pichola, and traditional Rajasthani feasts.",
    image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200&auto=format&fit=crop&q=80",
    days: 8
  },
  {
    id: "paris-rome",
    name: "Romantic Grand European: Paris & Rome",
    cityName: "Paris",
    desc: "A curated 7-day adventure exploring art, architecture, and culinary treasures in Paris and Rome.",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80",
    days: 7
  },
  {
    id: "tokyo-kyoto",
    name: "Tokyo Cyberpunk & Ancient Kyoto Heritage",
    cityName: "Tokyo",
    desc: "A 6-day balance of futuristic neon districts, morning sushi masterclasses, and peaceful Zen temples.",
    image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1200&auto=format&fit=crop&q=80",
    days: 6
  },
  {
    id: "kerala-backwaters",
    name: "Kerala Backwaters & Munnar Tea Safari",
    cityName: "Kerala",
    desc: "A 5-day nature-infused retreat featuring Alleppey luxury houseboats, spice gardens, and Arabian sea coves.",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&auto=format&fit=crop&q=80",
    days: 5
  }
];

export default function CreateTripPage() {
  const router = useRouter();

  const [cities, setCities] = useState<City[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split("T")[0];
  const nextWeekStr = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];

  const [formData, setFormData] = useState({
    name: "Grand European Highlights",
    description: "Multi-city journey exploring historic landmarks, museums, and local cuisine.",
    startDate: todayStr,
    endDate: nextWeekStr,
    coverImageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&auto=format&fit=crop&q=80",
    isPublic: true,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let initialCity = "";
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      initialCity = urlParams.get("city") || "";
    }

    ApiClient.getCities({ sort_by: "popularity" })
      .then((data) => {
        setCities(data);
        if (data.length > 0) {
          if (initialCity) {
            const matched = data.find((c) => c.name.toLowerCase() === initialCity.toLowerCase());
            if (matched) {
              setSelectedCityId(matched.id);
              setFormData((prev) => ({
                ...prev,
                name: `${matched.name} Custom Expedition`,
                coverImageUrl: matched.image_url || prev.coverImageUrl,
              }));
              return;
            }
          }
          setSelectedCityId(data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const applyTemplate = (tpl: typeof PRESET_TEMPLATES[0]) => {
    setSelectedTemplate(tpl.id);
    const end = new Date(Date.now() + tpl.days * 86400000).toISOString().split("T")[0];
    setFormData({
      name: tpl.name,
      description: tpl.desc,
      startDate: todayStr,
      endDate: end,
      coverImageUrl: tpl.image,
      isPublic: true,
    });

    const targetCity = cities.find((c) => c.name.toLowerCase() === tpl.cityName.toLowerCase());
    if (targetCity) {
      setSelectedCityId(targetCity.id);
    }
  };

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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in bg-black">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-neutral-800 shadow-2xl space-y-3 bg-black">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-black border border-gold-500/40">
          <Crown className="w-3.5 h-3.5 text-gold-400" />
          <span>VIP Journey Wizard</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Plan a New Journey
        </h1>
        <p className="text-sm text-slate-300">
          Choose a 1-click ready-made template or start fresh with your custom dates and primary destination.
        </p>
      </div>

      {/* 1-Click Itinerary Templates Ribbon */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-gold-400" />
          <h2 className="text-sm font-black uppercase tracking-wider text-emerald-400">
            Quick-Start 1-Click Templates (Recommended for Beginners)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRESET_TEMPLATES.map((tpl) => {
            const isSelected = selectedTemplate === tpl.id;
            return (
              <div
                key={tpl.id}
                onClick={() => applyTemplate(tpl)}
                className={`cursor-pointer rounded-3xl p-4 border flex flex-col justify-between space-y-3.5 transition-all shadow-lg ${
                  isSelected
                    ? "bg-gold-500/20 border-gold-500 ring-2 ring-gold-500/50 shadow-gold-glow scale-[1.02]"
                    : "bg-neutral-900 border-neutral-800 hover:border-gold-500/40 hover:scale-[1.01]"
                }`}
              >
                <div className="relative h-36 w-full rounded-2xl overflow-hidden">
                  <img src={tpl.image} alt={tpl.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <span className="absolute bottom-2 left-2.5 text-xs font-black text-gold-400 bg-black/85 px-2.5 py-1 rounded-lg border border-gold-500/30">
                    {tpl.days} Days
                  </span>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white line-clamp-2">{tpl.name}</h4>
                  <span className="text-xs text-emerald-400 font-bold">{tpl.cityName}</span>
                </div>
                <div className={`text-xs text-center py-2 rounded-xl font-extrabold border transition-colors ${
                  isSelected ? "bg-gold-400 text-black border-gold-400" : "bg-black text-gold-400 border-neutral-800"
                }`}>
                  {isSelected ? "✓ Template Selected" : "Click to Apply"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Wizard Form */}
      <div className="glass-panel rounded-3xl p-8 sm:p-12 border border-neutral-800 shadow-2xl bg-black">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Trip Name & Image */}
          <div className="space-y-5">
            <Input
              label="Trip Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="E.g. Royal Rajasthan Palaces Expedition"
              required
            />

            <Input
              label="Cover Photo URL"
              value={formData.coverImageUrl}
              onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
            />

            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300">
                Description / Trip Goals
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl px-4 py-3 text-base text-white placeholder-slate-500 focus:outline-none focus:border-gold-500"
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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

          {/* Visual City Selector Grid with Photos */}
          <div className="space-y-4">
            <label className="block text-sm font-bold uppercase tracking-wider text-emerald-400">
              Select Starting Destination City ({cities.length} available)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-80 overflow-y-auto pr-1">
              {cities.map((city) => {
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
                    className={`cursor-pointer rounded-2xl overflow-hidden border text-left transition-all relative group shadow-md ${
                      isSelected
                        ? "bg-neutral-900 border-gold-500 ring-2 ring-gold-500/50 shadow-gold-glow scale-[1.02]"
                        : "bg-neutral-900 border-neutral-800 hover:border-neutral-700"
                    }`}
                  >
                    <div className="relative h-28 w-full overflow-hidden">
                      <img
                        src={city.image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400"}
                        alt={city.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                      {isSelected && (
                        <div className="absolute top-2.5 right-2.5 bg-gold-400 text-black rounded-full p-1 font-bold shadow-lg">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 space-y-0.5">
                      <h4 className="text-sm font-bold text-white truncate">{city.name}</h4>
                      <span className="text-xs text-emerald-400 font-semibold block truncate">{city.country}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-6 border-t border-neutral-800 flex justify-end gap-4">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => router.push("/dashboard")}
              className="text-sm font-bold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gold"
              size="lg"
              isLoading={isLoading}
              className="px-10 font-black text-sm py-4 rounded-2xl shadow-xl shadow-gold-500/20"
            >
              <span>Save & Build Itinerary</span>
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
