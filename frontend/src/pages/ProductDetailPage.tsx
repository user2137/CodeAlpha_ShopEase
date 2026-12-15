import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { MAX_ITEM_QUANTITY, useCart } from '../context/useCart';
import { fetchProductById } from '../services/api';
import type { Product } from '../types/product';
import { formatPrice } from '../utils/currency';

interface ProductDetailPageProps {
  onOpenAuth: () => void;
}

export function ProductDetailPage({ onOpenAuth }: ProductDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const { items, addToCart, updateQuantity, openCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const cartItem = product
    ? items.find((item) => item.product.id === product.id)
    : undefined;

  useEffect(() => {
    let active = true;

    async function load() {
      if (!id) {
        setError('Product ID is missing.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await fetchProductById(id);
        if (active) {
          setProduct(data);
          setQuantity(1);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'This product is currently unavailable.'
          );
          setProduct(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = () => {
    if (!product || cartItem) return;
    addToCart(product, quantity);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar onOpenAuth={onOpenAuth} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>

        {loading ? (
          <div className="mt-8 grid gap-10 lg:grid-cols-2">
            <div className="aspect-[4/3] animate-pulse rounded-3xl bg-slate-200" />
            <div className="space-y-4 py-4">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-9 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="h-6 w-32 animate-pulse rounded bg-slate-200" />
              <div className="h-24 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-12 w-48 animate-pulse rounded-full bg-slate-200" />
            </div>
          </div>
        ) : error || !product ? (
          <div
            role="alert"
            className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h1 className="font-display mt-4 text-2xl font-bold text-slate-900">
              Product Unavailable
            </h1>
            <p className="mt-2 max-w-md text-sm text-slate-500">
              {error || 'The requested product could not be found.'}
            </p>
            <Link
              to="/"
              className="mt-6 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-10 lg:grid-cols-2">
            {/* Image */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <img
                src={product.image}
                alt={product.name}
                className="aspect-[4/3] w-full object-cover"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 rounded-full bg-indigo-600 px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                  {product.badge}
                </span>
              )}
            </div>

            {/* Details */}
            <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div>
                <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
                  {product.category}
                </span>
                <h1 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {product.name}
                </h1>

                <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-slate-900">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-slate-400">
                    ({product.reviewsCount} reviews)
                  </span>
                </div>
              </div>

              <div className="flex items-baseline gap-3 border-y border-slate-100 py-4">
                <span className="font-display text-3xl font-extrabold text-slate-900">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-base font-medium text-slate-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {product.description}
              </p>

              {/* Quantity & Add to Cart */}
              <div className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                {cartItem ? (
                  <>
                    <div className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 p-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(product.id, cartItem.quantity - 1)
                        }
                        aria-label="Decrease cart quantity"
                        className="rounded-full p-2 text-indigo-700 transition-colors hover:bg-indigo-100"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-10 text-center text-sm font-bold text-indigo-900">
                        {cartItem.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(product.id, cartItem.quantity + 1)
                        }
                        disabled={cartItem.quantity >= MAX_ITEM_QUANTITY}
                        aria-label="Increase cart quantity"
                        className="rounded-full p-2 text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={openCart}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500"
                    >
                      <Check className="h-4 w-4" />
                      In Cart ({cartItem.quantity}) &bull; View Cart
                    </button>
                  </>
                ) : (
                  <>
                    <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-1">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="rounded-full p-2 text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-10 text-center text-sm font-bold text-slate-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) => Math.min(MAX_ITEM_QUANTITY, q + 1))
                        }
                        aria-label="Increase quantity"
                        className="rounded-full p-2 text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-500 active:scale-95"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Add to Cart
                    </button>

                    <button
                      type="button"
                      onClick={openCart}
                      className="rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      View Cart
                    </button>
                  </>
                )}
              </div>

              {/* Trust Highlights */}
              <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 text-xs text-slate-600 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-indigo-600" />
                  <span>Free shipping on ₹999 or above</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-600" />
                  <span>Verified quality</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-indigo-600" />
                  <span>30-day returns</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
