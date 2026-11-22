import React from "react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const base =
      "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-950 disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

    const sizes = {
      sm: "h-8 px-2.5 text-xs",
      md: "h-9 px-3.5 text-xs",
      lg: "h-11 px-5 text-sm",
    };

    const variants = {
      primary:
        "bg-neutral-900 text-white hover:bg-neutral-800 active:bg-black border border-neutral-900",
      secondary:
        "bg-neutral-100 text-neutral-900 hover:bg-neutral-200 active:bg-neutral-300 border border-neutral-200",
      outline:
        "bg-white text-neutral-900 border border-neutral-300 hover:bg-neutral-50 active:bg-neutral-100",
      ghost:
        "bg-transparent text-neutral-900 hover:bg-neutral-100 active:bg-neutral-200",
      danger:
        "bg-neutral-900 text-white hover:bg-neutral-800 border border-neutral-900 underline",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

