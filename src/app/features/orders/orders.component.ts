import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';

interface OrderItem {
  id: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  size: string;
  color: string;
}

interface Order {
  id: string;
  orderNumber: string;
  date: Date;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  shippingAddress: string;
  trackingNumber?: string;
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './orders.component.html'
})
export class OrdersComponent {
  private router = inject(Router);
  private cartService = inject(CartService);
  
  selectedFilter = signal<string>('all');
  showTrackingModal = signal<boolean>(false);
  trackingInfo = signal<any>(null);
  showContactModal = signal<boolean>(false);
  showFaqModal = signal<boolean>(false);
  showChatModal = signal<boolean>(false);
  
  orders = signal<Order[]>([
    {
      id: '1',
      orderNumber: 'CMD-2026-001',
      date: new Date('2026-03-20'),
      status: 'delivered',
      items: [
        {
          id: '1',
          productName: 'Bazin Riche Premium Or',
          productImage: 'https://images.unsplash.com/photo-1496664444929-8c75efb9546f?w=200&h=200&fit=crop',
          quantity: 2,
          price: 38000,
          size: 'L',
          color: 'Or'
        }
      ],
      subtotal: 76000,
      shipping: 5000,
      total: 81000,
      paymentMethod: 'Wave',
      shippingAddress: '12 Avenue Bourguiba, Dakar',
      trackingNumber: 'DHL789456123'
    },
    {
      id: '2',
      orderNumber: 'CMD-2026-002',
      date: new Date('2026-03-22'),
      status: 'shipped',
      items: [
        {
          id: '2',
          productName: 'Bazin Brodé Luxe',
          productImage: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=200&h=200&fit=crop',
          quantity: 1,
          price: 55000,
          size: 'M',
          color: 'Rose'
        },
        {
          id: '3',
          productName: 'Bazin Damas Élégant',
          productImage: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=200&h=200&fit=crop',
          quantity: 1,
          price: 35000,
          size: 'L',
          color: 'Bordeaux'
        }
      ],
      subtotal: 90000,
      shipping: 5000,
      total: 95000,
      paymentMethod: 'Orange Money',
      shippingAddress: '12 Avenue Bourguiba, Dakar',
      trackingNumber: 'DHL987654321'
    },
    {
      id: '3',
      orderNumber: 'CMD-2026-003',
      date: new Date('2026-03-24'),
      status: 'processing',
      items: [
        {
          id: '4',
          productName: 'Bazin Unisexe Classic',
          productImage: 'https://images.unsplash.com/photo-1558769132-cb1aea3c892d?w=200&h=200&fit=crop',
          quantity: 3,
          price: 28000,
          size: 'XL',
          color: 'Beige'
        }
      ],
      subtotal: 84000,
      shipping: 5000,
      total: 89000,
      paymentMethod: 'Carte bancaire',
      shippingAddress: '45 Rue Carnot, Dakar'
    }
  ]);

  filteredOrders = computed(() => {
    const filter = this.selectedFilter();
    if (filter === 'all') {
      return this.orders();
    }
    return this.orders().filter(order => order.status === filter);
  });

  statusConfig = {
    pending: { label: 'En attente', icon: '⏳', color: 'bg-gray-100 text-gray-700 border-gray-300' },
    processing: { label: 'En préparation', icon: '⚙️', color: 'bg-blue-100 text-blue-700 border-blue-300' },
    shipped: { label: 'Expédiée', icon: '🚚', color: 'bg-purple-100 text-purple-700 border-purple-300' },
    delivered: { label: 'Livrée', icon: '✅', color: 'bg-green-100 text-green-700 border-green-300' },
    cancelled: { label: 'Annulée', icon: '❌', color: 'bg-red-100 text-red-700 border-red-300' }
  };

  filters = [
    { value: 'all', label: 'Toutes' },
    { value: 'processing', label: 'En préparation' },
    { value: 'shipped', label: 'Expédiées' },
    { value: 'delivered', label: 'Livrées' },
    { value: 'cancelled', label: 'Annulées' }
  ];

  setFilter(filter: string): void {
    this.selectedFilter.set(filter);
  }

  getStatusConfig(status: string) {
    return this.statusConfig[status as keyof typeof this.statusConfig];
  }

  trackOrder(trackingNumber: string): void {
    // Simuler la récupération d'informations de suivi
    const trackingData = {
      trackingNumber: trackingNumber,
      carrier: 'DHL Express',
      status: 'En transit',
      estimatedDelivery: 'Demain, 26 Mars 2026',
      timeline: [
        { date: '25 Mars 2026 - 14:30', status: 'Colis en transit', location: 'Centre de tri Dakar' },
        { date: '25 Mars 2026 - 09:15', status: 'Colis réceptionné', location: 'Entrepôt Dakar' },
        { date: '24 Mars 2026 - 16:45', status: 'Commande expédiée', location: 'Centre logistique' },
        { date: '24 Mars 2026 - 10:00', status: 'Commande préparée', location: 'Entrepôt principal' }
      ]
    };
    
    this.trackingInfo.set(trackingData);
    this.showTrackingModal.set(true);
  }

  closeTrackingModal(): void {
    this.showTrackingModal.set(false);
  }

