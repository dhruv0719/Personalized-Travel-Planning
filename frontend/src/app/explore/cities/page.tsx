"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Search, 
  MapPin, 
  DollarSign, 
  Sparkles, 
  ArrowUpDown, 
  Crown, 
  ArrowRight, 
  Eye, 
  Compass, 
  PlusCircle, 
  Globe2,
  Calendar,
  CheckCircle2,
  Clock,
  Zap,
  Layers
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { City, Activity, Trip } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export default function ExploreCitiesPage() {
  const [cities, setCities] = useState<City[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [selectedState, setSelectedState] = useState("all");
  const [sortBy, setSortBy] = useState("popularity");
  const [isLoading, setIsLoading] = useState(true);

  // Sights Preview & Schedule Modal
  const [selectedCityForSights, setSelectedCityForSights] = useState<City | null>(null);
  const [cityActivities, setCityActivities] = useState<Activity[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [userTrips, setUserTrips] = useState<Trip[]>([]);
  const [targetTripId, setTargetTripId] = useState("");

  const countries = [
    { label: "🌐 All Destinations", value: "all" },
    { label: "🇮🇳 India", value: "India" },
    { label: "🇫🇷 France", value: "France" },
    { label: "🇯🇵 Japan", value: "Japan" },
    { label: "🇮🇹 Italy", value: "Italy" },
    { label: "🇨🇭 Switzerland", value: "Switzerland" },
    { label: "🇪🇸 Spain", value: "Spain" },
    { label: "🇬🇧 United Kingdom", value: "United Kingdom" },
    { label: "🇩🇪 Germany", value: "Germany" },
    { label: "🇵🇹 Portugal", value: "Portugal" },
    { label: "🇳🇱 Netherlands", value: "Netherlands" },
    { label: "🇦🇹 Austria", value: "Austria" },
    { label: "🇨🇿 Czech Republic", value: "Czech Republic" },
    { label: "🇬🇷 Greece", value: "Greece" },
    { label: "🇮🇸 Iceland", value: "Iceland" },
    { label: "🇳🇴 Norway", value: "Norway" },
    { label: "🇹🇷 Turkey", value: "Turkey" },
    { label: "🇺🇸 United States", value: "United States" },
    { label: "🇨🇦 Canada", value: "Canada" },
    { label: "🇦🇺 Australia", value: "Australia" },
    { label: "🇳🇿 New Zealand", value: "New Zealand" },
    { label: "🇮🇩 Indonesia", value: "Indonesia" },
    { label: "🇸🇬 Singapore", value: "Singapore" },
    { label: "🇹🇭 Thailand", value: "Thailand" },
    { label: "🇻🇳 Vietnam", value: "Vietnam" },
    { label: "🇲🇾 Malaysia", value: "Malaysia" },
    { label: "🇰🇷 South Korea", value: "South Korea" },
    { label: "🇲🇻 Maldives", value: "Maldives" },
    { label: "🇦🇪 UAE", value: "United Arab Emirates" },
    { label: "🇪🇬 Egypt", value: "Egypt" },
    { label: "🇿🇦 South Africa", value: "South Africa" },
    { label: "🇲🇦 Morocco", value: "Morocco" },
    { label: "🇧🇷 Brazil", value: "Brazil" },
    { label: "🇵🇪 Peru", value: "Peru" },
  ];

  const indiaStates = [
    { label: "All India Destinations", value: "all" },
    { label: "🦁 Gujarat (Kutch, Gir, Ahmedabad, Statue of Unity)", value: "Gujarat" },
    { label: "🏰 Rajasthan (Jaipur, Udaipur, Jaisalmer, Jodhpur)", value: "Rajasthan" },
    { label: "🏔️ Kashmir (Srinagar, Gulmarg)", value: "Kashmir" },
    { label: "🌴 Kerala (Alleppey, Munnar)", value: "Kerala" },
    { label: "🏔️ Ladakh (Pangong Tso, Nubra Valley)", value: "Ladakh" },
    { label: "🛕 Uttar Pradesh (Taj Mahal, Varanasi)", value: "Uttar Pradesh" },
    { label: "🏖️ Goa (Beaches & Water Sports)", value: "Goa" },
    { label: "❄️ Himachal Pradesh (Manali, Shimla)", value: "Himachal Pradesh" },
    { label: "🌆 Maharashtra (Mumbai)", value: "Maharashtra" },
    { label: "🏛️ Delhi NCR", value: "Delhi NCR" },
    { label: "🧘 Uttarakhand (Rishikesh)", value: "Uttarakhand" },
    { label: "🌾 Punjab (Amritsar)", value: "Punjab" },
    { label: "☕ West Bengal (Darjeeling)", value: "West Bengal" },
    { label: "🪨 Karnataka (Hampi, Mysore, Coorg)", value: "Karnataka" },
    { label: "🥐 Puducherry (French Quarter & Auroville)", value: "Puducherry" },
    { label: "☁️ Meghalaya (Shillong & Cherrapunji)", value: "Meghalaya" },
  ];

  useEffect(() => {
    const fetchCities = async () => {
      setIsLoading(true);
      try {
        const data = await ApiClient.getCities({
          search: search || undefined,
          country: selectedCountry === "all" ? undefined : selectedCountry,
          region: selectedCountry === "India" && selectedState !== "all" ? selectedState : undefined,
          sort_by: sortBy,
        });
        setCities(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCities();
  }, [search, selectedCountry, selectedState, sortBy]);

  const handleOpenCitySights = async (city: City) => {
    setSelectedCityForSights(city);
    setLoadingActivities(true);
    try {
      const [acts, trips] = await Promise.all([
        ApiClient.getCityActivities(city.id),
        ApiClient.getTrips()
      ]);
      setCityActivities(acts);
      setUserTrips(trips);
      if (trips.length > 0) {
        setTargetTripId(trips[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingActivities(false);
    }
  };

  const handleScheduleIntoTrip = () => {
    if (!selectedCityForSights) return;
    if (targetTripId) {
      window.location.href = `/trips/${targetTripId}/build?addCity=${encodeURIComponent(selectedCityForSights.name)}`;
    } else {
      window.location.href = `/trips/new?city=${encodeURIComponent(selectedCityForSights.name)}`;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in bg-black">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-black border border-gold-500/40">
              Country & State Destination Explorer
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Explore Destinations & Sights</h1>
          <p className="text-sm text-slate-300 mt-1">
            Filter by country and state (e.g. India &gt; Gujarat), preview curated sights, and schedule directly into your itinerary.
          </p>
        </div>
        <Link
          href="/trips/new"
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-black text-sm shadow-emerald-glow transition-all self-start sm:self-auto flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Plan Custom Trip</span>
        </Link>
      </div>

      {/* Step 1: Country Filter Tabs Bar */}
      <div className="space-y-2">
        <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-400 flex items-center gap-1.5">
          <Globe2 className="w-3.5 h-3.5" />
          <span>Step 1: Choose Country</span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {countries.map((c) => (
            <button
              key={c.value}
              onClick={() => {
                setSelectedCountry(c.value);
                if (c.value === "India") setSelectedState("Gujarat");
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                selectedCountry === c.value
                  ? "bg-gradient-to-r from-gold-400 to-amber-500 text-black font-black shadow-gold-glow"
                  : "bg-neutral-900 text-slate-300 hover:text-white border border-neutral-800 hover:border-neutral-700"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: India State Filter Tabs (when India is selected) */}
      {selectedCountry === "India" && (
        <div className="space-y-2 pt-2 border-t border-neutral-800/80 animate-fade-in">
          <span className="text-xs uppercase font-extrabold tracking-wider text-gold-400 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>Step 2: Choose State in India</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {indiaStates.map((s) => (
              <button
                key={s.value}
                onClick={() => setSelectedState(s.value)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedState === s.value
                    ? "bg-emerald-500 text-black font-black shadow-emerald-glow"
                    : "bg-neutral-900/80 text-slate-400 hover:text-white border border-neutral-800"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search & Sort Bar */}
      <div className="glass-panel rounded-2xl p-4 border border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-black">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by city or state (e.g. Kutch, Gir, Ahmedabad, Jaipur, Paris)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-gold-500"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center space-x-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
          >
            <option value="popularity">Sort: Most Popular</option>
            <option value="cost_asc">Cost: Low to High</option>
            <option value="cost_desc">Cost: High to Low</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Step 3: Cities Grid */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-300 text-sm">Loading destinations...</div>
      ) : cities.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-neutral-800 space-y-4">
          <MapPin className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No destinations found</h3>
          <p className="text-xs text-slate-400">No destinations matched your filter or search query.</p>
          <button
            onClick={() => {
              setSearch("");
              setSelectedCountry("all");
              setSelectedState("all");
            }}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-gold-400 text-slate-950 font-bold text-xs"
          >
            <span>Reset Search & Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cities.map((city) => (
            <div
              key={city.id}
              className="glass-card rounded-3xl overflow-hidden group border border-neutral-800 flex flex-col justify-between hover:border-gold-500/50 transition-all shadow-2xl bg-black hover:scale-[1.01]"
            >
              <div
                className="relative h-64 w-full overflow-hidden cursor-pointer"
                onClick={() => handleOpenCitySights(city)}
              >
                <img
                  src={city.image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600"}
                  alt={city.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=80";
                  }}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
                <div className="absolute top-4 right-4">
                  <span className="text-xs font-black uppercase px-3 py-1 rounded-full bg-black/85 text-emerald-400 border border-emerald-500/40 shadow-md">
                    {city.region || city.country}
                  </span>
                </div>
                <div className="absolute top-4 left-4">
                  <span className="text-xs font-bold bg-black/85 px-3 py-1 rounded-full text-gold-300 border border-gold-500/40 flex items-center gap-1.5 backdrop-blur-md shadow-md">
                    <Sparkles className="w-3.5 h-3.5 text-gold-400" /> View Sights
                  </span>
                </div>
                <div className="absolute bottom-4 left-4">
                  <h3 className="text-2xl sm:text-3xl font-black text-white drop-shadow-md">{city.name}</h3>
                  <span className="text-sm text-gold-400 font-extrabold">{city.country}</span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <p className="text-sm sm:text-base text-slate-300 line-clamp-3 leading-relaxed font-normal">
                  {city.description}
                </p>

                <div className="pt-4 border-t border-neutral-800 flex items-center justify-between text-sm text-slate-300">
                  <span className="flex items-center gap-1.5 font-bold">
                    <DollarSign className="w-4 h-4 text-gold-400" />
                    Cost Index: <strong className="text-gold-400 text-base">{city.cost_index}/100</strong>
                  </span>
                  <span className="text-emerald-400 font-extrabold text-sm">{city.popularity_score}% Rating</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={() => handleOpenCitySights(city)}
                    className="text-center py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-sm font-bold text-slate-200 border border-neutral-800 transition-colors flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <Eye className="w-4 h-4 text-slate-400" />
                    <span>View Sights</span>
                  </button>
                  <Link
                    href={`/trips/new?city=${encodeURIComponent(city.name)}`}
                    className="text-center py-3 rounded-2xl bg-gradient-to-r from-gold-400 via-amber-500 to-gold-400 hover:from-gold-300 hover:to-gold-400 text-black text-sm font-black shadow-lg transition-all flex items-center justify-center gap-1.5"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Start Itinerary</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sights, Suggestions & Schedule Modal */}
      <Modal
        isOpen={selectedCityForSights !== null}
        onClose={() => setSelectedCityForSights(null)}
        title={selectedCityForSights ? `Best Sights & Suggestions in ${selectedCityForSights.name}` : "City Sights"}
        maxWidth="xl"
      >
        {selectedCityForSights && (
          <div className="space-y-6">
            {/* City Cover Banner */}
            <div className="relative h-48 w-full rounded-2xl overflow-hidden border border-white/10">
              <img
                src={selectedCityForSights.image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800"}
                alt={selectedCityForSights.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute bottom-3 left-4 text-white">
                <span className="text-xs font-black uppercase text-gold-400">
                  {selectedCityForSights.country} • {selectedCityForSights.region}
                </span>
                <h3 className="text-2xl font-black">{selectedCityForSights.name}</h3>
                <p className="text-xs text-slate-300 max-w-xl line-clamp-1">{selectedCityForSights.description}</p>
              </div>
            </div>

            {/* Curated Sights & Activities List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>Curated Sights & Suggested Activities ({cityActivities.length})</span>
                </h4>
              </div>

              {loadingActivities ? (
                <p className="text-xs text-slate-400 py-6 text-center">Loading curated attractions...</p>
              ) : cityActivities.length === 0 ? (
                <div className="p-4 rounded-xl bg-neutral-900 text-xs text-slate-400 text-center">
                  No preset activities seeded yet for this city. You can add custom activities in the builder!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                  {cityActivities.map((act) => (
                    <div
                      key={act.id}
                      className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-gold-500/40 flex flex-col justify-between space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {act.category}
                          </span>
                          <h5 className="text-sm font-bold text-white mt-1">{act.name}</h5>
                          <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">{act.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-neutral-800 text-xs text-slate-300">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-indigo-400" />
                          {act.duration_minutes || 120} mins
                        </span>
                        <span className="text-sm font-black text-gold-400">${act.estimated_cost}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add to Trip / Schedule Section */}
            <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3">
              <h5 className="text-xs font-black uppercase tracking-wider text-slate-200">
                Ready to Schedule this into your Itinerary?
              </h5>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                {userTrips.length > 0 && (
                  <select
                    value={targetTripId}
                    onChange={(e) => setTargetTripId(e.target.value)}
                    className="w-full sm:w-2/3 bg-black border border-neutral-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  >
                    {userTrips.map((t) => (
                      <option key={t.id} value={t.id}>
                        Add to "{t.name}"
                      </option>
                    ))}
                  </select>
                )}

                <Button
                  variant="gold"
                  size="sm"
                  className="w-full sm:flex-1 text-xs font-black"
                  onClick={handleScheduleIntoTrip}
                >
                  <PlusCircle className="w-3.5 h-3.5 mr-1" />
                  <span>{userTrips.length > 0 ? "Open Builder" : "Create New Trip with this City"}</span>
                </Button>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t border-neutral-800">
              <Button variant="ghost" onClick={() => setSelectedCityForSights(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
