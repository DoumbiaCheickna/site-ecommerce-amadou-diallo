// Script de test Firebase - À exécuter dans la console du navigateur (F12)

console.log('🔥 Test de connexion Firebase...');

// 1. Vérifier que Firebase est chargé
console.log('Firebase disponible?', typeof firebase !== 'undefined' || typeof window['firebase'] !== 'undefined');

// 2. Vérifier l'état de l'authentification
const checkAuth = async () => {
  try {
    const auth = firebase?.auth();
    if (!auth) {
      console.error('❌ Firebase Auth non initialisé');
      return;
    }
    
    const user = auth.currentUser;
    if (user) {
      console.log('✅ Utilisateur connecté:', {
        uid: user.uid,
        email: user.email,
        emailVerified: user.emailVerified
      });
      
      // 3. Essayer de lire Firestore
      const db = firebase?.firestore();
      if (!db) {
        console.error('❌ Firestore non initialisé');
        return;
      }
      
      // Test de lecture
      try {
        const userDoc = await db.collection('users').doc(user.uid).get();
        if (userDoc.exists) {
          console.log('✅ Profil trouvé dans Firestore:', userDoc.data());
        } else {
          console.warn('⚠️ Utilisateur authentifié mais profil Firestore inexistant');
        }
      } catch (error) {
        console.error('❌ Erreur lecture Firestore:', error);
      }
      
    } else {
      console.log('ℹ️ Aucun utilisateur connecté');
    }
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
};

// Lancer le test
checkAuth();

console.log(`
📋 INSTRUCTIONS:
1. Ouvrez F12 (DevTools)
2. Allez dans l'onglet "Console"
3. Copiez-collez ce script
4. Appuyez sur Entrée
5. Regardez les messages qui s'affichent
`);
