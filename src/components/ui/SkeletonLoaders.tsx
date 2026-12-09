"use client";

export function MatchGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="glass-card rounded-2xl p-4 overflow-hidden relative"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="h-5 w-20 rounded-full bg-zinc-800/80 animate-pulse" />
            <div className="h-4 w-24 rounded bg-zinc-800/60 animate-pulse" />
          </div>
          <div className="space-y-3">
            {[0, 1].map((row) => (
              <div key={row} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-zinc-800/80 animate-pulse" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-32 rounded bg-zinc-800/80 animate-pulse" />
                    <div className="h-2.5 w-16 rounded bg-zinc-800/50 animate-pulse" />
                  </div>
                </div>
                <div className="h-7 w-9 rounded-lg bg-zinc-800/80 animate-pulse" />
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-800/60 flex justify-between">
            <div className="h-3 w-36 rounded bg-zinc-800/50 animate-pulse" />
            <div className="h-3 w-12 rounded bg-zinc-800/50 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StandingsTableSkeleton({ rows = 12 }: { rows?: number }) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between">
        <div className="h-5 w-44 rounded bg-zinc-800/80 animate-pulse" />
        <div className="h-4 w-28 rounded bg-zinc-800/60 animate-pulse" />
      </div>
      <div className="divide-y divide-zinc-800/60">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="px-5 py-3 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 flex-1">
              <div className="h-4 w-5 rounded bg-zinc-800/70 animate-pulse" />
              <div className="h-6 w-6 rounded-md bg-zinc-800/80 animate-pulse" />
              <div className="h-4 w-40 rounded bg-zinc-800/80 animate-pulse" />
            </div>
            <div className="flex items-center gap-5">
              {[0, 1, 2, 3, 4].map((c) => (
                <div
                  key={c}
                  className="h-4 w-7 rounded bg-zinc-800/60 animate-pulse hidden sm:block"
                />
              ))}
              <div className="h-5 w-9 rounded bg-zinc-800/90 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
