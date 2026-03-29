import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-detail.component.html'
})
export class ProductDetailComponent implements OnInit {
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private toastService = inject(ToastService);
  private route = inject(ActivatedRoute);
  router = inject(Router); // Public pour utilisation dans le template
  
  product = signal<Product | null>(null);
  selectedSize = '';
  selectedColor = '';
  quantity = 1;
  selectedImageIndex = 0;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProduct(id);
    }
  }

  loadProduct(id: string): void {
    this.productService.getProductById(id).subscribe(product => {
      this.product.set(product);
      if (product.sizes.length > 0) this.selectedSize = product.sizes[0];
      if (product.colors.length > 0) this.selectedColor = product.colors[0];
    });
  }

  addToCart(): void {
    const prod = this.product();
    if (prod && this.selectedSize && this.selectedColor) {
      this.cartService.addToCart(prod, this.quantity, this.selectedSize, this.selectedColor);
      
      // Notification de succès
      this.toastService.success(
        `${this.quantity} × ${prod.name} ajouté au panier! (Taille: ${this.selectedSize}, Couleur: ${this.selectedColor})`,
        4000
      );
    } else {
      this.toastService.warning('Veuillez sélectionner une taille et une couleur avant d\'ajouter au panier');
    }
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }
}
