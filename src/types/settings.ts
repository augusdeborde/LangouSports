export type AppThemeId =
  | "obsidian"
  | "midnight"
  | "emerald"
  | "amoled"
  | "daylight";

export type AccentColorId =
  | "emerald"
  | "blue"
  | "amber"
  | "rose"
  | "violet"
  | "orange";

export type CardDensity = "comfortable" | "compact";
export type TimeFormat = "24h" | "12h";
export type RefreshIntervalOption = 15 | 30 | 60 | 0; // 0 = manual

export interface AppSettings {
  theme: AppThemeId;
  accent: AccentColorId;
  density: CardDensity;
  timeFormat: TimeFormat;
  refreshIntervalSec: RefreshIntervalOption;
  antiSpoiler: boolean;
  showFormDots: boolean;
  showMatchDetailsFooter: boolean;
  scoreFlash: boolean;
  soundAlert: boolean;
  desktopNotifications: boolean;
  animationsEnabled: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: "obsidian",
  accent: "emerald",
  density: "comfortable",
  timeFormat: "24h",
  refreshIntervalSec: 30,
  antiSpoiler: false,
  showFormDots: true,
  showMatchDetailsFooter: true,
  scoreFlash: true,
  soundAlert: false,
  desktopNotifications: false,
  animationsEnabled: true,
};

export interface ThemeMeta {
  id: AppThemeId;
  name: string;
  description: string;
  bgPreview: string;
  cardPreview: string;
  isLight?: boolean;
}

export const THEMES: ThemeMeta[] = [
  {
    id: "obsidian",
    name: "Obsidian",
    description: "Noir profond style Linear",
    bgPreview: "#09090B",
    cardPreview: "#18181B",
  },
  {
    id: "midnight",
    name: "Midnight UCL",
    description: "Bleu nuit & reflets indigo",
    bgPreview: "#050A18",
    cardPreview: "#0F172A",
  },
  {
    id: "emerald",
    name: "Stade Nocturne",
    description: "Pelouse sombre & contrastes doux",
    bgPreview: "#05100B",
    cardPreview: "#0B1F16",
  },
  {
    id: "amoled",
    name: "AMOLED Pur",
    description: "Noir absolu #000000",
    bgPreview: "#000000",
    cardPreview: "#0D0D0F",
  },
  {
    id: "daylight",
    name: "Daylight",
    description: "Mode clair épuré",
    bgPreview: "#F4F4F5",
    cardPreview: "#FFFFFF",
    isLight: true,
  },
];

export interface AccentMeta {
  id: AccentColorId;
  name: string;
  hex: string;
  rgb: string;
}

export const ACCENTS: AccentMeta[] = [
  { id: "emerald", name: "Émeraude", hex: "#10B981", rgb: "16, 185, 129" },
  { id: "blue", name: "Bleu Électrique", hex: "#3B82F6", rgb: "59, 130, 246" },
  { id: "amber", name: "Or / Ambre", hex: "#F59E0B", rgb: "245, 158, 11" },
  { id: "rose", name: "Rose Néon", hex: "#EC4899", rgb: "236, 72, 153" },
  { id: "violet", name: "Indigo", hex: "#8B5CF6", rgb: "139, 92, 246" },
  { id: "orange", name: "Corail NBA", hex: "#F97316", rgb: "249, 115, 22" },
];

export function getAccentMeta(id: AccentColorId): AccentMeta {
  return ACCENTS.find((a) => a.id === id) ?? ACCENTS[0];
}
