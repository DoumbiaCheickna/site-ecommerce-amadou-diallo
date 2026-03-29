# 🚀 Guide de Démarrage Rapide

**Mettez en route votre application Bazin E-commerce en 10 minutes!**

---

## ⚡ Démarrage Express (sans Firebase)

Si vous voulez juste voir l'interface sans configurer Firebase:

```bash
# 1. Installer les dépendances
npm install --legacy-peer-deps

# 2. Commenter les imports Firebase dans app.config.ts
# (Ouvrir src/app/app.config.ts et commenter les lignes provideFirebaseApp)

# 3. Lancer l'application
npm start
```

➡️ Ouvrez http://localhost:4200

**Note**: Les fonctionnalités backend ne fonctionneront pas, mais vous pourrez voir l'interface.

---

## 🔥 Démarrage Complet (avec Firebase)

### Étape 1: Installer les dépendances (2 min)

```bash
npm install --legacy-peer-deps
```

### Étape 2: Créer un projet Firebase (5 min)

1. Allez sur [console.firebase.google.com](https://console.firebase.google.com)
2. Cliquez sur **"Ajouter un projet"**
3. Nommez votre projet: `bazin-ecommerce-dev`
4. Cliquez sur l'icône **Web** (`</>`)
5. Enregistrez l'application: `Bazin E-commerce`
6. **Copiez la configuration Firebase qui s'affiche**

### Étape 3: Activer les services Firebase (3 min)

**Authentication:**
1. Menu **Authentication** → **Commencer**
2. Activez **Email/Password**
3. Cliquez sur **Enregistrer**

**Firestore Database:**
1. Menu **Firestore Database** → **Créer une base de données**
2. Choisissez **Mode test** (recommandé pour débuter)
3. Sélectionnez la région la plus proche
4. Cliquez sur **Activer**

**Storage:**
1. Menu **Storage** → **Commencer**
2. Acceptez les règles par défaut
3. Même région que Firestore
4. Cliquez sur **Terminé**

### Étape 4: Configurer l'application (2 min)

```bash
# 1. Copier le fichier d'exemple
cp src/environments/environment.example.ts src/environments/environment.ts

# 2. Ouvrir le fichier
code src/environments/environment.ts

# 3. Remplacer les valeurs par celles de votre projet Firebase
```

**Exemple de configuration:**
```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "AIzaSyC-xxxxxxxxxxxxxxxxxxxxxxxxxxx",
    authDomain: "bazin-ecommerce-dev.firebaseapp.com",
    projectId: "bazin-ecommerce-dev",
    storageBucket: "bazin-ecommerce-dev.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef123456"
  }
};
```

### Étape 5: Initialiser les données (1 min)

```bash
npm run init-firebase
```

**Ce script crée:**
- ✅ Admin: admin@bazin.com / admin123
- ✅ 6 produits de démonstration
- ✅ 2 utilisateurs clients

### Étape 6: Lancer l'application (1 min)

```bash
npm start
```

➡️ **Site public**: http://localhost:4200  
➡️ **Panel admin**: http://localhost:4200/admin

**Connexion admin:**
```
Email: admin@bazin.com
Mot de passe: admin123
```

---

## ✅ Vérifications

### ✔️ L'application fonctionne si:

1. **Page d'accueil**: Affiche les catégories de Bazin
2. **Page produits**: Affiche 6 produits
3. **Page admin** (après connexion):
   - Dashboard affiche les statistiques
   - Gestion produits affiche la liste
   - Possibilité de créer un nouveau produit

### ❌ Problèmes courants:

| Problème | Solution |
|----------|----------|
| `Firebase: Error (auth/invalid-api-key)` | Vérifiez votre `apiKey` dans environment.ts |
| Produits ne s'affichent pas | Réexécutez `npm run init-firebase` |
| `Missing or insufficient permissions` | Vérifiez que Firestore est en mode test |
| Erreur au démarrage | Utilisez `--legacy-peer-deps` |

---

## 📚 Documentation Complète

Pour aller plus loin:

- **Configuration détaillée**: Voir [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)
- **Documentation générale**: Voir [README.md](./README.md)
- **Notes techniques**: Voir [IMPLEMENTATION.md](./IMPLEMENTATION.md)

---

## 🎯 Prochaines Étapes

Une fois l'application lancée:

1. **Explorez le panel admin**
   - Créez un nouveau produit
   - Uploadez des images
   - Testez les filtres

2. **Testez le site public**
   - Parcourez les produits
   - Ajoutez au panier
   - Processus de commande

3. **Configurez la production**
   - Créez un projet Firebase de production
   - Configurez `environment.prod.ts`
   - Déployez sur Firebase Hosting

4. **Personnalisez**
   - Changez les couleurs dans Tailwind
   - Ajoutez vos propres produits
   - Modifiez les catégories

---

## 🆘 Besoin d'aide?

**Erreur durant l'installation?**
```bash
# Nettoyage complet
rm -rf node_modules package-lock.json .angular
npm install --legacy-peer-deps
```

**Problème Firebase?**
- Vérifiez que tous les services sont activés dans la Console
- Vérifiez que le mode test est activé pour Firestore
- Assurez-vous que la configuration est correcte dans environment.ts

**Autres problèmes?**
- Consultez la section Dépannage du [README.md](./README.md#-dépannage)
- Vérifiez les logs de la console du navigateur (F12)
- Vérifiez les logs de Firebase dans la Console Firebase

---

**🎉 Félicitations! Votre application e-commerce est prête!**
