import { Inbox } from "lucide-react";

export default function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center rounded-2xl border border-dashed border-slate-200 bg-white">
      <Inbox size={28} className="text-slate-300" />
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}
