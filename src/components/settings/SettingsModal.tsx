"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Check,
  Clock,
  Download,
  EyeOff,
  LayoutGrid,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import {
  ACCENTS,
  AppSettings,
  RefreshIntervalOption,
  THEMES,
} from "@/types/settings";
import { TeamRef } from "@/types/sports";
import { cn } from "@/lib/utils";
import { playScoreChime } from "@/lib/sound";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetSettings: () => void;
  favoriteLeagues: string[];
  favoriteTeams: TeamRef[];
  activeProfileName?: string;
}

type SettingsSection = "appearance" | "display" | "realtime";

function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  icon: Icon,
  badge,
  actionSlot,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description: string;
  icon: typeof EyeOff;
  badge?: string;
  actionSlot?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-3.5">
      <div className="flex items-start gap-3 min-w-0">
        <div className="h-8 w-8 rounded-lg bg-zinc-800/90 border border-zinc-700/60 flex items-center justify-center shrink-0 mt-0.5">
          <Icon className="h-4 w-4 text-zinc-300" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-zinc-100">{label}</span>
            {badge && (
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
            {description}
          </p>
          {actionSlot && <div className="mt-2">{actionSlot}</div>}
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none",
          checked ? "bg-emerald-500" : "bg-zinc-700"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200",
            checked ? "translate-x-5" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
}

export function SettingsModal({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onResetSettings,
  favoriteLeagues,
  favoriteTeams,
  activeProfileName,
}: SettingsModalProps) {
  const [section, setSection] = useState<SettingsSection>("appearance");
  const [notifStatus, setNotifStatus] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleToggleDesktopNotifications = async (next: boolean) => {
    if (!next) {
      onUpdateSettings({ desktopNotifications: false });
      setNotifStatus("");
      return;
    }

    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifStatus("Non supporté sur ce navigateur.");
      return;
    }

    if (Notification.permission === "granted") {
      onUpdateSettings({ desktopNotifications: true });
      setNotifStatus("Alertes bureau activées.");
      return;
    }

    if (Notification.permission === "denied") {
      setNotifStatus(
        "Autorisation bloquée dans les réglages du navigateur."
      );
      return;
    }

    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      onUpdateSettings({ desktopNotifications: true });
      setNotifStatus("Alertes bureau activées !");
    } else {
      setNotifStatus("Autorisation refusée.");
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: activeProfileName ?? "Invité",
      settings,
      favoriteLeagues,
      favoriteTeams,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pulsesports-backup-${(activeProfileName ?? "invite").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const refreshOptions: Array<{
    value: RefreshIntervalOption;
    label: string;
    sub: string;
  }> = [
    { value: 15, label: "15s", sub: "Ultra-rapide" },
    { value: 30, label: "30s", sub: "Standard" },
    { value: 60, label: "60s", sub: "Économie" },
    { value: 0, label: "Manuel", sub: "En pause" },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label="Options et personnalisation"
              className="pointer-events-auto w-full max-w-2xl max-h-[88vh] flex flex-col glass-card rounded-2xl bg-[#0E0E12] border-zinc-800 shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="px-5 sm:px-6 py-4 border-b border-zinc-800/80 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl accent-bg-soft border flex items-center justify-center">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-white">
                      Options &amp; Personnalisation
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Thèmes, affichage sans spoiler, temps réel et alertes
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer les options"
                  className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Tabs */}
              <div className="px-5 sm:px-6 pt-3 pb-2 border-b border-zinc-800/60 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                {(
                  [
                    {
                      id: "appearance",
                      label: "Thèmes & Couleurs",
                      icon: Palette,
                    },
                    {
                      id: "display",
                      label: "Affichage & Anti-Spoiler",
                      icon: LayoutGrid,
                    },
                    {
                      id: "realtime",
                      label: "Temps réel & Alertes",
                      icon: Zap,
                    },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = section === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSection(tab.id)}
                      className={cn(
                        "inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap",
                        active
                          ? "bg-zinc-800 border-zinc-700 text-white"
                          : "bg-transparent border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
                {section === "appearance" && (
                  <>
                    {/* Themes */}
                    <section className="space-y-3">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          Thème de l&apos;interface
                        </h3>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Changement instantané sur toute l&apos;application
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {THEMES.map((t) => {
                          const active = settings.theme === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => onUpdateSettings({ theme: t.id })}
                              className={cn(
                                "group relative text-left rounded-xl p-3 border transition-all",
                                active
                                  ? "border-emerald-500/70 bg-emerald-500/[0.08] ring-1 ring-emerald-500/30"
                                  : "border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-700"
                              )}
                            >
                              {/* Visual Mini Preview */}
                              <div
                                style={{ backgroundColor: t.bgPreview }}
                                className="h-12 rounded-lg border border-zinc-700/40 p-2 flex items-center justify-between mb-2.5"
                              >
                                <div
                                  style={{ backgroundColor: t.cardPreview }}
                                  className="h-full w-2/3 rounded border border-zinc-500/20 flex items-center px-2 gap-1.5"
                                >
                                  <span
                                    className="h-2 w-2 rounded-full"
                                    style={{
                                      backgroundColor:
                                        ACCENTS.find(
                                          (a) => a.id === settings.accent
                                        )?.hex ?? "#10B981",
                                    }}
                                  />
                                  <span
                                    className={cn(
                                      "h-1.5 w-10 rounded-full",
                                      t.isLight ? "bg-zinc-400" : "bg-zinc-600"
                                    )}
                                  />
                                </div>
                                {active && (
                                  <span className="h-5 w-5 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center">
                                    <Check className="h-3 w-3 stroke-[3]" />
                                  </span>
                                )}
                              </div>

                              <p className="text-xs font-semibold text-zinc-100">
                                {t.name}
                              </p>
                              <p className="text-[11px] text-zinc-400 mt-0.5">
                                {t.description}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {/* Accent Color */}
                    <section className="space-y-3">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          Couleur d&apos;accentuation
                        </h3>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Personnalise les reflets et indicateurs visuels
                        </p>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {ACCENTS.map((acc) => {
                          const active = settings.accent === acc.id;
                          return (
                            <button
                              key={acc.id}
                              type="button"
                              onClick={() =>
                                onUpdateSettings({ accent: acc.id })
                              }
                              className={cn(
                                "flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 border text-left transition-all",
                                active
                                  ? "border-zinc-500 bg-zinc-800/80 text-white"
                                  : "border-zinc-800/80 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700"
                              )}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <span
                                  style={{ backgroundColor: acc.hex }}
                                  className="h-4 w-4 rounded-full shrink-0 shadow-sm"
                                />
                                <span className="text-xs font-medium truncate">
                                  {acc.name}
                                </span>
                              </span>
                              {active && (
                                <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  </>
                )}

                {section === "display" && (
                  <div className="space-y-4">
                    {/* Density + Time Format */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-3.5 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                          <LayoutGrid className="h-3.5 w-3.5 text-zinc-400" />
                          Densité des cartes
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(
                            [
                              { id: "comfortable", label: "Confortable" },
                              { id: "compact", label: "Compact" },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onUpdateSettings({ density: opt.id })
                              }
                              className={cn(
                                "py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors",
                                settings.density === opt.id
                                  ? "bg-zinc-800 border-zinc-600 text-white"
                                  : "bg-zinc-950/50 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                              )}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-3.5 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                          <Clock className="h-3.5 w-3.5 text-zinc-400" />
                          Format de l&apos;heure
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(
                            [
                              { id: "24h", label: "24h (20:45)" },
                              { id: "12h", label: "12h (8:45 PM)" },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onUpdateSettings({ timeFormat: opt.id })
                              }
                              className={cn(
                                "py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors",
                                settings.timeFormat === opt.id
                                  ? "bg-zinc-800 border-zinc-600 text-white"
                                  : "bg-zinc-950/50 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                              )}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={settings.antiSpoiler}
                      onChange={(v) => onUpdateSettings({ antiSpoiler: v })}
                      icon={EyeOff}
                      label="Mode Anti-Spoiler"
                      badge="Populaire"
                      description="Masque les scores des matchs terminés (•••) et les buteurs. Cliquez simplement sur un score pour le révéler si vous regardez un replay."
                    />

                    <ToggleSwitch
                      checked={settings.showFormDots}
                      onChange={(v) => onUpdateSettings({ showFormDots: v })}
                      icon={Sparkles}
                      label="Indicateurs de forme récente (V/N/D)"
                      description="Affiche les pastilles de forme des 5 derniers matchs sous le nom de chaque club."
                    />

                    <ToggleSwitch
                      checked={settings.showMatchDetailsFooter}
                      onChange={(v) =>
                        onUpdateSettings({ showMatchDetailsFooter: v })
                      }
                      icon={LayoutGrid}
                      label="Buteurs, stades & notes sur les cartes"
                      description="Affiche la liste des buteurs et le nom du stade directement sur la carte de match."
                    />
                  </div>
                )}

                {section === "realtime" && (
                  <div className="space-y-4">
                    {/* Auto refresh frequency */}
                    <div className="rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-zinc-100">
                            Fréquence de rafraîchissement en direct
                          </p>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            Intervalle de mise à jour automatique des scores ESPN
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {refreshOptions.map((opt) => {
                          const active =
                            settings.refreshIntervalSec === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                onUpdateSettings({
                                  refreshIntervalSec: opt.value,
                                })
                              }
                              className={cn(
                                "rounded-xl p-2.5 border text-center transition-colors",
                                active
                                  ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-300"
                                  : "bg-zinc-950/50 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                              )}
                            >
                              <span className="block font-mono text-sm font-bold">
                                {opt.label}
                              </span>
                              <span className="block text-[10px] text-zinc-400 mt-0.5">
                                {opt.sub}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <ToggleSwitch
                      checked={settings.scoreFlash}
                      onChange={(v) => onUpdateSettings({ scoreFlash: v })}
                      icon={Zap}
                      label="Flash lumineux sur changement de score"
                      description="Met en évidence le score d'une équipe pendant 2 secondes lorsqu'un but ou un panier est marqué."
                    />

                    <ToggleSwitch
                      checked={settings.soundAlert}
                      onChange={(v) => onUpdateSettings({ soundAlert: v })}
                      icon={Volume2}
                      label="Alerte sonore sur but / panier en direct"
                      description="Joue un carillon cristallin discret lorsqu'un score évolue dans la vue active."
                      actionSlot={
                        <button
                          type="button"
                          onClick={playScoreChime}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors"
                        >
                          <Volume2 className="h-3 w-3 text-emerald-400" />
                          Tester le son
                        </button>
                      }
                    />

                    <ToggleSwitch
                      checked={settings.desktopNotifications}
                      onChange={(v) => void handleToggleDesktopNotifications(v)}
                      icon={Bell}
                      label="Notifications navigateur (Scores en direct)"
                      description="Envoie une alerte système lorsqu'un score change pendant que l'onglet est en arrière-plan."
                      actionSlot={
                        notifStatus ? (
                          <span className="text-[11px] text-emerald-400">
                            {notifStatus}
                          </span>
                        ) : undefined
                      }
                    />
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="px-5 sm:px-6 py-3.5 border-t border-zinc-800/80 bg-zinc-950/50 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Exporter mes favoris (.json)
                  </button>

                  <button
                    type="button"
                    onClick={onResetSettings}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Réinitialiser
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs px-4 py-2 transition-colors"
                >
                  Terminé
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
