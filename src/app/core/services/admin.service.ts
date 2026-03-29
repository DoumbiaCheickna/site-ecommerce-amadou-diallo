// import { Injectable, inject } from '@angular/core';
// import { 
//   Firestore, 
//   collection, 
//   collectionData,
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
//   serverTimestamp,
//   Timestamp
// } from '@angular/fire/firestore';
// import { Observable, from, map, combineLatest, of } from 'rxjs';
// import { DashboardStats, SalesData, TopProduct, RecentOrder } from '../models/admin.model';
// import { Order, OrderStatus, PaymentStatus } from '../models/order.model';
// import { User, UserRole } from '../models/user.model';
// import { Product } from '../models/product.model';

// @Injectable({
//   providedIn: 'root'
// })
// export class AdminService {
//   private firestore = inject(Firestore, { optional: true });
  
//   private ordersCollection = this.firestore ? collection(this.firestore, 'orders') : null;
//   private usersCollection = this.firestore ? collection(this.firestore, 'users') : null;
//   private productsCollection = this.firestore ? collection(this.firestore, 'products') : null;

//   // Vérifier si Firestore est disponible
//   private checkFirestore(): void {
//     if (!this.firestore || !this.ordersCollection || !this.usersCollection || !this.productsCollection) {
//       throw new Error('Firestore non disponible (mode SSR ou non configuré)');
//     }
//   }

//   // ===== GESTION DES STATISTIQUES =====

//   getDashboardStats(): Observable<DashboardStats> {
//     if (!this.firestore || !this.productsCollection) {
//       return of({
//         totalRevenue: 0,
//         totalOrders: 0,
//         totalProducts: 0,
//         totalUsers: 0,
//         revenueGrowth: 0,
//         ordersGrowth: 0,
//         productsGrowth: 0,
//         usersGrowth: 0
//       });
//     }
    
//     return combineLatest([
//       this.getAllOrders(),
//       this.getAllUsers(),
//       from(getDocs(this.productsCollection))
//     ]).pipe(
//       map(([orders, users, productsSnap]) => {
//         const products = productsSnap.docs;
        
//         // Calculer les statistiques
//         const totalRevenue = orders.reduce((sum, order) => 
//           order.paymentStatus === PaymentStatus.PAID ? sum + order.totalAmount : sum, 0
//         );
        
//         const stats: DashboardStats = {
//           totalRevenue,
//           totalOrders: orders.length,
//           totalProducts: products.length,
//           totalUsers: users.length,
//           revenueGrowth: this.calculateGrowth(orders, 'revenue'),
//           ordersGrowth: this.calculateGrowth(orders, 'orders'),
//           productsGrowth: 0, // À calculer avec historique
//           usersGrowth: this.calculateUserGrowth(users)
//         };
        
//         return stats;
//       })
//     );
//   }

//   getSalesData(period: 'week' | 'month' | 'year'): Observable<SalesData[]> {
//     return this.getAllOrders().pipe(
//       map(orders => {
//         const salesMap = new Map<string, { revenue: number, orders: number }>();
//         const now = new Date();
//         const daysToShow = period === 'week' ? 7 : period === 'month' ? 30 : 365;
        
//         orders.forEach(order => {
//           if (order.paymentStatus === PaymentStatus.PAID) {
//             const orderDate = new Date(order.createdAt);
//             const daysDiff = Math.floor((now.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24));
            
//             if (daysDiff <= daysToShow) {
//               const dateKey = orderDate.toISOString().split('T')[0];
//               const existing = salesMap.get(dateKey) || { revenue: 0, orders: 0 };
//               salesMap.set(dateKey, {
//                 revenue: existing.revenue + order.totalAmount,
//                 orders: existing.orders + 1
//               });
//             }
//           }
//         });
        
//         const salesData: SalesData[] = Array.from(salesMap.entries()).map(([date, data]) => ({
//           date,
//           revenue: data.revenue,
//           orders: data.orders
//         }));
        
//         return salesData.sort((a, b) => a.date.localeCompare(b.date));
//       })
//     );
//   }

//   getTopProducts(limitCount: number = 5): Observable<TopProduct[]> {
//     return this.getAllOrders().pipe(
//       map(orders => {
//         const productSales = new Map<string, { name: string, image: string, sales: number, revenue: number }>();
        
