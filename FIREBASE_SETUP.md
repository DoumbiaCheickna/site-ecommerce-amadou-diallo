# 🔥 Configuration Firebase pour Bazin E-commerce

Ce guide vous accompagne dans la configuration professionnelle de Firebase pour votre application e-commerce.

## 📋 Table des matières

1. [Création du projet Firebase](#1-création-du-projet-firebase)
2. [Configuration de l'authentification](#2-configuration-de-lauthentification)
3. [Configuration de Firestore](#3-configuration-de-firestore)
4. [Configuration de Storage](#4-configuration-de-storage)
5. [Configuration de l'application](#5-configuration-de-lapplication)
6. [Initialisation des données](#6-initialisation-des-données)
7. [Règles de sécurité](#7-règles-de-sécurité)

---

## 1. Création du projet Firebase

### 1.1 Créer le projet

1. Accédez à la [Console Firebase](https://console.firebase.google.com)
2. Cliquez sur **"Ajouter un projet"**
3. Nommez votre projet (ex: `bazin-ecommerce`)
4. (Optionnel) Activez Google Analytics
5. Cliquez sur **"Créer le projet"**

### 1.2 Ajouter une application Web

1. Dans le tableau de bord du projet, cliquez sur l'icône **Web** (`</>`)
2. Enregistrez l'application (nom: `Bazin E-commerce Web`)
3. ⚠️ **IMPORTANT**: Copiez la configuration Firebase qui s'affiche

```javascript
// Exemple de configuration (vos valeurs seront différentes)
const firebaseConfig = {
  apiKey: "AIzaSyDZHA0ne_E4x9CzK_E29j5_tOYAjTtrnrM",
  authDomain: "drop-iibs.firebaseapp.com",
  projectId: "drop-iibs",
  storageBucket: "drop-iibs.firebasestorage.app",
  messagingSenderId: "113120592091",
  appId: "1:113120592091:web:2586508f5323aeeefe0cfe",
  measurementId: "G-S6JHM7K801"
};
```

4. Cliquez sur **"Continuer vers la console"**

---

## 2. Configuration de l'authentification

### 2.1 Activer les méthodes de connexion

1. Dans le menu latéral, allez dans **"Authentication"**
2. Cliquez sur **"Commencer"**
3. Dans l'onglet **"Sign-in method"**, activez:
   - ✅ **Email/Mot de passe** (cliquez sur "Activer" puis "Enregistrer")
   - (Optionnel) Google, Facebook, etc.

### 2.2 Configuration des domaines autorisés

1. Dans l'onglet **"Settings"** → **"Authorized domains"**
2. Ajoutez vos domaines:
   - `localhost` (déjà présent par défaut)
   - Votre domaine de production (ex: `bazin-ecommerce.com`)

---

## 3. Configuration de Firestore

### 3.1 Créer la base de données

1. Dans le menu latéral, allez dans **"Firestore Database"**
2. Cliquez sur **"Créer une base de données"**
3. Choisissez l'emplacement:
   - **Mode**: Commencez en **mode test** (nous sécuriserons après)
   - **Localisation**: Choisissez la région la plus proche (ex: `europe-west3` pour la France/Afrique de l'Ouest)
4. Cliquez sur **"Activer"**

### 3.2 Structure des collections

Firestore créera automatiquement ces collections lors de l'initialisation:

```
Firestore Database
├── products/
│   └── {productId}
│       ├── name: string
│       ├── type: string
│       ├── brand: string
│       ├── description: string
│       ├── price: number
│       ├── discountPrice?: number
│       ├── images: string[]
│       ├── sizes: string[]
│       ├── colors: string[]
│       ├── stock: number
│       ├── rating: number
│       ├── createdAt: timestamp
│       └── updatedAt: timestamp
│
├── users/
│   └── {userId}
│       ├── email: string
│       ├── firstName: string
│       ├── lastName: string
│       ├── phone: string
│       ├── role: 'admin' | 'customer'
│       ├── isActive: boolean
│       ├── createdAt: timestamp
│       └── lastLogin: timestamp
│
└── orders/
    └── {orderId}
        ├── userId: string
        ├── items: array
        ├── total: number
        ├── status: string
        ├── shippingAddress: object
        ├── billingAddress: object
        ├── paymentMethod: string
        ├── createdAt: timestamp
        └── updatedAt: timestamp
```

---

## 4. Configuration de Storage

### 4.1 Créer le bucket Storage

1. Dans le menu latéral, allez dans **"Storage"**
2. Cliquez sur **"Commencer"**
3. Acceptez les règles par défaut (nous les modifierons après)
4. Choisissez la même localisation que Firestore
5. Cliquez sur **"Terminé"**

### 4.2 Structure des dossiers

```
Storage
├── products/
│   └── {productId}/
│       ├── main.jpg
│       ├── gallery_1.jpg
│       └── gallery_2.jpg
│
└── users/
    └── {userId}/
        └── avatar.jpg
```

---

## 5. Configuration de l'application

### 5.1 Mettre à jour les fichiers d'environnement

Copiez votre configuration Firebase depuis la console et mettez à jour les fichiers:

#### `src/environments/environment.ts` (Développement)

```typescript
export const environment = {
  production: false,
  firebase: {
      apiKey: "AIzaSyDZHA0ne_E4x9CzK_E29j5_tOYAjTtrnrM",
  authDomain: "drop-iibs.firebaseapp.com",
  projectId: "drop-iibs",
  storageBucket: "drop-iibs.firebasestorage.app",
  messagingSenderId: "113120592091",
  appId: "1:113120592091:web:2586508f5323aeeefe0cfe",
  measurementId: "G-S6JHM7K801"
  }
};
```

#### `src/environments/environment.prod.ts` (Production)

```typescript
export const environment = {
  production: true,
  firebase: {
     apiKey: "AIzaSyDZHA0ne_E4x9CzK_E29j5_tOYAjTtrnrM",
  authDomain: "drop-iibs.firebaseapp.com",
  projectId: "drop-iibs",
  storageBucket: "drop-iibs.firebasestorage.app",
  messagingSenderId: "113120592091",
  appId: "1:113120592091:web:2586508f5323aeeefe0cfe",
  measurementId: "G-S6JHM7K801"
  }
};
```

### 5.2 ⚠️ Sécurité des clés

**Ne jamais commiter vos clés Firebase dans Git**

Ajoutez à `.gitignore`:

```gitignore
# Environment files
src/environments/environment.ts
src/environments/environment.prod.ts
```

Créez un fichier `.env.example` pour documenter la structure:

```bash
FIREBASE_API_KEY=your_api_key_here
FIREBASE_AUTH_DOMAIN=your_auth_domain_here
FIREBASE_PROJECT_ID=your_project_id_here
FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
FIREBASE_APP_ID=your_app_id_here
```

---

## 6. Initialisation des données

### 6.1 Installer les dépendances

```bash
npm install --save-dev ts-node
```

### 6.2 Exécuter le script d'initialisation

```bash
npm run init-firebase
```

Ce script va:
- ✅ Créer un utilisateur administrateur (admin@bazin.com / admin123)
- ✅ Ajouter 6 produits de démonstration
- ✅ Créer 2 utilisateurs clients de test

### 6.3 Vérifier les données

1. Retournez dans la Console Firebase → Firestore Database
2. Vous devriez voir les collections `products` et `users` avec les données

---

## 7. Règles de sécurité

### 7.1 Règles Firestore (Production)

Allez dans **Firestore Database** → **Règles** et remplacez par:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Fonction pour vérifier si l'utilisateur est admin
    function isAdmin() {
      return request.auth != null && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Fonction pour vérifier si c'est le propriétaire
    function isOwner(userId) {
      return request.auth != null && request.auth.uid == userId;
    }
    
    // Collection products
    match /products/{productId} {
      // Tout le monde peut lire les produits
      allow read: if true;
      // Seuls les admins peuvent écrire
      allow write: if isAdmin();
    }
    
    // Collection users
    match /users/{userId} {
      // Les utilisateurs peuvent lire leur propre profil
      // Les admins peuvent tout lire
      allow read: if isOwner(userId) || isAdmin();
      // Les utilisateurs peuvent mettre à jour leur propre profil
      // Les admins peuvent tout modifier
      allow update: if isOwner(userId) || isAdmin();
      // Seuls les admins peuvent créer/supprimer
      allow create, delete: if isAdmin();
    }
    
    // Collection orders
    match /orders/{orderId} {
      // Les utilisateurs peuvent voir leurs propres commandes
      // Les admins peuvent tout voir
      allow read: if request.auth != null && 
                     (resource.data.userId == request.auth.uid || isAdmin());
      // Les utilisateurs peuvent créer leurs propres commandes
      allow create: if request.auth != null && 
                       request.resource.data.userId == request.auth.uid;
      // Seuls les admins peuvent mettre à jour/supprimer
      allow update, delete: if isAdmin();
    }
  }
}
```

Cliquez sur **"Publier"**

### 7.2 Règles Storage (Production)

Allez dans **Storage** → **Règles** et remplacez par:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Fonction pour vérifier si l'utilisateur est admin
    function isAdmin() {
      return request.auth != null && 
             firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Dossier products
    match /products/{productId}/{fileName} {
      // Tout le monde peut lire
      allow read: if true;
      // Seuls les admins peuvent écrire
      allow write: if isAdmin();
    }
    
    // Dossier users
    match /users/{userId}/{fileName} {
      // L'utilisateur peut voir sa propre image
      allow read: if request.auth != null && 
                     (request.auth.uid == userId || isAdmin());
      // L'utilisateur peut uploader sa propre image
      allow write: if request.auth != null && 
                      (request.auth.uid == userId || isAdmin());
    }
  }
}
```

Cliquez sur **"Publier"**

---

## 🚀 Lancer l'application

### Développement

```bash
# Installer les dépendances
npm install

# Initialiser Firebase (une seule fois)
npm run init-firebase

# Lancer le serveur de développement
ng serve
```

Accédez à:
- **Site public**: http://localhost:4200
- **Panel admin**: http://localhost:4200/admin

### Connexion admin

```
Email: admin@bazin.com
Mot de passe: admin123
```

---

## 🔍 Dépannage

### Erreur: "Firebase: Error (auth/invalid-api-key)"

➡️ Vérifiez que votre `apiKey` dans `environment.ts` est correcte

### Erreur: "Missing or insufficient permissions"

➡️ Vérifiez vos règles Firestore et Storage

### Les produits ne s'affichent pas

1. Vérifiez que le script d'initialisation s'est bien exécuté
2. Vérifiez dans la Console Firebase → Firestore que les produits existent
3. Vérifiez les règles Firestore (allow read: if true pour products)

### Erreur CORS lors de l'upload d'images

1. Configurez CORS pour votre bucket Storage:

Créez un fichier `cors.json`:

```json
[
  {
    "origin": ["http://localhost:4200", "https://votre-domaine.com"],
    "method": ["GET", "POST", "PUT", "DELETE"],
    "maxAgeSeconds": 3600
  }
]
```

2. Appliquez la configuration (nécessite Firebase CLI):

```bash
firebase deploy --only storage
```

---

## 📚 Ressources supplémentaires

- [Documentation Firebase](https://firebase.google.com/docs)
- [Console Firebase](https://console.firebase.google.com)
- [Règles de sécurité Firestore](https://firebase.google.com/docs/firestore/security/get-started)
- [Guides AngularFire](https://github.com/angular/angularfire)

---

## ✅ Checklist de configuration

- [ ] Projet Firebase créé
- [ ] Application Web enregistrée
- [ ] Authentication activée (Email/Password)
- [ ] Firestore Database créée
- [ ] Storage créé
- [ ] `environment.ts` configuré
- [ ] `environment.prod.ts` configuré
- [ ] `.gitignore` mis à jour
- [ ] Script d'initialisation exécuté (`npm run init-firebase`)
- [ ] Règles Firestore publiées
- [ ] Règles Storage publiées
- [ ] Application testée avec `ng serve`
- [ ] Connexion admin testée
- [ ] CRUD produits testé dans le panel admin

---

**Configuration terminée! Votre application Bazin E-commerce est prête à être déployée.** 🎉
