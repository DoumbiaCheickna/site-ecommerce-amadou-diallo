export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  shippingAddress: Address;
  billingAddress?: Address;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  size?: string;
  color?: string;
}

export interface Address {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

export enum OrderStatus {
  PENDING = 'En attente',
  CONFIRMED = 'Confirmée',
  PROCESSING = 'En traitement',
  SHIPPED = 'Expédiée',
  DELIVERED = 'Livrée',
  CANCELLED = 'Annulée'
}

export enum PaymentStatus {
  PENDING = 'En attente',
  PAID = 'Payée',
  FAILED = 'Échouée',
  REFUNDED = 'Remboursée'
}