//         orders.forEach(order => {
//           order.items.forEach(item => {
//             const existing = productSales.get(item.productId) || {
//               name: item.productName,
//               image: item.productImage,
//               sales: 0,
//               revenue: 0
//             };
            
//             productSales.set(item.productId, {
//               ...existing,
//               sales: existing.sales + item.quantity,
//               revenue: existing.revenue + (item.price * item.quantity)
//             });
//           });
//         });
        
//         const topProducts: TopProduct[] = Array.from(productSales.entries())
//           .map(([id, data]) => ({ id, ...data }))
//           .sort((a, b) => b.revenue - a.revenue)
//           .slice(0, limitCount);
        
//         return topProducts;
//       })
//     );
//   }

//   getRecentOrders(limitCount: number = 5): Observable<RecentOrder[]> {
//     return this.getAllOrders().pipe(
//       map(orders => {
//         return orders
//           .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
//           .slice(0, limitCount)
//           .map(order => ({
//             id: order.id,
//             customerName: order.customerName,
//             amount: order.totalAmount,
//             status: order.status,
//             date: new Date(order.createdAt)
//           }));
//       })
//     );
//   }

//   // ===== GESTION DES COMMANDES =====

//   getAllOrders(): Observable<Order[]> {
//     if (!this.firestore || !this.ordersCollection) {
//       return of([]);
//     }
    
//     const q = query(this.ordersCollection, orderBy('createdAt', 'desc'));
//     return from(getDocs(q)).pipe(
//       map(snapshot => snapshot.docs.map(doc => this.convertToOrder(doc.id, doc.data())))
//     );
//   }

//   getOrderById(id: string): Observable<Order | undefined> {
//     if (!this.firestore) {
//       return of(undefined);
//     }
    
//     const orderDoc = doc(this.firestore, `orders/${id}`);
//     return from(getDoc(orderDoc)).pipe(
//       map(docSnap => {
//         if (docSnap.exists()) {
//           return this.convertToOrder(docSnap.id, docSnap.data());
//         }
//         return undefined;
//       })
//     );
//   }

//   updateOrderStatus(orderId: string, status: OrderStatus): Observable<Order> {
//     return from((async () => {
//       if (!this.firestore) {
//         throw new Error('Firestore non disponible');
//       }
      
//       const orderDoc = doc(this.firestore, `orders/${orderId}`);
//       await updateDoc(orderDoc, {
//         status,
//         updatedAt: serverTimestamp()
//       });
      
//       const updated = await getDoc(orderDoc);
//       return this.convertToOrder(updated.id, updated.data()!);
//     })());
//   }

//   async createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
//     if (!this.firestore || !this.ordersCollection) {
//       throw new Error('Firestore non disponible');
//     }
    
//     const orderData = {
//       ...order,
//       createdAt: serverTimestamp(),
//       updatedAt: serverTimestamp()
//     };
    
//     const docRef = await addDoc(this.ordersCollection, orderData);
//     return docRef.id;
//   }

//   // ===== GESTION DES UTILISATEURS =====

//   getAllUsers(): Observable<User[]> {
//     if (!this.firestore || !this.usersCollection) {
//       return of([]);
//     }
    
//     const q = query(this.usersCollection, orderBy('createdAt', 'desc'));
//     return from(getDocs(q)).pipe(
//       map(snapshot => snapshot.docs.map(doc => this.convertToUser(doc.id, doc.data())))
//     );
//   }

//   getUserById(id: string): Observable<User | undefined> {
//     if (!this.firestore) {
//       return of(undefined);
//     }
    
//     const userDoc = doc(this.firestore, `users/${id}`);
//     return from(getDoc(userDoc)).pipe(
//       map(docSnap => {
//         if (docSnap.exists()) {
//           return this.convertToUser(docSnap.id, docSnap.data());
//         }
//         return undefined;
//       })
//     );
//   }

//   updateUser(id: string, userData: Partial<User>): Observable<User> {
//     return from((async () => {
//       if (!this.firestore) {
//         throw new Error('Firestore non disponible');
//       }
      
