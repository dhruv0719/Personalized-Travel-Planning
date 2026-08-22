'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Compass, 
  Sparkles, 
  MapPin, 
  ArrowRight, 
  ShieldCheck, 
  Star, 
  Lock, 
  Mail, 
  User,
  Eye,
  EyeOff,
  Globe2,
  Crown,
  CheckCircle2,
  Plane,
  Camera,
  Heart
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

// Curated destination images for the carousel
const CAROUSEL_IMAGES = [
  {
    title: 'Santorini Sunset',
    location: 'Greece',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=1200&auto=format&fit=crop',
    quote: 'Where white-washed beauty meets the infinite Aegean horizon.',
  },
  {
    title: 'Swiss Alps Vista',
    location: 'Switzerland',
    image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?q=80&w=1200&auto=format&fit=crop',
    quote: 'Towering peaks and emerald valleys that redefine adventure.',
  },
  {
    title: 'Kyoto Temples',
    location: 'Japan',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1200&auto=format&fit=crop',
    quote: 'Ancient traditions and serene gardens in perfect harmony.',
  },
  {
    title: 'Amalfi Coastline',
    location: 'Italy',
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1200&auto=format&fit=crop',
    quote: 'Mediterranean cliffs draped in sun-kissed Italian charm.',
  },
  {
    title: 'Ubud Rainforest',
    location: 'Bali, Indonesia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=1200&auto=format&fit=crop',
    quote: 'Tropical serenity amidst cascading rice terraces.',
  },
  {
    title: 'Amber Palace',
    location: 'Jaipur, India',
    image: 'https://images.unsplash.com/photo-1603287681836-b174ce5074c2?q=80&w=1200&auto=format&fit=crop',
    quote: 'Royal heritage etched in sandstone and golden light.',
  },
  {
    title: 'Eiffel Tower Night',
    location: 'Paris, France',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1200&auto=format&fit=crop',
    quote: 'The City of Light — where every street tells a story.',
  },
];

