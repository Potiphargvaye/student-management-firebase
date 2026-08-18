export default function LoadingScreen({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[var(--background)]">
      <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-[var(--color-purple-600)] animate-spin" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}
