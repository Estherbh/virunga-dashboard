# 📋 FONCTIONNALITÉS MANQUANTES - ANALYSE COMPLÈTE

**Date:** 2025-01-XX  
**Source:** Analyse du repository + fichiers documentation

---

## 🔴 PRIORITÉ HAUTE - FONCTIONNALITÉS CORE MANQUANTES

### 1. 📊 Graphiques Mensuels sur TOUS les Onglets
**Statut:** 🟡 Partiellement fait (Newsletter OK, reste les autres)

**Manquant:**
- [ ] Onglet Activités: Graphique "Activités par Mois"
- [ ] Onglet Visites: Graphique "Visiteurs par Mois"
- [ ] Onglet Presse: Graphique "Articles par Mois"
- [ ] Onglet Limites: Graphique "Bornes Posées par Mois"
- [ ] Onglet Terrains: Graphique "Acquisitions par Mois"
- [ ] Onglet Contenu Média: Graphique "Contenus par Mois"

**Référence:** Newsletter a déjà ce graphique (ligne 1278-1329 dashboard.tsx)

---

### 2. 💾 Boutons Téléchargement sur TOUS les Graphiques
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Bouton download PNG/PDF sur chaque graphique
- [ ] Utiliser `html2canvas` ou `chartjs-plugin-download`
- [ ] Icône download en haut à droite de chaque chart

**Package requis:** `npm install html2canvas`

---

### 3. 📎 Upload PDF/Images Newsletter
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Input file pour PDF et images dans `/newsletter/create`
- [ ] Backend API `/api/v1/newsletter/upload-attachment`
- [ ] Stockage fichiers (local ou cloud)
- [ ] Preview des attachments dans email

**Backend:** Route manquante dans `backend/app/api/v1/newsletter.py`

---

### 4. 📄 Page Génération Rapports (Owner/Admin Only)
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Page `/frontend/src/app/reports/page.tsx`
- [ ] Sélection période (Mensuel/Trimestriel/Annuel)
- [ ] Sélection modules (Activités, Visites, Presse, etc.)
- [ ] Sélection format (PDF/Word/CSV)
- [ ] Prévisualisation avant téléchargement
- [ ] Backend API `/api/v1/reports/generate`

**Backend:** Module complet manquant

---

### 5. 📊 Comparaison Périodes (2025 vs 2024)
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Toggle "Comparer avec année précédente" sur graphiques mensuels
- [ ] Overlay 2 courbes (année actuelle vs précédente)
- [ ] Affichage % d'évolution
- [ ] Sélecteurs année 1 vs année 2

---

### 6. 🔔 Notifications & Alertes Intelligentes
**Statut:** 🟡 Partiel (Toast existe, mais pas système complet)

**Manquant:**
- [ ] Composant `NotificationCenter.tsx` complet
- [ ] Badge avec nombre de notifications
- [ ] Panel coulissant pour voir détails
- [ ] Types: Baisse activités > 20%, Nouvel article, Objectifs
- [ ] Backend: table `notifications` dans base de données
- [ ] Marquer comme lu
- [ ] Notifications proactives automatiques

**Actuel:** Seulement toast notifications (success/error), pas de système d'alertes

---

## 🟡 PRIORITÉ MOYENNE - FONCTIONNALITÉS AVANCÉES

### 7. 📆 Rapports Programmés (Automatiques)
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Page `/reports/scheduled`
- [ ] Création rapport automatique:
  - Fréquence: Quotidien/Hebdo/Mensuel/Trimestriel
  - Jour et heure
  - Destinataires (emails)
  - Sections à inclure
- [ ] Rapports → Brouillons
- [ ] Owner valide avant envoi
- [ ] Backend: Celery + Redis pour scheduling

**Infrastructure:** Nécessite Celery + Redis

---

### 8. 🤖 Ora Proactive avec Suggestions (Owner Only)
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Analyse automatique des données chaque jour
- [ ] Génération insights proactifs:
  - "📊 Activités janvier +12% vs décembre"
  - "⚠️ Secteur Mikeno: baisse -20%"
  - "🎉 Record participants atteint!"
- [ ] Suggestions actionnables:
  - "Tu veux un rapport détaillé?"
  - "Je peux analyser pourquoi?"
  - "Je prépare une newsletter?"
- [ ] Affichage dans onglet Ora

**Backend:** Modification `ora-ai-assistant/api/services/gemini.py` nécessaire

---

### 9. 🔍 Recherche Globale
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Barre recherche dans header
- [ ] Recherche dans:
  - Activités terrain
  - BD Terrains
  - Visites & Stages
  - Presse
  - Newsletter (si Owner)
  - Création contenu
- [ ] Recherche instantanée (temps réel)
- [ ] Filtres par module/date/type
- [ ] Highlight mots-clés
- [ ] Suggestions intelligentes

