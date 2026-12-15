export interface DeliveryDetails {
  fullName: string;
  phone: string;
  address: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderId: string;
  uid: string;
  items: OrderItem[];
  delivery: DeliveryDetails;
  subtotal: number;
  shippingFee: number;
  total: number;
  status: string;
  createdAt: string | null;
}

export interface CreateOrderPayload {
  items: Array<{ productId: string; quantity: number }>;
  delivery: DeliveryDetails;
}
