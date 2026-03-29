import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { Product, BazinType } from '../../core/models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  
  products = signal<Product[]>([]);
  filteredProducts = signal<Product[]>([]);
  selectedType = signal<string>('all');
  isLoading = signal<boolean>(false);

  // Filtres de catégories
  categories = [
    { value: 'all', label: 'Tous les produits', icon: '🛍️' },
    { value: BazinType.RICHE, label: 'Bazin Riche', icon: '👔' },
    { value: BazinType.DAMAS, label: 'Bazin Damas', icon: '✨' },
    { value: BazinType.BRODE, label: 'Bazin Brodé', icon: '🎨' },
    { value: BazinType.UNISEXE, label: 'Bazin Unisexe', icon: '👕' }
  ];

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading.set(true);
    this.productService.getAllProducts().subscribe({
      next: (products) => {
        this.products.set(products);
        this.filteredProducts.set(products);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des produits:', error);
        this.isLoading.set(false);
      }
    });
  }

  filterByType(type: string): void {
    this.selectedType.set(type);
    if (type === 'all') {
      this.filteredProducts.set(this.products());
    } else {
      const filtered = this.products().filter(p => p.type === type);
      this.filteredProducts.set(filtered);
    }
  }

  viewProduct(id: string): void {
    this.router.navigate(['/product', id]);
  }

  quickAddToCart(product: Product, event: Event): void {
    event.stopPropagation();
    // Ajout rapide au panier avec taille et couleur par défaut
    const defaultSize = product.sizes[0];
    const defaultColor = product.colors[0];
    this.cartService.addToCart(product, 1, defaultSize, defaultColor);
    
    // Notification visuelle
    this.toastService.success(`${product.name} ajouté au panier!`);
  }
}
