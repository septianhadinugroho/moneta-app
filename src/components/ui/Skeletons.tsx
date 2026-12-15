'use client';

export function DashboardSkeleton() {
  return (
    <div className="p-4 space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="h-4 w-36 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="h-3 w-44 bg-slate-200/80 dark:bg-slate-800/70 rounded-lg" />
        </div>
        <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </div>

      <div className="h-32 w-full bg-slate-900/90 dark:bg-slate-900 rounded-3xl border border-slate-800" />

      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800" />
        <div className="h-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800" />
      </div>

      <div className="h-32 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800" />

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between py-1">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-1.5">
                <div className="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-2.5 w-20 bg-slate-200/70 dark:bg-slate-800/70 rounded" />
              </div>
            </div>
            <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3.5 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-2.5 w-24 bg-slate-200/70 dark:bg-slate-800/70 rounded" />
            </div>
          </div>
          <div className="h-3.5 w-20 bg-slate-200 dark:bg-slate-800 rounded shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function WalletsSkeleton() {
  return (
    <div className="p-4 space-y-4 animate-pulse">
      <div className="h-32 bg-slate-900/90 dark:bg-slate-900 rounded-3xl border border-slate-800" />
      <div className="flex gap-3 overflow-hidden">
        <div className="h-44 w-64 bg-slate-200 dark:bg-slate-800 rounded-3xl shrink-0" />
        <div className="h-44 w-40 bg-slate-200/70 dark:bg-slate-800/70 rounded-3xl shrink-0" />
      </div>
      <ListSkeleton count={3} />
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="h-4 w-40 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="w-40 h-40 rounded-full border-[18px] border-slate-200 dark:border-slate-800 mx-auto" />
        <ListSkeleton count={3} />
      </div>
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="h-4 w-44 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-48 bg-slate-100 dark:bg-slate-800/70 rounded-xl" />
      </div>
    </div>
  );
}
