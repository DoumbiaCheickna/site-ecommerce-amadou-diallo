import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { AdminService } from '../../../core/services/admin.service';
import { Product, BazinType } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.component.html',
  styleUrls: ['./admin-products.component.scss']
})
export class AdminProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private adminService = inject(AdminService);

  products: Product[] = [];
  filteredProducts: Product[] = [];
  isLoading = true;
  searchTerm = '';
  selectedType: string = 'all';
  
  // Modal state
  showModal = false;
  isEditMode = false;
  currentProduct: Partial<Product> = this.getEmptyProduct();

  bazinTypes = Object.values(BazinType);
  availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  availableColors = ['Or', 'Argent', 'Blanc', 'Noir', 'Bleu royal', 'Bordeaux', 'Vert émeraude', 'Rose', 'Violet'];

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading = true;
    this.productService.getAllProducts().subscribe({
      next: (products: Product[]) => {
        this.products = products;
        this.filterProducts();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  filterProducts() {
    this.filteredProducts = this.products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                           product.brand.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesType = this.selectedType === 'all' || product.type === this.selectedType;
      return matchesSearch && matchesType;
    });
  }

  onSearchChange() {
    this.filterProducts();
  }

  onTypeChange() {
    this.filterProducts();
  }

  openCreateModal() {
    this.isEditMode = false;
    this.currentProduct = this.getEmptyProduct();
    this.showModal = true;
  }

  openEditModal(product: Product) {
    this.isEditMode = true;
    this.currentProduct = { ...product };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.currentProduct = this.getEmptyProduct();
  }

  saveProduct() {
    if (this.isEditMode && this.currentProduct.id) {
      this.adminService.updateProduct(this.currentProduct.id, this.currentProduct).subscribe({
        next: () => {
          this.loadProducts();
          this.closeModal();
        }
      });
    } else {
      this.adminService.createProduct(this.currentProduct as Omit<Product, 'id' | 'createdAt'>).subscribe({
        next: () => {
          this.loadProducts();
          this.closeModal();
        }
      });
    }
  }

  deleteProduct(product: Product) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le produit "${product.name}" ?`)) {
      this.adminService.deleteProduct(product.id).subscribe({
        next: () => {
          this.loadProducts();
        }
      });
    }
  }

  toggleSize(size: string) {
    if (!this.currentProduct.sizes) this.currentProduct.sizes = [];
    const index = this.currentProduct.sizes.indexOf(size);
    if (index > -1) {
      this.currentProduct.sizes.splice(index, 1);
    } else {
      this.currentProduct.sizes.push(size);
    }
  }

  toggleColor(color: string) {
    if (!this.currentProduct.colors) this.currentProduct.colors = [];
    const index = this.currentProduct.colors.indexOf(color);
    if (index > -1) {
      this.currentProduct.colors.splice(index, 1);
    } else {
      this.currentProduct.colors.push(color);
    }
  }

  isSelectedSize(size: string): boolean {
    return this.currentProduct.sizes?.includes(size) || false;
  }

  isSelectedColor(color: string): boolean {
    return this.currentProduct.colors?.includes(color) || false;
  }

  private getEmptyProduct(): Partial<Product> {
    return {
      name: '',
      type: BazinType.RICHE,
      brand: '',
      description: '',
      price: 0,
      discountPrice: undefined,
      images: [''],
      sizes: [],
      colors: [],
      stock: 0,
      rating: 0
    };
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  }
}