**Référence:** ARCHITECTURE_V3_COMPLETE.md ligne 349-385

---

### 10. 🗺️ Cartes Interactives Avancées
**Statut:** 🟡 Basique existe (Leaflet), avancé manquant

**Manquant:**
- [ ] Clustering de marqueurs (groupement si densité élevée)
- [ ] Layers toggle (Terrains actuels, Historique 1995, Limites, Secteurs)
- [ ] Recherche lieu/coordonnées
- [ ] Export cartes (PNG/PDF/KML)
- [ ] Heatmap (densité activités/terrains)
- [ ] Intégration Google Maps API (plus avancé)

**Actuel:** Carte Leaflet basique avec 8 points GPS

---

### 11. 📊 Tableaux Interactifs Avancés
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Tri multi-colonnes
- [ ] Filtres inline sur chaque colonne
- [ ] Groupement dynamique
- [ ] Totaux/sous-totaux automatiques
- [ ] Freeze header/colonnes
- [ ] Export sélection uniquement

**Package requis:** `@tanstack/react-table` v8

---

### 12. 🎨 Dashboard Personnalisable (Drag & Drop)
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Widgets déplaçables
- [ ] Redimensionnables
- [ ] Cachables
- [ ] Sauvegarde layout par utilisateur
- [ ] Mode édition dashboard

**Package requis:** `react-grid-layout`

---

## 🟢 PRIORITÉ BASSE - INNOVATIONS & AI

### 13. 🔮 Analytics Prédictifs (Machine Learning)
**Statut:** ❌ Pas implémenté (Complexe)

**Manquant:**
- [ ] Prévisions participants mois prochain
- [ ] Détection anomalies automatique
- [ ] Recommandations périodes optimales
- [ ] Scoring activités (succès prédit)

**Technologie:** Python `scikit-learn` ou `prophet`  
**Note:** Nécessite 12+ mois de données historiques

---

### 14. 👥 Collaboration Temps Réel
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Voir qui est en ligne (avatars)
- [ ] Commentaires sur données
- [ ] Annotations graphiques
- [ ] Cursor sharing (voir pointeur autres users)

**Infrastructure:** WebSocket + Presence channels

---

### 15. 🎙️ Ora Voice Assistant
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Speech-to-text (Web Speech API | OpenAI Whisper)
- [ ] Text-to-speech (voix féminine douce)
- [ ] Activation: "Hey Ora" ou bouton micro
- [ ] Support multilingue (FR/EN/SW)

---

### 16. 📱 PWA Mode Hors Ligne
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Application installable (comme app native)
- [ ] Fonctionne sans internet
- [ ] Sync automatique quand connexion revient
- [ ] Cache intelligent
- [ ] Service Worker

**Package requis:** `next-pwa`

---

