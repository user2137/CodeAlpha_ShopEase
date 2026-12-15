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
    price: 4999,
    originalPrice: 6499,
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
    price: 6999,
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
    price: 2999,
    originalPrice: 3999,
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
    price: 899,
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
    price: 3999,
    originalPrice: 4999,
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
    price: 1899,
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
    price: 1799,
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
    price: 2799,
    rating: 4.8,
    reviewsCount: 118,
    image:
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80',
    badge: 'Best Seller',
    description: 'Ultra-soft 100% merino wool crewneck tailored for year-round layering.',
  },
  {
    id: 'prod-9',
    name: 'PulseMini Portable Bluetooth Speaker',
    category: 'Electronics',
    price: 2499,
    originalPrice: 3299,
    rating: 4.7,
    reviewsCount: 204,
    image:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    badge: 'Sale',
    description: '360-degree stereo sound with IPX7 waterproofing and 16-hour playtime.',
  },
  {
    id: 'prod-10',
    name: 'Classic Denim Utility Jacket',
    category: 'Fashion',
    price: 3499,
    originalPrice: 4499,
    rating: 4.6,
    reviewsCount: 156,
    image:
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
    badge: 'Sale',
    description: 'Mid-weight washed cotton jacket with deep utility pockets and relaxed fit.',
  },
  {
    id: 'prod-11',
    name: 'Terra Minimalist Ceramic Planter',
    category: 'Home & Living',
    price: 749,
    rating: 4.8,
    reviewsCount: 89,
    image:
      'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80',
    badge: 'New',
    description: 'Matte glazed indoor pot with built-in drainage tray for succulents and herbs.',
  },
  {
    id: 'prod-12',
    name: 'Apex Slim RFID Leather Wallet',
    category: 'Accessories',
    price: 1299,
    originalPrice: 1799,
    rating: 4.9,
    reviewsCount: 263,
    image:
      'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
    badge: 'Best Seller',
    description: 'Compact stitched leather bifold holding up to 8 cards with RFID protection.',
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
