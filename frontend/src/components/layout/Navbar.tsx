"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Compass, 
  MapPin, 
  Calendar, 
  Users, 
  User, 
  PlusCircle, 
  ShieldCheck, 
  LogOut, 
  Menu, 
  X,
  Sparkles,
  Crown,
  Bell,
  Globe,
  Search,
  ThumbsUp
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currency, setCurrency] = useState("USD ($)");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const navLinks = [
    { name: "Dashboard", href: "/dashboard", icon: Compass },
    { name: "My Trips", href: "/trips", icon: Calendar },
    { name: "Explore Cities", href: "/explore/cities", icon: MapPin },
    { name: "Community Hub", href: "/community", icon: Users },
  ];

  const notifications = [
    { id: 1, title: "Flight Price Drop Alert", text: "Paris (CDG) to Rome (FCO) flights dropped by 18%.", time: "10m ago" },
    { id: 2, title: "Itinerary Synchronized", text: "Your Swiss Alps itinerary was synced to cloud.", time: "1h ago" },
    { id: 3, title: "New Community Story", text: "Alex R. posted 'Hidden Sunset Rooftop in Venice'.", time: "3h ago" }
  ];

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard" || pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-neutral-800 backdrop-blur-xl bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* VIP Brand Logo */}
          <Link href="/" className="flex items-center space-x-3.5 group">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 via-gold-500 to-amber-500 flex items-center justify-center shadow-xl shadow-gold-500/25 group-hover:scale-105 transition-all duration-300">
                <Compass className="w-7 h-7 text-black group-hover:rotate-45 transition-transform duration-500 stroke-[2.5]" />
              </div>
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gold-400 rounded-full border-2 border-slate-950 animate-pulse" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-white flex items-center gap-1.5">
                Globe<span className="text-gold-400">Trotter</span>
              </span>
              <span className="text-[10px] uppercase font-black tracking-widest text-gold-400/90 block -mt-1 flex items-center gap-1">
                <Crown className="w-3 h-3 text-gold-400" /> Global Travel Cloud
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1.5 lg:space-x-3">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-sm font-extrabold transition-all duration-200 ${
                    active
                      ? "bg-neutral-900 text-white border border-gold-500/40 shadow-md shadow-gold-500/10"
                      : "text-slate-300 hover:text-white hover:bg-neutral-900"
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 ${active ? "text-gold-400" : "text-slate-400"}`} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls & Actions */}
          <div className="hidden md:flex items-center space-x-3.5">
            {/* Currency Selector */}
            <div className="flex items-center space-x-2 px-3 py-2 rounded-2xl bg-neutral-900 border border-neutral-800 text-slate-200 text-xs font-bold">
              <Globe className="w-4 h-4 text-gold-400" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-100 focus:outline-none cursor-pointer"
              >
                <option value="USD ($)" className="bg-neutral-900 text-white">USD ($)</option>
                <option value="EUR (€)" className="bg-neutral-900 text-white">EUR (€)</option>
                <option value="GBP (£)" className="bg-neutral-900 text-white">GBP (£)</option>
                <option value="JPY (¥)" className="bg-neutral-900 text-white">JPY (¥)</option>
                <option value="INR (₹)" className="bg-neutral-900 text-white">INR (₹)</option>
              </select>
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2.5 rounded-2xl text-slate-300 hover:text-gold-400 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 transition-colors relative"
                title="Live Alerts"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gold-400 animate-ping" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gold-400" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 glass-panel rounded-3xl p-5 border border-neutral-800 shadow-2xl z-50 animate-fade-in space-y-3 bg-black">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
                    <span className="text-xs font-black uppercase text-gold-400 tracking-wider">Travel Telemetry Alerts</span>
                    <span className="text-[10px] text-slate-500 font-bold">Live Feed</span>
                  </div>
                  <div className="space-y-2.5 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-white">{n.title}</h5>
                          <span className="text-[10px] text-slate-500">{n.time}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-snug">{n.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Plan New Trip CTA */}
            <Link
              href="/trips/new"
              className="flex items-center space-x-2 bg-gradient-to-r from-gold-400 via-amber-500 to-gold-400 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black px-5 py-2.5 rounded-2xl text-sm shadow-xl shadow-gold-500/20 hover:shadow-gold-500/35 transition-all duration-200 transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4.5 h-4.5" />
              <span>Plan Trip</span>
            </Link>

            {/* User Profile Avatar with Big Like Badge */}
            {user ? (
              <div className="flex items-center space-x-2.5 pl-2 border-l border-neutral-800">
                <Link
                  href="/profile"
                  className="flex items-center space-x-2.5 p-1.5 rounded-2xl hover:bg-neutral-900 transition-colors border border-transparent hover:border-gold-500/40"
                  title="My Traveler Profile"
                >
                  <div className="relative">
                    <img
                      src={user.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                      alt={user.full_name || "Explorer"}
                      className="w-10 h-10 rounded-2xl border-2 border-gold-400 object-cover shadow-md"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-gold-400 text-black rounded-full p-0.5 border border-black shadow-sm">
                      <ThumbsUp className="w-2.5 h-2.5 fill-black" />
                    </div>
                  </div>
                  <div className="text-left hidden lg:block">
                    <span className="text-xs font-black text-white block max-w-[100px] truncate leading-tight">
                      {(user.full_name || "Explorer").split(" ")[0]}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold block leading-none">VIP Member</span>
                  </div>
                </Link>
                <Link
                  href="/admin"
                  className="p-2.5 text-slate-400 hover:text-gold-400 rounded-2xl hover:bg-neutral-900 transition-colors"
                  title="Platform Intelligence"
                >
                  <ShieldCheck className="w-5 h-5" />
                </Link>
                <button
                  onClick={logout}
                  className="p-2.5 text-slate-400 hover:text-rose-400 rounded-2xl hover:bg-neutral-900 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="px-4 py-2.5 text-sm font-black text-slate-300 hover:text-white transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="px-5 py-2.5 text-sm font-black bg-neutral-900 hover:bg-neutral-800 text-white rounded-2xl border border-neutral-700 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            <Link
              href="/trips/new"
              className="p-2.5 bg-gradient-to-r from-gold-400 to-amber-500 text-slate-950 rounded-2xl font-black"
            >
              <PlusCircle className="w-5 h-5" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-2xl text-slate-400 hover:text-white hover:bg-neutral-900 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-neutral-800 px-4 pt-3 pb-6 space-y-3 animate-fade-in bg-black">
          <div className="flex flex-col space-y-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-2xl text-base font-black ${
                    active
                      ? "bg-neutral-900 text-white border border-gold-500/40"
                      : "text-slate-300 hover:bg-neutral-900"
                  }`}
                >
                  <Icon className="w-5 h-5 text-gold-400" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
            <Link
              href="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3 px-4 py-3 rounded-2xl text-base font-black text-slate-300 hover:bg-neutral-900"
            >
              <User className="w-5 h-5 text-emerald-400" />
              <span>Profile & Membership</span>
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3 px-4 py-3 rounded-2xl text-base font-black text-slate-300 hover:bg-neutral-900"
            >
              <ShieldCheck className="w-5 h-5 text-royal-400" />
              <span>Platform Intelligence</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
