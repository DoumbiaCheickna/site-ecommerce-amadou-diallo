/**
 * Script d'initialisation de Firebase Firestore
 * 
 * Ce script permet de peupler la base de données Firestore avec des données de démonstration.
 * 
 * UTILISATION:
 * -----------
 * 1. Assurez-vous d'avoir configuré vos identifiants Firebase dans src/environments/environment.ts
 * 2. Exécutez: npm run init-firebase (ou ts-node src/scripts/init-firebase.ts)
 * 
 * ATTENTION: Ce script va créer des données de test. Utilisez-le uniquement en développement.
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { environment } from '../environments/environment';

// Initialiser Firebase
const app = initializeApp(environment.firebase);
const db = getFirestore(app);
const auth = getAuth(app);

// Données de démonstration pour les produits
const demoProducts = [
  {
    name: 'Bazin Riche Premium Or',
    type: 'Riche',
    brand: 'Getzner',
    description: 'Bazin riche de qualité supérieure avec motifs dorés. Tissu 100% coton avec finitions luxueuses. Parfait pour les grandes occasions et cérémonies traditionnelles.',
    price: 45000,
    discountPrice: 38000,
    images: [
      'https://images.unsplash.com/photo-1496664444929-8c75efb9546f?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&h=800&fit=crop'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Or', 'Blanc', 'Bleu royal'],
    stock: 15,
    rating: 4.8
  },
  {
    name: 'Bazin Damas Élégant',
    type: 'Damas',
    brand: 'Super Wax',
    description: 'Bazin damas avec motifs traditionnels tissés. Qualité premium pour un style authentique et raffiné.',
    price: 35000,
    images: [
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&h=800&fit=crop'
    ],
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Bordeaux', 'Vert émeraude', 'Noir'],
    stock: 20,
    rating: 4.5
  },
  {
    name: 'Bazin Brodé Luxe',
    type: 'Brodé',
    brand: 'Woodin',
    description: 'Bazin brodé à la main avec perles et paillettes. Chef-d\'œuvre artisanal pour occasions exceptionnelles.',
    price: 65000,
    discountPrice: 55000,
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&h=800&fit=crop'
    ],
    sizes: ['S', 'M', 'L'],
    colors: ['Rose poudré', 'Violet', 'Bleu ciel'],
    stock: 8,
    rating: 5.0
  },
  {
    name: 'Bazin Uni Classique',
    type: 'Riche',
    brand: 'Vlisco',
    description: 'Bazin uni de haute qualité. Élégance sobre et intemporelle.',
    price: 28000,
    images: [
      'https://images.unsplash.com/photo-1558769132-cb1aea3c2db5?w=800&h=800&fit=crop'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Blanc cassé', 'Beige', 'Gris perle', 'Bleu marine'],
    stock: 30,
    rating: 4.3
  },
  {
    name: 'Bazin Unisexe Moderne',
    type: 'Unisexe',
    brand: 'Getzner',
    description: 'Bazin unisexe au design contemporain. Convient à tous les styles.',
    price: 32000,
    discountPrice: 28000,
    images: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&h=800&fit=crop'
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Kaki', 'Terracotta', 'Indigo'],
    stock: 25,
    rating: 4.6
  },
  {
    name: 'Bazin Riche Prestige',
    type: 'Riche',
    brand: 'Super Wax',
    description: 'Bazin riche prestige avec finitions haut de gamme. Brillance subtile et texture exceptionnelle.',
    price: 52000,
    images: [
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=800&fit=crop'
    ],
    sizes: ['M', 'L', 'XL'],
    colors: ['Argent', 'Champagne', 'Cuivre'],
    stock: 12,
    rating: 4.9
  }
];

// Fonction pour créer un utilisateur admin
async function createAdminUser() {
  try {
    console.log('Création de l\'utilisateur administrateur...');
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      'admin@bazin.com',
      'admin123'
    );

    // Créer le profil utilisateur dans Firestore
    await addDoc(collection(db, 'users'), {
      email: 'admin@bazin.com',
      firstName: 'Admin',
      lastName: 'Bazin',
      phone: '+221 77 000 00 00',
      role: 'admin',
      isActive: true,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp()
    });

    console.log('✓ Utilisateur admin créé avec succès');
    console.log('  Email: admin@bazin.com');
    console.log('  Mot de passe: admin123');
    return userCredential.user.uid;
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
      console.log('ℹ Utilisateur admin existe déjà');
    } else {
      console.error('✗ Erreur lors de la création de l\'admin:', error.message);
    }
    return null;
  }
}

// Fonction pour ajouter les produits
async function addProducts() {
  try {
    console.log('\nAjout des produits...');
    const productsCollection = collection(db, 'products');

    for (const product of demoProducts) {
      await addDoc(productsCollection, {
        ...product,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log(`✓ Produit ajouté: ${product.name}`);
    }

    console.log(`\n✓ ${demoProducts.length} produits ajoutés avec succès`);
  } catch (error: any) {
    console.error('✗ Erreur lors de l\'ajout des produits:', error.message);
  }
}

// Fonction pour créer des utilisateurs clients de test
async function createTestUsers() {
  const testUsers = [
    {
      email: 'amadou@test.com',
      password: 'test123',
      firstName: 'Amadou',
      lastName: 'Diallo',
      phone: '+221 77 123 45 67'
    },
    {
      email: 'fatou@test.com',
      password: 'test123',
      firstName: 'Fatou',
      lastName: 'Samba',
      phone: '+221 76 234 56 78'
    }
  ];

  console.log('\nCréation des utilisateurs de test...');

  for (const user of testUsers) {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        user.email,
        user.password
      );

      await addDoc(collection(db, 'users'), {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: 'customer',
        isActive: true,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      });

      console.log(`✓ Utilisateur créé: ${user.email}`);
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        console.log(`ℹ Utilisateur ${user.email} existe déjà`);
      } else {
        console.error(`✗ Erreur pour ${user.email}:`, error.message);
      }
    }
  }
}

// Fonction principale
async function initializeFirebase() {
  console.log('═══════════════════════════════════════════');
  console.log('  INITIALISATION DE FIREBASE FIRESTORE');
  console.log('═══════════════════════════════════════════\n');

  try {
    // 1. Créer l'utilisateur admin
    await createAdminUser();

    // 2. Ajouter les produits
    await addProducts();

    // 3. Créer des utilisateurs de test
    await createTestUsers();

    console.log('\n═══════════════════════════════════════════');
    console.log('  ✓ INITIALISATION TERMINÉE AVEC SUCCÈS');
    console.log('═══════════════════════════════════════════\n');
    
    console.log('Prochaines étapes:');
    console.log('1. Lancez votre application: ng serve');
    console.log('2. Connectez-vous avec: admin@bazin.com / admin123');
    console.log('3. Accédez au panel admin: http://localhost:4200/admin');
    
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Erreur lors de l\'initialisation:', error);
    process.exit(1);
  }
}

// Exécuter le script
initializeFirebase();
