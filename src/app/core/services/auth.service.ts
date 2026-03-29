import { Injectable, inject, PLATFORM_ID, Optional } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Auth, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, onAuthStateChanged, User as FirebaseUser } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc, updateDoc, serverTimestamp } from '@angular/fire/firestore';
import { Observable, BehaviorSubject, from, of } from 'rxjs';
import { switchMap, map, catchError } from 'rxjs/operators';
import { User, UserRole, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth, { optional: true });
  private firestore = inject(Firestore, { optional: true });
  private platformId = inject(PLATFORM_ID);
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private initialized = false;

  constructor() {
    // Écouter les changements d'authentification Firebase
    if (isPlatformBrowser(this.platformId) && this.auth) {
      this.initAuthListener();
    }
  }

  private initAuthListener(): void {
    if (this.initialized || !this.auth) return;
    this.initialized = true;

    onAuthStateChanged(this.auth!, async (firebaseUser) => {
      if (firebaseUser) {
        // Récupérer le profil utilisateur depuis Firestore
        const userProfile = await this.getUserProfile(firebaseUser.uid);
        this.currentUserSubject.next(userProfile);
      } else {
        this.currentUserSubject.next(null);
      }
    });
  }

  // Connexion avec email et mot de passe
  login(email: string, password: string): Observable<AuthResponse> {
    if (!this.auth) {
      return of({ token: '', user: null } as any);
    }
    
    return from(signInWithEmailAndPassword(this.auth, email, password)).pipe(
      switchMap(async (credential) => {
        const userProfile = await this.getUserProfile(credential.user.uid);
        
        // Mettre à jour la dernière connexion
        await this.updateLastLogin(credential.user.uid);
        
        const authResponse: AuthResponse = {
          token: await credential.user.getIdToken(),
          user: userProfile
        };
        
        return authResponse;
      }),
      catchError((error) => {
        console.error('Erreur de connexion:', error);
        throw new Error('Email ou mot de passe incorrect');
      })
    );
  }

  // Inscription d'un nouvel utilisateur
  register(email: string, password: string, firstName: string, lastName: string, phone?: string): Observable<AuthResponse> {
    if (!this.auth) {
      return of({ token: '', user: null } as any);
    }
    
    return from(createUserWithEmailAndPassword(this.auth, email, password)).pipe(
      switchMap(async (credential) => {
        // Créer le profil utilisateur dans Firestore
        const newUser: User = {
          id: credential.user.uid,
          email: email,
          firstName: firstName,
          lastName: lastName,
          phone: phone,
          role: UserRole.CUSTOMER,
          isActive: true,
          createdAt: new Date(),
          lastLogin: new Date()
        };

        await this.createUserProfile(newUser);

        const authResponse: AuthResponse = {
          token: await credential.user.getIdToken(),
          user: newUser
        };

        this.currentUserSubject.next(newUser);
        return authResponse;
      }),
      catchError((error) => {
        console.error('Erreur d\'inscription:', error);
        throw new Error('Erreur lors de la création du compte');
      })
    );
  }

  // Inscription d'un nouvel administrateur
  registerAdmin(email: string, password: string, firstName: string, lastName: string, role: UserRole = UserRole.ADMIN, phone?: string): Observable<AuthResponse> {
    if (!this.auth) {
      return of({ token: '', user: null } as any);
    }
    
    // Vérifier que le rôle est bien admin ou moderator
    if (role !== UserRole.ADMIN && role !== UserRole.MODERATOR) {
      throw new Error('Le rôle doit être ADMIN ou MODERATOR');
    }
    
    return from(createUserWithEmailAndPassword(this.auth, email, password)).pipe(
      switchMap(async (credential) => {
        // Créer le profil administrateur dans Firestore
        const newAdmin: User = {
          id: credential.user.uid,
          email: email,
          firstName: firstName,
          lastName: lastName,
          phone: phone,
          role: role,
          isActive: true,
          createdAt: new Date(),
          lastLogin: new Date()
        };

        await this.createUserProfile(newAdmin);

        const authResponse: AuthResponse = {
          token: await credential.user.getIdToken(),
          user: newAdmin
        };

        this.currentUserSubject.next(newAdmin);
        return authResponse;
      }),
      catchError((error) => {
        console.error('Erreur d\'inscription admin:', error);
        throw new Error('Erreur lors de la création du compte administrateur');
      })
    );
  }

  // Déconnexion
  logout(): Observable<void> {
    if (!this.auth) {
      return of(undefined);
    }
    
    return from(signOut(this.auth)).pipe(
      map(() => {
        this.currentUserSubject.next(null);
      })
    );
  }

  // Vérifier si l'utilisateur est authentifié
  isAuthenticated(): boolean {
    return this.auth ? this.auth.currentUser !== null : false;
  }

  // Vérifier si l'utilisateur est admin
  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === UserRole.ADMIN || user?.role === UserRole.MODERATOR;
  }

  // Obtenir l'utilisateur actuel
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // Obtenir le token d'authentification
  async getToken(): Promise<string | null> {
    if (!this.auth) {
      return null;
    }
    
    const user = this.auth.currentUser;
    if (user) {
      return await user.getIdToken();
    }
    return null;
  }

  // MÉTHODES FIRESTORE PRIVÉES

  private async getUserProfile(uid: string): Promise<User> {
    if (!this.firestore) {
      throw new Error('Firestore non disponible');
    }
    
    const userDoc = doc(this.firestore, `users/${uid}`);
    const userSnap = await getDoc(userDoc);

    if (userSnap.exists()) {
      const data = userSnap.data();
      return {
        id: userSnap.id,
        email: data['email'],
        firstName: data['firstName'],
        lastName: data['lastName'],
        phone: data['phone'],
        role: data['role'] || UserRole.CUSTOMER,
        isActive: data['isActive'] !== false,
        createdAt: data['createdAt']?.toDate() || new Date(),
        lastLogin: data['lastLogin']?.toDate()
      } as User;
    } else {
      throw new Error('Profil utilisateur non trouvé');
    }
  }

  private async createUserProfile(user: User): Promise<void> {
    if (!this.firestore) {
      throw new Error('Firestore non disponible');
    }
    
    const userDoc = doc(this.firestore, `users/${user.id}`);
    await setDoc(userDoc, {
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || null,
      role: user.role,
      isActive: user.isActive,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp()
    });
  }

  private async updateLastLogin(uid: string): Promise<void> {
    if (!this.firestore) {
      return;
    }
    
    const userDoc = doc(this.firestore, `users/${uid}`);
    await updateDoc(userDoc, {
      lastLogin: serverTimestamp()
    });
  }

  // Mettre à jour le profil utilisateur
  async updateUserProfile(uid: string, data: Partial<User>): Promise<void> {
    if (!this.firestore) {
      throw new Error('Firestore non disponible');
    }
    
    const userDoc = doc(this.firestore, `users/${uid}`);
    const updateData: any = {
      updatedAt: serverTimestamp()
    };

    if (data.firstName) updateData.firstName = data.firstName;
    if (data.lastName) updateData.lastName = data.lastName;
    if (data.phone !== undefined) updateData.phone = data.phone;

    await updateDoc(userDoc, updateData);
    
    // Recharger le profil
    const updatedProfile = await this.getUserProfile(uid);
    this.currentUserSubject.next(updatedProfile);
  }
}
