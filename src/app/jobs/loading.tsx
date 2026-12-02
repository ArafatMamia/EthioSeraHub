export default function Loading() {
  return (
    <div className="min-h-screen bg-background text-on-surface flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="material-symbols-outlined text-primary text-[40px] animate-spin">sync</span>
        <span className="font-body-sm text-on-surface-variant">Loading vacancies…</span>
      </div>
    </div>
  );
}