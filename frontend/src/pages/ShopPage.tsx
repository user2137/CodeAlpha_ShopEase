import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, ShoppingBag } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { ProductGrid } from '../components/ProductGrid';
import { fetchProducts } from '../services/api';
import type { Product, ProductCategory } from '../types/product';

interface ShopPageProps {
  onOpenAuth: () => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export function ShopPage({ onOpenAuth }: ShopPageProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchProducts({
          category: selectedCategory,
          search: searchQuery,
          signal,
        });
        setProducts(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(
          err instanceof Error ? err.message : 'Failed to load products.'
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [selectedCategory, searchQuery]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      loadProducts(controller.signal);
    }, 150);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadProducts]);

  const sortedProducts = useMemo(() => {
    const copy = [...products];
    if (sortBy === 'price-asc') {
      return copy.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return copy.sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return copy.sort((a, b) => b.rating - a.rating);
    }
    return copy;
  }, [products, sortBy]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAuth={onOpenAuth}
      />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 px-4 py-10 text-white sm:px-6 lg:px-10 xl:px-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold tracking-wider text-indigo-200 uppercase">
                <ShoppingBag className="h-3.5 w-3.5" />
                Full Store Catalog
              </div>
              <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Shop All Products
              </h1>
              <p className="mt-1.5 text-sm text-slate-300">
                {loading
                  ? 'Loading catalog...'
                  : `Showing ${sortedProducts.length} ${
                      sortedProducts.length === 1 ? 'product' : 'products'
                    }`}
              </p>
            </div>

            <label className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm sm:text-sm">
              <ArrowUpDown className="h-4 w-4 text-indigo-300" />
              <span className="sr-only">Sort products</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-white focus:outline-none"
              >
                <option value="featured" className="text-slate-900">
                  Sort: Featured
                </option>
                <option value="price-asc" className="text-slate-900">
                  Price: Low to High
                </option>
                <option value="price-desc" className="text-slate-900">
                  Price: High to Low
                </option>
                <option value="rating" className="text-slate-900">
                  Top Rated
                </option>
              </select>
            </label>
          </div>
        </section>

        <ProductGrid
          products={sortedProducts}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          searchQuery={searchQuery}
          onResetFilters={() => {
            setSelectedCategory('All');
            setSearchQuery('');
            setSortBy('featured');
          }}
          loading={loading}
          error={error}
          onRetry={() => loadProducts()}
          heading="All Products"
        />
      </main>

      <Footer />
    </div>
  );
}
