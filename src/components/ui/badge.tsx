import React from "react";

export interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "outline" | "subtle" | "dark";
  className?: string;
}

export function Badge({
  children,
  variant = "outline",
  className = "",
}: BadgeProps) {
  const base =
    "inline-flex items-center px-2 py-0.5 text-xs font-normal border tracking-wide";

  const variants = {
    default: "bg-neutral-900 text-white border-neutral-900",
    outline: "bg-white text-neutral-800 border-neutral-300",
    subtle: "bg-neutral-100 text-neutral-700 border-neutral-200",
    dark: "bg-neutral-800 text-neutral-100 border-neutral-800",
  };

  return (
    <span className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

