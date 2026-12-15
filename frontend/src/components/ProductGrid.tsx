import { AlertCircle, PackageSearch, RefreshCw } from 'lucide-react';
import type { Product, ProductCategory } from '../types/product';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  selectedCategory: ProductCategory;
  onCategoryChange: (category: ProductCategory) => void;
  searchQuery: string;
  onResetFilters: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  showFilters?: boolean;
  heading?: string;
}

const CATEGORIES: ProductCategory[] = [
  'All',
  'Electronics',
  'Fashion',
  'Home & Living',
  'Accessories',
];

export function ProductGrid({
  products,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onResetFilters,
  loading = false,
  error = null,
  onRetry,
  showFilters = true,
  heading = 'Featured Products',
}: ProductGridProps) {
  return (
    <section
      id="products"
      className="w-full px-4 py-10 sm:px-6 sm:py-16 lg:px-10 xl:px-12"
    >
      {/* Section Header & Category Filter Pills */}
      <div className="mb-8 flex flex-col justify-between gap-4 lg:mb-10 lg:flex-row lg:items-end lg:gap-6">
        <div>
          <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
            Curated Catalog
          </span>
          <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {heading}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Explore our handpicked collection across electronics, fashion, and modern living.
          </p>
        </div>

        {/* Category Filter Buttons (always single row) */}
        {showFilters && (
          <div
            className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:gap-2 lg:shrink-0 lg:pb-0"
            role="tablist"
            aria-label="Filter products by category"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onCategoryChange(category)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all sm:px-4 sm:py-2 sm:text-sm ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Loading, Error, Product Grid, or Empty State */}
      {loading ? (
        <div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          aria-busy="true"
          aria-label="Loading products"
        >
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
            >
              <div className="aspect-[4/3] animate-pulse bg-slate-200" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                <div className="flex items-center justify-between pt-3">
                  <div className="h-5 w-16 animate-pulse rounded bg-slate-200" />
                  <div className="h-8 w-24 animate-pulse rounded-full bg-slate-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 px-6 py-14 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="font-display mt-4 text-lg font-bold text-slate-900">
            Unable to load products
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-600">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          )}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <PackageSearch className="h-6 w-6" />
          </div>
          <h3 className="font-display mt-4 text-lg font-bold text-slate-900">
            No matching products found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {searchQuery
              ? `No products matched "${searchQuery}" in ${selectedCategory}.`
              : `No products available in ${selectedCategory}.`}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
}
