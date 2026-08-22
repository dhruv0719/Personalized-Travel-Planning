"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Compass, Globe, Heart, Sparkles, Shield, Crown, Send, CheckCircle2, Lock } from "lucide-react";

export const Footer: React.FC = () => {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail("");
        setSubscribed(false);
      }, 3000);
    }
  };

  return (
    <footer className="w-full glass-panel border-t border-white/10 mt-24">
      {/* Newsletter & Global Advisory Banner */}
      <div className="border-b border-slate-800/80 py-10 bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-lg font-black text-white flex items-center justify-center md:justify-start gap-2">
              <Crown className="w-4 h-4 text-gold-400" />
              <span>GlobeTrotter Global Dispatch</span>
            </h3>
            <p className="text-xs text-slate-400">
              Receive curated private itineraries, luxury flight deals, and seasonal destination guides weekly.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="flex items-center gap-2 w-full md:w-auto">
            <input
              type="email"
              placeholder="Enter your executive email..."
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-gold-500 w-full sm:w-72"
              required
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-400 to-amber-500 hover:from-gold-300 hover:to-gold-400 text-slate-950 font-black text-xs shadow-md shrink-0 flex items-center gap-1.5 transition-all"
            >
              {subscribed ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Subscribed</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Subscribe</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          <div className="space-y-4 md:col-span-2">
            <Link href="/" className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 via-royal-600 to-gold-500 flex items-center justify-center shadow-md shadow-gold-500/20">
                <Compass className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                Globe<span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-royal-400 to-gold-400">Trotter</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              The premier travel intelligence cloud designed for modern explorers, bespoke journey curation, multi-city logistics, and automated budget management.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
                <Shield className="w-3.5 h-3.5 text-brand-400" /> ISO 27001 Certified
              </span>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
                <Lock className="w-3.5 h-3.5 text-gold-400" /> 256-Bit SSL Encrypted
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-200 mb-4">Platform</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/dashboard" className="text-slate-400 hover:text-gold-400 transition-colors">Explorer Dashboard</Link></li>
              <li><Link href="/trips/new" className="text-slate-400 hover:text-gold-400 transition-colors">Route Sequence Builder</Link></li>
              <li><Link href="/explore/cities" className="text-slate-400 hover:text-brand-400 transition-colors">Destination Sights</Link></li>
              <li><Link href="/community" className="text-slate-400 hover:text-royal-400 transition-colors">Community Intelligence</Link></li>
              <li><Link href="/admin" className="text-slate-400 hover:text-gold-400 transition-colors">Platform Telemetry</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-200 mb-4">Solutions</h4>
            <ul className="space-y-2.5 text-xs">
              <li><span className="text-slate-400 hover:text-brand-400 cursor-pointer">Multi-Destination Optimization</span></li>
              <li><span className="text-slate-400 hover:text-gold-400 cursor-pointer">Live Cost Splitting & Tracking</span></li>
              <li><span className="text-slate-400 hover:text-royal-400 cursor-pointer">Calendar & Flight Sync</span></li>
              <li><span className="text-slate-400 hover:text-brand-400 cursor-pointer">VIP Read-Only Client Sharing</span></li>
              <li><span className="text-slate-400 hover:text-gold-400 cursor-pointer">Enterprise Travel API</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-200 mb-4">Global Security</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Compliant with international travel and data sovereignty standards across North America, Europe, and Asia-Pacific.
            </p>
            <div className="space-y-1 text-xs text-slate-400">
              <span className="text-slate-500 block text-[11px]">Region: Multi-AZ Cloud Edge</span>
              <span className="text-gold-400 font-bold block text-[11px]">SLA: 99.99% Operational</span>
            </div>
          </div>
        </div>

        <div className="pt-8 mt-10 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 GlobeTrotter Technologies Inc. All rights reserved.</p>
          <div className="flex items-center space-x-6 mt-3 sm:mt-0 text-slate-400">
            <span className="hover:text-gold-400 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-gold-400 cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-gold-400 cursor-pointer transition-colors">Security Architecture</span>
            <span className="hover:text-gold-400 cursor-pointer transition-colors">System Status</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
