"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Mail, Lock, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const router = useRouter();
  const { loginDemo } = useAuth();
  const [email, setEmail] = useState("demo@globetrotter.com");
  const [password, setPassword] = useState("password123");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await loginDemo();
    setIsLoading(false);
    router.push("/dashboard");
  };

  const handleQuickDemo = async () => {
    setIsLoading(true);
    await loginDemo();
    setIsLoading(false);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 border border-slate-800 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-accent-500 flex items-center justify-center mx-auto shadow-lg shadow-brand-500/20">
            <Compass className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Welcome to GlobeTrotter</h1>
          <p className="text-xs text-slate-400">Sign in to plan and access your personalized itineraries</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center space-x-2 text-slate-400 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded border-slate-700 bg-slate-900 text-brand-500 focus:ring-brand-500" />
              <span>Remember me</span>
            </label>
            <a href="#" className="text-brand-400 hover:underline">Forgot password?</a>
          </div>

          <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-slate-950 px-2 text-slate-500 font-semibold">Instant Hackathon Testing</span>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          className="w-full border-brand-500/30 text-brand-300 hover:bg-brand-500/10"
          onClick={handleQuickDemo}
        >
          <Sparkles className="w-4 h-4 text-accent-400 mr-2" />
          <span>One-Click Demo Login</span>
        </Button>

        <p className="text-center text-xs text-slate-400">
          Don't have an account?{" "}
          <Link href="/signup" className="text-brand-400 font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
