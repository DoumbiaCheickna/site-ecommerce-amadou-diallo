import { Product } from './product.model';

export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
  color: string;
  totalPrice: number;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  shippingCost: number;
  grandTotal: number;
}
