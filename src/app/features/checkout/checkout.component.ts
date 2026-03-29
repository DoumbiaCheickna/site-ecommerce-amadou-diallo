import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent {
  private cartService = inject(CartService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  
  cart = this.cartService.cart;
  
  // Étape actuelle du checkout
  currentStep = signal<'info' | 'payment' | 'processing' | 'success'>('info');
  
  // Information client
  customerInfo = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: 'Dakar',
    postalCode: '',
    notes: ''
  };
  
  // Mode de paiement sélectionné
  paymentMethod = signal<'wave' | 'orange' | 'card' | ''>('');
  
  // Modales de paiement
  showWaveModal = signal(false);
  showOrangeModal = signal(false);
  showCardModal = signal(false);
  
  // Informations de paiement
  wavePhone = '';
  orangePhone = '';
  
  cardInfo = {
    number: '',
    holder: '',
    expiry: '',
    cvv: ''
  };
  
  // État du traitement
  isProcessing = signal(false);
  processingProgress = signal(0);
  transactionId = signal('');
  
  // Valider et passer à l'étape paiement
  proceedToPayment(): void {
    // Vérification simple des champs obligatoires
    if (!this.customerInfo.firstName || 
        !this.customerInfo.lastName || 
        !this.customerInfo.email || 
        !this.customerInfo.phone || 
        !this.customerInfo.address) {
      this.toastService.warning('Veuillez remplir tous les champs obligatoires (marqués avec *)');
      return;
    }
    
    // Vérification basique de l'email
    if (!this.customerInfo.email.includes('@')) {
      this.toastService.error('Veuillez entrer une adresse email valide');
      return;
    }
    
    if (this.cart().items.length === 0) {
      this.toastService.warning('Votre panier est vide');
      this.router.navigate(['/products']);
      return;
    }
    
    this.currentStep.set('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  
  // Retour aux informations
  backToInfo(): void {
    this.currentStep.set('info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  
  // Sélectionner le mode de paiement
  selectPaymentMethod(method: 'wave' | 'orange' | 'card'): void {
    this.paymentMethod.set(method);
    
    // Ouvrir la modale correspondante
    if (method === 'wave') {
      this.showWaveModal.set(true);
    } else if (method === 'orange') {
      this.showOrangeModal.set(true);
    } else if (method === 'card') {
      this.showCardModal.set(true);
    }
  }
  
  // Traiter le paiement Wave
  processWavePayment(): void {
    if (!this.wavePhone || this.wavePhone.length < 9) {
      this.toastService.warning('Veuillez entrer un numéro Wave valide');
      return;
    }
    
    this.showWaveModal.set(false);
    this.startPaymentProcessing('Wave');
  }
  
  // Traiter le paiement Orange Money
  processOrangePayment(): void {
    if (!this.orangePhone || this.orangePhone.length < 9) {
      this.toastService.warning('Veuillez entrer un numéro Orange Money valide');
      return;
    }
    
    this.showOrangeModal.set(false);
    this.startPaymentProcessing('Orange Money');
  }
  
  // Traiter le paiement par carte
  processCardPayment(): void {
    if (!this.cardInfo.number || this.cardInfo.number.length < 16 ||
        !this.cardInfo.holder || !this.cardInfo.expiry || !this.cardInfo.cvv) {
      this.toastService.warning('Veuillez remplir toutes les informations de la carte');
      return;
    }
    
    this.showCardModal.set(false);
    this.startPaymentProcessing('Carte bancaire');
  }
  
  // Démarrer le traitement du paiement
  private startPaymentProcessing(method: string): void {
    this.currentStep.set('processing');
    this.isProcessing.set(true);
    this.processingProgress.set(0);
    
    // Générer un ID de transaction
    const txId = 'TX' + Date.now() + Math.random().toString(36).substring(2, 9).toUpperCase();
    this.transactionId.set(txId);
    
    // Simuler la progression du paiement
    const progressInterval = setInterval(() => {
      const current = this.processingProgress();
      if (current < 100) {
        this.processingProgress.set(Math.min(current + 10, 100));
      } else {
        clearInterval(progressInterval);
        
        // Simuler un délai de traitement
        setTimeout(() => {
          this.completePayment(method);
        }, 500);
      }
    }, 200);
  }
  
  // Finaliser le paiement
  private completePayment(method: string): void {
    this.isProcessing.set(false);
    this.currentStep.set('success');
    
    // Créer la commande
    const order = {
      id: Date.now().toString(),
      orderNumber: 'CMD' + Date.now(),
      date: new Date(),
      status: 'processing' as const,
      items: this.cart().items.map(item => ({
        id: item.product.id,
        productName: item.product.name,
        productImage: item.product.images[0],
        quantity: item.quantity,
        price: item.product.discountPrice || item.product.price,
        size: item.size || 'M',
        color: item.color || 'Standard'
      })),
      subtotal: this.cart().totalPrice,
      shipping: 2000,
      total: this.cart().grandTotal,
      paymentMethod: method,
      shippingAddress: `${this.customerInfo.address}, ${this.customerInfo.city}`,
      trackingNumber: undefined,
      customerInfo: this.customerInfo,
      transactionId: this.transactionId()
    };
    
    // Simuler la sauvegarde de la commande (en local storage)
    const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    existingOrders.unshift(order);
    localStorage.setItem('orders', JSON.stringify(existingOrders));
    
    // Vider le panier
    setTimeout(() => {
      this.cartService.clearCart();
    }, 3000);
  }
  
  // Fermer les modales
  closeWaveModal(): void {
    this.showWaveModal.set(false);
  }
  
  closeOrangeModal(): void {
    this.showOrangeModal.set(false);
  }
  
  closeCardModal(): void {
    this.showCardModal.set(false);
  }
  
  // Aller vers les commandes
  goToOrders(): void {
    this.router.navigate(['/orders']);
  }
  
  // Continuer les achats
  continueShopping(): void {
    this.router.navigate(['/products']);
  }
  
  // Formater le numéro de carte
  formatCardNumber(event: any): void {
    let value = event.target.value.replace(/\s/g, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    this.cardInfo.number = formattedValue;
  }
  
  // Formater la date d'expiration
  formatExpiry(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    this.cardInfo.expiry = value;
  }
}
