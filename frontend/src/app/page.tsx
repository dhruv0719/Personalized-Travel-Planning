"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Compass, 
  MapPin, 
  Calendar, 
  DollarSign, 
  ArrowRight, 
  Sparkles, 
  Users, 
  Crown,
  Globe2,
  ChevronRight,
  ShieldCheck,
  Plane,
  Heart,
  Star,
  CheckCircle2,
  Lock,
  Layers,
  Clock,
  HelpCircle,
  Zap,
  BookmarkCheck,
  Palmtree,
  Camera,
  PlayCircle
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { City, CommunityPost } from "@/lib/types";

export default function LandingPage() {
  const [popularCities, setPopularCities] = useState<City[]>([]);
  const [recentStories, setRecentStories] = useState<CommunityPost[]>([]);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  useEffect(() => {
    ApiClient.getCities({ sort_by: "popularity" })
      .then((cities) => setPopularCities(cities.slice(0, 8)))
      .catch(() => {});

    ApiClient.getCommunityPosts()
      .then((posts) => setRecentStories(posts.slice(0, 3)))
      .catch(() => {});
  }, []);

  const templates = [
    {
      title: "7-Day European Romance: Paris & Rome",
      duration: "7 Days • 2 Cities",
      budget: "$1,850",
      image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600",
      badge: "Most Popular",
      description: "Eiffel Tower summit, Louvre guided tour, Colosseum arena, and Trastevere food walk.",
      cityId: "Paris"
    },
    {
      title: "6-Day Tokyo & Kyoto Neon & Temples",
      duration: "6 Days • 2 Cities",
      budget: "$2,100",
      image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=600",
      badge: "Trending in Asia",
      description: "Shinjuku night walk, Tsukiji sushi masterclass, and teamLab immersive digital art.",
      cityId: "Tokyo"
    },
    {
      title: "5-Day Bali Tropical Volcano & Waterfalls",
      duration: "5 Days • 1 Island",
      budget: "$850",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600",
      badge: "Adventure Pick",
      description: "Mount Batur sunrise volcano trek, Ubud jungle swing, and secluded beach coves.",
      cityId: "Bali"
    }
  ];

  const steps = [
    {
      number: "01",
      title: "Pick Your Destinations",
      desc: "Choose from 50+ global cities or start from a curated 1-click itinerary template.",
      icon: MapPin,
      color: "from-brand-500/20 to-brand-500/40 text-brand-300 border-brand-500/40"
    },
    {
      number: "02",
      title: "Add Sights & Schedule",
      desc: "Select curated activities, assign times, and easily organize morning-to-night plans.",
      icon: Layers,
      color: "from-royal-500/20 to-royal-500/40 text-royal-300 border-royal-500/40"
    },
    {
      number: "03",
      title: "Track Spend & Share",
      desc: "Watch your live budget calculate automatically, split costs, and share read-only trip links.",
      icon: DollarSign,
      color: "from-gold-500/20 to-gold-500/40 text-gold-300 border-gold-500/40"
    }
  ];

  const testimonials = [
    {
      name: "Elena Rostova",
      role: "Luxury Travel Journalist",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120",
      quote: "GlobeTrotter has completely transformed how I orchestrate 4-week multi-city European tours. The automatic cost splitting and visual route flow are unmatched in the industry.",
      destination: "Swiss Alps & Amalfi Coast"
    },
    {
      name: "Marcus Vance",
      role: "Private Expedition Leader",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120",
      quote: "The ability to share live, read-only itinerary links with our private clients while calculating day-by-day logistics saved our team over 15 hours per journey.",
      destination: "Nordic Aurora & Tokyo"
    },
    {
      name: "Sophia Chen",
      role: "Global Food & Culture Creator",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120",
      quote: "From morning markets in Florence to sunset dinners in Santorini, GlobeTrotter keeps my hourly schedule and budget allocations effortlessly synchronized.",
      destination: "Mediterranean Circuit"
    }
  ];

  const faqs = [
    {
      q: "How easy is it for a beginner to plan a trip on GlobeTrotter?",
      a: "Super easy! You can either pick a 1-Click Itinerary Template with pre-populated sights and hotels, or name your trip, pick a starting city, and choose from curated activities with preset prices and durations."
    },
    {
      q: "Can I share itineraries with companions or clients who don't have an account?",
      a: "Yes! Every trip can generate a secure, read-only VIP Public Share link that displays your complete day-by-day itinerary, dates, and sights. Viewers can even clone the itinerary directly into their account."
    },
    {
      q: "How does the budget calculator handle different expense categories?",
      a: "GlobeTrotter automatically aggregates estimated costs from scheduled activities, hotels, transit, and manual receipts. It provides visual progress bars, average daily spending analytics, and category breakdowns."
    },
    {
      q: "Is my travel data secure and accessible offline?",
      a: "All travel records are encrypted using 256-bit SSL and backed by high-availability cloud architecture. You can also print or export your itineraries for offline use during transit."
    }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-24 lg:pt-24 lg:pb-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full glass-panel border border-gold-500/40 text-gold-300 text-xs font-bold animate-fade-in shadow-gold-glow">
              <Crown className="w-3.5 h-3.5 text-gold-400" />
              <span>The World's Premier Multi-City Travel Planning Cloud</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-tight">
              Embark on Bespoke Journeys,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-royal-400 to-gold-400">
                Stop by Stop.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
              Plan unforgettable multi-city vacations in minutes. Pick curated sights, organize day-by-day schedules, and track budgets with zero stress.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <Link
                href="/trips/new"
                className="w-full sm:w-auto px-9 py-4 rounded-2xl bg-gradient-to-r from-gold-400 via-gold-500 to-amber-600 hover:from-gold-300 hover:to-gold-500 text-slate-950 font-black text-sm shadow-xl shadow-gold-500/30 flex items-center justify-center gap-2 transform hover:-translate-y-1 hover:shadow-2xl transition-all"
              >
                <Compass className="w-4.5 h-4.5" />
                <span>Start Planning Free</span>
              </Link>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-9 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-100 font-bold text-sm border border-slate-700/80 flex items-center justify-center gap-2 transition-all hover:border-gold-500/40"
              >
                <span>Explorer Dashboard</span>
                <ArrowRight className="w-4 h-4 text-gold-400" />
              </Link>
            </div>

            {/* Stats Micro Banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-10 max-w-3xl mx-auto">
              <div className="glass-card rounded-2xl p-4 border border-white/10 text-center space-y-0.5">
                <div className="text-xl sm:text-2xl font-black text-gold-300">50+</div>
                <div className="text-[11px] text-slate-400 font-medium">Curated Global Cities</div>
              </div>
              <div className="glass-card rounded-2xl p-4 border border-white/10 text-center space-y-0.5">
                <div className="text-xl sm:text-2xl font-black text-brand-300">100%</div>
                <div className="text-[11px] text-slate-400 font-medium">Custom Route Builder</div>
              </div>
              <div className="glass-card rounded-2xl p-4 border border-white/10 text-center space-y-0.5">
                <div className="text-xl sm:text-2xl font-black text-royal-300">Live</div>
                <div className="text-[11px] text-slate-400 font-medium">Budget Calculation</div>
              </div>
              <div className="glass-card rounded-2xl p-4 border border-white/10 text-center space-y-0.5">
                <div className="text-xl sm:text-2xl font-black text-gold-400">1-Click</div>
                <div className="text-[11px] text-slate-400 font-medium">Public Itinerary Share</div>
              </div>
            </div>
          </div>
        </div>

        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-r from-brand-500/15 via-royal-500/10 to-gold-500/15 blur-[140px] pointer-events-none -z-0" />
      </section>

      {/* Social Proof Press Marquee */}
      <section className="py-8 border-y border-slate-800/80 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-[11px] uppercase font-bold tracking-widest text-slate-500 mb-6">
            Featured by top travel publications & trusted by 250,000+ global travelers
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-70 grayscale hover:grayscale-0 transition-all duration-300">
            <span className="text-sm font-black tracking-tighter text-slate-300">CONDÉ NAST TRAVELER</span>
            <span className="text-sm font-black tracking-tighter text-slate-300">FORBES LUXURY</span>
            <span className="text-sm font-black tracking-tighter text-slate-300">TRAVEL + LEISURE</span>
            <span className="text-sm font-black tracking-tighter text-slate-300">NATIONAL GEOGRAPHIC</span>
            <span className="text-sm font-black tracking-tighter text-slate-300">TECHCRUNCH</span>
          </div>
        </div>
      </section>

      {/* 🚀 How It Works in 3 Easy Steps (Beginner Friendly) */}
      <section className="py-24 bg-slate-950/30 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <span className="text-[11px] uppercase font-extrabold tracking-widest text-gold-400">Simple 3-Step Process</span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              How GlobeTrotter Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Anyone can design a professional, day-by-day vacation plan in less than 3 minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div key={idx} className="glass-card rounded-3xl p-8 border border-white/10 space-y-5 relative group hover:border-gold-500/40 transition-all shadow-xl">
                  <div className="flex items-center justify-between">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${s.color} border flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <span className="text-3xl font-black text-slate-700 group-hover:text-gold-400 transition-colors">{s.number}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white">{s.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-normal">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ✨ 1-Click Pre-Made Itinerary Templates (Beginner Friendly) */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-gold-400" />
              <span className="text-[11px] uppercase font-extrabold tracking-widest text-gold-400">Instant Start Templates</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Featured Ready-Made Journeys
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Don't want to start from scratch? Pick a pre-planned route and customize it to your taste.
            </p>
          </div>
          <Link
            href="/trips/new"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black text-xs shadow-md transition-all self-start sm:self-auto"
          >
            + Create Custom Trip
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {templates.map((tpl, i) => (
            <div
              key={i}
              className="glass-card rounded-3xl overflow-hidden border border-white/10 flex flex-col justify-between group hover:border-gold-500/40 transition-all shadow-xl"
            >
              <div className="relative h-56 w-full overflow-hidden">
                <img
                  src={tpl.image}
                  alt={tpl.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute top-3.5 left-3.5">
                  <span className="px-3 py-1 rounded-full text-[11px] font-black bg-gold-400 text-slate-950 shadow-md">
                    {tpl.badge}
                  </span>
                </div>
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-xs text-white">
                  <span className="font-bold bg-slate-950/80 px-2.5 py-1 rounded-lg backdrop-blur-md border border-white/10">{tpl.duration}</span>
                  <span className="font-black text-gold-400 bg-slate-950/80 px-2.5 py-1 rounded-lg backdrop-blur-md border border-gold-500/30">{tpl.budget}</span>
                </div>
              </div>

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-black text-white group-hover:text-gold-300 transition-colors">
                    {tpl.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    {tpl.description}
                  </p>
                </div>

                <Link
                  href="/trips/new"
                  className="w-full py-3 rounded-xl bg-slate-900/90 hover:bg-gradient-to-r hover:from-gold-400 hover:to-amber-500 hover:text-slate-950 text-slate-200 font-extrabold text-xs text-center border border-slate-700 transition-all block shadow-sm"
                >
                  Use This Itinerary Template →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Regional Selections */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full border-t border-slate-900 bg-slate-950/30">
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gold-400">Curated Destinations</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Top Regional Selections
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Iconic destinations ready to be integrated into your custom itinerary
            </p>
          </div>
          <Link
            href="/explore/cities"
            className="flex items-center text-xs font-bold text-gold-400 hover:text-gold-300 gap-1.5 px-4 py-2 rounded-xl bg-gold-500/10 border border-gold-500/30 transition-all hover:bg-gold-500/20"
          >
            <span>Explore all cities</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularCities.map((city) => (
            <Link
              key={city.id}
              href={`/explore/cities?country=${encodeURIComponent(city.country)}`}
              className="glass-card rounded-3xl overflow-hidden group border border-white/10 flex flex-col justify-between hover:border-gold-500/40 transition-all"
            >
              <div className="relative h-52 w-full overflow-hidden">
                <img
                  src={city.image_url || "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600"}
                  alt={city.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute top-3 right-3">
                  <span className="text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full bg-slate-950/80 text-gold-300 border border-gold-500/30">
                    {city.popularity_score}% Popular
                  </span>
                </div>
                <div className="absolute bottom-3.5 left-3.5">
                  <h4 className="text-lg font-black text-white">{city.name}</h4>
                  <span className="text-xs text-brand-300 font-semibold">{city.country}</span>
                </div>
              </div>
              <div className="p-4 space-y-2">
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {city.description}
                </p>
                <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span>Cost Index: <strong className="text-gold-400">{city.cost_index}/100</strong></span>
                  <span className="text-brand-300 font-medium">{city.region || "Global"}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Verified Traveler Testimonials */}
      <section className="py-24 border-t border-slate-900 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-400 text-xs font-bold mb-2">
              <Star className="w-3.5 h-3.5 fill-gold-400" />
              <span>Rated 4.9/5 by 12,000+ Explorers</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Trusted by Discerning Travelers Worldwide
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Read how explorers, photographers, and luxury travelers plan their dream itineraries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="glass-card rounded-3xl p-7 border border-white/10 flex flex-col justify-between space-y-6 hover:border-gold-500/30 transition-all">
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-gold-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-gold-400" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    "{t.quote}"
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
                  <div className="flex items-center space-x-3">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="w-10 h-10 rounded-full border-2 border-gold-400/80 object-cover"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-white">{t.name}</h4>
                      <span className="text-[10px] text-slate-400 block">{t.role}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-gold-400 font-semibold px-2 py-0.5 rounded-md bg-gold-500/10 border border-gold-500/20">
                    {t.destination}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Global FAQ Section */}
      <section className="py-24 border-t border-slate-900 bg-slate-950/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center justify-center gap-2">
              <HelpCircle className="w-6 h-6 text-gold-400" />
              <span>Frequently Asked Questions</span>
            </h2>
            <p className="text-xs text-slate-400">Everything you need to know about planning journeys on GlobeTrotter</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  onClick={() => setActiveFaq(isOpen ? null : index)}
                  className="glass-panel rounded-2xl p-5 border border-white/10 cursor-pointer transition-all hover:border-gold-500/40 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white">{faq.q}</h4>
                    <span className="text-gold-400 font-bold text-lg">{isOpen ? "−" : "+"}</span>
                  </div>
                  {isOpen && (
                    <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-slate-800/80 animate-fade-in">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Global Ready Call to Action */}
      <section className="py-20 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden glass-panel border border-gold-500/40 p-10 sm:p-16 text-center space-y-6 shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-brand-950/60 via-slate-950/90 to-royal-950/60 z-0" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-bold border border-gold-500/30">
                <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                <span>Ready to Elevate Your Travel Planning?</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                Craft Your Next Bespoke Expedition Today
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Join over 250,000 explorers orchestrating unforgettable multi-destination itineraries worldwide.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/trips/new"
                  className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-gold-400 to-amber-500 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black text-xs shadow-xl shadow-gold-500/30 transition-all"
                >
                  Create Your First Itinerary Free
                </Link>
                <Link
                  href="/explore/cities"
                  className="px-8 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-bold text-xs border border-slate-700/80 transition-all"
                >
                  Explore 50+ Cities
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
