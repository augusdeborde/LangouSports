import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEspnDateParam(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next;
}

export function formatLocalTime(
  isoDate: string,
  timeFormat: "24h" | "12h" = "24h"
): string {
  try {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return "--:--";
    return new Intl.DateTimeFormat(timeFormat === "12h" ? "en-US" : "fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: timeFormat === "12h",
    }).format(d);
  } catch {
    return "--:--";
  }
}

export function formatLocalShortDate(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(d);
  } catch {
    return "";
  }
}

export function formatLocalFullDate(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return "";
  }
}

export function formatTournamentDates(startIso: string, endIso?: string): string {
  try {
    const start = new Date(startIso);
    if (Number.isNaN(start.getTime())) return "";
    const fmt = new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short",
    });
    if (!endIso) return fmt.format(start);
    const end = new Date(endIso);
    if (Number.isNaN(end.getTime())) return fmt.format(start);
    return `${fmt.format(start)} – ${fmt.format(end)}`;
  } catch {
    return "";
  }
}

export function formatNumberFR(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(n);
}
