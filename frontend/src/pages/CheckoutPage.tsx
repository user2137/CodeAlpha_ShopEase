import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';
import { createOrder } from '../services/api';
import { formatPrice } from '../utils/currency';

interface CheckoutPageProps {
  onOpenAuth: () => void;
}

export function CheckoutPage({ onOpenAuth }: CheckoutPageProps) {
  const { user, profile } = useAuth();
  const { items, subtotal, shippingFee, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(
    profile?.displayName || user?.displayName || ''
  );
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateForm = (): string | null => {
    if (fullName.trim().length < 2 || fullName.trim().length > 80) {
      return 'Full name must be between 2 and 80 characters.';
    }
    if (!/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
      return 'Please enter a valid phone number (7 to 20 characters).';
    }
    if (address.trim().length < 5 || address.trim().length > 250) {
      return 'Delivery address must be between 5 and 250 characters.';
    }
    return null;
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsReviewing(true);
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const idToken = await user.getIdToken();
      const order = await createOrder(idToken, {
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        delivery: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
        },
      });

      clearCart();
      navigate(`/orders/${order.id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to place order. Please try again.'
      );
      setIsReviewing(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar onOpenAuth={onOpenAuth} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>

        <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
          Checkout
        </h1>

        {items.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-4 text-xl font-bold text-slate-900">
              Your cart is empty
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Add products to your cart before proceeding to checkout.
            </p>
            <Link
              to="/"
              className="mt-6 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Browse Products
            </Link>
          </div>
        ) : !user ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Lock className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-4 text-xl font-bold text-slate-900">
              Sign in to complete your order
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Your cart items are saved. Sign in or create an account so we can
              securely link your order to your ShopEase profile.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-6 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              Sign In / Register
            </button>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            {/* Left Column: Delivery Form or Review */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              {error && (
                <div
                  role="alert"
                  className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700"
                >
                  {error}
                </div>
              )}

              {!isReviewing ? (
                <form onSubmit={handleReviewSubmit} className="space-y-5">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Delivery Details
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Enter where you&apos;d like your order delivered.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="checkout-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={80}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="checkout-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Delivery Address
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
                      <textarea
                        id="checkout-address"
                        required
                        rows={3}
                        minLength={5}
                        maxLength={250}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House/Flat No, Street, City, State, Postal Code"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-full bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
                  >
                    Review Order
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" />
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Review Your Order
                    </h2>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                    <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Shipping To
                    </p>
                    <p className="mt-1.5 font-semibold text-slate-900">
                      {fullName.trim()}
                    </p>
                    <p className="text-slate-600">{phone.trim()}</p>
                    <p className="mt-1 text-slate-600">{address.trim()}</p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setIsReviewing(false)}
                      disabled={submitting}
                      className="flex-1 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                    >
                      Edit Details
                    </button>
                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      disabled={submitting}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:opacity-60"
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      Confirm &amp; Place Order
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Order Summary */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Order Summary
              </h2>

              <ul className="mt-4 divide-y divide-slate-100">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="flex items-center gap-3 py-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Qty: {quantity} &times; {formatPrice(product.price)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-slate-900">
                      {formatPrice(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-medium text-slate-900">
                    {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                  <span>Final Total</span>
                  <span className="font-display">{formatPrice(total)}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" />
                <span>
                  Final prices and product availability are verified on the server
                  when your order is placed.
                </span>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
