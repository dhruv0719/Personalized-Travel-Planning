import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "gold" | "royal" | "outline" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center font-bold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gold-500/50 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0";

  const variants = {
    // Vivid Alpine Emerald
    primary: "bg-gradient-to-r from-brand-500 via-brand-600 to-emerald-700 hover:from-brand-400 hover:to-brand-500 text-slate-950 shadow-lg shadow-brand-500/25 active:scale-[0.98]",
    // 24k VIP Champagne Gold
    gold: "bg-gradient-to-r from-gold-400 via-gold-500 to-amber-600 hover:from-gold-300 hover:to-gold-500 text-slate-950 shadow-lg shadow-gold-500/25 active:scale-[0.98]",
    // Royal Indigo
    royal: "bg-gradient-to-r from-royal-500 via-royal-600 to-indigo-700 hover:from-royal-400 hover:to-royal-500 text-white shadow-lg shadow-royal-500/25 active:scale-[0.98]",
    // Secondary Dark Glass
    secondary: "bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/90 shadow-md active:scale-[0.98]",
    // Accent Warm Sunset
    accent: "bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-400 hover:to-accent-500 text-white shadow-md shadow-accent-500/25 active:scale-[0.98]",
    // Outline Glowing
    outline: "border border-brand-500/40 text-brand-300 hover:bg-brand-500/10 hover:border-brand-400 active:scale-[0.98]",
    // Ghost
    ghost: "text-slate-300 hover:text-white hover:bg-slate-800/70 active:scale-[0.98]",
    // Danger
    danger: "bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 active:scale-[0.98]",
  };

  const sizes = {
    sm: "px-3.5 py-1.5 text-xs gap-1.5",
    md: "px-4.5 py-2.5 text-sm gap-2",
    lg: "px-6 py-3.5 text-base gap-2.5",
  };

  return (
    <button
      className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : null}
      {children}
    </button>
  );
};
