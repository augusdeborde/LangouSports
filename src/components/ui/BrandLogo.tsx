"use client";

import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-6 w-6",
  md: "h-9 w-9",
  lg: "h-11 w-11",
};

export function BrandLogo({ size = "md", className }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn(
        "shrink-0 drop-shadow-[0_0_12px_rgba(16,185,129,0.35)]",
        SIZE_CLASSES[size],
        className
      )}
    >
      <defs>
        <linearGradient
          id="brand-bg"
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#111827" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
        <linearGradient
          id="brand-accent"
          x1="12"
          y1="14"
          x2="52"
          y2="50"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
        <linearGradient
          id="brand-border"
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="url(#brand-bg)"
        stroke="url(#brand-border)"
        strokeWidth="2.5"
      />
      <path
        d="M12 35H20.5L26 19L33.5 45L39.5 27.5L43.5 35H52"
        stroke="url(#brand-accent)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="48.5" cy="16.5" r="4.5" fill="#34D399" />
    </svg>
  );
}
