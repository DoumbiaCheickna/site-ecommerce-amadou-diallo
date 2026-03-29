import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';

interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  avatar: string;
  memberSince: Date;
  totalOrders: number;
  totalSpent: number;
}

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user.component.html'
})
export class UserComponent implements OnInit {
  private router = inject(Router);
  private toastService = inject(ToastService);
  private authService = inject(AuthService);
  
  activeTab = signal<'profile' | 'security' | 'preferences' | 'addresses'>('profile');
  isEditing = signal<boolean>(false);
  
  user = signal<UserProfile>({
    id: '1',
    firstName: 'Amadou',
    lastName: 'Diallo',
    email: 'amadou.diallo@example.com',
    phone: '+221 77 123 45 67',
    address: '12 Avenue Bourguiba',
    city: 'Dakar',
    country: 'Sénégal',
    avatar: 'https://ui-avatars.com/api/?name=Amadou+Diallo&size=200&background=9333ea&color=fff',
    memberSince: new Date('2024-01-15'),
    totalOrders: 12,
    totalSpent: 450000
  });

  savedAddresses = signal([
    {
      id: '1',
      label: 'Domicile',
      address: '12 Avenue Bourguiba',
      city: 'Dakar',
      phone: '+221 77 123 45 67',
      isDefault: true
    },
    {
      id: '2',
      label: 'Bureau',
      address: '45 Rue Carnot',
      city: 'Dakar',
      phone: '+221 78 987 65 43',
      isDefault: false
    }
  ]);

  ngOnInit(): void {
    // Charger le profil utilisateur depuis Firebase Auth
    this.authService.currentUser$.subscribe(currentUser => {
      if (currentUser) {
        this.user.update(user => ({
          ...user,
          id: currentUser.id,
          firstName: currentUser.firstName,
          lastName: currentUser.lastName,
          email: currentUser.email,
          phone: currentUser.phone || user.phone,
          avatar: `https://ui-avatars.com/api/?name=${currentUser.firstName}+${currentUser.lastName}&size=200&background=9333ea&color=fff`
        }));
      }
    });
  }

  switchTab(tab: 'profile' | 'security' | 'preferences' | 'addresses'): void {
    this.activeTab.set(tab);
  }

  toggleEdit(): void {
    this.isEditing.set(!this.isEditing());
  }

  saveProfile(): void {
    // Simuler la sauvegarde
    this.toastService.success('Profil mis à jour avec succès!');
    this.isEditing.set(false);
  }

  changePassword(): void {
    this.toastService.info('Changement de mot de passe - fonctionnalité à implémenter');
  }

  deleteAddress(id: string): void {
    const addresses = this.savedAddresses().filter(a => a.id !== id);
    this.savedAddresses.set(addresses);
    this.toastService.success('Adresse supprimée');
  }

  setDefaultAddress(id: string): void {
    const addresses = this.savedAddresses().map(a => ({
      ...a,
      isDefault: a.id === id
    }));
    this.savedAddresses.set(addresses);
    this.toastService.success('Adresse par défaut mise à jour');
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.toastService.success('Déconnexion réussie!');
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.toastService.error('Erreur lors de la déconnexion');
        console.error(err);
      }
    });
  }
}
