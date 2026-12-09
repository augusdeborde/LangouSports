import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#09090B] text-zinc-100">
      <h1 className="font-mono text-5xl font-bold text-emerald-400">404</h1>
      <p className="mt-3 text-base text-zinc-300">
        Cette page ou compétition est introuvable.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-4 py-2 text-sm font-medium text-white transition-colors"
      >
        Retour à PulseSports
      </Link>
    </main>
  );
}
