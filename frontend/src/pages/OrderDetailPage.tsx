import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  MapPin,
  Phone,
  User as UserIcon,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/useAuth';
import { fetchOrderById } from '../services/api';
import type { Order } from '../types/order';
import { formatPrice } from '../utils/currency';

interface OrderDetailPageProps {
  onOpenAuth: () => void;
}

export function OrderDetailPage({ onOpenAuth }: OrderDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const justPlaced = Boolean(
    (location.state as { justPlaced?: boolean } | null)?.justPlaced
  );

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      if (authLoading) return;
      if (!user) {
        setLoading(false);
        return;
      }
      if (!id) {
        setError('Order ID is missing.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const token = await user.getIdToken();
        const data = await fetchOrderById(token, id);
        if (active) setOrder(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load order details.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrder();
    return () => {
      active = false;
    };
  }, [id, user, authLoading]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar onOpenAuth={onOpenAuth} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Orders
        </Link>

        {justPlaced && order && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Order placed successfully!</p>
              <p className="text-xs text-emerald-700">
                Your order <strong>{order.orderId}</strong> has been saved to
                your account.
              </p>
            </div>
          </div>
        )}

        {authLoading || loading ? (
          <div className="mt-8 h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        ) : !user ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <Lock className="h-8 w-8 text-indigo-600" />
            <h1 className="font-display mt-3 text-xl font-bold text-slate-900">
              Sign in to view this order
            </h1>
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-5 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Sign In
            </button>
          </div>
        ) : error || !order ? (
          <div
            role="alert"
            className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center"
          >
            <AlertCircle className="h-8 w-8 text-rose-600" />
            <h1 className="font-display mt-3 text-lg font-bold text-slate-900">
              Unable to load order
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {error || 'Order not found.'}
            </p>
            <Link
              to="/orders"
              className="mt-5 rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Return to My Orders
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Header Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
                    Order Details
                  </span>
                  <h1 className="font-display mt-1 text-2xl font-extrabold text-slate-900">
                    {order.orderId}
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    {order.createdAt
                      ? `Placed on ${new Date(order.createdAt).toLocaleString()}`
                      : 'Placed just now'}
                  </p>
                </div>

                <span className="rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-700 capitalize">
                  {order.status}
                </span>
              </div>

              {/* Delivery Info */}
              <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 text-sm text-slate-600 sm:grid-cols-3">
                <div className="flex items-start gap-2">
                  <UserIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Recipient
                    </p>
                    <p className="font-medium text-slate-900">
                      {order.delivery.fullName}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Phone</p>
                    <p className="font-medium text-slate-900">
                      {order.delivery.phone}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Delivery Address
                    </p>
                    <p className="font-medium text-slate-900">
                      {order.delivery.address}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Items & Totals */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Items Ordered
              </h2>

              <ul className="mt-4 divide-y divide-slate-100">
                {order.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center gap-4 py-4"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${item.productId}`}
                        className="font-display text-sm font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Qty: {item.quantity} &times; {formatPrice(item.price)}
                      </p>
                    </div>
                    <span className="font-display text-sm font-bold text-slate-900">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-900">
                    {formatPrice(order.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-medium text-slate-900">
                    {order.shippingFee === 0
                      ? 'Free'
                      : formatPrice(order.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                  <span>Total Paid</span>
                  <span className="font-display">{formatPrice(order.total)}</span>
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
