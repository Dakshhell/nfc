import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] sm:w-auto">
      <div
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${
          isError
            ? 'border-red-500/30 bg-[#141416] text-red-200'
            : 'border-[#B6F36B]/30 bg-[#141416] text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
        ) : (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#B6F36B] mt-0.5" />
        )}
        <p className="text-sm leading-snug flex-1">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="text-zinc-400 hover:text-white transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
