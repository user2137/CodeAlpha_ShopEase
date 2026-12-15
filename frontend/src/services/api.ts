import { SAMPLE_PRODUCTS } from '../data/sampleProducts';
import type { Product, ProductCategory } from '../types/product';
import type { CreateOrderPayload, Order } from '../types/order';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  message?: string;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload?.success) {
    const message =
      payload?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload.data;
}

export async function fetchProducts(params: {
  category?: ProductCategory;
  search?: string;
  signal?: AbortSignal;
}): Promise<Product[]> {
  const url = new URL(`${API_BASE_URL}/products`);

  if (params.category && params.category !== 'All') {
    url.searchParams.set('category', params.category);
  }
  if (params.search?.trim()) {
    url.searchParams.set('search', params.search.trim());
  }

  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      signal: params.signal,
    });

    return await parseJsonResponse<Product[]>(response);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }

    // Fallback to local catalog when backend server is not running
    const term = params.search?.trim().toLowerCase() || '';
    return SAMPLE_PRODUCTS.filter((p) => {
      const matchesCategory =
        !params.category ||
        params.category === 'All' ||
        p.category === params.category;
      if (!matchesCategory) return false;
      if (!term) return true;
      return (
        p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    });
  }
}

export async function fetchProductById(id: string): Promise<Product> {
  try {
    const response = await fetch(`${API_BASE_URL}/products/${encodeURIComponent(id)}`);
    return await parseJsonResponse<Product>(response);
  } catch (err) {
    const fallback = SAMPLE_PRODUCTS.find((p) => p.id === id);
    if (fallback && err instanceof TypeError) {
      return fallback;
    }
    throw err;
  }
}

export async function fetchCurrentUserProfile(idToken: string): Promise<UserProfile> {
  const response = await fetch(`${API_BASE_URL}/users/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  return parseJsonResponse<UserProfile>(response);
}

export async function updateCurrentUserProfile(
  idToken: string,
  updates: { displayName: string }
): Promise<UserProfile> {
  const response = await fetch(`${API_BASE_URL}/users/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(updates),
  });

  return parseJsonResponse<UserProfile>(response);
}

export async function createOrder(
  idToken: string,
  payload: CreateOrderPayload
): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });

  return parseJsonResponse<Order>(response);
}

export async function fetchMyOrders(idToken: string): Promise<Order[]> {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  return parseJsonResponse<Order[]>(response);
}

export async function fetchOrderById(
  idToken: string,
  orderId: string
): Promise<Order> {
  const response = await fetch(
    `${API_BASE_URL}/orders/${encodeURIComponent(orderId)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    }
  );

  return parseJsonResponse<Order>(response);
}
