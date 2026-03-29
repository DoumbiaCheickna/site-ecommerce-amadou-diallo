// import { Injectable, inject, Optional } from '@angular/core';
// import { 
//   Firestore, 
//   collection, 
//   doc, 
//   getDocs, 
//   getDoc, 
//   addDoc, 
//   updateDoc, 
//   deleteDoc,
//   query,
//   where,
//   orderBy,
//   limit,
//   serverTimestamp
// } from '@angular/fire/firestore';
// import { Observable, from, map, of } from 'rxjs';
// import { Product, BazinType } from '../models/product.model';

// @Injectable({
//   providedIn: 'root'
// })
// export class ProductService {
//   private firestore = inject(Firestore, { optional: true });
//   private productsCollection = this.firestore ? collection(this.firestore, 'products') : null;

//   // Récupérer tous les produits
//   getAllProducts(): Observable<Product[]> {
//     if (!this.firestore || !this.productsCollection) {
//       console.warn('⚠️ Firestore non disponible (mode SSR ou non configuré)');
//       return of([]);
//     }
    
//     const q = query(this.productsCollection, orderBy('createdAt', 'desc'));
//     return from(getDocs(q)).pipe(
//       map(snapshot => {
//         return snapshot.docs.map(doc => this.convertToProduct(doc.id, doc.data()));
//       })
//     );
//   }

//   // Récupérer un produit par ID
//   getProductById(id: string): Observable<Product> {
//     if (!this.firestore) {
//       console.warn('⚠️ Firestore non disponible (mode SSR ou non configuré)');
//       throw new Error('Firestore non disponible');
//     }
    
//     const productDoc = doc(this.firestore, `products/${id}`);
//     return from(getDoc(productDoc)).pipe(
//       map(docSnap => {
//         if (docSnap.exists()) {
//           return this.convertToProduct(docSnap.id, docSnap.data());
//         } else {
//           throw new Error('Produit non trouvé');
//         }
//       })
//     );
//   }

//   // Récupérer les produits par type
//   getProductsByType(type: string): Observable<Product[]> {
//     if (!this.firestore || !this.productsCollection) {
//       return of([]);
//     }
    
//     const q = query(
//       this.productsCollection,
//       where('type', '==', type),
//       orderBy('createdAt', 'desc')
//     );
//     return from(getDocs(q)).pipe(
//       map(snapshot => {
//         return snapshot.docs.map(doc => this.convertToProduct(doc.id, doc.data()));
//       })
//     );
//   }

//   // Récupérer les produits par marque
//   getProductsByBrand(brand: string): Observable<Product[]> {
//     if (!this.firestore || !this.productsCollection) {
//       return of([]);
//     }
    
//     const q = query(
//       this.productsCollection,
//       where('brand', '==', brand),
//       orderBy('createdAt', 'desc')
//     );
//     return from(getDocs(q)).pipe(
//       map(snapshot => {
//         return snapshot.docs.map(doc => this.convertToProduct(doc.id, doc.data()));
//       })
//     );
//   }

//   // Récupérer les produits en promotion
//   getDiscountedProducts(): Observable<Product[]> {
//     if (!this.firestore || !this.productsCollection) {
//       return of([]);
//     }
    
//     const q = query(
//       this.productsCollection,
//       where('discountPrice', '!=', null),
//       orderBy('discountPrice'),
//       limit(10)
//     );
//     return from(getDocs(q)).pipe(
//       map(snapshot => {
//         return snapshot.docs.map(doc => this.convertToProduct(doc.id, doc.data()));
//       })
//     );
//   }

//   // Rechercher des produits (côté client pour compatibilité Firestore)
//   searchProducts(searchTerm: string): Observable<Product[]> {
//     return this.getAllProducts().pipe(
//       map(products => {
//         const term = searchTerm.toLowerCase();
//         return products.filter(p => 
//           p.name.toLowerCase().includes(term) ||
//           p.brand.toLowerCase().includes(term) ||
//           p.description.toLowerCase().includes(term)
//         );
//       })
//     );
//   }

