"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Compass, 
  PlusCircle, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Sparkles, 
  ArrowRight,
  Search,
  Crown,
  Plane,
  Globe2,
  Zap,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  Filter,
  Eye,
  Star,
  Activity as ActivityIcon
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { Trip, City, Activity } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { TripCard } from "@/components/trips/TripCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export default function DashboardPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("India");
  const [selectedState, setSelectedState] = useState("Gujarat");
  const [isLoading, setIsLoading] = useState(true);

  // Sights & Step into Itinerary Modal
  const [selectedCityForSights, setSelectedCityForSights] = useState<City | null>(null);
  const [cityActivities, setCityActivities] = useState<Activity[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [targetTripId, setTargetTripId] = useState("");

  const countries = [
    { label: "🇮🇳 India", value: "India" },
    { label: "🇫🇷 France", value: "France" },
    { label: "🇯🇵 Japan", value: "Japan" },
    { label: "🇮🇹 Italy", value: "Italy" },
    { label: "🇨🇭 Switzerland", value: "Switzerland" },
    { label: "🇪🇸 Spain", value: "Spain" },
    { label: "🇬🇧 United Kingdom", value: "United Kingdom" },
    { label: "🇩🇪 Germany", value: "Germany" },
    { label: "🇵🇹 Portugal", value: "Portugal" },
    { label: "🇹🇷 Turkey", value: "Turkey" },
    { label: "🇮🇸 Iceland", value: "Iceland" },
    { label: "🇳🇴 Norway", value: "Norway" },
    { label: "🇮🇩 Indonesia", value: "Indonesia" },
    { label: "🇦🇪 UAE", value: "United Arab Emirates" },
    { label: "🇬🇷 Greece", value: "Greece" },
    { label: "🇺🇸 United States", value: "United States" },
    { label: "🇨🇦 Canada", value: "Canada" },
    { label: "🇦🇺 Australia", value: "Australia" },
    { label: "🇳🇿 New Zealand", value: "New Zealand" },
    { label: "🇸🇬 Singapore", value: "Singapore" },
    { label: "🇹🇭 Thailand", value: "Thailand" },
    { label: "🇲🇾 Malaysia", value: "Malaysia" },
    { label: "🇪🇬 Egypt", value: "Egypt" },
    { label: "🇵🇪 Peru", value: "Peru" },
    { label: "🌐 All Global", value: "all" },
  ];

  const indiaStates = [
    { label: "🦁 Gujarat (Kutch, Gir, Ahmedabad, Statue of Unity)", value: "Gujarat" },
    { label: "🏰 Rajasthan (Jaipur, Udaipur, Jaisalmer, Jodhpur)", value: "Rajasthan" },
    { label: "🏔️ Kashmir (Srinagar, Gulmarg)", value: "Kashmir" },
    { label: "🌴 Kerala (Alleppey, Munnar)", value: "Kerala" },
    { label: "🏔️ Ladakh (Pangong Tso, Nubra Valley)", value: "Ladakh" },
    { label: "🛕 Uttar Pradesh (Taj Mahal, Varanasi)", value: "Uttar Pradesh" },
    { label: "🏖️ Goa (Beaches & Watersports)", value: "Goa" },
    { label: "❄️ Himachal Pradesh (Manali, Shimla)", value: "Himachal Pradesh" },
    { label: "🌆 Maharashtra (Mumbai)", value: "Maharashtra" },
    { label: "🪨 Karnataka (Hampi, Mysore, Coorg)", value: "Karnataka" },
    { label: "🥐 Puducherry (French Quarter & Auroville)", value: "Puducherry" },
    { label: "☁️ Meghalaya (Shillong & Cherrapunji)", value: "Meghalaya" },
    { label: "All India Destinations", value: "all" },
  ];

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [tripData, cityData] = await Promise.all([
          ApiClient.getTrips(),
          ApiClient.getCities({
            country: selectedCountry === "all" ? undefined : selectedCountry,
            region: selectedCountry === "India" && selectedState !== "all" ? selectedState : undefined,
            search: search || undefined,
            sort_by: "popularity"
          })
        ]);
        setTrips(tripData);
        setCities(cityData);
        if (tripData.length > 0) {
          setTargetTripId(tripData[0].id);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [selectedCountry, selectedState, search]);

  const handleOpenCitySights = async (city: City) => {
    setSelectedCityForSights(city);
    setLoadingActivities(true);
    try {
      const acts = await ApiClient.getCityActivities(city.id);
      setCityActivities(acts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingActivities(false);
    }
  };

  const handleStepIntoItinerary = () => {
    if (!selectedCityForSights) return;
    if (targetTripId) {
      window.location.href = `/trips/${targetTripId}/build?addCity=${encodeURIComponent(selectedCityForSights.name)}`;
    } else {
      window.location.href = `/trips/new?city=${encodeURIComponent(selectedCityForSights.name)}`;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-fade-in bg-black">
      
      {/* ================= HERO BANNER ================= */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/10 p-8 sm:p-12 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/50 z-10" />
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600&auto=format&fit=crop&q=80"
          alt="GlobeTrotter Travel"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-gold-500/20 text-gold-300 text-xs font-black border border-gold-500/40 shadow-sm shadow-gold-500/10">
            <Crown className="w-3.5 h-3.5 text-gold-400" />
            <span>Welcome back, {user?.full_name || "Explorer"}</span>
          </div>
          
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Where would you like to travel today?
          </h1>
          
          <p className="text-sm text-slate-300 leading-relaxed font-normal">
            Explore 25+ curated global destinations. Filter by country and state (like <strong>Gujarat, Rajasthan, or the Swiss Alps</strong>), discover top sights, and step directly into your personalized itinerary.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/trips/new"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-amber-600 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black text-sm shadow-lg shadow-gold-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Plan New Custom Trip</span>
            </Link>
            <Link
              href="/explore/cities"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800 text-slate-100 font-bold text-sm border border-neutral-700/80 transition-all hover:border-gold-500/40"
            >
              <Globe2 className="w-4 h-4 text-emerald-400" />
              <span>Browse Full Sights Catalog</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ================= 3-STEP TRIP PLANNING OVERVIEW ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2 relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-xs">
              01
            </div>
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <h4 className="text-sm font-bold text-white">1. Select Country & State</h4>
          <p className="text-xs text-slate-400 leading-snug">
            Choose India (e.g. Gujarat, Rajasthan, Kerala) or international regions to view available destinations.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2 relative overflow-hidden group hover:border-royal-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-black text-xs">
              02
            </div>
            <Sparkles className="w-4 h-4 text-indigo-400" />
          </div>
          <h4 className="text-sm font-bold text-white">2. Explore Curated Sights</h4>
          <p className="text-xs text-slate-400 leading-snug">
            Inspect top attractions, estimated prices, activity durations, and cultural highlights.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2 relative overflow-hidden group hover:border-gold-500/40 transition-all">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-gold-500/20 text-gold-400 flex items-center justify-center font-black text-xs">
              03
            </div>
            <Clock className="w-4 h-4 text-gold-400" />
          </div>
          <h4 className="text-sm font-bold text-white">3. Step Into Itinerary Builder</h4>
          <p className="text-xs text-slate-400 leading-snug">
            Auto-generate day schedules, track estimated expenses, split costs, and share with companions.
          </p>
        </div>
      </div>

      {/* ================= INTERACTIVE DESTINATION EXPLORER ================= */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-neutral-800 space-y-6 bg-black">
        
        {/* Section Title & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-black uppercase tracking-wider border border-emerald-500/40">
                Destination Discovery Hub
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Select a Region to Build Your Itinerary
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Pick a country, filter by state, or search for any specific city or sight.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Gujarat, Kutch, Jaipur, Paris..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all"
            />
          </div>
        </div>

        {/* Step 1: Country Selection Tabs */}
        <div className="space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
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
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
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

        {/* Step 2: India State Selection Tabs (Shown when India is selected) */}
        {selectedCountry === "India" && (
          <div className="space-y-2 pt-2 border-t border-neutral-800/80 animate-fade-in">
            <span className="text-xs font-black uppercase tracking-wider text-gold-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Step 2: Choose State / Region in India</span>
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

        {/* Step 3: Destinations Grid */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing <strong>{cities.length} destinations</strong> for{" "}
              <span className="text-gold-400 font-bold">
                {selectedCountry === "India" ? `India > ${selectedState}` : selectedCountry}
              </span>
            </span>
            <span className="text-slate-500">Click any card to inspect sights and schedule itinerary</span>
          </div>

          {isLoading ? (
            <div className="py-20 text-center text-slate-400 text-sm">Loading curated destinations...</div>
          ) : cities.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm bg-neutral-950 rounded-2xl border border-neutral-800">
              No destinations found for this selection. Try selecting another state or country!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {cities.map((city) => (
                <div
                  key={city.id}
                  className="glass-card rounded-3xl overflow-hidden group border border-neutral-800 flex flex-col justify-between hover:border-gold-500/50 transition-all shadow-xl bg-black"
                >
                  <div
                    className="relative h-56 w-full overflow-hidden cursor-pointer"
                    onClick={() => handleOpenCitySights(city)}
                  >
                    <img
                      src={city.image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600"}
                      alt={city.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                    
                    <div className="absolute top-3 right-3">
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-black/80 text-emerald-400 border border-emerald-500/40">
                        {city.region || city.country}
                      </span>
                    </div>

                    <div className="absolute top-3 left-3">
                      <span className="text-[10px] font-bold bg-black/80 px-2.5 py-1 rounded-full text-gold-300 border border-gold-500/30 flex items-center gap-1 backdrop-blur-sm">
                        <Sparkles className="w-3 h-3 text-gold-400" /> Sights Ready
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-xl font-black text-white">{city.name}</h3>
                      <span className="text-xs text-gold-400 font-bold">{city.country}</span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                      {city.description}
                    </p>

                    <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-xs text-slate-300">
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-gold-400" />
                        Cost: <strong className="text-gold-400">{city.cost_index}/100</strong>
                      </span>
                      <span className="text-emerald-400 font-bold">{city.popularity_score}% Rating</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => handleOpenCitySights(city)}
                        className="py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-xs font-bold text-slate-200 border border-neutral-800 transition-colors flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        <span>View Sights</span>
                      </button>
                      <Link
                        href={`/trips/new?city=${encodeURIComponent(city.name)}`}
                        className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 hover:from-gold-300 hover:to-gold-400 text-black text-xs font-black shadow-md transition-all flex items-center justify-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Step Itinerary</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================= SAVED ITINERARIES / RECENT TRIPS ================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">Your Saved Itineraries</h2>
            <p className="text-xs text-slate-400">Manage, edit day schedules, and share your personalized trip plans</p>
          </div>
          <Link
            href="/trips/new"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 text-black font-black text-xs shadow-md"
          >
            + Plan New Trip
          </Link>
        </div>

        {trips.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center border border-white/10 space-y-4 shadow-xl bg-black">
            <div className="w-14 h-14 rounded-2xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-gold-400 mx-auto">
              <Compass className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-white">No trips created yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Pick one of the destinations above or start a custom multi-city itinerary now!
            </p>
            <Link
              href="/trips/new"
              className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-gold-500/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Your First Trip</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>

      {/* ================= SIGHTS PREVIEW & STEP INTO ITINERARY MODAL ================= */}
      <Modal
        isOpen={selectedCityForSights !== null}
        onClose={() => setSelectedCityForSights(null)}
        title={selectedCityForSights ? `Top Sights in ${selectedCityForSights.name}, ${selectedCityForSights.region || selectedCityForSights.country}` : "City Sights"}
        maxWidth="xl"
      >
        {selectedCityForSights && (
          <div className="space-y-6">
            {/* Banner Cover */}
            <div className="relative h-48 w-full rounded-2xl overflow-hidden border border-neutral-800">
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

            {/* Activities List */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Curated Attractions & Experiences ({cityActivities.length})</span>
              </h4>

              {loadingActivities ? (
                <p className="text-xs text-slate-400 py-6 text-center">Loading attractions...</p>
              ) : cityActivities.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">No preset activities seeded yet. You can add custom items in the builder!</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                  {cityActivities.map((act) => (
                    <div
                      key={act.id}
                      className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-gold-500/40 flex flex-col justify-between space-y-2"
                    >
                      <div>
                        <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {act.category}
                        </span>
                        <h5 className="text-sm font-bold text-white mt-1">{act.name}</h5>
                        <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">{act.description}</p>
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

            {/* Action Box: Step into Itinerary */}
            <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3">
              <h5 className="text-xs font-black uppercase tracking-wider text-slate-200">
                Ready to Build Your Itinerary for {selectedCityForSights.name}?
              </h5>
              
              <div className="flex flex-col sm:flex-row items-center gap-3">
                {trips.length > 0 && (
                  <select
                    value={targetTripId}
                    onChange={(e) => setTargetTripId(e.target.value)}
                    className="w-full sm:w-2/3 bg-black border border-neutral-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                  >
                    {trips.map((t) => (
                      <option key={t.id} value={t.id}>
                        Add to existing trip: "{t.name}"
                      </option>
                    ))}
                  </select>
                )}

                <Button
                  variant="gold"
                  size="sm"
                  className="w-full sm:flex-1 text-xs font-black py-2.5"
                  onClick={handleStepIntoItinerary}
                >
                  <PlusCircle className="w-3.5 h-3.5 mr-1" />
                  <span>{trips.length > 0 ? "Step Into Builder" : "Create New Trip with this City"}</span>
                </Button>
              </div>
            </div>

            <div className="pt-2 flex justify-end border-t border-neutral-800">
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
