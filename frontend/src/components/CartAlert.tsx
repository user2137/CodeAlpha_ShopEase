import { CheckCircle2, X } from 'lucide-react';
import { useCart } from '../context/useCart';

export function CartAlert() {
  const { cartAlert, dismissCartAlert, openCart } = useCart();

  if (!cartAlert) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-3 bottom-4 left-3 z-50 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 shadow-xl shadow-slate-900/10 sm:right-6 sm:bottom-5 sm:left-auto sm:max-w-sm"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <CheckCircle2 className="h-4 w-4" />
      </div>

      <p className="flex-1 text-xs font-semibold text-slate-800 sm:text-sm">
        {cartAlert}
      </p>

      <button
        type="button"
        onClick={() => {
          dismissCartAlert();
          openCart();
        }}
        className="shrink-0 text-xs font-bold text-indigo-600 hover:underline"
      >
        View Cart
      </button>

      <button
        type="button"
        onClick={dismissCartAlert}
        aria-label="Dismiss notification"
        className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
