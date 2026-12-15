import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  Store,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';
import { fetchProducts } from '../services/api';
import type { Product } from '../types/product';
import { formatPrice } from '../utils/currency';

interface NavbarProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onOpenAuth: () => void;
}

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'Deals', to: '/deals' },
];

export function Navbar({
  searchQuery = '',
  onSearchChange,
  onOpenAuth,
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { itemCount, openCart } = useCart();

  const activeQuery = onSearchChange ? searchQuery : localSearch;

  useEffect(() => {
    let active = true;
    fetchProducts({})
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch(() => {
        // Dropdown gracefully stays empty if API is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const term = activeQuery.trim().toLowerCase();
    if (!term) return [];
    return catalog
      .filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      )
      .slice(0, 6);
  }, [activeQuery, catalog]);

  const handleSearchInput = (value: string) => {
    if (onSearchChange) {
      onSearchChange(value);
    } else {
      setLocalSearch(value);
    }
    setIsSearchOpen(value.trim().length > 0);
  };

  const handleSelectProduct = (productId: string) => {
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
    navigate(`/products/${productId}`);
  };

  const accountLabel =
    profile?.displayName?.split(' ')[0] ||
    user?.displayName?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Account';

  const showDropdown = isSearchOpen && activeQuery.trim().length > 0;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="flex h-14 w-full items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-10 xl:px-12">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 text-slate-900 transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm sm:h-9 sm:w-9">
            <Store className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight sm:text-xl">
            Shop<span className="text-indigo-600">Ease</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.to === '/'
                ? pathname === '/'
                : pathname.startsWith(link.to);
            return (
              <Link
                key={link.label}
                to={link.to}
                className={`text-sm font-medium transition-colors hover:text-indigo-600 ${
                  isActive ? 'text-indigo-600' : 'text-slate-600'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Search Bar with Live Dropdown */}
        <div
          ref={searchContainerRef}
          className="relative hidden max-w-sm flex-1 lg:block"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={activeQuery}
              onFocus={() => {
                if (activeQuery.trim().length > 0) setIsSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setIsSearchOpen(false);
              }}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Search products, categories..."
              aria-label="Search products"
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          {showDropdown && (
            <div
              role="listbox"
              aria-label="Search suggestions"
              className="absolute right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
            >
              {searchResults.length > 0 ? (
                <ul className="divide-y divide-slate-100">
                  {searchResults.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectProduct(product.id)}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-slate-50"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {product.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {product.category}
                          </p>
                        </div>
                        <span className="font-display shrink-0 text-sm font-bold text-indigo-600">
                          {formatPrice(product.price)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-4 text-center text-xs text-slate-500">
                  No products found for &ldquo;{activeQuery.trim()}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Icons (Orders, Account, Cart, Mobile Menu Toggle) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user && (
            <Link
              to="/orders"
              title="My Orders"
              className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 sm:flex"
            >
              <Package className="h-4 w-4 text-slate-600" />
              <span>Orders</span>
            </Link>
          )}

          <button
            type="button"
            onClick={onOpenAuth}
            title={user ? 'View Account' : 'Sign In / Register'}
            aria-label="Account"
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-2 text-sm font-medium text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 sm:px-3"
          >
            <User className="h-4 w-4 text-slate-600" />
            <span className="hidden max-w-28 truncate sm:inline">
              {user ? accountLabel : 'Account'}
            </span>
          </button>

          <button
            type="button"
            onClick={openCart}
            title="Open Shopping Cart"
            aria-label={`Shopping Cart with ${itemCount} items`}
            className="relative flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-600 sm:gap-2 sm:px-3.5"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-500 px-1.5 text-xs font-semibold text-white">
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Search & Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={activeQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />

            {activeQuery.trim().length > 0 && (
              <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-slate-100">
                    {searchResults.map((product) => (
                      <li key={product.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectProduct(product.id)}
                          className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-9 w-9 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-slate-900">
                              {product.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {product.category}
                            </p>
                          </div>
                          <span className="text-xs font-bold text-indigo-600">
                            {formatPrice(product.price)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-3 text-center text-xs text-slate-500">
                    No products found
                  </p>
                )}
              </div>
            )}
          </div>

          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-indigo-600"
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <Link
                to="/orders"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-indigo-600"
              >
                My Orders
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