//       const userDoc = doc(this.firestore, `users/${id}`);
//       const updateData: any = {
//         ...userData,
//         updatedAt: serverTimestamp()
//       };
      
//       delete updateData.id;
//       delete updateData.createdAt;
      
//       await updateDoc(userDoc, updateData);
      
//       const updated = await getDoc(userDoc);
//       return this.convertToUser(updated.id, updated.data()!);
//     })());
//   }

//   deleteUser(id: string): Observable<boolean> {
//     return from((async () => {
//       if (!this.firestore) {
//         return false;
//       }
      
//       try {
//         const userDoc = doc(this.firestore!, `users/${id}`);
//         await deleteDoc(userDoc);
//         return true;
//       } catch (error) {
//         console.error('Erreur lors de la suppression:', error);
//         return false;
//       }
//     })());
//   }

//   // ===== GESTION DES PRODUITS (méthodes admin) =====

//   createProduct(product: Omit<Product, 'id' | 'createdAt'>): Observable<Product> {
//     return from((async () => {
//       if (!this.firestore || !this.productsCollection) {
//         throw new Error('Firestore non disponible');
//       }
      
//       const productData = {
//         ...product,
//         createdAt: serverTimestamp(),
//         updatedAt: serverTimestamp()
//       };
      
//       const docRef = await addDoc(this.productsCollection!, productData);
//       const newDoc = await getDoc(docRef);
      
//       return {
//         ...product,
//         id: docRef.id,
//         createdAt: new Date()
//       } as Product;
//     })());
//   }

//   updateProduct(id: string, product: Partial<Product>): Observable<Product> {
//     return from((async () => {
//       if (!this.firestore) {
//         throw new Error('Firestore non disponible');
//       }
      
//       const productDoc = doc(this.firestore!, `products/${id}`);
//       const updateData: any = {
//         ...product,
//         updatedAt: serverTimestamp()
//       };
      
//       delete updateData.id;
//       delete updateData.createdAt;
      
//       await updateDoc(productDoc, updateData);
      
//       return { ...product, id } as Product;
//     })());
//   }

//   deleteProduct(id: string): Observable<boolean> {
//     return from((async () => {
//       if (!this.firestore) {
//         return false;
//       }
      
//       try {
//         const productDoc = doc(this.firestore!, `products/${id}`);
//         await deleteDoc(productDoc);
//         return true;
//       } catch (error) {
//         console.error('Erreur lors de la suppression:', error);
//         return false;
//       }
//     })());
//   }

//   // ===== MÉTHODES UTILITAIRES PRIVÉES =====

//   private convertToOrder(id: string, data: any): Order {
//     return {
//       id,
//       userId: data['userId'],
//       customerName: data['customerName'],
//       customerEmail: data['customerEmail'],
//       customerPhone: data['customerPhone'],
//       items: data['items'] || [],
//       totalAmount: data['totalAmount'],
//       status: data['status'] as OrderStatus,
//       paymentMethod: data['paymentMethod'],
//       paymentStatus: data['paymentStatus'] as PaymentStatus,
//       shippingAddress: data['shippingAddress'],
//       billingAddress: data['billingAddress'],
//       createdAt: data['createdAt']?.toDate() || new Date(),
//       updatedAt: data['updatedAt']?.toDate() || new Date()
//     };
//   }

//   private convertToUser(id: string, data: any): User {
//     return {
//       id,
//       email: data['email'],
//       firstName: data['firstName'],
//       lastName: data['lastName'],
//       phone: data['phone'],
//       role: data['role'] as UserRole,
//       isActive: data['isActive'] !== false,
//       createdAt: data['createdAt']?.toDate() || new Date(),
//       lastLogin: data['lastLogin']?.toDate()
//     };
//   }

//   private calculateGrowth(orders: Order[], type: 'revenue' | 'orders'): number {
//     const now = new Date();
//     const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
//     const previousMonth = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());
    
//     const currentPeriod = orders.filter(o => new Date(o.createdAt) >= lastMonth);
//     const previousPeriod = orders.filter(o => {
//       const date = new Date(o.createdAt);
//       return date >= previousMonth && date < lastMonth;
//     });
    
//     let current = 0, previous = 0;
    
