import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Cart, CartItem } from '../models/cart.model';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private platformId = inject(PLATFORM_ID);
  
  private cartSignal = signal<Cart>({
    items: [],
    totalItems: 0,
    totalPrice: 0,
    shippingCost: 0,
    grandTotal: 0
  });

  cart = computed(() => this.cartSignal());

  addToCart(product: Product, quantity: number, size: string, color: string): void {
    const currentCart = this.cartSignal();
    const existingItem = currentCart.items.find(
      item => item.product.id === product.id && item.size === size && item.color === color
    );

    let updatedItems: CartItem[];

    if (existingItem) {
      updatedItems = currentCart.items.map(item =>
        item.product.id === product.id && item.size === size && item.color === color
          ? { ...item, quantity: item.quantity + quantity, totalPrice: (item.quantity + quantity) * item.product.price }
          : item
      );
    } else {
      const newItem: CartItem = {
        product,
        quantity,
        size,
        color,
        totalPrice: quantity * product.price
      };
      updatedItems = [...currentCart.items, newItem];
    }

    const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = updatedItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const grandTotal = totalPrice + currentCart.shippingCost;

    this.cartSignal.set({
      items: updatedItems,
      totalItems,
      totalPrice,
      shippingCost: currentCart.shippingCost,
      grandTotal
    });

    this.saveCartToLocalStorage();
  }

  removeFromCart(productId: string, size: string, color: string): void {
    const currentCart = this.cartSignal();
    const updatedItems = currentCart.items.filter(
      item => !(item.product.id === productId && item.size === size && item.color === color)
    );

    this.updateCart(updatedItems);
  }

  updateQuantity(productId: string, size: string, color: string, quantity: number): void {
    const currentCart = this.cartSignal();
    const updatedItems = currentCart.items.map(item =>
      item.product.id === productId && item.size === size && item.color === color
        ? { ...item, quantity, totalPrice: quantity * item.product.price }
        : item
    );

    this.updateCart(updatedItems);
  }

  private updateCart(items: CartItem[]): void {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const currentCart = this.cartSignal();

    this.cartSignal.set({
      items,
      totalItems,
      totalPrice,
      shippingCost: currentCart.shippingCost,
      grandTotal: totalPrice + currentCart.shippingCost
    });

    this.saveCartToLocalStorage();
  }

  private saveCartToLocalStorage(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('cart', JSON.stringify(this.cartSignal()));
    }
  }

  loadCartFromLocalStorage(): void {
    if (isPlatformBrowser(this.platformId)) {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        this.cartSignal.set(JSON.parse(savedCart));
      }
    }
  }

  clearCart(): void {
    this.cartSignal.set({
      items: [],
      totalItems: 0,
      totalPrice: 0,
      shippingCost: 0,
      grandTotal: 0
    });
    this.saveCartToLocalStorage();
  }
}
