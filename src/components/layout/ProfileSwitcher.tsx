"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Cloud,
  LogIn,
  LogOut,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { KnownProfile, ProfileSyncStatus } from "@/hooks/useUserProfile";
import { cn } from "@/lib/utils";

interface SidebarProfileCardProps {
  activeProfile: KnownProfile | null;
  syncStatus: ProfileSyncStatus;
  onOpenModal: () => void;
  onSignOut: () => void;
}

export function SidebarProfileCard({
  activeProfile,
  syncStatus,
  onOpenModal,
  onSignOut,
}: SidebarProfileCardProps) {
  if (!activeProfile) {
    return (
      <div className="px-3 pt-3">
        <button
          type="button"
          onClick={onOpenModal}
          className="w-full glass-panel rounded-xl px-3 py-2.5 flex items-center justify-between gap-2.5 hover:border-emerald-500/40 hover:bg-zinc-900/90 transition-colors group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700/80 flex items-center justify-center shrink-0">
              <User className="h-3.5 w-3.5 text-zinc-400 group-hover:text-emerald-400 transition-colors" />
            </span>
            <div className="text-left min-w-0">
              <p className="text-xs font-semibold text-zinc-200 truncate">
                S&apos;identifier
              </p>
              <p className="text-[10px] text-zinc-500 truncate">
                Sauvegarder vos équipes par nom
              </p>
            </div>
          </div>
          <LogIn className="h-3.5 w-3.5 text-zinc-500 group-hover:text-emerald-400 shrink-0 transition-colors" />
        </button>
      </div>
    );
  }

  const initial = activeProfile.displayName.charAt(0).toUpperCase();

  return (
    <div className="px-3 pt-3">
      <div className="glass-panel rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 border-emerald-500/25">
        <button
          type="button"
          onClick={onOpenModal}
          title="Changer d'identifiant"
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left group"
        >
          <span className="h-7 w-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-mono text-xs font-bold text-emerald-300 shrink-0">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate group-hover:text-emerald-300 transition-colors">
              {activeProfile.displayName}
            </p>
            <p className="text-[10px] text-zinc-400 flex items-center gap-1 truncate">
              {syncStatus === "synced" ? (
                <>
                  <Cloud className="h-2.5 w-2.5 text-emerald-400" />
                  <span className="text-emerald-400/90">Synchronisé</span>
                </>
              ) : syncStatus === "syncing" ? (
                <span>Synchronisation...</span>
              ) : (
                <>
                  <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
                  <span>Profil enregistré</span>
                </>
              )}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          title="Se déconnecter"
          aria-label="Se déconnecter du profil"
          className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-300 hover:bg-zinc-800/80 transition-colors shrink-0"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  activeProfile: KnownProfile | null;
  knownProfiles: KnownProfile[];
  isLoading: boolean;
  onSignIn: (name: string) => Promise<boolean>;
  onSignOut: () => void;
}

export function ProfileModal({
  open,
  onClose,
  activeProfile,
  knownProfiles,
  isLoading,
  onSignIn,
  onSignOut,
}: ProfileModalProps) {
  const [nameInput, setNameInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setErrorMsg("Entrez un nom ou un pseudo valide.");
      return;
    }
    setErrorMsg("");
    const ok = await onSignIn(trimmed);
    if (!ok) {
      setErrorMsg("Identifiant invalide (utilisez des lettres ou chiffres).");
      return;
    }
    setNameInput("");
    onClose();
  };

  const handleQuickSwitch = async (profile: KnownProfile) => {
    setErrorMsg("");
    await onSignIn(profile.displayName);
    onClose();
  };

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

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-modal="true"
              aria-label="Identification par nom"
              className="pointer-events-auto w-full max-w-md glass-card rounded-2xl p-5 sm:p-6 bg-[#0E0E12] border-zinc-800 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <UserCheck className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Mon Identifiant
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Vos équipes et ligues favorites sont sauvegardées pour
                      chaque nom.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="profile-name-input"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Nom ou pseudo
                  </label>
                  <input
                    id="profile-name-input"
                    type="text"
                    autoFocus
                    maxLength={40}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Ex: Augustin, Alex, Paul..."
                    className="w-full rounded-xl bg-zinc-950/80 border border-zinc-800 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/60 transition-colors"
                  />
                  {errorMsg && (
                    <p className="text-xs text-rose-400 mt-1.5">{errorMsg}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-semibold text-sm py-2.5 transition-colors flex items-center justify-center gap-2"
                >
                  <LogIn className="h-4 w-4" />
                  {isLoading
                    ? "Connexion..."
                    : activeProfile
                      ? "Changer / Créer ce profil"
                      : "Se connecter avec ce nom"}
                </button>
              </form>

              {knownProfiles.length > 0 && (
                <div className="pt-3 border-t border-zinc-800/80 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Identifiants récents
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {knownProfiles.map((p) => {
                      const isCurrent = activeProfile?.id === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => void handleQuickSwitch(p)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors",
                            isCurrent
                              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                              : "bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700"
                          )}
                        >
                          <span className="font-mono font-bold text-[10px] h-4 w-4 rounded bg-zinc-800 flex items-center justify-center">
                            {p.displayName.charAt(0).toUpperCase()}
                          </span>
                          <span>{p.displayName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeProfile && (
                <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">
                    Connecté en tant que{" "}
                    <strong className="text-zinc-100">
                      {activeProfile.displayName}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 font-medium"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Déconnexion
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
