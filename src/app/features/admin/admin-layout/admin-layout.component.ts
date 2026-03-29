import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss']
})
export class AdminLayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  sidebarOpen = true;
  currentUser = this.authService.getCurrentUser();

  menuItems = [
    {
      label: 'Dashboard',
      icon: '📊',
      route: '/admin/dashboard'
    },
    {
      label: 'Produits',
      icon: '📦',
      route: '/admin/products'
    },
    {
      label: 'Commandes',
      icon: '🛒',
      route: '/admin/orders'
    },
    {
      label: 'Utilisateurs',
      icon: '👥',
      route: '/admin/users'
    }
  ];

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/admin/login']);
  }
}
