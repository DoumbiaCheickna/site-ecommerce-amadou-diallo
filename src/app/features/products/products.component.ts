import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Product, BazinType } from '../../core/models/product.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  
  allProducts = signal<Product[]>([]);
  filteredProducts = signal<Product[]>([]);
  brands = signal<string[]>([]);
  selectedType = signal<string>('all');
  selectedBrand = signal<string>('all');
  searchTerm = signal<string>('');
  sortBy = signal<string>('featured');
  priceRange = signal<{min: number, max: number}>({min: 0, max: 100000});
  currentPage = signal<number>(1);
  itemsPerPage = 12;
  isLoading = signal<boolean>(false);
  viewMode = signal<'grid' | 'list'>('grid');

  // Computed
  paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredProducts().slice(start, end);
  });

  totalPages = computed(() => 
    Math.ceil(this.filteredProducts().length / this.itemsPerPage)
  );

  pages = computed(() => 
    Array.from({ length: this.totalPages() }, (_, i) => i + 1)
  );

  categories = [
    { value: 'all', label: 'Tous', icon: '🛍️' },
    { value: BazinType.RICHE, label: 'Bazin Riche', icon: '👔' },
    { value: BazinType.DAMAS, label: 'Bazin Damas', icon: '✨' },
    { value: BazinType.BRODE, label: 'Bazin Brodé', icon: '🎨' },
    { value: BazinType.UNISEXE, label: 'Bazin Unisexe', icon: '👕' }
  ];

  sortOptions = [
    { value: 'featured', label: 'En vedette' },
    { value: 'price-asc', label: 'Prix croissant' },
    { value: 'price-desc', label: 'Prix décroissant' },
    { value: 'name', label: 'Nom A-Z' },
    { value: 'rating', label: 'Meilleures notes' },
    { value: 'newest', label: 'Nouveautés' }
  ];

  ngOnInit(): void {
    // Récupérer le type depuis l'URL si présent
    this.route.queryParams.subscribe(params => {
      if (params['type']) {
        this.selectedType.set(params['type']);
      }
    });
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading.set(true);
    this.productService.getAllProducts().subscribe({
      next: (products) => {
        this.allProducts.set(products);
        this.filteredProducts.set(products);
        this.extractBrands();
        this.applyFilters();
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Erreur chargement produits:', error);
        this.loadDemoProducts();
        this.isLoading.set(false);
      }
    });
  }

  loadDemoProducts(): void {
    const demoProducts: Product[] = [
      {
        id: '1',
        name: 'Bazin Riche Premium Or',
        type: BazinType.RICHE,
        brand: 'Getzner',
        description: 'Bazin riche de qualité supérieure avec motifs dorés',
        price: 45000,
        discountPrice: 38000,
        images: ['https://images.unsplash.com/photo-1496664444929-8c75efb9546f?w=400&h=400&fit=crop'],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Or', 'Blanc', 'Bleu'],
        stock: 15,
        rating: 4.8,
        createdAt: new Date()
      },
      {
        id: '2',
        name: 'Bazin Damas Élégant',
        type: BazinType.DAMAS,
        brand: 'Super Wax',
        description: 'Bazin damas avec motifs traditionnels',
        price: 35000,
        images: ['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&h=400&fit=crop'],
        sizes: ['M', 'L', 'XL'],
        colors: ['Bordeaux', 'Vert', 'Noir'],
        stock: 20,
        rating: 4.5,
        createdAt: new Date()
      },
      {
        id: '3',
        name: 'Bazin Brodé Luxe',
        type: BazinType.BRODE,
        brand: 'Woodin',
        description: 'Bazin brodé à la main avec perles',
        price: 65000,
        discountPrice: 55000,
        images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=400&fit=crop'],
        sizes: ['S', 'M', 'L'],
        colors: ['Rose', 'Violet', 'Bleu ciel'],
        stock: 8,
        rating: 5.0,
        createdAt: new Date()
      },
      {
        id: '4',
        name: 'Bazin Unisexe Classic',
        type: BazinType.UNISEXE,
        brand: 'Vlisco',
        description: 'Bazin unisexe pour toute la famille',
        price: 28000,
        images: ['https://images.unsplash.com/photo-1558769132-cb1aea3c892d?w=400&h=400&fit=crop'],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Beige', 'Marron', 'Gris'],
        stock: 30,
        rating: 4.3,
        createdAt: new Date()
      },
      {
        id: '5',
        name: 'Bazin Riche Royal',
        type: BazinType.RICHE,
        brand: 'Getzner',
        description: 'Bazin riche avec finitions de luxe',
        price: 52000,
        images: ['https://images.unsplash.com/photo-1540331547168-8b63109225b7?w=400&h=400&fit=crop'],
        sizes: ['M', 'L', 'XL'],
        colors: ['Pourpre', 'Argent', 'Bronze'],
        stock: 12,
        rating: 4.9,
        createdAt: new Date()
      },
      {
        id: '6',
        name: 'Bazin Damas Festif',
        type: BazinType.DAMAS,
        brand: 'ABC Wax',
        description: 'Parfait pour les grandes occasions',
        price: 38000,
        discountPrice: 32000,
        images: ['https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400&h=400&fit=crop'],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Rouge', 'Jaune', 'Orange'],
        stock: 18,
        rating: 4.6,
        createdAt: new Date()
      },
      {
        id: '7',
        name: 'Bazin Brodé Perles',
        type: BazinType.BRODE,
        brand: 'Woodin',
        description: 'Broderie artisanale avec perles fines',
        price: 72000,
        images: ['https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=400&h=400&fit=crop'],
        sizes: ['S', 'M', 'L'],
        colors: ['Bleu royal', 'Vert émeraude', 'Violet'],
        stock: 5,
        rating: 5.0,
        createdAt: new Date()
      },
      {
        id: '8',
        name: 'Bazin Unisexe Sport',
        type: BazinType.UNISEXE,
        brand: 'Vlisco',
        description: 'Confortable et stylé pour tous',
        price: 32000,
        images: ['https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=400&h=400&fit=crop'],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Bleu marine', 'Gris anthracite', 'Noir'],
        stock: 25,
        rating: 4.4,
        createdAt: new Date()
      }
    ];
    this.allProducts.set(demoProducts);
    this.filteredProducts.set(demoProducts);
    this.extractBrands();
    this.applyFilters();
  }

  extractBrands(): void {
    const brandSet = new Set(this.allProducts().map(p => p.brand));
    this.brands.set(Array.from(brandSet));
  }

  applyFilters(): void {
    let filtered = this.allProducts();

    // Filtre par type
    if (this.selectedType() !== 'all') {
      filtered = filtered.filter(p => p.type === this.selectedType());
    }

    // Filtre par marque
    if (this.selectedBrand() !== 'all') {
      filtered = filtered.filter(p => p.brand === this.selectedBrand());
    }

    // Filtre par recherche
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    }

    // Filtre par prix
    filtered = filtered.filter(p => {
      const price = p.discountPrice || p.price;
      return price >= this.priceRange().min && price <= this.priceRange().max;
    });

    // Tri
    filtered = this.sortProducts(filtered);

    this.filteredProducts.set(filtered);
    this.currentPage.set(1);
  }

  sortProducts(products: Product[]): Product[] {
    const sorted = [...products];
    switch(this.sortBy()) {
      case 'price-asc':
        return sorted.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
      case 'price-desc':
        return sorted.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      case 'newest':
        return sorted.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      default:
        return sorted;
    }
  }

  filterByType(type: string): void {
    this.selectedType.set(type);
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onSortChange(): void {
    this.applyFilters();
  }

  onBrandChange(): void {
    this.applyFilters();
  }

  toggleViewMode(): void {
    this.viewMode.set(this.viewMode() === 'grid' ? 'list' : 'grid');
  }

  viewProduct(id: string): void {
    this.router.navigate(['/product', id]);
  }

  quickAddToCart(product: Product, event: Event): void {
    event.stopPropagation();
    const defaultSize = product.sizes[0];
    const defaultColor = product.colors[0];
    this.cartService.addToCart(product, 1, defaultSize, defaultColor);
    alert(`✅ ${product.name} ajouté au panier!`);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  resetFilters(): void {
    this.selectedType.set('all');
    this.selectedBrand.set('all');
    this.searchTerm.set('');
    this.sortBy.set('featured');
    this.priceRange.set({min: 0, max: 100000});
    this.applyFilters();
  }
}
