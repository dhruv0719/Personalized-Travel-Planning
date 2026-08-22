"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, MapPin, DollarSign, Sparkles, Filter, ArrowUpDown } from "lucide-react";
import { ApiClient } from "@/lib/api";
import { City } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";

export default function ExploreCitiesPage() {
  const [cities, setCities] = useState<City[]>([]);
  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [sortBy, setSortBy] = useState("popularity");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCities = async () => {
      setIsLoading(true);
      try {
        const data = await ApiClient.getCities({
          search: search || undefined,
          region: selectedRegion === "all" ? undefined : selectedRegion,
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
  }, [search, selectedRegion, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="brand">Screen 8: City Exploration</Badge>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Explore Destinations</h1>
          <p className="text-xs text-slate-400 mt-1">
            Discover global cities, view cost indices, and add destinations to your travel itineraries.
          </p>
        </div>
        <Link
          href="/explore/activities"
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-brand-300 border border-slate-700 transition-colors self-start sm:self-auto"
        >
          Explore Activities & Experiences →
        </Link>
      </div>

      {/* Filter & Search Bar (Mockup Screen 8: Search / Group / Filter / Sort) */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by city or country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Region Filter */}
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="all">All Regions</option>
            <option value="Europe">Europe</option>
            <option value="Asia">Asia</option>
            <option value="North America">North America</option>
            <option value="Middle East">Middle East</option>
          </select>
        </div>

        {/* Sort */}
        <div className="flex items-center space-x-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
          >
            <option value="popularity">Sort: Most Popular</option>
            <option value="cost_asc">Cost: Low to High</option>
            <option value="cost_desc">Cost: High to Low</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Cities Grid */}
      {isLoading ? (
        <div className="py-20 text-center text-slate-400 text-xs">Loading destinations...</div>
      ) : cities.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800 space-y-4">
          <MapPin className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No destinations found</h3>
          <p className="text-xs text-slate-400">No global cities matched your filter or search query. Try clearing your search.</p>
          <button
            onClick={() => {
              setSearch("");
              setSelectedRegion("all");
            }}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-brand-500 text-slate-950 font-bold text-xs"
          >
            <span>Reset Search & Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cities.map((city) => (
            <div
              key={city.id}
              className="glass-card rounded-2xl overflow-hidden group border border-slate-800 flex flex-col justify-between"
            >
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={city.image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600"}
                  alt={city.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=80";
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute top-3 right-3">
                  <Badge variant="brand">{city.region || "Global"}</Badge>
                </div>
                <div className="absolute bottom-3 left-3">
                  <h3 className="text-xl font-bold text-white break-words">{city.name}</h3>
                  <span className="text-xs text-brand-400 font-medium">{city.country}</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                  {city.description}
                </p>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-accent-400" />
                    Cost Index: {city.cost_index}/100
                  </span>
                  <span className="text-brand-400 font-semibold">{city.popularity_score}% Popular</span>
                </div>

                <Link
                  href={`/explore/activities?city_id=${city.id}`}
                  className="w-full text-center py-2.5 rounded-xl bg-slate-800 hover:bg-brand-500 hover:text-slate-950 text-xs font-semibold text-white transition-colors block"
                >
                  View City Activities & Sights
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
