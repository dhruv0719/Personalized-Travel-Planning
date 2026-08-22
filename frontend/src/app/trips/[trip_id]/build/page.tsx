"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Plus, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Trash2, 
  Clock, 
  PlusCircle, 
  ChevronRight, 
  Layers, 
  Sparkles, 
  Share2, 
  PieChart, 
  CalendarDays, 
  Plane, 
  Home, 
  Utensils, 
  Camera, 
  Compass, 
  ArrowRight, 
  Crown, 
  Users, 
  Printer, 
  Sun, 
  CloudRain, 
  UserPlus,
  Zap,
  Globe,
  Check
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { Trip, TripStop, City, Activity } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { formatIndianDate } from "@/lib/date";
import { formatCurrency } from "@/lib/currency";

export default function BuildItineraryPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.trip_id as string;

  const [trip, setTrip] = useState<any>(null);
  const [stops, setStops] = useState<TripStop[]>([]);
  const [availableCities, setAvailableCities] = useState<City[]>([]);
  const [cityActivities, setCityActivities] = useState<Record<string, Activity[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  // Add Stop Modal with Country Filter
  const [isAddStopModalOpen, setIsAddStopModalOpen] = useState(false);
  const [stopCountryFilter, setStopCountryFilter] = useState("all");
  const [newStopCityId, setNewStopCityId] = useState("");
  const [newStopArrival, setNewStopArrival] = useState("");
  const [newStopDeparture, setNewStopDeparture] = useState("");
  const [newStopBudget, setNewStopBudget] = useState("600");

  // Add Activity / Item Modal
  const [activeStopIdForActivity, setActiveStopIdForActivity] = useState<string | null>(null);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemType, setNewItemType] = useState("activity");
  const [newItemCost, setNewItemCost] = useState("30");
  const [newItemDate, setNewItemDate] = useState("");
  const [newItemStartTime, setNewItemStartTime] = useState("10:00");
  const [newItemEndTime, setNewItemEndTime] = useState("12:00");
  const [newItemActivityId, setNewItemActivityId] = useState<string>("");

  const uniqueCountries = Array.from(new Set(availableCities.map((c) => c.country))).filter(Boolean) as string[];
  const filteredCitiesForStop = stopCountryFilter === "all"
    ? availableCities
    : availableCities.filter((c) => c.country === stopCountryFilter);

  const activeStopForModal = stops.find((s) => s.id === activeStopIdForActivity);

  const getItemTypeIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case "transport":
        return <Plane className="w-3.5 h-3.5 text-royal-400" />;
      case "hotel":
        return <Home className="w-3.5 h-3.5 text-gold-400" />;
      case "meal":
        return <Utensils className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <Camera className="w-3.5 h-3.5 text-emerald-400" />;
    }
  };

  const refreshTrip = async () => {
    try {
      const data = await ApiClient.getTrip(tripId);
      setTrip(data);
      setStops(data.stops || []);
      if (data.start_date) {
        setNewStopArrival(data.start_date);
        setNewStopDeparture(data.end_date);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const [tripData, citiesData] = await Promise.all([
          ApiClient.getTrip(tripId),
          ApiClient.getCities()
        ]);
        setTrip(tripData);
        setStops(tripData.stops || []);
        setAvailableCities(citiesData);
        if (citiesData.length > 0) {
          setNewStopCityId(citiesData[0].id);
        }
        if (tripData.start_date) {
          setNewStopArrival(tripData.start_date);
          setNewStopDeparture(tripData.end_date);
        }
      } catch (err) {
        console.error("Error loading trip:", err);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [tripId]);

  const handleAddStop = async (e: React.FormEvent) => {
    e.preventDefault();
    let arrival = newStopArrival;
    let departure = newStopDeparture;

    const parsedBudget = parseFloat(newStopBudget);
    if (isNaN(parsedBudget) || parsedBudget < 0) {
      alert("Error: Stop budget allocation must be a non-negative number (≥ $0.00).");
      return;
    }

    if (arrival && departure && new Date(arrival) > new Date(departure)) {
      alert("Error: Arrival date cannot be after Departure date.");
      return;
    }

    if (trip) {
      const tripStart = new Date(trip.start_date);
      const tripEnd = new Date(trip.end_date);
      const stopArrival = new Date(arrival);
      const stopDeparture = new Date(departure);

      if (stopArrival < tripStart || stopArrival > tripEnd || stopDeparture < tripStart || stopDeparture > tripEnd) {
        alert(`Error: Stop dates must be within trip range (${formatIndianDate(trip.start_date)} to ${formatIndianDate(trip.end_date)})`);
        return;
      }
    }

    try {
      await ApiClient.addStop(tripId, {
        city_id: newStopCityId,
        arrival_date: arrival,
        departure_date: departure,
        budget: parsedBudget,
        order_index: stops.length + 1,
      });
      setIsAddStopModalOpen(false);
      await refreshTrip();
    } catch (err: any) {
      alert(`Could not add stop: ${err.message}`);
    }
  };

  const handleDeleteStop = async (stopId: string) => {
    if (!confirm("Are you sure you want to remove this destination section and its scheduled items?")) return;
    try {
      await ApiClient.deleteStop(stopId);
      await refreshTrip();
    } catch (err: any) {
      alert(`Could not remove stop: ${err.message}`);
    }
  };

  const handleOpenAddActivity = async (stop: TripStop) => {
    setActiveStopIdForActivity(stop.id);
    setNewItemDate(stop.arrival_date);
    setNewItemTitle("");
    setNewItemActivityId("");

    if (!cityActivities[stop.city_id]) {
      try {
        const acts = await ApiClient.getCityActivities(stop.city_id);
        setCityActivities((prev) => ({ ...prev, [stop.city_id]: acts }));
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSelectSuggestedActivity = (act: Activity) => {
    setNewItemTitle(act.name);
    setNewItemCost(String(act.estimated_cost));
    setNewItemActivityId(act.id);
    if (act.category === "Food") setNewItemType("meal");
    else if (act.category === "Stay") setNewItemType("hotel");
    else if (act.category === "Transit") setNewItemType("transport");
    else setNewItemType("activity");
  };

  const handleCreateItineraryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStopIdForActivity) return;

    const parsedCost = parseFloat(newItemCost);
    if (isNaN(parsedCost) || parsedCost < 0) {
      alert("Error: Estimated cost must be a non-negative number (≥ $0.00).");
      return;
    }

    const activeStop = stops.find((s) => s.id === activeStopIdForActivity);
    if (activeStop) {
      const stopArrival = new Date(activeStop.arrival_date);
      const stopDeparture = new Date(activeStop.departure_date);
      const itemDate = new Date(newItemDate);

      if (itemDate < stopArrival || itemDate > stopDeparture) {
        alert(`Error: Activity date must be within stop dates (${formatIndianDate(activeStop.arrival_date)} to ${formatIndianDate(activeStop.departure_date)})`);
        return;
      }
    }

    if (newItemStartTime && newItemEndTime && newItemStartTime >= newItemEndTime) {
      alert("Error: End time must be after start time.");
      return;
    }

    try {
      await ApiClient.addItineraryItem(activeStopIdForActivity, {
        activity_id: newItemActivityId || undefined,
        item_type: newItemType,
        title: newItemTitle || "Scheduled Activity",
        date: newItemDate,
        start_time: newItemStartTime ? `${newItemStartTime}:00` : undefined,
        end_time: newItemEndTime ? `${newItemEndTime}:00` : undefined,
        estimated_cost: parsedCost,
      });
      setActiveStopIdForActivity(null);
      await refreshTrip();
    } catch (err: any) {
      alert(`Could not add itinerary item: ${err.message}`);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    try {
      await ApiClient.deleteItineraryItem(itemId);
      await refreshTrip();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (isLoading || !trip) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center bg-black">
        <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-300">Loading VIP itinerary builder...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in bg-black">
      {/* Trip Header & View Modes Bar */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-neutral-800 space-y-6 shadow-2xl bg-black">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="brand">Itinerary Builder</Badge>
              <span className="text-xs text-slate-400 font-medium">{trip.start_date} - {trip.end_date}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">{trip.name}</h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">{trip.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Companion Avatars */}
            <div
              onClick={() => setIsInviteModalOpen(true)}
              className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-gold-500/40 cursor-pointer transition-all"
              title="Manage Collaborators"
            >
              <div className="flex -space-x-1.5 overflow-hidden">
                <img className="inline-block h-6 w-6 rounded-full ring-2 ring-black object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60" alt="Traveler 1" />
                <img className="inline-block h-6 w-6 rounded-full ring-2 ring-black object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60" alt="Traveler 2" />
              </div>
              <span className="text-xs font-bold text-gold-300 flex items-center gap-1">
                <UserPlus className="w-3.5 h-3.5 text-gold-400" /> +Invite
              </span>
            </div>

            <Link
              href={`/trips/${tripId}`}
              className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-xs font-bold text-white border border-neutral-800 transition-colors"
            >
              Day-by-Day View
            </Link>
            <Link
              href={`/trips/${tripId}/budget`}
              className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-xs font-bold text-gold-300 border border-neutral-800 flex items-center gap-1.5 transition-colors hover:border-gold-500/40"
            >
              <PieChart className="w-3.5 h-3.5 text-gold-400" />
              <span>Check Budget</span>
            </Link>
            <Link
              href={`/trips/${tripId}/calendar`}
              className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-xs font-bold text-emerald-400 border border-neutral-800 flex items-center gap-1.5 transition-colors hover:border-emerald-500/40"
            >
              <CalendarDays className="w-3.5 h-3.5 text-emerald-400" />
              <span>Check Calendar</span>
            </Link>
          </div>
        </div>

        {/* Visual Route Flow Ribbon */}
        {stops.length > 0 && (
          <div className="pt-4 border-t border-neutral-800">
            <div className="text-xs uppercase tracking-wider font-black text-emerald-400 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-emerald-400" />
                <span>Multi-City Route Sequence</span>
              </span>
              <span className="text-slate-400 text-xs">{stops.length} destinations connected</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {stops.map((stop, idx) => (
                <React.Fragment key={stop.id}>
                  <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 shadow-md">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-black flex items-center justify-center border border-emerald-500/40">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-white">{stop.city?.name}</span>
                    <span className="text-xs text-gold-400 font-bold">(${stop.budget})</span>
                  </div>
                  {idx < stops.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-gold-400 shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Destination Sections & Scheduled Sights */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-gold-400" />
            <span>Destination Stops & Scheduled Sights ({stops.length})</span>
          </h2>
          <Button
            variant="gold"
            size="sm"
            onClick={() => setIsAddStopModalOpen(true)}
            className="text-xs font-black"
          >
            <Plus className="w-4 h-4 mr-1" />
            <span>Add Destination Stop</span>
          </Button>
        </div>

        {stops.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center border border-neutral-800 space-y-4 shadow-xl bg-black">
            <MapPin className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold text-white">No destinations added to this journey yet</h3>
            <p className="text-sm text-slate-300">Click below to pick a country and add your first city destination.</p>
            <Button variant="gold" onClick={() => setIsAddStopModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1.5" />
              Add First Destination Stop
            </Button>
          </div>
        ) : (
          stops.map((stop, index) => {
            const cityName = stop.city?.name || "City Destination";
            const items = stop.itinerary_items || [];

            return (
              <div
                key={stop.id}
                className="glass-card rounded-3xl p-6 sm:p-7 border border-neutral-800 space-y-5 hover:border-gold-500/30 bg-black"
              >
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
                  <div className="flex items-center space-x-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-gold-500 text-black font-black flex items-center justify-center text-sm shadow-md">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                        <span>{cityName}</span>
                        <span className="text-xs text-emerald-400 font-bold">({stop.city?.country})</span>
                        <span className="text-xs text-slate-400 flex items-center gap-1 font-normal ml-2">
                          <Sun className="w-3.5 h-3.5 text-amber-400" /> 24°C
                        </span>
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-brand-400" />
                          {stop.arrival_date} to {stop.departure_date}
                        </span>
                        <span className="flex items-center gap-1 text-gold-400 font-bold">
                          <DollarSign className="w-3.5 h-3.5" />
                          Allocated Budget: {formatCurrency(stop.budget)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleOpenAddActivity(stop)}
                      className="text-xs font-black"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      <span>+ Schedule Sights / Activity</span>
                    </Button>
                    <button
                      onClick={() => handleDeleteStop(stop.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-neutral-900 transition-colors"
                      title="Remove Destination"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Itinerary Items in this Section */}
                <div className="space-y-3">
                  {items.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400 border border-dashed border-neutral-800 rounded-2xl bg-neutral-950">
                      No sights or activities scheduled in {cityName} yet. Click "+ Schedule Sights / Activity" to choose from curated suggestions.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="bg-neutral-900 rounded-2xl p-4 border border-neutral-800 flex items-start justify-between gap-3 group/item hover:border-gold-500/40 transition-all"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1 text-[10px] uppercase font-black px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                {getItemTypeIcon(item.item_type)}
                                <span>{item.item_type}</span>
                              </span>
                              <span className="text-xs text-slate-400">{item.date}</span>
                            </div>
                            <h4 className="text-sm font-bold text-white group-hover/item:text-gold-300 transition-colors">{item.title}</h4>
                            <div className="flex items-center gap-3 text-xs text-slate-300">
                              {item.start_time && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-royal-400" />
                                  {item.start_time.slice(0, 5)} - {item.end_time?.slice(0, 5)}
                                </span>
                              )}
                              <span className="text-gold-400 font-black">
                                {Number(item.estimated_cost) === 0 ? "Free" : formatCurrency(item.estimated_cost)}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-neutral-800 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Bottom CTA to add another destination stop */}
        {stops.length > 0 && (
          <div className="pt-2 flex justify-center">
            <Button
              variant="secondary"
              className="border-dashed border-neutral-700 hover:border-gold-500 px-8 py-3.5 text-xs font-black text-gold-300"
              onClick={() => setIsAddStopModalOpen(true)}
            >
              <PlusCircle className="w-4 h-4 text-gold-400 mr-2" />
              <span>+ Add Another Destination Stop to Route</span>
            </Button>
          </div>
        )}
      </div>

      {/* Modal: Invite Companion */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Invite Travel Companion"
      >
        <form onSubmit={(e) => {
          e.preventDefault();
          alert(`Invitation sent to ${inviteEmail}!`);
          setIsInviteModalOpen(false);
          setInviteEmail("");
        }} className="space-y-4">
          <p className="text-sm text-slate-300">
            Invite friends or family to collaboratively view and edit this trip.
          </p>
          <Input
            label="Companion Email Address"
            type="email"
            placeholder="companion@example.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            required
          />
          <div className="pt-3 flex justify-end gap-2 border-t border-neutral-800">
            <Button type="button" variant="ghost" onClick={() => setIsInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold">
              Send Invite
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Destination Stop (Hierarchical Country ➔ City) */}
      <Modal
        isOpen={isAddStopModalOpen}
        onClose={() => setIsAddStopModalOpen(false)}
        title="Add Destination Stop (Choose Country ➔ City)"
        maxWidth="lg"
      >
        <form onSubmit={handleAddStop} className="space-y-5">
          {/* Step 1: Country filter */}
          <div className="space-y-2">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              Filter by Country
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              <button
                type="button"
                onClick={() => setStopCountryFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  stopCountryFilter === "all" ? "bg-gold-400 text-black" : "bg-neutral-900 text-slate-300 border border-neutral-800"
                }`}
              >
                All Countries
              </button>
              {uniqueCountries.map((country) => (
                <button
                  key={country}
                  type="button"
                  onClick={() => setStopCountryFilter(country)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                    stopCountryFilter === country ? "bg-gold-400 text-black" : "bg-neutral-900 text-slate-300 border border-neutral-800"
                  }`}
                >
                  {country}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: City Selector Grid */}
          <div className="space-y-2">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              Select City ({filteredCitiesForStop.length} available)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-60 overflow-y-auto pr-1">
              {filteredCitiesForStop.map((c) => {
                const isSelected = newStopCityId === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setNewStopCityId(c.id)}
                    className={`rounded-2xl border text-left cursor-pointer transition-all overflow-hidden relative group ${
                      isSelected
                        ? "bg-gold-500/20 border-gold-500 text-white shadow-gold-glow"
                        : "bg-neutral-900 border-neutral-800 text-slate-300 hover:border-neutral-700"
                    }`}
                  >
                    <div className="relative h-20 w-full overflow-hidden bg-neutral-950">
                      <img
                        src={c.image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400"}
                        alt={c.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
                      {isSelected && (
                        <div className="absolute top-2 right-2 bg-gold-400 text-black rounded-full p-0.5 font-bold">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                    <div className="p-2.5">
                      <span className="text-sm font-bold block truncate text-white">{c.name}</span>
                      <span className="text-xs text-emerald-400 block truncate font-medium">{c.country}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Arrival Date"
              type="date"
              value={newStopArrival}
              onChange={(e) => setNewStopArrival(e.target.value)}
              min={trip.start_date}
              max={trip.end_date}
              required
            />
            <Input
              label="Departure Date"
              type="date"
              value={newStopDeparture}
              onChange={(e) => setNewStopDeparture(e.target.value)}
              min={trip.start_date}
              max={trip.end_date}
              required
            />
          </div>

          <Input
            label="Stop Budget Allocation ($)"
            type="number"
            min="0"
            step="0.01"
            value={newStopBudget}
            onChange={(e) => setNewStopBudget(e.target.value)}
            required
          />

          <div className="pt-3 flex justify-end gap-2 border-t border-neutral-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddStopModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold">
              Add Stop to Itinerary
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Schedule Activity / Item with Curated Suggestions */}
      <Modal
        isOpen={activeStopIdForActivity !== null}
        onClose={() => setActiveStopIdForActivity(null)}
        title="Schedule Sights & Activities"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateItineraryItem} className="space-y-5">
          {/* Curated City Sights Picker */}
          {activeStopIdForActivity && (
            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-gold-400" />
                <span>Pick from Curated City Sights & Tours</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-56 overflow-y-auto pr-1">
                {(
                  cityActivities[
                    stops.find((s) => s.id === activeStopIdForActivity)?.city_id || ""
                  ] || []
                ).map((act) => (
                  <div
                    key={act.id}
                    onClick={() => handleSelectSuggestedActivity(act)}
                    className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex gap-3 ${
                      newItemActivityId === act.id
                        ? "bg-gold-500/20 border-gold-500 text-gold-200 shadow-sm"
                        : "bg-neutral-900 border-neutral-800 text-slate-300 hover:border-neutral-700"
                    }`}
                  >
                    {act.image_url && (
                      <img src={act.image_url} alt={act.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate text-white">{act.name}</p>
                      <div className="flex items-center justify-between text-xs text-slate-300 mt-1">
                        <span className="text-gold-400 font-extrabold">{formatCurrency(act.estimated_cost)}</span>
                        <span>{act.duration_minutes || 120}m • {act.category}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Input
            label="Activity / Sight Title"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            placeholder="E.g. Taj Mahal Sunrise Guided Tour"
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Item Category
              </label>
              <select
                value={newItemType}
                onChange={(e) => setNewItemType(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-500"
              >
                <option value="activity">Sightseeing / Activity</option>
                <option value="transport">Transport / Transit</option>
                <option value="hotel">Hotel / Accommodation</option>
                <option value="meal">Meal / Dining</option>
                <option value="other">Other</option>
              </select>
            </div>

            <Input
              label="Estimated Cost ($)"
              type="number"
              min="0"
              step="0.01"
              value={newItemCost}
              onChange={(e) => setNewItemCost(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Date"
              type="date"
              value={newItemDate}
              onChange={(e) => setNewItemDate(e.target.value)}
              min={activeStopForModal?.arrival_date}
              max={activeStopForModal?.departure_date}
              required
            />
            <Input
              label="Start Time"
              type="time"
              value={newItemStartTime}
              onChange={(e) => setNewItemStartTime(e.target.value)}
            />
            <Input
              label="End Time"
              type="time"
              value={newItemEndTime}
              onChange={(e) => setNewItemEndTime(e.target.value)}
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-neutral-800">
            <Button type="button" variant="ghost" onClick={() => setActiveStopIdForActivity(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold">
              Schedule into Day Plan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
