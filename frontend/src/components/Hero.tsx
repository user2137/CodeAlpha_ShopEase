import { ArrowRight, ShieldCheck, Sparkles, Truck, RotateCcw } from 'lucide-react';

export function Hero() {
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

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
        {/* Left Content */}
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-indigo-200 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
            New Season Collection 2026
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Elevate Your Everyday{' '}
            <span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
              Shopping Experience
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Discover curated essentials across electronics, fashion, and modern living.
            Designed for quality, priced for everyday life, and delivered right to your door.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#products"
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition-all hover:-translate-y-0.5 hover:bg-indigo-500"
            >
              Shop Collection
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#products"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/10"
            >
              Explore Featured Deals
            </a>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-indigo-300">
                <Truck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Free Shipping</p>
                <p className="text-xs text-slate-400">On orders over $50</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-indigo-300">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Secure Payments</p>
                <p className="text-xs text-slate-400">100% protected checkout</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-indigo-300">
                <RotateCcw className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">30-Day Returns</p>
                <p className="text-xs text-slate-400">Hassle-free guarantee</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Featured Showcase Card */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-md rounded-3xl border border-white/15 bg-white/5 p-4 shadow-2xl backdrop-blur-md">
            <div className="overflow-hidden rounded-2xl bg-slate-800">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80"
                alt="AeroSound Pro Wireless Headphones"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 px-1">
              <div>
                <span className="text-xs font-medium tracking-wider text-indigo-300 uppercase">
                  Featured Pick
                </span>
                <h2 className="font-display text-lg font-bold text-white">
                  AeroSound Pro Headphones
                </h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400 line-through">$199.99</p>
                <p className="text-lg font-bold text-white">$149.99</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