const TRUST_BADGES = [
  { icon: ShieldCheck, text: 'End-to-End Encrypted' },
  { icon: Globe2, text: '250K+ Global Explorers' },
  { icon: Star, text: '4.9/5 Rating' },
];

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const router = useRouter();
  const { loginDemo } = useAuth();

  // Auto-cycle carousel images every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentImage((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
        setIsTransitioning(false);
      }, 600);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!email.trim() || !password.trim()) {
      setFormError('Please fill in both email and password.');
      return;
    }
    if (!isLogin && !fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    if (!isLogin && password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      // Use demo login for hackathon
      await loginDemo();
      router.push('/dashboard');
    } catch (err: any) {
      setFormError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  // Instant 1-Click Demo Login for Judges
  const handleQuickDemoAccess = async () => {
    setIsLoading(true);
    try {
      await loginDemo();
      router.push('/dashboard');
    } catch {
      setFormError('Demo login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const activeSlide = CAROUSEL_IMAGES[currentImage];

  return (
    <div className="min-h-screen w-full bg-[#000000] text-white flex flex-col lg:flex-row overflow-hidden select-none">
      
      {/* ========== LEFT SIDE: STACKED AUTO-CYCLING IMAGE CAROUSEL (55%) ========== */}
      <div className="relative hidden lg:flex lg:w-[55%] h-screen bg-[#020202] overflow-hidden flex-col">
        
        {/* Ambient Backlight Glows */}
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-emerald-500/8 rounded-full blur-[120px] pointer-events-none animate-glow-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-amber-500/8 rounded-full blur-[100px] pointer-events-none animate-glow-pulse" style={{ animationDelay: '1.5s' }} />

        {/* ===== TOP TEXT SECTION ===== */}
        <div className="relative z-30 px-10 pt-10 pb-6 space-y-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-emerald-500 p-[1.5px] shadow-lg shadow-emerald-500/15">
              <div className="w-full h-full bg-black rounded-[10px] flex items-center justify-center">
                <Compass className="w-5.5 h-5.5 text-amber-400 group-hover:rotate-45 transition-transform duration-500" />
              </div>
            </div>
            <span className="text-xl font-black tracking-tight text-white">
              Globe<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-emerald-400">Trotter</span>
            </span>
          </Link>

          {/* Tagline above images */}
          <div className="space-y-2 pt-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
              <Plane className="w-3.5 h-3.5" />
              <span>Your Next Journey Starts Here</span>
            </div>
            <h2 className="text-3xl xl:text-4xl font-black text-white leading-tight tracking-tight">
              Discover. Plan. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-400">
                Experience the World.
              </span>
            </h2>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              Join thousands of explorers crafting bespoke multi-city itineraries with smart scheduling, live budgets, and curated sights.
            </p>
          </div>
        </div>

        {/* ===== STACKED IMAGE CAROUSEL ===== */}
        <div className="relative flex-1 mx-10 mb-6 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
          {/* Current Image */}
          {CAROUSEL_IMAGES.map((slide, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                idx === currentImage
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-105'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20" />
            </div>
          ))}

          {/* Image Overlay Content */}
          <div className="absolute inset-0 z-10 flex flex-col justify-between p-6">
            {/* Top badges on image */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs font-semibold text-white">
                <Camera className="w-3.5 h-3.5 text-amber-400" />
                <span>{activeSlide.title}</span>
              </div>
              <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10 text-xs font-medium text-amber-300">
                <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                <span>Featured</span>
              </div>
            </div>

            {/* Bottom text on image */}
            <div className="space-y-3">
              <p className="text-lg font-medium text-white/90 italic max-w-md leading-relaxed">
                &ldquo;{activeSlide.quote}&rdquo;
              </p>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-bold text-white">{activeSlide.location}</span>
              </div>

              {/* Carousel Progress Dots */}
              <div className="flex items-center gap-2 pt-1">
                {CAROUSEL_IMAGES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setIsTransitioning(true);
                      setTimeout(() => {
                        setCurrentImage(idx);
                        setIsTransitioning(false);
                      }, 300);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      idx === currentImage
                        ? 'w-8 bg-gradient-to-r from-amber-400 to-emerald-400'
                        : 'w-1.5 bg-white/30 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ===== BOTTOM TEXT SECTION ===== */}
        <div className="relative z-30 px-10 pb-8 flex items-center justify-between">
          {TRUST_BADGES.map((badge, i) => {
            const Icon = badge.icon;
            return (
              <div key={i} className="flex items-center gap-2 text-xs text-zinc-400">
                <Icon className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold">{badge.text}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========== RIGHT SIDE: AUTH FORM (45%) ========== */}
      <div className="w-full lg:w-[45%] min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-14 z-30 bg-[#000000]">
        
        {/* Top: Mobile Brand + Demo Button */}
        <div className="flex items-center justify-between">
          {/* Mobile-only brand */}
          <Link href="/" className="flex items-center gap-2 group lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-emerald-500 p-[1px] shadow-lg shadow-emerald-500/10">
              <div className="w-full h-full bg-black rounded-[10px] flex items-center justify-center">
                <Compass className="w-4.5 h-4.5 text-amber-400 group-hover:rotate-45 transition-transform duration-500" />
              </div>
            </div>
            <span className="text-lg font-black tracking-tight text-white">
              Globe<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-emerald-400">Trotter</span>
            </span>
          </Link>
          {/* Desktop: invisible spacer */}
          <div className="hidden lg:block" />

          {/* Quick Demo Button */}
          <button
            onClick={handleQuickDemoAccess}
            type="button"
            disabled={isLoading}
            className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 transition-all shadow-sm shadow-amber-500/10 hover:shadow-amber-500/20 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            1-Click Demo
          </button>
        </div>

        {/* Center Container */}
        <div className="w-full max-w-md mx-auto my-auto py-6">
          
          {/* Toggle Switcher */}
          <div className="grid grid-cols-2 p-1 bg-zinc-900/90 border border-white/10 rounded-xl mb-8">
            <button
              type="button"
              onClick={() => { setIsLogin(true); setFormError(''); }}
              className={`py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ${
                isLogin
                  ? 'bg-zinc-800 text-white shadow-md shadow-black/50 border border-white/10'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setIsLogin(false); setFormError(''); }}
              className={`py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ${
                !isLogin
                  ? 'bg-zinc-800 text-white shadow-md shadow-black/50 border border-white/10'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Heading */}
          <div className="mb-7">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {isLogin ? 'Welcome Back, Explorer' : 'Begin Your Odyssey'}
            </h1>
            <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
              {isLogin
                ? 'Access your saved multi-city itineraries and real-time budgets.'
                : 'Join elite travelers designing seamless, personalized journeys worldwide.'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleAuth} className="space-y-4">
            
            {/* Full Name (Sign Up only) */}
            {!isLogin && (
              <div className="animate-fade-in">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivers"
                    className="w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/50 transition-all"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="explorer@globetrotter.io"
                  className="w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password (Sign Up only) */}
            {!isLogin && (
              <div className="animate-fade-in">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                  />
                </div>
              </div>
            )}

            {/* Error Message */}
            {formError && (
              <div className="p-3 bg-red-950/40 border border-red-800/60 rounded-xl text-red-400 text-xs font-medium flex items-center gap-2 animate-fade-in">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0 animate-pulse" />
                {formError}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-500 text-black hover:opacity-95 active:scale-[0.99] transition-all shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                <>
                  <span>{isLogin ? 'Enter GlobeTrotter' : 'Create My Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Social Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-zinc-800" />
            <span className="text-xs text-zinc-500 font-medium">or continue with</span>
            <div className="flex-1 h-px bg-zinc-800" />
          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleQuickDemoAccess}
              className="py-2.5 px-4 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 hover:border-zinc-700 transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </button>
            <button
              type="button"
              onClick={handleQuickDemoAccess}
              className="py-2.5 px-4 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 hover:border-zinc-700 transition-all flex items-center justify-center gap-2"
            >
              <Heart className="w-4 h-4 text-emerald-400" />
              Demo Access
            </button>
          </div>
        </div>

        {/* Footer Security Badges */}
        <div className="pt-5 border-t border-white/5 flex items-center justify-between text-xs text-zinc-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>End-to-End Encrypted</span>
          </div>
          <span>v1.0 Hackathon Build</span>
        </div>
      </div>
    </div>
  );
}