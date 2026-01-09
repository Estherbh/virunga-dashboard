# 🎯 MODE DÉMO - Accès Rapide au Dashboard

## 🚀 Méthode 1 : Page Démo Automatique (RECOMMANDÉ)

1. **Déployez sur Vercel** (ou lancez en local)

2. **Accédez à la page démo** :
   ```
   https://votre-app.vercel.app/demo
   ```
   Ou en local :
   ```
   http://localhost:3000/demo
   ```

3. **Vous serez automatiquement connecté** en tant que :
   - 👤 **Nom** : Bienvenu Bwende
   - 🔑 **Rôle** : Owner (accès complet)

4. **Profitez du dashboard !** Toutes les fonctionnalités sont accessibles :
   - ✅ KPI Cards animés avec sparklines
   - ✅ Export Excel/CSV/PDF avec notifications
   - ✅ Mode présentation (Ctrl+P)
   - ✅ Raccourcis clavier (? pour l'aide)
   - ✅ Ora AI
   - ✅ Et plus encore !

---

## 🔧 Méthode 2 : Configuration Manuelle (Console du navigateur)

Si vous voulez accéder directement au dashboard sans passer par /demo :

1. **Ouvrez votre app Vercel** (ou localhost:3000)

2. **Ouvrez la console du navigateur** :
   - Windows/Linux : `F12` ou `Ctrl+Shift+J`
   - Mac : `Cmd+Option+J`

3. **Collez ce code** dans la console et appuyez sur Entrée :

```javascript
// Configuration utilisateur Owner
localStorage.setItem('virunga_user', JSON.stringify({
  email: 'bienvenu@virunga.org',
  nom: 'Bwende',
  prenom: 'Bienvenu',
  role: 'owner'
}));
localStorage.setItem('userName', 'Bienvenu Bwende');
localStorage.setItem('userRole', 'owner');

// Redirection vers le dashboard
window.location.href = '/dashboard';
```

4. **Le dashboard s'ouvrira automatiquement** avec tous les accès !

---

## 👥 Différents Rôles de Test

### Owner (Accès Total)
```javascript
localStorage.setItem('userName', 'Bienvenu Bwende');
localStorage.setItem('userRole', 'owner');
window.location.href = '/dashboard';
```

### Admin (Accès Étendu)
```javascript
localStorage.setItem('userName', 'Admin Test');
localStorage.setItem('userRole', 'admin');
window.location.href = '/dashboard';
```

### Viewer (Accès Limité - ne voit pas Ora AI)
```javascript
localStorage.setItem('userName', 'Viewer Test');
localStorage.setItem('userRole', 'viewer');
window.location.href = '/dashboard';
```

---

## 🔒 Pour Créer un Vrai Compte (Production)

Une fois le backend déployé sur Google Cloud Run :

### 1. Se connecter au backend
```bash
gcloud run services proxy virunga-backend --region europe-west1
```

### 2. Créer un compte Owner
```bash
cd backend
python scripts/create_owner.py
```

### 3. Suivre les instructions interactives :
```
📧 Email: votre-email@virunga.org
👤 Prénom: Bienvenu
👤 Nom: Bwende
🔑 Mot de passe: [votre mot de passe sécurisé]
```

---

## ✅ Vérification des Fonctionnalités

Une fois connecté au dashboard, testez :

1. **Animations KPI** :
   - Les chiffres s'animent de 0 à leur valeur finale
   - Sparklines visibles sur chaque carte
   - Tendances ↗️↘️ colorées

2. **Export de données** :
   - Cliquez sur "Exporter" dans l'onglet Activités
   - Essayez Excel, CSV, PDF
   - Vérifiez les notifications toast vertes

3. **Mode Présentation** :
   - Appuyez sur `Ctrl+P`
   - Le dashboard passe en plein écran
   - Contrôles de navigation en bas

4. **Raccourcis Clavier** :
   - Appuyez sur `?` pour voir tous les raccourcis
   - Essayez `G puis D` pour aller au Dashboard
   - Essayez `G puis A` pour aller aux Activités

5. **Ora AI** (uniquement Owner/Admin) :
   - Allez dans l'onglet Ora
   - Message personnalisé "Bonjour Bienvenu !"
   - (En mode Viewer, vous verrez un message de restriction)

---

## 🎨 URLs de Test

### Développement Local
- Dashboard : `http://localhost:3000/dashboard`
- Mode Démo : `http://localhost:3000/demo`
- Login : `http://localhost:3000/login`

### Production Vercel
- Dashboard : `https://votre-app.vercel.app/dashboard`
- Mode Démo : `https://votre-app.vercel.app/demo`
- Login : `https://votre-app.vercel.app/login`

---

## ⚡ Quick Start (30 secondes)

```bash
# 1. Ouvrir l'app
https://votre-app.vercel.app/demo

# 2. Attendre 1 seconde
# → Vous êtes connecté automatiquement !

# 3. Tester les fonctionnalités
# → Appuyez sur "?" pour voir les raccourcis
# → Essayez Ctrl+P pour le mode présentation
# → Exportez des données depuis l'onglet Activités
```

---

## 🆘 Problèmes Courants

### "Cannot read localStorage"
- **Cause** : L'app n'est pas encore chargée
- **Solution** : Attendez que la page soit complètement chargée

### "Redirected to login"
- **Cause** : Le localStorage a été vidé
- **Solution** : Retournez sur `/demo` ou reconfigurez manuellement

### Les données ne se chargent pas
- **Cause** : Backend non connecté ou CORS
- **Solution** : Les données de démo ne dépendent pas du backend
- L'interface reste fonctionnelle même sans backend

---

## 🚀 Prêt !

Vous pouvez maintenant tester le dashboard en **30 secondes** avec toutes ses fonctionnalités ! 🎉