  reorder(order: Order): void {
    if (confirm(`🔄 Voulez-vous ajouter les ${order.items.length} article(s) de cette commande au panier ?`)) {
      // Ajouter tous les articles au panier
      let addedCount = 0;
      order.items.forEach(item => {
        // Créer un produit temporaire à partir de l'item
        const product = {
          id: item.id,
          name: item.productName,
          price: item.price,
          images: [item.productImage],
          sizes: [item.size],
          colors: [item.color],
          stock: 50
        } as any;
        
        this.cartService.addToCart(product, item.quantity, item.size, item.color);
        addedCount++;
      });
      
      alert(`✅ ${addedCount} article(s) ajouté(s) au panier!\n\nVous pouvez maintenant finaliser votre commande.`);
      
      // Rediriger vers le panier après 1 seconde
      setTimeout(() => {
        this.router.navigate(['/cart']);
      }, 1500);
    }
  }

  cancelOrder(order: Order): void {
    if (confirm(`⚠️ Êtes-vous sûr de vouloir annuler la commande ${order.orderNumber} ?\n\nCette action est irréversible et vous serez remboursé sous 3-5 jours ouvrables.`)) {
      // Mettre à jour le statut de la commande
      const updatedOrders = this.orders().map(o => 
        o.id === order.id ? { ...o, status: 'cancelled' as const } : o
      );
      this.orders.set(updatedOrders);
      
      alert(`✅ Commande ${order.orderNumber} annulée avec succès!\n\nUn email de confirmation vous a été envoyé.\nRemboursement estimé: 3-5 jours ouvrables`);
    }
  }

  downloadInvoice(order: Order): void {
    // Générer une facture dynamique
    const invoiceContent = `
═══════════════════════════════════════════════
            FACTURE - Bazin E-Commerce
═══════════════════════════════════════════════

N° Commande: ${order.orderNumber}
Date: ${order.date.toLocaleDateString('fr-FR')}
Statut: ${this.getStatusConfig(order.status).label}

───────────────────────────────────────────────
ARTICLES
───────────────────────────────────────────────
${order.items.map(item => `
${item.productName}
Taille: ${item.size} | Couleur: ${item.color}
Quantité: ${item.quantity} × ${item.price.toLocaleString('fr-FR')} FCFA
Total: ${(item.quantity * item.price).toLocaleString('fr-FR')} FCFA
`).join('\n───────────────────────────────────────────────')}

───────────────────────────────────────────────
RÉSUMÉ
───────────────────────────────────────────────
Sous-total:       ${order.subtotal.toLocaleString('fr-FR')} FCFA
Frais de port:    ${order.shipping.toLocaleString('fr-FR')} FCFA
───────────────────────────────────────────────
TOTAL:            ${order.total.toLocaleString('fr-FR')} FCFA
───────────────────────────────────────────────

Mode de paiement: ${order.paymentMethod}
Adresse de livraison: ${order.shippingAddress}
${order.trackingNumber ? `N° de suivi: ${order.trackingNumber}` : ''}

═══════════════════════════════════════════════
        Merci pour votre confiance !
        www.bazin-ecommerce.com
        contact@bazin-ecommerce.com
═══════════════════════════════════════════════
`;

    // Créer un blob et télécharger
    const blob = new Blob([invoiceContent], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Facture_${order.orderNumber}.txt`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    alert(`📄 Facture téléchargée avec succès!\n\nFichier: Facture_${order.orderNumber}.txt`);
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  openChat(): void {
    this.showChatModal.set(true);
  }

  closeChat(): void {
    this.showChatModal.set(false);
  }

  sendChatMessage(message: string): void {
    if (message.trim()) {
      // Simuler l'envoi du message
      alert(`💬 Message envoyé!\n\nNotre équipe vous répondra dans les plus brefs délais.`);
      this.showChatModal.set(false);
    }
  }

  openContact(): void {
    this.showContactModal.set(true);
  }

  closeContact(): void {
    this.showContactModal.set(false);
  }

  submitContactForm(formData: any): void {
    console.log('Formulaire de contact:', formData);
    alert(`📧 Message envoyé avec succès!\n\nNous vous répondrons dans les 24-48 heures.\n\nUn email de confirmation a été envoyé à votre adresse.`);
    this.showContactModal.set(false);
  }

  openFaq(): void {
    this.showFaqModal.set(true);
  }

  closeFaq(): void {
    this.showFaqModal.set(false);
  }

  faqItems = [
    {
      question: '📦 Combien de temps prend la livraison ?',
      answer: 'La livraison standard prend 2-3 jours ouvrables pour Dakar et 3-5 jours pour les autres régions du Sénégal.',
      open: false
    },
    {
      question: '💳 Quels modes de paiement acceptez-vous ?',
      answer: 'Nous acceptons Wave, Orange Money et les cartes bancaires (Visa, Mastercard). Tous les paiements sont sécurisés.',
      open: false
    },
    {
      question: '🔄 Puis-je retourner un article ?',
      answer: 'Oui, vous avez 14 jours pour retourner un article non porté avec son étiquette. Les frais de retour sont à votre charge.',
      open: false
    },
    {
      question: '📏 Comment choisir ma taille ?',
      answer: 'Consultez notre guide des tailles sur chaque page produit. En cas de doute, contactez notre service client.',
      open: false
    },
    {
      question: '🎁 Proposez-vous des emballages cadeaux ?',
      answer: 'Oui, nous offrons un service d\'emballage cadeau gratuit. Cochez l\'option lors de la commande.',
      open: false
    },
    {
      question: '📍 Livrez-vous en dehors du Sénégal ?',
      answer: 'Actuellement, nous livrons uniquement au Sénégal. La livraison internationale sera bientôt disponible.',
      open: false
    }
  ];

  toggleFaq(index: number): void {
    this.faqItems[index].open = !this.faqItems[index].open;
  }
}
