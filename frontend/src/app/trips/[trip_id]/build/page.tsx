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
  ChevronUp,
  ChevronDown,
  Layers,
  Sparkles,
  Share2,
  PieChart,
  CalendarDays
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

  // Add Stop Modal
  const [isAddStopModalOpen, setIsAddStopModalOpen] = useState(false);
  const [newStopCityId, setNewStopCityId] = useState("");
  const [newStopArrival, setNewStopArrival] = useState("");
  const [newStopDeparture, setNewStopDeparture] = useState("");
  const [newStopBudget, setNewStopBudget] = useState("500");

  // Add Activity / Item Modal
  const [activeStopIdForActivity, setActiveStopIdForActivity] = useState<string | null>(null);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemType, setNewItemType] = useState("activity");
  const [newItemCost, setNewItemCost] = useState("30");
  const [newItemDate, setNewItemDate] = useState("");
  const [newItemStartTime, setNewItemStartTime] = useState("10:00");
  const [newItemEndTime, setNewItemEndTime] = useState("12:00");
  const [newItemActivityId, setNewItemActivityId] = useState<string>("");

  // Submission loading states (Edge Case 6.3)
  const [isSubmittingStop, setIsSubmittingStop] = useState(false);
  const [isSubmittingActivity, setIsSubmittingActivity] = useState(false);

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

  // Stop Reordering (Edge Case 4.1 & 4.3)
  const handleMoveStop = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= stops.length) return;

    const newStops = [...stops];
    const temp = newStops[index];
    newStops[index] = newStops[targetIndex];
    newStops[targetIndex] = temp;

    setStops(newStops);

    try {
      await ApiClient.reorderStops(tripId, newStops.map((s) => s.id));
      await refreshTrip();
    } catch (err: any) {
      alert(`Could not reorder stops: ${err.message}`);
      await refreshTrip();
    }
  };

  const handleAddStop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingStop) return;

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

    setIsSubmittingStop(true);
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
    } finally {
      setIsSubmittingStop(false);
    }
  };

  const handleDeleteStop = async (stopId: string) => {
    if (!confirm("Are you sure you want to remove this city stop and its scheduled items?")) return;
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

    // Fetch activities for this city if not already loaded
    if (!cityActivities[stop.city_id]) {
      try {
        const acts = await ApiClient.getCityActivities(stop.city_id);
        setCityActivities((prev) => ({ ...prev, [stop.city_id]: acts }));
      } catch (e) {
        console.error(e);
      }
    }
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

    setIsSubmittingActivity(true);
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
    } finally {
      setIsSubmittingActivity(false);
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

  const activeStop = stops.find((s) => s.id === activeStopIdForActivity);

  if (isLoading || !trip) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-400">Loading itinerary builder...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Trip Header & View Modes Bar */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="brand">Itinerary Builder</Badge>
              <span className="text-xs text-slate-400 font-medium">{formatIndianDate(trip.start_date)} - {formatIndianDate(trip.end_date)}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight break-words break-all">{trip.name}</h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl break-words">{trip.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/trips/${tripId}`}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700 transition-colors"
            >
              Day-by-Day View
            </Link>
            <Link
              href={`/trips/${tripId}/budget`}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <PieChart className="w-3.5 h-3.5 text-accent-400" />
              <span>Budget Breakdown</span>
            </Link>
            <Link
              href={`/trips/${tripId}/calendar`}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <CalendarDays className="w-3.5 h-3.5 text-emerald-400" />
              <span>Calendar Grid</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Sections List (Screen 5 Mockup) */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-400" />
            <span>Trip City Sections ({stops.length})</span>
          </h2>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsAddStopModalOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Add Another Section / City</span>
          </Button>
        </div>

        {stops.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800 space-y-4">
            <MapPin className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No sections added yet</h3>
            <p className="text-xs text-slate-400">Click below to add your first city destination section.</p>
            <Button variant="primary" onClick={() => setIsAddStopModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1.5" />
              Add First City Section
            </Button>
          </div>
        ) : (
          stops.map((stop, index) => {
            const cityName = stop.city?.name || "City Destination";
            const items = stop.itinerary_items || [];

            return (
              <div
                key={stop.id}
                className="glass-card rounded-2xl p-6 border border-slate-800 space-y-5"
              >
                {/* Section Header with Reorder Controls (Edge Case 4.1) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="flex flex-col items-center gap-0.5">
                      <button
                        onClick={() => handleMoveStop(index, 'up')}
                        disabled={index === 0}
                        className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                        title="Move Section Up"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <div className="w-7 h-7 rounded-lg bg-brand-500/20 text-brand-400 font-bold flex items-center justify-center text-xs border border-brand-500/40">
                        {index + 1}
                      </div>
                      <button
                        onClick={() => handleMoveStop(index, 'down')}
                        disabled={index === stops.length - 1}
                        className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                        title="Move Section Down"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2 flex-wrap break-words break-all">
                        <span>{cityName}</span>
                        <span className="text-xs text-slate-400 font-normal">({stop.city?.country})</span>
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-brand-400" />
                          {formatIndianDate(stop.arrival_date)} to {formatIndianDate(stop.departure_date)}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5 text-accent-400" />
                          Allocated Budget: {formatCurrency(stop.budget)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenAddActivity(stop)}
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      <span>Add Activity / Schedule</span>
                    </Button>
                    <button
                      onClick={() => handleDeleteStop(stop.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                      title="Remove Section"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Itinerary Items in this Section */}
                <div className="space-y-3">
                  {items.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
                      No activities scheduled in {cityName} yet. Click "Add Activity" to populate this section.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="bg-slate-900/80 rounded-xl p-4 border border-slate-800 flex items-start justify-between gap-3 group/item hover:border-slate-700"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-brand-500/20 text-brand-300">
                                {item.item_type}
                              </span>
                              <span className="text-xs text-slate-400">{formatIndianDate(item.date)}</span>
                            </div>
                            <h4 className="text-sm font-bold text-white">{item.title}</h4>
                            <div className="flex items-center gap-3 text-xs text-slate-400">
                              {item.start_time && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-brand-400" />
                                  {item.start_time.slice(0, 5)} - {item.end_time?.slice(0, 5)}
                                </span>
                              )}
                              <span className={`font-semibold ${Number(item.estimated_cost) === 0 ? "text-slate-400" : "text-emerald-400"}`}>
                                {Number(item.estimated_cost) === 0 ? "Free ($0.00)" : formatCurrency(item.estimated_cost)}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

        {/* Bottom CTA to add another section */}
        {stops.length > 0 && (
          <div className="pt-2 flex justify-center">
            <Button
              variant="secondary"
              className="border-dashed border-slate-700 hover:border-brand-500 px-8 py-3"
              onClick={() => setIsAddStopModalOpen(true)}
            >
              <PlusCircle className="w-4 h-4 text-brand-400 mr-2" />
              <span>+ Add Another City Section</span>
            </Button>
          </div>
        )}
      </div>

      {/* Modal: Add New Section / Stop */}
      <Modal
        isOpen={isAddStopModalOpen}
        onClose={() => setIsAddStopModalOpen(false)}
        title="Add City Section to Trip"
      >
        <form onSubmit={handleAddStop} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Select City
            </label>
            <select
              value={newStopCityId}
              onChange={(e) => setNewStopCityId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              required
            >
              {availableCities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.country})
                </option>
              ))}
            </select>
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

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddStopModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmittingStop}>
              {isSubmittingStop ? "Adding Section..." : "Add Section"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Activity / Item */}
      <Modal
        isOpen={activeStopIdForActivity !== null}
        onClose={() => setActiveStopIdForActivity(null)}
        title="Schedule Activity in Section"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateItineraryItem} className="space-y-4">
          {/* Quick pick from master city activities */}
          {activeStopIdForActivity && (
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Pick from Curated City Activities
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                {(
                  cityActivities[
                  stops.find((s) => s.id === activeStopIdForActivity)?.city_id || ""
                  ] || []
                ).map((act) => (
                  <div
                    key={act.id}
                    onClick={() => {
                      setNewItemTitle(act.name);
                      setNewItemCost(String(act.estimated_cost));
                      setNewItemActivityId(act.id);
                    }}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition-colors ${newItemActivityId === act.id
                        ? "bg-brand-500/20 border-brand-500 text-brand-200"
                        : "bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700"
                      }`}
                  >
                    <p className="text-xs font-bold truncate break-words">{act.name}</p>
                    <p className="text-[11px] text-slate-500">{formatCurrency(act.estimated_cost)} • {act.category}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Input
            label="Activity Title"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            placeholder="E.g. Louvre Museum Guided Tour"
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Item Type
              </label>
              <select
                value={newItemType}
                onChange={(e) => setNewItemType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              >
                <option value="activity">Activity / Sightseeing</option>
                <option value="transport">Transport / Transit</option>
                <option value="hotel">Hotel / Stay</option>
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
              min={activeStop?.arrival_date}
              max={activeStop?.departure_date}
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

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setActiveStopIdForActivity(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmittingActivity}>
              {isSubmittingActivity ? "Scheduling..." : "Schedule Item"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
