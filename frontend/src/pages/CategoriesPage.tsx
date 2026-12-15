import { useCallback, useEffect, useState } from 'react';
import { Laptop, Shirt, Home, Watch } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { ProductGrid } from '../components/ProductGrid';
import { fetchProducts } from '../services/api';
import type { Product, ProductCategory } from '../types/product';

interface CategoriesPageProps {
  onOpenAuth: () => void;
}

const CATEGORY_CARDS: Array<{
  name: Exclude<ProductCategory, 'All'>;
  description: string;
  icon: typeof Laptop;
}> = [
  {
    name: 'Electronics',
    description: 'Headphones, smart watches & everyday tech',
    icon: Laptop,
  },
  {
    name: 'Fashion',
    description: 'Sneakers, knitwear & modern essentials',
    icon: Shirt,
  },
  {
    name: 'Home & Living',
    description: 'Ceramicware, lighting & workspace decor',
    icon: Home,
  },
  {
    name: 'Accessories',
    description: 'Leather backpacks, eyewear & carry gear',
    icon: Watch,
  },
];

export function CategoriesPage({ onOpenAuth }: CategoriesPageProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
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
          err instanceof Error ? err.message : 'Failed to load categories.'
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
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadProducts]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAuth={onOpenAuth}
      />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white px-4 py-10 sm:px-6 lg:px-10 xl:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
                Browse By Department
              </span>
              <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                Shop by Category
              </h1>
            </div>

            {selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                Show All Categories
              </button>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(isActive ? 'All' : cat.name)
                  }
                  className={`flex items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
                    isActive
                      ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'bg-indigo-50 text-indigo-600'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {cat.name}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {cat.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <ProductGrid
          products={products}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          searchQuery={searchQuery}
          onResetFilters={() => {
            setSelectedCategory('All');
            setSearchQuery('');
          }}
          loading={loading}
          error={error}
          onRetry={() => loadProducts()}
          showFilters={false}
          heading={
            selectedCategory === 'All'
              ? 'All Category Products'
              : selectedCategory
          }
        />
      </main>

      <Footer />
    </div>
  );
}
