import { Component, signal, inject, OnInit, PLATFORM_ID, Injector } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { CartService } from './core/services/cart.service';
import { AuthService } from './core/services/auth.service';
import { ToastComponent } from './shared/components/toast/toast.component';
import { Observable, of } from 'rxjs';
import { User } from './core/models/user.model';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, CommonModule, ToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('bazin-ecommerce');
  private cartService = inject(CartService);
  private platformId = inject(PLATFORM_ID);
  private injector = inject(Injector);
  
  // Injection lazy pour éviter la dépendance circulaire
  private _authService?: AuthService;
  protected get authService(): AuthService | undefined {
    if (!this._authService && isPlatformBrowser(this.platformId)) {
      try {
        this._authService = this.injector.get(AuthService);
      } catch (e) {
        console.warn('AuthService unavailable');
      }
    }
    return this._authService;
  }
  
  cart = this.cartService.cart;
  currentUser: Observable<User | null> = of(null);

  constructor() {
    // Pas d'injection ici pour éviter la circularité
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.cartService.loadCartFromLocalStorage();
      
      // Initialiser currentUser après le chargement du composant
      if (this.authService) {
        this.currentUser = this.authService.currentUser$;
      }
    }
  }
}
