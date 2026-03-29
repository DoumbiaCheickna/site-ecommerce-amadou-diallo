# 🚨 GUIDE RAPIDE - Déblocage Firebase

## ❌ Problème actuel
Vous créez des comptes mais ils n'apparaissent pas dans Firebase Firestore.

## ✅ Solution en 3 étapes

### Étape 1: Vérifier Authentication Firebase ⚠️

1. **Ouvrez Firebase Console**: https://console.firebase.google.com/
2. Sélectionnez votre projet **drop-iibs**
3. Menu **Authentication** (côté gauche)
4. Onglet **Sign-in method**
5. **ACTIVEZ "Email/Password"**
   - Cliquez sur Email/Password
   - Activez le premier interrupteur (Email/Password)
   - Cliquez "Enregistrer"

### Étape 2: Configurer Firestore Database 🔥

#### 2.1 Créer la base de données

1. Menu **Firestore Database** (côté gauche)
2. Cliquez sur **"Créer une base de données"**
3. Sélectionnez **"Démarrer en mode test"** (pour commencer)
4. Choisissez un emplacement (ex: europe-west1 ou us-central1)
5. Cliquez **"Activer"**

#### 2.2 Configurer les règles de sécurité

1. Dans Firestore Database, allez à l'onglet **"Règles"**
2. **REMPLACEZ toutes les règles par ceci:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // ========================================
    // RÈGLES POUR MODE DÉVELOPPEMENT/TEST
    // 🔴 À REMPLACER EN PRODUCTION !
    // ========================================
    
    // Accès total pour le développement
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

3. Cliquez sur **"Publier"**

⚠️ **IMPORTANT**: Ces règles sont ouvertes pour le développement. En production, utilisez les règles sécurisées ci-dessous.

### Étape 3: Vérifier et tester 🧪

1. **Rafraîchissez votre application** (F5)
2. **Créez un compte admin** sur `/admin/register`
   - Email: `test@bazin.com`
   - Mot de passe: `test123456`
   - Code secret: `BAZIN_ADMIN_2024`
3. **Vérifiez dans Firebase Console:**
   - Allez dans **Authentication** → vous devriez voir l'utilisateur
   - Allez dans **Firestore Database** → vous devriez voir la collection `users`

---

## 🔒 Règles de sécurité PRODUCTION (à utiliser plus tard)

Une fois que tout fonctionne, remplacez par ces règles sécurisées:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Fonction helper pour vérifier l'authentification
    function isSignedIn() {
      return request.auth != null;
    }
    
    // Fonction pour vérifier si l'utilisateur est admin
    function isAdmin() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'moderator'];
    }
    
    // Fonction pour vérifier si c'est le propriétaire
    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }
    
    // ========================================
    // COLLECTION: users
    // ========================================
    match /users/{userId} {
      // Lecture: seulement son propre profil ou si admin
      allow read: if isOwner(userId) || isAdmin();
      
      // Création: lors de l'inscription uniquement
      allow create: if isSignedIn() && isOwner(userId);
      
      // Modification: seulement son profil OU admin peut tout modifier
      allow update: if isOwner(userId) || isAdmin();
      
      // Suppression: seulement admin
      allow delete: if isAdmin();
    }
    
    // ========================================
    // COLLECTION: products
    // ========================================
    match /products/{productId} {
      // Lecture: tout le monde
      allow read: if true;
      
      // Écriture: seulement admin
      allow create, update, delete: if isAdmin();
    }
    
    // ========================================
    // COLLECTION: orders
    // ========================================
    match /orders/{orderId} {
      // Lecture: propriétaire de la commande ou admin
      allow read: if isSignedIn() && 
                     (resource.data.userId == request.auth.uid || isAdmin());
      
      // Création: utilisateur connecté uniquement
      allow create: if isSignedIn() && 
                       request.resource.data.userId == request.auth.uid;
      
      // Modification: seulement admin (pour changer le statut)
      allow update: if isAdmin();
      
      // Suppression: seulement admin
      allow delete: if isAdmin();
    }
    
    // ========================================
    // COLLECTION: cart (optionnelle)
    // ========================================
    match /carts/{userId} {
      allow read, write: if isOwner(userId);
    }
    
    // Bloquer tout le reste
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## 📱 Storage Rules (pour les images)

Allez dans **Storage** → **Rules** et utilisez:

### Développement (ouvert):
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

### Production (sécurisé):
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Images de produits
    match /products/{productId}/{allImages=**} {
      allow read: if true;
      allow write: if request.auth != null && 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role in ['admin', 'moderator'];
    }
    
    // Avatars utilisateurs
    match /avatars/{userId}/{allImages=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Bloquer tout le reste
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

---

## 🐛 Résolution des problèmes courants

### Erreur: "Missing or insufficient permissions"
➡️ Vos règles Firestore sont trop strictes. Utilisez les règles de développement ci-dessus.

### Erreur: "PERMISSION_DENIED"
➡️ Authentication n'est pas activée OU l'utilisateur n'est pas connecté.

### Les données n'apparaissent pas
➡️ Ouvrez F12 dans le navigateur → Console → Regardez les erreurs rouges.

### "Firebase not configured"
➡️ Vérifiez que `environment.ts` contient bien vos clés Firebase.

---

## ✅ Checklist finale

- [ ] Authentication activée (Email/Password)
- [ ] Firestore Database créée
- [ ] Règles Firestore publiées (mode test pour commencer)
- [ ] Application rafraîchie (F5)
- [ ] Test d'inscription réussi
- [ ] Utilisateur visible dans Authentication
- [ ] Collection `users` visible dans Firestore

---

**Suivez ces étapes dans l'ordre et votre application fonctionnera !** 🚀
