import React from "react";
import Link from "next/link";
import { Compass, Heart, Github, Globe } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-slate-950/80 py-10 mt-20 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-accent-500 flex items-center justify-center">
                <Compass className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Globe<span className="text-brand-400">Trotter</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Empowering personalized, intelligent, and collaborative multi-city travel planning.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Product</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/dashboard" className="hover:text-brand-400 transition-colors">Dashboard</Link></li>
              <li><Link href="/trips/new" className="hover:text-brand-400 transition-colors">Plan Itinerary</Link></li>
              <li><Link href="/explore/cities" className="hover:text-brand-400 transition-colors">Explore Cities</Link></li>
              <li><Link href="/community" className="hover:text-brand-400 transition-colors">Community Hub</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Features</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="hover:text-brand-400 cursor-pointer">Multi-City Route Builder</span></li>
              <li><span className="hover:text-brand-400 cursor-pointer">Dynamic Cost Calculator</span></li>
              <li><span className="hover:text-brand-400 cursor-pointer">Calendar & Timeline Sync</span></li>
              <li><span className="hover:text-brand-400 cursor-pointer">Public Trip Sharing</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Hackathon</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Built for the Odoo Hackathon 2026. Powered by FastAPI, Next.js, and PostgreSQL.
            </p>
            <div className="flex items-center space-x-3 text-slate-400">
              <span className="text-xs flex items-center gap-1 text-slate-400">
                <Globe className="w-3.5 h-3.5 text-brand-400" /> Modular Monolith
              </span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 GlobeTrotter. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Crafted with <Heart className="w-3.5 h-3.5 text-accent-500 fill-accent-500" /> for global explorers
          </p>
        </div>
      </div>
    </footer>
  );
};