### 17. 🎨 Thème Clair/Sombre Toggle
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] Thème clair (blanc professionnel)
- [ ] Thème sombre (actuel OLED #050505)
- [ ] Thème Virunga Green (vert forêt #00A87D)
- [ ] Toggle icône soleil/lune dans header
- [ ] Sauvegarde préférence utilisateur

---

### 18. 📊 Dashboard Temps Réel (WebSocket)
**Statut:** ❌ Pas implémenté

**Manquant:**
- [ ] WebSocket ou Server-Sent Events
- [ ] Métriques live:
  - Dernière activité ajoutée (il y a X minutes)
  - Nombre utilisateurs connectés
  - Rapports générés aujourd'hui
  - Questions posées à Ora (compteur live)
- [ ] Animations pulse pour nouvelles données

---

## 🔐 BACKEND - FONCTIONNALITÉS MANQUANTES

### 19. 📤 Upload Fichiers (Newsletter Attachments)
**Statut:** ❌ Route manquante

**Manquant:**
```python
# backend/app/api/v1/newsletter.py
@router.post("/upload-attachment")
async def upload_attachment(file: UploadFile = File(...)):
    # Sauvegarder fichier
    # Retourner URL
```

---

### 20. 📄 Génération Rapports Backend
**Statut:** ❌ Module complet manquant

**Manquant:**
```python
# backend/app/api/v1/reports.py (à créer)
@router.post("/generate")
async def generate_report(
    report_type: str,  # monthly, quarterly, annual
    sections: List[str],
    format: str,  # pdf, word, csv
):
    # Générer rapport
    # Retourner fichier
```

---

### 21. 🔔 Système Notifications Backend
**Statut:** ❌ Table et routes manquantes

**Manquant:**
```python
# backend/app/models/notification.py (à créer)
class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True)
    type = Column(String(50))  # alert, info, success
    title = Column(String(200))
    message = Column(Text)
    read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
```

**Routes manquantes:**
- `GET /api/v1/notifications` - Liste notifications
- `POST /api/v1/notifications/{id}/read` - Marquer comme lu
- `POST /api/v1/notifications/generate` - Générer notification automatique

---

### 22. 📆 Rapports Programmés Backend (Celery)
**Statut:** ❌ Infrastructure complète manquante

**Manquant:**
- [ ] Configuration Celery + Redis
- [ ] Table `scheduled_reports` dans DB
- [ ] Tasks Celery pour génération automatique
- [ ] Routes API pour gestion schedules

---

### 23. 🔍 Recherche Globale Backend
**Statut:** ❌ Endpoint manquant

**Manquant:**
```python
# backend/app/api/v1/search.py (à créer)
@router.get("/search")
async def global_search(
    query: str,
    modules: Optional[List[str]] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
):
    # Recherche dans toutes les données
    # Retourner résultats groupés par module
```

---

### 24. 📊 Analytics Prédictifs Backend (ML)
**Statut:** ❌ Service ML manquant

**Manquant:**
- [ ] Service Python ML (scikit-learn ou prophet)
- [ ] Endpoint `/api/v1/analytics/predict`
- [ ] Modèles entraînés sur données historiques
- [ ] Cache des prédictions

---

### 25. 👥 Gestion Utilisateurs Graphique (Interface)
**Statut:** ❌ Interface manquante

**Manquant:**
- [ ] Page `/admin/users` (Owner/Admin only)
- [ ] Ajout Viewer (direct)
- [ ] Ajout Admin (validation email)
- [ ] Ajout Owner (double validation + 2FA)
- [ ] Liste utilisateurs avec rôles
- [ ] Modification/suppression utilisateurs

**Backend:** Routes existent peut-être, mais interface frontend manquante

---

## 📊 RÉSUMÉ PAR PRIORITÉ

### 🔴 PRIORITÉ HAUTE (Core Features)
1. Graphiques mensuels sur tous onglets
2. Boutons téléchargement graphiques
3. Upload PDF/images newsletter
4. Page génération rapports
5. Comparaison périodes
6. Notifications intelligentes complètes

**Temps estimé:** ~17 heures

---

### 🟡 PRIORITÉ MOYENNE (Advanced Features)
7. Rapports programmés
8. Ora proactive
9. Recherche globale
10. Cartes interactives avancées
11. Tableaux interactifs
12. Dashboard personnalisable

**Temps estimé:** ~35 heures

---

### 🟢 PRIORITÉ BASSE (Innovations)
13. Analytics prédictifs ML
14. Collaboration temps réel
15. Ora Voice Assistant
16. PWA mode hors ligne
17. Thème clair/sombre
18. Dashboard temps réel

**Temps estimé:** ~50+ heures

---

## 📈 STATISTIQUES

| Catégorie | Total | Fait | Manquant | % Complété |
|-----------|-------|------|----------|------------|
| **Frontend Core** | 6 | 0 | 6 | 0% |
| **Frontend Advanced** | 6 | 0 | 6 | 0% |
| **Frontend Innovations** | 6 | 0 | 6 | 0% |
| **Backend API** | 7 | 4 | 3 | 57% |
| **Backend Advanced** | 3 | 0 | 3 | 0% |
| **TOTAL** | **28** | **4** | **24** | **14%** |

---

## 🎯 PLAN D'ACTION RECOMMANDÉ

### Phase 1: Core (2-3 jours)
1. ✅ Graphiques mensuels (2h)
2. ✅ Boutons download (1h)
3. ✅ Upload fichiers (2h)
4. ✅ Page rapports (4h)
5. ✅ Comparaison périodes (3h)
6. ✅ Notifications complètes (4h)

**Total:** ~16 heures

### Phase 2: Advanced (1 semaine)
7. Rapports programmés (6h)
8. Ora proactive (3h)
9. Recherche globale (4h)
10. Cartes avancées (4h)
11. Tableaux interactifs (6h)
12. Dashboard personnalisable (4h)

**Total:** ~27 heures

### Phase 3: Innovations (2 semaines+)
13-18. Fonctionnalités avancées selon besoins

---

## 📝 NOTES IMPORTANTES

1. **Backend actuel:** 4 modules API existent (auth, data, newsletter, ora) mais manquent:
   - Upload fichiers
   - Génération rapports
   - Notifications système
   - Recherche globale
   - Analytics ML

2. **Frontend actuel:** Beaucoup de composants existent mais manquent:
   - Pages complètes (reports, scheduled reports)
   - Fonctionnalités avancées (drag & drop, comparaison)
   - Features innovantes (voice, PWA, ML)

3. **Infrastructure manquante:**
   - Celery + Redis (rapports programmés)
   - WebSocket server (temps réel)
   - ML service (analytics prédictifs)
   - Vector DB (Ora RAG amélioré)

---

**Dernière mise à jour:** 2025-01-XX  
**Prochaine étape:** Prioriser Phase 1 pour fonctionnalités visibles immédiatement
