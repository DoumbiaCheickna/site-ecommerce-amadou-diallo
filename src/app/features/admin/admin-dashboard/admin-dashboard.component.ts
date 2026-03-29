import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';
import { DashboardStats, SalesData, TopProduct, RecentOrder } from '../../../core/models/admin.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  private adminService = inject(AdminService);

  stats: DashboardStats | null = null;
  salesData: SalesData[] = [];
  topProducts: TopProduct[] = [];
  recentOrders: RecentOrder[] = [];
  isLoading = true;

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading = true;

    this.adminService.getDashboardStats().subscribe(stats => {
      this.stats = stats;
    });

    this.adminService.getSalesData('week').subscribe(data => {
      this.salesData = data;
    });

    this.adminService.getTopProducts(5).subscribe(products => {
      this.topProducts = products;
    });

    this.adminService.getRecentOrders(5).subscribe(orders => {
      this.recentOrders = orders;
      this.isLoading = false;
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  getGrowthClass(growth: number): string {
    return growth >= 0 ? 'text-green-600' : 'text-red-600';
  }

  getGrowthIcon(growth: number): string {
    return growth >= 0 ? '↑' : '↓';
  }
}