//   // MÉTHODES ADMIN (Créer, Modifier, Supprimer)

//   // Créer un nouveau produit
//   async createProduct(product: Omit<Product, 'id' | 'createdAt'>): Promise<string> {
//     if (!this.firestore || !this.productsCollection) {
//       throw new Error('Firestore non disponible');
//     }
    
//     const productData = {
//       ...product,
//       createdAt: serverTimestamp(),
//       updatedAt: serverTimestamp()
//     };
    
//     const docRef = await addDoc(this.productsCollection, productData);
//     return docRef.id;
//   }

//   // Mettre à jour un produit
//   async updateProduct(id: string, product: Partial<Product>): Promise<void> {
//     if (!this.firestore) {
//       throw new Error('Firestore non disponible');
//     }
    
//     const productDoc = doc(this.firestore, `products/${id}`);
//     const updateData: any = {
//       ...product,
//       updatedAt: serverTimestamp()
//     };
    
//     // Retirer les champs non modifiables
//     delete updateData.id;
//     delete updateData.createdAt;
    
//     await updateDoc(productDoc, updateData);
//   }

//   // Supprimer un produit
//   async deleteProduct(id: string): Promise<void> {
//     if (!this.firestore) {
//       throw new Error('Firestore non disponible');
//     }
    
//     const productDoc = doc(this.firestore, `products/${id}`);
//     await deleteDoc(productDoc);
//   }

//   // Mettre à jour le stock
//   async updateStock(id: string, quantity: number): Promise<void> {
//     if (!this.firestore) {
//       throw new Error('Firestore non disponible');
//     }
    
//     const productDoc = doc(this.firestore, `products/${id}`);
//     await updateDoc(productDoc, {
//       stock: quantity,
//       updatedAt: serverTimestamp()
//     });
//   }

