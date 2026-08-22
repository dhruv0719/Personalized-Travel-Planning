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
  Search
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
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/10 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* VIP Brand Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-royal-600 to-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/20 group-hover:scale-105 group-hover:shadow-gold-500/35 transition-all duration-300">
                <Compass className="w-6 h-6 text-white group-hover:rotate-45 transition-transform duration-500" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-gold-400 rounded-full border-2 border-slate-950 animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
                Globe<span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-royal-400 to-gold-400">Trotter</span>
              </span>
              <span className="text-[9px] uppercase font-extrabold tracking-widest text-gold-400/90 block -mt-1 flex items-center gap-1">
                <Crown className="w-2.5 h-2.5 text-gold-400" /> Global Travel Cloud
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                    active
                      ? "bg-gradient-to-r from-brand-500/20 via-royal-500/20 to-gold-500/20 text-white border border-gold-500/40 shadow-sm shadow-gold-500/10"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-gold-400" : "text-slate-400"}`} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls & Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Currency Selector */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 text-xs font-semibold">
              <Globe className="w-3.5 h-3.5 text-gold-400" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="USD ($)" className="bg-slate-900 text-white">USD ($)</option>
                <option value="EUR (€)" className="bg-slate-900 text-white">EUR (€)</option>
                <option value="GBP (£)" className="bg-slate-900 text-white">GBP (£)</option>
                <option value="JPY (¥)" className="bg-slate-900 text-white">JPY (¥)</option>
                <option value="INR (₹)" className="bg-slate-900 text-white">INR (₹)</option>
              </select>
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-xl text-slate-400 hover:text-gold-400 hover:bg-slate-800/80 transition-colors relative"
                title="Live Alerts"
              >
                <Bell className="w-4.5 h-4.5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gold-400 animate-ping" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gold-400" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 glass-panel rounded-2xl p-4 border border-white/10 shadow-2xl z-50 animate-fade-in space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-black uppercase text-gold-400 tracking-wider">Flight & Travel Alerts</span>
                    <span className="text-[10px] text-slate-500">Live Telemetry</span>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-1">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-white">{n.title}</h5>
                          <span className="text-[10px] text-slate-500">{n.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-snug">{n.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/trips/new"
              className="flex items-center space-x-2 bg-gradient-to-r from-gold-400 via-gold-500 to-amber-600 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black px-4.5 py-2 rounded-xl text-xs shadow-lg shadow-gold-500/20 hover:shadow-gold-500/35 transition-all duration-200 transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Plan VIP Trip</span>
            </Link>

            {user ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-800">
                <Link
                  href="/profile"
                  className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-800/80 transition-colors border border-transparent hover:border-gold-500/30"
                  title="My Profile"
                >
                  <div className="relative">
                    <img
                      src={user.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                      alt={user.full_name || "Explorer"}
                      className="w-8 h-8 rounded-full border-2 border-gold-400/80 object-cover"
                    />
                    <Crown className="w-3 h-3 text-gold-400 absolute -top-1 -right-1" />
                  </div>
                  <span className="text-xs font-bold text-slate-200 max-w-[90px] truncate">
                    {(user.full_name || "Explorer").split(" ")[0]}
                  </span>
                </Link>
                <Link
                  href="/admin"
                  className="p-2 text-slate-400 hover:text-gold-400 rounded-xl hover:bg-slate-800/50 transition-colors"
                  title="Platform Intelligence"
                >
                  <ShieldCheck className="w-4.5 h-4.5" />
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-red-400 rounded-xl hover:bg-slate-800/50 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 text-xs font-bold bg-slate-900/90 hover:bg-slate-800 text-white rounded-xl border border-slate-700 transition-colors"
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
              className="p-2 bg-gradient-to-r from-gold-400 to-amber-500 text-slate-950 rounded-xl font-bold"
            >
              <PlusCircle className="w-5 h-5" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-slate-800 px-4 pt-2 pb-6 space-y-3 animate-fade-in">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-bold ${
                    active
                      ? "bg-gradient-to-r from-brand-500/20 to-gold-500/20 text-white border border-gold-500/30"
                      : "text-slate-300 hover:bg-slate-800/80"
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 text-gold-400" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
            <Link
              href="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-300 hover:bg-slate-800/80"
            >
              <User className="w-4.5 h-4.5 text-brand-400" />
              <span>Profile & Membership</span>
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-300 hover:bg-slate-800/80"
            >
              <ShieldCheck className="w-4.5 h-4.5 text-royal-400" />
              <span>Platform Intelligence</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
