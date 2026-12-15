import { Store } from 'lucide-react';
import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="w-full px-4 py-12 sm:px-6 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand Summary */}
          <div className="md:col-span-2">
            <a href="#top" className="inline-flex items-center gap-2.5 text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Store className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                Shop<span className="text-indigo-600">Ease</span>
              </span>
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
              Your modern destination for quality electronics, apparel, and home essentials.
              Built for the CodeAlpha Full Stack Development Internship.
            </p>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Shop</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/shop" className="transition-colors hover:text-indigo-600">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/categories" className="transition-colors hover:text-indigo-600">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/deals" className="transition-colors hover:text-indigo-600">
                  Featured Deals
                </Link>
              </li>
              <li>
                <Link to="/orders" className="transition-colors hover:text-indigo-600">
                  My Orders
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Support</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <a href="#top" className="transition-colors hover:text-indigo-600">
                  Shipping Info
                </a>
              </li>
              <li>
                <a href="#top" className="transition-colors hover:text-indigo-600">
                  Returns &amp; Exchanges
                </a>
              </li>
              <li>
                <a href="#top" className="transition-colors hover:text-indigo-600">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {CURRENT_YEAR} ShopEase. All rights reserved.</p>
          <p>Quality products, fast delivery &amp; secure checkout.</p>
        </div>
      </div>
    </footer>
  );
}
