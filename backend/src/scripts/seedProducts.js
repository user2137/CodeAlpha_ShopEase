import { FieldValue } from 'firebase-admin/firestore';
import {
  getDb,
  getFirebaseInitError,
  isFirebaseConfigured,
} from '../config/firebase.js';

const SAMPLE_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'AeroSound Pro Wireless Headphones',
    category: 'Electronics',
    price: 149.99,
    originalPrice: 199.99,
    rating: 4.8,
    reviewsCount: 248,
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    badge: 'Best Seller',
    description: 'Active noise cancelling over-ear headphones with 40-hour battery life.',
  },
  {
    id: 'prod-2',
    name: 'Chronos Minimalist Smart Watch',
    category: 'Electronics',
    price: 219.0,
    rating: 4.7,
    reviewsCount: 164,
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    badge: 'New',
    description: 'AMOLED display, fitness tracking, and 7-day battery in a sleek aluminum frame.',
  },
  {
    id: 'prod-3',
    name: 'UrbanStride Classic Sneakers',
    category: 'Fashion',
    price: 89.5,
    originalPrice: 115.0,
    rating: 4.6,
    reviewsCount: 312,
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    badge: 'Sale',
    description: 'Lightweight breathable knit upper with responsive cushioned sole.',
  },
  {
    id: 'prod-4',
    name: 'Nordic Ceramic Pour-Over Set',
    category: 'Home & Living',
    price: 54.0,
    rating: 4.9,
    reviewsCount: 95,
    image:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    description: 'Handcrafted matte stoneware coffee dripper and matching carafe.',
  },
  {
    id: 'prod-5',
    name: 'Voyager Leather Everyday Backpack',
    category: 'Accessories',
    price: 129.0,
    originalPrice: 159.0,
    rating: 4.7,
    reviewsCount: 187,
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    badge: 'Sale',
    description: 'Water-resistant full-grain leather pack with padded 16-inch laptop sleeve.',
  },
  {
    id: 'prod-6',
    name: 'Lumina Desk Ambient Lamp',
    category: 'Home & Living',
    price: 68.0,
    rating: 4.5,
    reviewsCount: 73,
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    badge: 'New',
    description: 'Stepless warm-to-cool dimming LED lamp with brushed brass finish.',
  },
  {
    id: 'prod-7',
    name: 'Solstice Polarized Sunglasses',
    category: 'Accessories',
    price: 64.99,
    rating: 4.6,
    reviewsCount: 141,
    image:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
    description: 'UV400 polarized lenses in a lightweight handcrafted acetate frame.',
  },
  {
    id: 'prod-8',
    name: 'Essential Merino Knit Sweater',
    category: 'Fashion',
    price: 94.0,
    rating: 4.8,
    reviewsCount: 118,
    image:
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80',
    badge: 'Best Seller',
    description: 'Ultra-soft 100% merino wool crewneck tailored for year-round layering.',
  },
];

async function seedProducts() {
  if (!isFirebaseConfigured()) {
    console.error('[Seed] Aborted:', getFirebaseInitError());
    process.exit(1);
  }

  const db = getDb();
  const collectionRef = db.collection('products');

  let inserted = 0;
  let skipped = 0;

  for (const product of SAMPLE_PRODUCTS) {
    const { id, ...data } = product;
    const docRef = collectionRef.doc(id);
    const existing = await docRef.get();

    if (existing.exists) {
      skipped += 1;
      console.log(`[Seed] Skipped existing product: ${id}`);
      continue;
    }

    await docRef.set({
      ...data,
      createdAt: FieldValue.serverTimestamp(),
    });
    inserted += 1;
    console.log(`[Seed] Inserted product: ${id}`);
  }

  console.log(`[Seed] Complete. Inserted: ${inserted}, Skipped: ${skipped}`);
  process.exit(0);
}

seedProducts().catch((err) => {
  console.error('[Seed] Unexpected error:', err);
  process.exit(1);
});
