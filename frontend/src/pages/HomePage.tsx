import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Hero } from '../components/Hero';
import { Navbar } from '../components/Navbar';
import { ProductGrid } from '../components/ProductGrid';
import { fetchProducts } from '../services/api';
import type { Product, ProductCategory } from '../types/product';

interface HomePageProps {
  onOpenAuth: () => void;
}

export function HomePage({ onOpenAuth }: HomePageProps) {
  const { hash } = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hash === '#products') {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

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
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to fetch products from the server.'
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [selectedCategory, searchQuery]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      loadProducts(controller.signal);
    }, 200);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadProducts]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAuth={onOpenAuth}
      />
      <main className="flex-1">
        <Hero />
        <ProductGrid
          products={products}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          searchQuery={searchQuery}
          onResetFilters={handleResetFilters}
          loading={loading}
          error={error}
          onRetry={() => loadProducts()}
        />
      </main>
      <Footer />
    </div>
  );
}
