import { useCallback, useEffect, useMemo, useState } from 'react';
import { Tag } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { ProductCard } from '../components/ProductCard';
import { fetchProducts } from '../services/api';
import type { Product } from '../types/product';

interface DealsPageProps {
  onOpenAuth: () => void;
}

export function DealsPage({ onOpenAuth }: DealsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDeals = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const allProducts = await fetchProducts({ signal });
      const discounted = allProducts.filter(
        (p) =>
          (typeof p.originalPrice === 'number' && p.originalPrice > p.price) ||
          p.badge === 'Sale'
      );
      setProducts(discounted);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Failed to load deals.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      loadDeals(controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadDeals]);

  const visibleDeals = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
    );
  }, [products, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAuth={onOpenAuth}
      />

      <main className="flex-1">
        <section className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 px-4 py-12 text-white sm:px-6 lg:px-10 xl:px-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold tracking-wider text-indigo-200 uppercase">
            <Tag className="h-3.5 w-3.5" />
            Limited Time Offers
          </div>
          <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Featured Deals &amp; Price Drops
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-300 sm:text-base">
            Save on top-rated electronics, fashion, and everyday accessories
            with free shipping on orders of ₹999 or above.
          </p>
        </section>

        <section className="w-full px-4 py-12 sm:px-6 lg:px-10 xl:px-12">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center"
            >
              <p className="font-semibold text-rose-700">{error}</p>
              <button
                type="button"
                onClick={() => loadDeals()}
                className="mt-4 rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Try Again
              </button>
            </div>
          ) : visibleDeals.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="font-display text-lg font-bold text-slate-900">
                No deals match your search
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Show All Deals
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleDeals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
