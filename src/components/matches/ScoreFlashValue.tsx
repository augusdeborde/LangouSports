"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScoreFlashValueProps {
  value: string;
  isFlashing?: boolean;
  isWinner?: boolean;
  isLive?: boolean;
  muted?: boolean;
  className?: string;
}

export function ScoreFlashValue({
  value,
  isFlashing = false,
  isWinner = false,
  isLive = false,
  muted = false,
  className,
}: ScoreFlashValueProps) {
  return (
    <motion.span
      key={`${value}-${isFlashing ? "flash" : "steady"}`}
      initial={isFlashing ? { scale: 1.25 } : false}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 360, damping: 20 }}
      className={cn(
        "inline-flex min-w-[2.1rem] items-center justify-center rounded-lg px-2 py-0.5 font-mono text-lg font-bold tabular-score transition-colors",
        isFlashing &&
          "animate-score-flash text-emerald-300 ring-1 ring-emerald-400/50",
        !isFlashing && isLive && "text-zinc-50",
        !isFlashing && !isLive && isWinner && "text-white",
        !isFlashing && !isLive && !isWinner && muted && "text-zinc-500",
        !isFlashing && !isLive && !isWinner && !muted && "text-zinc-300",
        className
      )}
    >
      {value}
    </motion.span>
  );
}
