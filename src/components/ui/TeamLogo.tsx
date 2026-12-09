"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface TeamLogoProps {
  src?: string;
  alt: string;
  fallbackText: string;
  size?: "xs" | "sm" | "md" | "lg";
  rounded?: "md" | "full";
  className?: string;
}

const SIZE_MAP = {
  xs: "h-4 w-4 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
};

export function TeamLogo({
  src,
  alt,
  fallbackText,
  size = "md",
  rounded = "md",
  className,
}: TeamLogoProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        aria-label={alt}
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-zinc-800/90 border border-zinc-700/70 font-mono font-semibold text-zinc-300 select-none",
          SIZE_MAP[size],
          rounded === "full" ? "rounded-full" : "rounded-lg",
          className
        )}
      >
        {fallbackText.slice(0, 3).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn(
        "shrink-0 object-contain",
        SIZE_MAP[size],
        rounded === "full" ? "rounded-full object-cover" : "",
        className
      )}
    />
  );
}
