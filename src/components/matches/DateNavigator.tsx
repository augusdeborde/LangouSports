"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, cn, formatEspnDateParam } from "@/lib/utils";

interface DateNavigatorProps {
  selectedDate: string; // YYYYMMDD
  onSelectDate: (dateParam: string) => void;
}

interface DateOption {
  param: string;
  topLabel: string;
  dayNumber: string;
  monthShort: string;
  isToday: boolean;
}

export function DateNavigator({
  selectedDate,
  onSelectDate,
}: DateNavigatorProps) {
  const options = useMemo<DateOption[]>(() => {
    const today = new Date();
    const list: DateOption[] = [];

    for (let offset = -1; offset <= 6; offset++) {
      const d = addDays(today, offset);
      const param = formatEspnDateParam(d);
      let topLabel: string;
      if (offset === -1) topLabel = "Hier";
      else if (offset === 0) topLabel = "Aujourd'hui";
      else if (offset === 1) topLabel = "Demain";
      else {
        topLabel = new Intl.DateTimeFormat("fr-FR", {
          weekday: "short",
        })
          .format(d)
          .replace(".", "");
      }

      const dayNumber = String(d.getDate()).padStart(2, "0");
      const monthShort = new Intl.DateTimeFormat("fr-FR", {
        month: "short",
      })
        .format(d)
        .replace(".", "");

      list.push({
        param,
        topLabel,
        dayNumber,
        monthShort,
        isToday: offset === 0,
      });
    }

    return list;
  }, []);

  const currentIndex = options.findIndex((o) => o.param === selectedDate);

  const handleStep = (delta: number) => {
    const base =
      currentIndex >= 0
        ? new Date(
            Number(selectedDate.slice(0, 4)),
            Number(selectedDate.slice(4, 6)) - 1,
            Number(selectedDate.slice(6, 8))
          )
        : new Date();
    onSelectDate(formatEspnDateParam(addDays(base, delta)));
  };

  return (
    <div className="glass-panel rounded-2xl p-2 flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => handleStep(-1)}
        aria-label="Jour précédent"
        className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors shrink-0"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1 py-0.5">
        {options.map((opt) => {
          const active = opt.param === selectedDate;
          return (
            <button
              key={opt.param}
              type="button"
              onClick={() => onSelectDate(opt.param)}
              className={cn(
                "relative flex flex-col items-center justify-center min-w-[76px] sm:min-w-[84px] px-3 py-2 rounded-xl transition-colors shrink-0",
                active
                  ? "text-zinc-50"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              )}
            >
              {active && (
                <motion.span
                  layoutId="activeScheduleDate"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-zinc-800/90 border border-zinc-700/80 shadow-sm"
                />
              )}
              <span
                className={cn(
                  "relative z-10 text-[11px] font-medium capitalize",
                  opt.isToday && !active && "text-emerald-400"
                )}
              >
                {opt.topLabel}
              </span>
              <span className="relative z-10 font-mono text-xs font-semibold tabular-score mt-0.5">
                {opt.dayNumber}{" "}
                <span className="text-[10px] font-normal text-zinc-400 capitalize">
                  {opt.monthShort}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => handleStep(1)}
        aria-label="Jour suivant"
        className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors shrink-0"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <div className="hidden md:flex items-center gap-1.5 pl-2 pr-2.5 border-l border-zinc-800/80 text-[11px] text-zinc-400 shrink-0">
        <CalendarDays className="h-3.5 w-3.5 text-zinc-500" />
        <span>Heure locale</span>
      </div>
    </div>
  );
}