//     if (type === 'revenue') {
//       current = currentPeriod.reduce((sum, o) => 
//         o.paymentStatus === PaymentStatus.PAID ? sum + o.totalAmount : sum, 0
//       );
//       previous = previousPeriod.reduce((sum, o) => 
//         o.paymentStatus === PaymentStatus.PAID ? sum + o.totalAmount : sum, 0
//       );
//     } else {
//       current = currentPeriod.length;
//       previous = previousPeriod.length;
//     }
    
//     if (previous === 0) return current > 0 ? 100 : 0;
//     return ((current - previous) / previous) * 100;
//   }

//   private calculateUserGrowth(users: User[]): number {
//     const now = new Date();
//     const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
//     const previousMonth = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());
    
//     const currentPeriod = users.filter(u => new Date(u.createdAt) >= lastMonth).length;
//     const previousPeriod = users.filter(u => {
//       const date = new Date(u.createdAt);
//       return date >= previousMonth && date < lastMonth;
//     }).length;
    
//     if (previousPeriod === 0) return currentPeriod > 0 ? 100 : 0;
//     return ((currentPeriod - previousPeriod) / previousPeriod) * 100;
//   }
// }
import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  collection, 
  collectionData,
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
  serverTimestamp,
  Timestamp
} from '@angular/fire/firestore';
import { Observable, from, map, combineLatest, of } from 'rxjs';
import { DashboardStats, SalesData, TopProduct, RecentOrder } from '../models/admin.model';
import { Order, OrderStatus, PaymentStatus } from '../models/order.model';
import { User, UserRole } from '../models/user.model';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  // Correction : ajout de optional: true et skipSelf: true
  private firestore = inject(Firestore, { 
    optional: true,
    skipSelf: true
  });
  
  private ordersCollection = this.firestore ? collection(this.firestore, 'orders') : null;
  private usersCollection = this.firestore ? collection(this.firestore, 'users') : null;
  private productsCollection = this.firestore ? collection(this.firestore, 'products') : null;

  // Vérifier si Firestore est disponible
  private checkFirestore(): void {
    if (!this.firestore || !this.ordersCollection || !this.usersCollection || !this.productsCollection) {
      throw new Error('Firestore non disponible (mode SSR ou non configuré)');
    }
  }

  // ===== GESTION DES STATISTIQUES =====

  getDashboardStats(): Observable<DashboardStats> {
    if (!this.firestore || !this.productsCollection) {
      return of({
        totalRevenue: 0,
        totalOrders: 0,
        totalProducts: 0,
        totalUsers: 0,
        revenueGrowth: 0,
        ordersGrowth: 0,
        productsGrowth: 0,
        usersGrowth: 0
      });
    }
    
    return combineLatest([
      this.getAllOrders(),
      this.getAllUsers(),
      from(getDocs(this.productsCollection))
    ]).pipe(
      map(([orders, users, productsSnap]) => {
        const products = productsSnap.docs;
        
        // Calculer les statistiques
        const totalRevenue = orders.reduce((sum, order) => 
          order.paymentStatus === PaymentStatus.PAID ? sum + order.totalAmount : sum, 0
        );
        
        const stats: DashboardStats = {
          totalRevenue,
          totalOrders: orders.length,
          totalProducts: products.length,
          totalUsers: users.length,
          revenueGrowth: this.calculateGrowth(orders, 'revenue'),
          ordersGrowth: this.calculateGrowth(orders, 'orders'),
          productsGrowth: 0,
          usersGrowth: this.calculateUserGrowth(users)
        };
        
        return stats;
      })
    );
  }

  getSalesData(period: 'week' | 'month' | 'year'): Observable<SalesData[]> {
    return this.getAllOrders().pipe(
      map(orders => {
        const salesMap = new Map<string, { revenue: number, orders: number }>();
        const now = new Date();
        const daysToShow = period === 'week' ? 7 : period === 'month' ? 30 : 365;
        
        orders.forEach(order => {
          if (order.paymentStatus === PaymentStatus.PAID) {
            const orderDate = new Date(order.createdAt);
            const daysDiff = Math.floor((now.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24));
            
            if (daysDiff <= daysToShow) {
              const dateKey = orderDate.toISOString().split('T')[0];
              const existing = salesMap.get(dateKey) || { revenue: 0, orders: 0 };
              salesMap.set(dateKey, {
                revenue: existing.revenue + order.totalAmount,
                orders: existing.orders + 1
              });
            }
          }
        });
        
        const salesData: SalesData[] = Array.from(salesMap.entries()).map(([date, data]) => ({
          date,
          revenue: data.revenue,
          orders: data.orders
        }));
        
        return salesData.sort((a, b) => a.date.localeCompare(b.date));
      })
    );
  }

  getTopProducts(limitCount: number = 5): Observable<TopProduct[]> {
    return this.getAllOrders().pipe(
      map(orders => {
        const productSales = new Map<string, { name: string, image: string, sales: number, revenue: number }>();
        
        orders.forEach(order => {
          order.items.forEach(item => {
            const existing = productSales.get(item.productId) || {
              name: item.productName,
              image: item.productImage,
              sales: 0,
              revenue: 0
            };
            
            productSales.set(item.productId, {
              ...existing,
              sales: existing.sales + item.quantity,
              revenue: existing.revenue + (item.price * item.quantity)
            });
          });
        });
        
        const topProducts: TopProduct[] = Array.from(productSales.entries())
          .map(([id, data]) => ({ id, ...data }))
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, limitCount);
        
        return topProducts;
      })
    );
  }

  getRecentOrders(limitCount: number = 5): Observable<RecentOrder[]> {
    return this.getAllOrders().pipe(
      map(orders => {
        return orders
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, limitCount)
          .map(order => ({
            id: order.id,
            customerName: order.customerName,
            amount: order.totalAmount,
            status: order.status,
            date: new Date(order.createdAt)
          }));
      })
    );
  }

  // ===== GESTION DES COMMANDES =====

  getAllOrders(): Observable<Order[]> {
    if (!this.firestore || !this.ordersCollection) {
      return of([]);
    }
    
    const q = query(this.ordersCollection, orderBy('createdAt', 'desc'));
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => this.convertToOrder(doc.id, doc.data())))
    );
  }

  getOrderById(id: string): Observable<Order | undefined> {
    if (!this.firestore) {
      return of(undefined);
    }
    
    const orderDoc = doc(this.firestore, `orders/${id}`);
    return from(getDoc(orderDoc)).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          return this.convertToOrder(docSnap.id, docSnap.data());
        }
        return undefined;
      })
    );
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Observable<Order> {
    return from((async () => {
      if (!this.firestore) {
        throw new Error('Firestore non disponible');
      }
      
      const orderDoc = doc(this.firestore, `orders/${orderId}`);
      await updateDoc(orderDoc, {
        status,
        updatedAt: serverTimestamp()
      });
      
      const updated = await getDoc(orderDoc);
      return this.convertToOrder(updated.id, updated.data()!);
    })());
  }

  async createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    if (!this.firestore || !this.ordersCollection) {
      throw new Error('Firestore non disponible');
    }
    
    const orderData = {
      ...order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    const docRef = await addDoc(this.ordersCollection, orderData);
    return docRef.id;
  }

  // ===== GESTION DES UTILISATEURS =====

  getAllUsers(): Observable<User[]> {
    if (!this.firestore || !this.usersCollection) {
      return of([]);
    }
    
    const q = query(this.usersCollection, orderBy('createdAt', 'desc'));
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => this.convertToUser(doc.id, doc.data())))
    );
  }

  getUserById(id: string): Observable<User | undefined> {
    if (!this.firestore) {
      return of(undefined);
    }
    
    const userDoc = doc(this.firestore, `users/${id}`);
    return from(getDoc(userDoc)).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          return this.convertToUser(docSnap.id, docSnap.data());
        }
        return undefined;
      })
    );
  }

  updateUser(id: string, userData: Partial<User>): Observable<User> {
    return from((async () => {
      if (!this.firestore) {
        throw new Error('Firestore non disponible');
      }
      
      const userDoc = doc(this.firestore, `users/${id}`);
      const updateData: any = {
        ...userData,
        updatedAt: serverTimestamp()
      };
      
      delete updateData.id;
      delete updateData.createdAt;
      
      await updateDoc(userDoc, updateData);
      
      const updated = await getDoc(userDoc);
      return this.convertToUser(updated.id, updated.data()!);
    })());
  }

  deleteUser(id: string): Observable<boolean> {
    return from((async () => {
      if (!this.firestore) {
        return false;
      }
      
      try {
        const userDoc = doc(this.firestore!, `users/${id}`);
        await deleteDoc(userDoc);
        return true;
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        return false;
      }
    })());
  }

  // ===== GESTION DES PRODUITS (méthodes admin) =====

  createProduct(product: Omit<Product, 'id' | 'createdAt'>): Observable<Product> {
    return from((async () => {
      if (!this.firestore || !this.productsCollection) {
        throw new Error('Firestore non disponible');
      }
      
      const productData = {
        ...product,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      const docRef = await addDoc(this.productsCollection!, productData);
      const newDoc = await getDoc(docRef);
      
      return {
        ...product,
        id: docRef.id,
        createdAt: new Date()
      } as Product;
    })());
  }

  updateProduct(id: string, product: Partial<Product>): Observable<Product> {
    return from((async () => {
      if (!this.firestore) {
        throw new Error('Firestore non disponible');
      }
      
      const productDoc = doc(this.firestore!, `products/${id}`);
      const updateData: any = {
        ...product,
        updatedAt: serverTimestamp()
      };
      
      delete updateData.id;
      delete updateData.createdAt;
      
      await updateDoc(productDoc, updateData);
      
      return { ...product, id } as Product;
    })());
  }

  deleteProduct(id: string): Observable<boolean> {
    return from((async () => {
      if (!this.firestore) {
        return false;
      }
      
      try {
        const productDoc = doc(this.firestore!, `products/${id}`);
        await deleteDoc(productDoc);
        return true;
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        return false;
      }
    })());
  }

  // ===== MÉTHODES UTILITAIRES PRIVÉES =====

  private convertToOrder(id: string, data: any): Order {
    return {
      id,
      userId: data['userId'],
      customerName: data['customerName'],
      customerEmail: data['customerEmail'],
      customerPhone: data['customerPhone'],
      items: data['items'] || [],
      totalAmount: data['totalAmount'],
      status: data['status'] as OrderStatus,
      paymentMethod: data['paymentMethod'],
      paymentStatus: data['paymentStatus'] as PaymentStatus,
      shippingAddress: data['shippingAddress'],
      billingAddress: data['billingAddress'],
      createdAt: data['createdAt']?.toDate() || new Date(),
      updatedAt: data['updatedAt']?.toDate() || new Date()
    };
  }

  private convertToUser(id: string, data: any): User {
    return {
      id,
      email: data['email'],
      firstName: data['firstName'],
      lastName: data['lastName'],
      phone: data['phone'],
      role: data['role'] as UserRole,
      isActive: data['isActive'] !== false,
      createdAt: data['createdAt']?.toDate() || new Date(),
      lastLogin: data['lastLogin']?.toDate()
    };
  }

  private calculateGrowth(orders: Order[], type: 'revenue' | 'orders'): number {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const previousMonth = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());
    
    const currentPeriod = orders.filter(o => new Date(o.createdAt) >= lastMonth);
    const previousPeriod = orders.filter(o => {
      const date = new Date(o.createdAt);
      return date >= previousMonth && date < lastMonth;
    });
    
    let current = 0, previous = 0;
    
    if (type === 'revenue') {
      current = currentPeriod.reduce((sum, o) => 
        o.paymentStatus === PaymentStatus.PAID ? sum + o.totalAmount : sum, 0
      );
      previous = previousPeriod.reduce((sum, o) => 
        o.paymentStatus === PaymentStatus.PAID ? sum + o.totalAmount : sum, 0
      );
    } else {
      current = currentPeriod.length;
      previous = previousPeriod.length;
    }
    
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }

  private calculateUserGrowth(users: User[]): number {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const previousMonth = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());
    
    const currentPeriod = users.filter(u => new Date(u.createdAt) >= lastMonth).length;
    const previousPeriod = users.filter(u => {
      const date = new Date(u.createdAt);
      return date >= previousMonth && date < lastMonth;
    }).length;
    
    if (previousPeriod === 0) return currentPeriod > 0 ? 100 : 0;
    return ((currentPeriod - previousPeriod) / previousPeriod) * 100;
  }
}