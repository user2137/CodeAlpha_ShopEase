import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Lock,
  Package,
  RefreshCw,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/useAuth';
import { fetchMyOrders } from '../services/api';
import type { Order } from '../types/order';
import { formatPrice } from '../utils/currency';

interface OrdersPageProps {
  onOpenAuth: () => void;
}

export function OrdersPage({ onOpenAuth }: OrdersPageProps) {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const token = await user.getIdToken();
      const data = await fetchMyOrders(token);
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load your orders.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;

    async function run() {
      if (!user) return;
      try {
        const token = await user.getIdToken();
        const data = await fetchMyOrders(token);
        if (active) {
          setOrders(data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load your orders.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    run();
    return () => {
      active = false;
    };
  }, [user, authLoading]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar onOpenAuth={onOpenAuth} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              Account
            </span>
            <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
              My Orders
            </h1>
          </div>

          <Link
            to="/"
            className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Continue Shopping
          </Link>
        </div>

        {authLoading || loading ? (
          <div className="mt-8 space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : !user ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Lock className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-4 text-xl font-bold text-slate-900">
              Sign in to view your orders
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Your order history is private and protected by your ShopEase
              account.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-6 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Sign In / Register
            </button>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center"
          >
            <AlertCircle className="h-8 w-8 text-rose-600" />
            <h2 className="font-display mt-3 text-lg font-bold text-slate-900">
              Failed to load orders
            </h2>
            <p className="mt-1 text-sm text-slate-600">{error}</p>
            <button
              type="button"
              onClick={loadOrders}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Package className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-4 text-xl font-bold text-slate-900">
              No orders yet
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              When you place an order, it will appear here with full tracking
              and item details.
            </p>
            <Link
              to="/"
              className="mt-6 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {orders.map((order) => {
              const dateLabel = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Just now';

              const itemCount = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0
              );

              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <p className="font-display text-sm font-bold text-slate-900">
                        {order.orderId}
                      </p>
                      <p className="text-xs text-slate-500">
                        Placed on {dateLabel} &bull; {itemCount}{' '}
                        {itemCount === 1 ? 'item' : 'items'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 capitalize">
                        {order.status}
                      </span>
                      <span className="font-display text-lg font-bold text-slate-900">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3 overflow-x-auto">
                      {order.items.slice(0, 4).map((item) => (
                        <img
                          key={item.productId}
                          src={item.image}
                          alt={item.name}
                          title={`${item.name} (x${item.quantity})`}
                          className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                        />
                      ))}
                      {order.items.length > 4 && (
                        <span className="text-xs font-semibold text-slate-500">
                          +{order.items.length - 4} more
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/orders/${order.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-600"
                    >
                      View Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
