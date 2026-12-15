import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Star, Trash2 } from 'lucide-react';
import { MAX_ITEM_QUANTITY, useCart } from '../context/useCart';
import type { Product } from '../types/product';
import { formatPrice } from '../utils/currency';

interface ProductCardProps {
  product: Product;
}

const BADGE_STYLES: Record<NonNullable<Product['badge']>, string> = {
  'Best Seller': 'bg-indigo-600 text-white',
  New: 'bg-emerald-600 text-white',
  Sale: 'bg-rose-600 text-white',
};

export function ProductCard({ product }: ProductCardProps) {
  const { items, addToCart, updateQuantity, removeFromCart } = useCart();
  const cartItem = items.find((item) => item.product.id === product.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/70">
      {/* Product Image */}
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-slate-100"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {product.badge && (
          <span
            className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${BADGE_STYLES[product.badge]}`}
          >
            {product.badge}
          </span>
        )}
      </Link>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
            {product.category}
          </span>
          <div className="flex items-center gap-1 text-xs font-medium text-slate-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-slate-400">({product.reviewsCount})</span>
          </div>
        </div>

        <Link to={`/products/${product.id}`}>
          <h3 className="font-display line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500">
          {product.description}
        </p>

        {/* Price & Cart Action */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 sm:gap-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-display text-lg font-bold text-slate-900">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs font-medium text-slate-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          {cartItem ? (
            <div className="flex shrink-0 items-center gap-1.5">
              <div
                className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 p-0.5"
                aria-label={`Quantity in cart for ${product.name}`}
              >
                <button
                  type="button"
                  onClick={() =>
                    updateQuantity(product.id, cartItem.quantity - 1)
                  }
                  aria-label={`Decrease quantity of ${product.name}`}
                  className="rounded-full p-1.5 text-indigo-700 transition-colors hover:bg-indigo-100"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-7 text-center text-xs font-bold text-indigo-900">
                  {cartItem.quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateQuantity(product.id, cartItem.quantity + 1)
                  }
                  disabled={cartItem.quantity >= MAX_ITEM_QUANTITY}
                  aria-label={`Increase quantity of ${product.name}`}
                  className="rounded-full p-1.5 text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => removeFromCart(product.id)}
                title="Remove from cart"
                aria-label={`Remove ${product.name} from cart`}
                className="rounded-full border border-rose-200 bg-rose-50 p-2 text-rose-600 transition-colors hover:bg-rose-100 hover:text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-all hover:bg-indigo-600 active:scale-95"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
