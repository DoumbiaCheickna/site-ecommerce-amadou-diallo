# 🛍️ Bazin E-Commerce - Application Professionnelle

**Application e-commerce moderne pour la vente de Bazin avec panel d'administration complet et backend Firebase.**

[![Angular](https://img.shields.io/badge/Angular-21-red.svg)](https://angular.io/)
[![Firebase](https://img.shields.io/badge/Firebase-Latest-orange.svg)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-blue.svg)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)

---

## ✨ Fonctionnalités

### 🎨 Interface Publique
- ✅ **Catalogue de produits** avec recherche et filtres avancés
- ✅ **Fiches produits détaillées** (images, tailles, couleurs, avis)
- ✅ **Panier d'achat** avec gestion des quantités
- ✅ **Processus de commande** complet
- ✅ **Paiements mobiles** (Wave, Orange Money, Carte bancaire)
- ✅ **Espace client** (commandes, profil)
- ✅ **Design responsive** avec Tailwind CSS

### 🔐 Panel d'Administration
- ✅ **Dashboard** avec statistiques en temps réel
- ✅ **Gestion des produits** (CRUD complet, upload d'images)
- ✅ **Gestion des commandes** (suivi, mise à jour statut)
- ✅ **Gestion des utilisateurs** (activation, désactivation, rôles)
- ✅ **Authentification sécurisée** avec Firebase Auth
- ✅ **Interface moderne** et intuitive

### 🔥 Backend Firebase
- ✅ **Firebase Authentication** (gestion des utilisateurs)
- ✅ **Cloud Firestore** (base de données NoSQL)
- ✅ **Firebase Storage** (stockage d'images)
- ✅ **Règles de sécurité** configurées
- ✅ **Observables RxJS** pour réactivité
- ✅ **SSR (Server-Side Rendering)** compatible

### 🛠️ Architecture Technique
- ✅ **Angular 21** avec architecture standalone
- ✅ **Lazy Loading** des routes
- ✅ **Guards** pour la protection des routes
- ✅ **Services** modulaires et réutilisables
- ✅ **Models TypeScript** typés
- ✅ **Gestion d'état** avec RxJS
- ✅ **Formulaires réactifs** Angular

---

## 🚀 Démarrage Rapide

### 1️⃣ Prérequis

- **Node.js** v18+ ([Télécharger](https://nodejs.org/))
- **npm** (inclus avec Node.js)
- Un compte **Firebase** ([Créer un compte](https://firebase.google.com/))

### 2️⃣ Installation

```bash
# Cloner le projet
git clone <url-du-repo>
cd bazin-ecommerce

# Installer les dépendances
npm install --legacy-peer-deps
```

### 3️⃣ Configuration Firebase

**📖 Guide détaillé**: Consultez [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) pour la configuration complète.

**Résumé rapide**:

1. Créez un projet Firebase sur [console.firebase.google.com](https://console.firebase.google.com)
2. Activez **Authentication** (Email/Password)
3. Créez une base de données **Firestore**
4. Activez **Storage**
5. Copiez votre configuration Firebase
6. Mettez à jour `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "VOTRE_API_KEY",
    authDomain: "VOTRE_PROJECT_ID.firebaseapp.com",
    projectId: "VOTRE_PROJECT_ID",
    storageBucket: "VOTRE_PROJECT_ID.appspot.com",
    messagingSenderId: "VOTRE_MESSAGING_SENDER_ID",
    appId: "VOTRE_APP_ID"
  }
};
```

### 4️⃣ Initialisation des données

```bash
# Peupler Firestore avec les données de démonstration
npm run init-firebase
```

Ce script va créer:
- ✅ Un compte admin (admin@bazin.com / admin123)
- ✅ 6 produits de démonstration
- ✅ 2 utilisateurs clients de test

### 5️⃣ Lancer l'application

```bash
# Mode développement
ng serve
# ou
npm start
```

Accédez à:
- **Site public**: [http://localhost:4200](http://localhost:4200)
- **Panel admin**: [http://localhost:4200/admin](http://localhost:4200/admin)

**Connexion admin**:
```
Email: admin@bazin.com
Mot de passe: admin123
```

### 6️⃣ Build de production

```bash
ng build --configuration production
```

Les fichiers sont générés dans `dist/bazin-ecommerce/browser/`.

---

## 📁 Structure du Projet

```
bazin-ecommerce/
├── src/
│   ├── app/
│   │   ├── core/                      # Couche métier
│   │   │   ├── models/
│   │   │   │   ├── product.model.ts   # Produits
│   │   │   │   ├── cart.model.ts      # Panier
│   │   │   │   ├── order.model.ts     # Commandes
│   │   │   │   ├── user.model.ts      # Utilisateurs
│   │   │   │   ├── admin.model.ts     # Stats admin
│   │   │   │   └── firestore.model.ts # Utils Firestore
│   │   │   ├── services/
│   │   │   │   ├── auth.service.ts    # 🔥 Firebase Auth
│   │   │   │   ├── product.service.ts # 🔥 Firestore Products
│   │   │   │   ├── cart.service.ts    # Gestion panier
│   │   │   │   ├── payment.service.ts # Paiements
│   │   │   │   ├── admin.service.ts   # 🔥 Admin Firestore
│   │   │   │   └── storage.service.ts # 🔥 Firebase Storage
│   │   │   └── guards/
│   │   │       └── admin.guard.ts     # Protection routes admin
│   │   │
│   │   ├── features/                  # Composants métier
│   │   │   ├── home/                  # Page d'accueil
│   │   │   ├── products/              # Catalogue
│   │   │   ├── product-detail/        # Détail produit
│   │   │   ├── cart/                  # Panier
│   │   │   ├── checkout/              # Commande
│   │   │   ├── user/                  # Profil utilisateur
│   │   │   ├── orders/                # Historique commandes
│   │   │   └── admin/                 # 🔐 Panel admin
│   │   │       ├── admin-login/       # Connexion admin
│   │   │       ├── admin-layout/      # Layout admin
│   │   │       ├── admin-dashboard/   # Tableau de bord
│   │   │       ├── admin-products/    # Gestion produits
│   │   │       ├── admin-orders/      # Gestion commandes
│   │   │       └── admin-users/       # Gestion utilisateurs
│   │   │
│   │   ├── app.config.ts              # 🔥 Config Firebase
│   │   ├── app.routes.ts              # Routes
│   │   └── app.ts/app.html            # Composant racine
│   │
│   ├── environments/
│   │   ├── environment.ts             # 🔥 Config Firebase Dev
│   │   └── environment.prod.ts        # 🔥 Config Firebase Prod
│   │
│   └── scripts/
│       └── init-firebase.ts           # 🔥 Script init données
│
├── FIREBASE_SETUP.md                  # 📖 Guide Firebase
├── IMPLEMENTATION.md                  # Notes implémentation
└── README.md                          # Ce fichier
```

---

## 🎨 Technologies Utilisées

### Frontend
- **Angular 21** - Framework principal avec architecture standalone
- **TypeScript 5.9** - Langage de programmation typé
- **Tailwind CSS v3** - Framework CSS utility-first
- **Angular Signals** - Gestion d'état réactive
- **RxJS** - Programmation réactive et observables
- **SSR** - Server-Side Rendering pour SEO optimisé

### Backend & Services
- **🔥 Firebase Authentication** - Gestion des utilisateurs et authentification
- **🔥 Cloud Firestore** - Base de données NoSQL en temps réel
- **🔥 Firebase Storage** - Stockage et gestion d'images
- **AngularFire** - Bibliothèque officielle Angular pour Firebase

### Outils de développement
- **Angular CLI** - Outillage et génération de code
- **ts-node** - Exécution de scripts TypeScript
- **Prettier** - Formatage de code
- **ESLint** - Linting et qualité de code

---

## 🔐 Sécurité

### Règles Firestore
Les règles de sécurité Firestore sont configurées pour:
- ✅ Lecture publique des produits
- ✅ Authentification requise pour les commandes
- ✅ Accès admin pour la gestion
- ✅ Validation des données côté serveur

### Règles Storage
- ✅ Upload restreint aux administrateurs
- ✅ Lecture publique des images de produits
- ✅ Validation du type et taille des fichiers

**📖 Voir [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) pour les règles complètes**

---

## 💳 Intégration Paiement

Le projet est configuré pour accepter:
- **💰 Wave** - Mobile Money Sénégal
- **📱 Orange Money** - Mobile Money multi-pays
- **💳 Carte bancaire** - Visa/Mastercard via Stripe

**Note**: L'intégration des APIs de paiement nécessite des clés API que vous devez obtenir auprès des fournisseurs.

---

## 📱 Responsive Design

Le site est entièrement responsive avec Tailwind CSS:

| Breakpoint | Taille | Dispositif |
|------------|--------|------------|
| `sm` | 640px+ | Mobile large |
| `md` | 768px+ | Tablette portrait |
| `lg` | 1024px+ | Tablette paysage |
| `xl` | 1280px+ | Desktop |
| `2xl` | 1536px+ | Large desktop |

---

## 🌐 Déploiement

### Firebase Hosting (Recommandé)

```bash
# 1. Installer Firebase CLI
npm install -g firebase-tools

# 2. Login Firebase
firebase login

# 3. Initialiser le projet
firebase init hosting

# 4. Build de production
ng build --configuration production

# 5. Déployer
firebase deploy
```

### Autres plateformes

Les fichiers dans `dist/bazin-ecommerce/browser/` peuvent être déployés sur:

- **Vercel**: `vercel --prod`
- **Netlify**: Drag & drop du dossier `dist/`
- **AWS S3 + CloudFront**: Upload via AWS CLI
- **Azure Static Web Apps**: Déploiement via GitHub Actions

---

## 📊 Fonctionnalités du Panel Admin

### Dashboard
- 📈 Statistiques en temps réel (ventes, commandes, utilisateurs)
- 📊 Graphiques de croissance
- 🏆 Top produits par ventes
- 📅 Évolution des ventes mensuelles

### Gestion Produits
- ➕ Créer de nouveaux produits
- ✏️ Modifier les produits existants
- 🗑️ Supprimer des produits
- 🖼️ Upload d'images multiples
- 📦 Gestion du stock

### Gestion Commandes
- 📋 Liste complète des commandes
- 🔄 Mise à jour du statut (En attente → Traitée → Expédiée → Livrée)
- 👁️ Détails des commandes
- 🔍 Filtrage et recherche

### Gestion Utilisateurs
- 👥 Liste de tous les utilisateurs
- ✅ Activation/Désactivation de comptes
- 🛡️ Gestion des rôles (admin/customer)
- 📞 Informations de contact

---

## 🧪 Tests

### Tests unitaires
```bash
npm test
```

### Tests e2e (à venir)
```bash
npm run e2e
```

---

## 🐛 Dépannage

### Erreur: "Firebase: Error (auth/invalid-api-key)"
➡️ Vérifiez votre configuration dans `src/environments/environment.ts`

### Erreur: "Missing or insufficient permissions"
➡️ Vérifiez vos règles Firestore dans la Console Firebase

### Les produits ne s'affichent pas
1. Exécutez `npm run init-firebase` pour initialiser les données
2. Vérifiez dans la Console Firebase → Firestore que les produits existent
3. Vérifiez les règles Firestore (allow read: if true pour products)

### Problème de build
```bash
# Nettoyer le cache
rm -rf node_modules .angular dist
npm install --legacy-peer-deps
ng build
```

### Erreur SSR avec localStorage
➡️ Déjà corrigé avec `isPlatformBrowser()` - Si le problème persiste, vérifiez que tous les services utilisent cette vérification

---

## 📚 Documentation

- [Guide de configuration Firebase](./FIREBASE_SETUP.md) - Configuration complète
- [Notes d'implémentation](./IMPLEMENTATION.md) - Détails techniques
- [Documentation Angular](https://angular.io/docs)
- [Documentation Firebase](https://firebase.google.com/docs)
- [Documentation Tailwind CSS](https://tailwindcss.com/docs)

---

## 🤝 Contribution

Les contributions sont les bienvenues! Pour contribuer:

1. Fork le projet
2. Créez une branche (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Committez vos changements (`git commit -m 'Ajout nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrez une Pull Request

---

## 📄 Licence

MIT License - Libre d'utilisation pour vos projets commerciaux et personnels.

---

## 👨‍💻 Auteur

**Amadou Diallo**  
Développé pour la communauté e-commerce sénégalaise 🇸🇳

---

## 🎯 Roadmap

### ✅ Version 1.0 (Actuelle)
- ✅ Interface publique complète
- ✅ Panel d'administration
- ✅ Backend Firebase professionnel
- ✅ Authentification sécurisée
- ✅ CRUD complet

### 🚧 Version 1.1 (À venir)
- [ ] Système de reviews et notes
- [ ] Wishlist / Liste de souhaits
- [ ] Notifications email automatiques
- [ ] PWA (Progressive Web App)
- [ ] Mode hors ligne

### 🔮 Version 2.0 (Futur)
- [ ] Application mobile (Ionic/React Native)
- [ ] Chat en direct avec support
- [ ] Programme de fidélité
- [ ] Multi-langue (Français/Wolof/Anglais)
- [ ] Recommandations IA

---

**⭐ Si ce projet vous est utile, n'hésitez pas à lui donner une étoile!**
