import { ArrowRight, ShieldCheck, Sparkles, Truck, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Hero() {
  const handleShopCollection = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white"
    >
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-violet-500/15 blur-3xl"
      />

      <div className="relative grid w-full grid-cols-12 items-center gap-3 px-3 py-6 sm:gap-6 sm:px-6 sm:py-12 lg:gap-12 lg:px-10 lg:py-24 xl:px-12">
        {/* Left Content — side-by-side with Featured Pick on mobile, tablet & desktop */}
        <div className="col-span-7 flex flex-col items-start space-y-2.5 text-left sm:space-y-4 lg:space-y-6">
          <div className="inline-flex items-center gap-1 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2 py-0.5 text-[9px] font-semibold tracking-wide text-indigo-200 uppercase sm:gap-2 sm:px-3 sm:py-1.5 sm:text-xs lg:px-4 lg:py-2 lg:text-sm">
            <Sparkles className="h-2.5 w-2.5 shrink-0 text-indigo-300 sm:h-3.5 sm:w-3.5 lg:h-4 lg:w-4" />
            New Season Collection 2026
          </div>

          <h1 className="font-display text-lg leading-tight font-extrabold tracking-tight text-white sm:text-3xl lg:text-5xl xl:text-6xl">
            Elevate Your Everyday{' '}
            <span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
              Shopping Experience
            </span>
          </h1>

          <p className="max-w-xl text-[10px] leading-snug text-slate-300 sm:text-sm sm:leading-relaxed lg:text-lg">
            Discover curated essentials across electronics, fashion, and modern
            living. Designed for quality, priced for everyday life, and
            delivered right to your door.
          </p>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 sm:gap-3 sm:pt-1 lg:gap-4 lg:pt-2">
            <button
              type="button"
              onClick={handleShopCollection}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-[10px] font-semibold text-white shadow-lg shadow-indigo-600/30 transition-all hover:-translate-y-0.5 hover:bg-indigo-500 sm:gap-2 sm:px-5 sm:py-2.5 sm:text-xs lg:px-6 lg:py-3.5 lg:text-sm"
            >
              Shop Collection
              <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 lg:h-4 lg:w-4" />
            </button>
            <Link
              to="/deals"
              className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/10 sm:gap-2 sm:px-5 sm:py-2.5 sm:text-xs lg:px-6 lg:py-3.5 lg:text-sm"
            >
              Explore Featured Deals
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="grid w-full grid-cols-3 gap-1.5 border-t border-white/10 pt-2.5 sm:gap-3 sm:pt-4 lg:gap-5 lg:pt-7">
            <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-indigo-300 sm:h-9 sm:w-9 sm:rounded-lg lg:h-11 lg:w-11 lg:rounded-xl">
                <Truck className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[9px] font-semibold text-white sm:text-xs lg:text-base">
                  Free Shipping
                </p>
                <p className="truncate text-[8px] text-slate-300 sm:text-[11px] lg:text-sm">
                  ₹999 or above
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-indigo-300 sm:h-9 sm:w-9 sm:rounded-lg lg:h-11 lg:w-11 lg:rounded-xl">
                <ShieldCheck className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[9px] font-semibold text-white sm:text-xs lg:text-base">
                  Secure Payments
                </p>
                <p className="truncate text-[8px] text-slate-300 sm:text-[11px] lg:text-sm">
                  Protected checkout
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-indigo-300 sm:h-9 sm:w-9 sm:rounded-lg lg:h-11 lg:w-11 lg:rounded-xl">
                <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[9px] font-semibold text-white sm:text-xs lg:text-base">
                  30-Day Returns
                </p>
                <p className="truncate text-[8px] text-slate-300 sm:text-[11px] lg:text-sm">
                  Hassle-free
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Featured Showcase Card */}
        <div className="col-span-5">
          <div className="relative ml-auto w-full max-w-md rounded-2xl border border-white/15 bg-white/5 p-2 shadow-2xl backdrop-blur-md sm:p-3 lg:rounded-3xl lg:p-4">
            <div className="overflow-hidden rounded-xl bg-slate-800 lg:rounded-2xl">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80"
                alt="AeroSound Pro Wireless Headphones"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>

            <div className="mt-2 flex items-center justify-between gap-1.5 px-0.5 sm:mt-3 sm:gap-3 sm:px-1 lg:mt-4">
              <div className="min-w-0">
                <span className="text-[8px] font-semibold tracking-wider text-indigo-300 uppercase sm:text-[10px] lg:text-sm">
                  Featured Pick
                </span>
                <h2 className="font-display truncate text-[10px] font-bold text-white sm:text-sm lg:text-xl">
                  AeroSound Pro Headphones
                </h2>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[8px] text-slate-400 line-through sm:text-xs lg:text-sm">
                  ₹6,499
                </p>
                <p className="text-xs font-extrabold text-white sm:text-base lg:text-xl">
                  ₹4,999
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
