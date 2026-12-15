export type ProductCategory =
  | 'All'
  | 'Electronics'
  | 'Fashion'
  | 'Home & Living'
  | 'Accessories';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  badge?: 'Best Seller' | 'New' | 'Sale';
  description: string;
}
