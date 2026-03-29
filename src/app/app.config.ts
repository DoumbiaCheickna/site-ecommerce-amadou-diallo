// import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
// import { provideRouter } from '@angular/router';
// import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
// import { provideAnimations } from '@angular/platform-browser/animations';
// import { provideFirebaseApp, initializeApp, getApp } from '@angular/fire/app';
// import { provideAuth, getAuth, Auth } from '@angular/fire/auth';
// import { provideFirestore, getFirestore, Firestore } from '@angular/fire/firestore';
// import { provideStorage, getStorage, Storage } from '@angular/fire/storage';

// import { routes } from './app.routes';
// import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
// import { environment, isFirebaseConfigured } from '../environments/environment';

// // Providers de base (sans Firebase - pour SSR compatible)
// export const baseProviders = [
//   provideBrowserGlobalErrorListeners(),
//   provideRouter(routes),
//   provideClientHydration(withEventReplay()),
//   provideHttpClient(withFetch(), withInterceptors([])),
//   provideAnimations()
// ];

// // Providers Firebase conditionnels - côté client uniquement
// const getFirebaseProviders = () => {
//   // Vérifier qu'on est côté navigateur
//   if (typeof window === 'undefined') {
//     console.log('🔧 SSR Mode: Firebase skipped');
//     return [];
//   }

//   // Vérifier la configuration Firebase
//   if (!isFirebaseConfigured()) {
//     console.warn(
//       '⚠️ Firebase non configuré. Mode DEMO actif.\n' +
//       '📖 Voir FIREBASE_SETUP.md pour la configuration.\n' +
//       '🔧 Copiez environment.example.ts → environment.ts'
//     );
//     return [];
//   }

//   try {
//     console.log('✅ Firebase init:', environment.firebase.projectId);
    
//     return [
//       provideFirebaseApp(() => {
//         try {
//           // Essayer de récupérer l'app existante
//           return getApp();
//         } catch {
//           // Sinon, initialiser une nouvelle app
//           return initializeApp(environment.firebase);
//         }
//       }),
//       provideAuth(() => {
//         try {
//           return getAuth();
//         } catch (error) {
//           console.error('❌ Auth init failed:', error);
//           return null as any;
//         }
//       }),
//       provideFirestore(() => {
//         try {
//           return getFirestore();
//         } catch (error) {
//           console.error('❌ Firestore init failed:', error);
//           return null as any;
//         }
//       }),
//       provideStorage(() => {
//         try {
//           return getStorage();
//         } catch (error) {
//           console.error('❌ Storage init failed:', error);
//           return null as any;
//         }
//       })
//     ];
//   } catch (error) {
//     console.error('❌ Firebase provider error:', error);
//     return [];
//   }
// };

// export const appConfig: ApplicationConfig = {
//   providers: [
//     ...baseProviders,
//     ...getFirebaseProviders()
//   ]
// };
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideFirebaseApp, initializeApp, getApp } from '@angular/fire/app';
import { provideAuth, getAuth, Auth } from '@angular/fire/auth';
import { provideFirestore, getFirestore, Firestore } from '@angular/fire/firestore';
import { provideStorage, getStorage, Storage } from '@angular/fire/storage';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { environment, isFirebaseConfigured } from '../environments/environment';

// Providers de base (sans Firebase - pour SSR compatible)
export const baseProviders = [
  provideBrowserGlobalErrorListeners(),
  provideRouter(routes),
  provideClientHydration(withEventReplay()),
  provideHttpClient(withFetch(), withInterceptors([])),
  provideAnimations()
];

// Providers Firebase conditionnels - côté client uniquement
const getFirebaseProviders = () => {
  // Vérifier qu'on est côté navigateur
  if (typeof window === 'undefined') {
    console.log('🔧 SSR Mode: Firebase skipped');
    return [];
  }

  // Vérifier la configuration Firebase
  if (!isFirebaseConfigured()) {
    console.warn(
      '⚠️ Firebase non configuré. Mode DEMO actif.\n' +
      '📖 Voir FIREBASE_SETUP.md pour la configuration.\n' +
      '🔧 Copiez environment.example.ts → environment.ts'
    );
    return [];
  }

  try {
    console.log('✅ Firebase init:', environment.firebase.projectId);
    
    return [
      provideFirebaseApp(() => {
        try {
          // Essayer de récupérer l'app existante
          return getApp();
        } catch {
          // Sinon, initialiser une nouvelle app
          return initializeApp(environment.firebase);
        }
      }),
      provideAuth(() => {
        try {
          return getAuth();
        } catch (error) {
          console.error('❌ Auth init failed:', error);
          return null as any;
        }
      }),
      provideFirestore(() => {
        try {
          return getFirestore();
        } catch (error) {
          console.error('❌ Firestore init failed:', error);
          return null as any;
        }
      }),
      provideStorage(() => {
        try {
          return getStorage();
        } catch (error) {
          console.error('❌ Storage init failed:', error);
          return null as any;
        }
      })
    ];
  } catch (error) {
    console.error('❌ Firebase provider error:', error);
    return [];
  }
};

export const appConfig: ApplicationConfig = {
  providers: [
    ...baseProviders,
    ...getFirebaseProviders()
  ]
};