//   // MÉTHODE UTILITAIRE PRIVÉE
//   private convertToProduct(id: string, data: any): Product {
//     return {
//       id: id,
//       name: data['name'],
//       type: data['type'] as BazinType,
//       brand: data['brand'],
//       description: data['description'],
//       price: data['price'],
//       discountPrice: data['discountPrice'] || undefined,
//       images: data['images'] || [],
//       sizes: data['sizes'] || [],
//       colors: data['colors'] || [],
//       stock: data['stock'] || 0,
//       rating: data['rating'] || 0,
//       createdAt: data['createdAt']?.toDate() || new Date()
//     };
//   }
// }
import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp
} from '@angular/fire/firestore';
import { Observable, from, map, of } from 'rxjs';
import { Product, BazinType } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  // Correction : ajout de optional: true et skipSelf: true
  private firestore = inject(Firestore, { 
    optional: true,
    skipSelf: true
  });
  
  private productsCollection = this.firestore ? collection(this.firestore, 'products') : null;

  // Récupérer tous les produits
  getAllProducts(): Observable<Product[]> {
    if (!this.firestore || !this.productsCollection) {
      console.warn('⚠️ Firestore non disponible (mode SSR ou non configuré)');
      return of([]);
    }
    
    const q = query(this.productsCollection, orderBy('createdAt', 'desc'));
    return from(getDocs(q)).pipe(
      map(snapshot => {
        return snapshot.docs.map(doc => this.convertToProduct(doc.id, doc.data()));
      })
    );
  }

  // Récupérer un produit par ID
  getProductById(id: string): Observable<Product> {
    if (!this.firestore) {
      console.warn('⚠️ Firestore non disponible (mode SSR ou non configuré)');
      throw new Error('Firestore non disponible');
    }
    
    const productDoc = doc(this.firestore, `products/${id}`);
    return from(getDoc(productDoc)).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          return this.convertToProduct(docSnap.id, docSnap.data());
        } else {
          throw new Error('Produit non trouvé');
        }
      })
    );
  }

  // Récupérer les produits par type
  getProductsByType(type: string): Observable<Product[]> {
    if (!this.firestore || !this.productsCollection) {
      return of([]);
    }
    
    const q = query(
      this.productsCollection,
      where('type', '==', type),
      orderBy('createdAt', 'desc')
    );
    return from(getDocs(q)).pipe(
      map(snapshot => {
        return snapshot.docs.map(doc => this.convertToProduct(doc.id, doc.data()));
      })
    );
  }

  // Récupérer les produits par marque
  getProductsByBrand(brand: string): Observable<Product[]> {
    if (!this.firestore || !this.productsCollection) {
      return of([]);
    }
    
    const q = query(
      this.productsCollection,
      where('brand', '==', brand),
      orderBy('createdAt', 'desc')
    );
    return from(getDocs(q)).pipe(
      map(snapshot => {
        return snapshot.docs.map(doc => this.convertToProduct(doc.id, doc.data()));
      })
    );
  }

  // Récupérer les produits en promotion
  getDiscountedProducts(): Observable<Product[]> {
    if (!this.firestore || !this.productsCollection) {
      return of([]);
    }
    
    const q = query(
      this.productsCollection,
      where('discountPrice', '!=', null),
      orderBy('discountPrice'),
      limit(10)
    );
    return from(getDocs(q)).pipe(
      map(snapshot => {
        return snapshot.docs.map(doc => this.convertToProduct(doc.id, doc.data()));
      })
    );
  }

  // Rechercher des produits (côté client pour compatibilité Firestore)
  searchProducts(searchTerm: string): Observable<Product[]> {
    return this.getAllProducts().pipe(
      map(products => {
        const term = searchTerm.toLowerCase();
        return products.filter(p => 
          p.name.toLowerCase().includes(term) ||
          p.brand.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
        );
      })
    );
  }

  // MÉTHODES ADMIN (Créer, Modifier, Supprimer)

  // Créer un nouveau produit
  async createProduct(product: Omit<Product, 'id' | 'createdAt'>): Promise<string> {
    if (!this.firestore || !this.productsCollection) {
      throw new Error('Firestore non disponible');
    }
    
    const productData = {
      ...product,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    const docRef = await addDoc(this.productsCollection, productData);
    return docRef.id;
  }

  // Mettre à jour un produit
  async updateProduct(id: string, product: Partial<Product>): Promise<void> {
    if (!this.firestore) {
      throw new Error('Firestore non disponible');
    }
    
    const productDoc = doc(this.firestore, `products/${id}`);
    const updateData: any = {
      ...product,
      updatedAt: serverTimestamp()
    };
    
    // Retirer les champs non modifiables
    delete updateData.id;
    delete updateData.createdAt;
    
    await updateDoc(productDoc, updateData);
  }

  // Supprimer un produit
  async deleteProduct(id: string): Promise<void> {
    if (!this.firestore) {
      throw new Error('Firestore non disponible');
    }
    
    const productDoc = doc(this.firestore, `products/${id}`);
    await deleteDoc(productDoc);
  }

  // Mettre à jour le stock
  async updateStock(id: string, quantity: number): Promise<void> {
    if (!this.firestore) {
      throw new Error('Firestore non disponible');
    }
    
    const productDoc = doc(this.firestore, `products/${id}`);
    await updateDoc(productDoc, {
      stock: quantity,
      updatedAt: serverTimestamp()
    });
  }

  // MÉTHODE UTILITAIRE PRIVÉE
  private convertToProduct(id: string, data: any): Product {
    return {
      id: id,
      name: data['name'],
      type: data['type'] as BazinType,
      brand: data['brand'],
      description: data['description'],
      price: data['price'],
      discountPrice: data['discountPrice'] || undefined,
      images: data['images'] || [],
      sizes: data['sizes'] || [],
      colors: data['colors'] || [],
      stock: data['stock'] || 0,
      rating: data['rating'] || 0,
      createdAt: data['createdAt']?.toDate() || new Date()
    };
  }
}