import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "brand" | "gold" | "royal" | "accent" | "success" | "warning" | "danger" | "neutral";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "brand",
  className,
}) => {
  const variants = {
    brand: "bg-brand-500/15 text-brand-300 border-brand-500/40 shadow-sm shadow-brand-500/10",
    gold: "bg-gold-500/20 text-gold-300 border-gold-500/40 shadow-sm shadow-gold-500/10 font-bold",
    royal: "bg-royal-500/20 text-royal-300 border-royal-500/40 shadow-sm shadow-royal-500/10",
    accent: "bg-accent-500/15 text-accent-300 border-accent-500/30",
    success: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    warning: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    danger: "bg-red-500/15 text-red-300 border-red-500/30",
    neutral: "bg-slate-800/80 text-slate-300 border-slate-700/80",
  };

  return (
    <span
      className={twMerge(
        clsx(
          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border backdrop-blur-md transition-colors",
          variants[variant],
          className
        )
      )}
    >
      {children}
    </span>
  );
};
