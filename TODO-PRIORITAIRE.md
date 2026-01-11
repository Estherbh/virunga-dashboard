# 📋 TODO PRIORITAIRE - VIRUNGA DASHBOARD

**Date:** 2025-01-11
**Statut:** En cours

---

## ✅ TERMINÉ AUJOURD'HUI

1. ✅ **Landing Page Newsletter** - Magnifique page publique avec backend SQLite
2. ✅ **Enlever "Top 5"** - Tous les graphiques montrent TOUTES les données
3. ✅ **Légende Carte en Noir** - Texte visible (text-gray-900)
4. ✅ **Filtres Limites** - Mois, Catégorie, Secteur + bouton reset

---

## 🔥 À FAIRE EN PRIORITÉ

### 1. 📊 GRAPHIQUES MENSUELS (2h)
**Ajouter graphique "Évolution par Mois" sur chaque onglet:**
- [ ] Activités Terrain
- [ ] Visites
- [ ] Presse
- [ ] Limites (Bornes)
- [ ] Terrains
- [ ] Contenu Média

**Code Pattern:** Copier le graphique Newsletter (ligne 1278-1329 dashboard.tsx)

---

### 2. 💾 BOUTONS TÉLÉCHARGEMENT (1h)
**Ajouter bouton download sur TOUS les graphiques**
- [ ] Installer: `npm install html2canvas`
- [ ] Ajouter icône Download (lucide-react)
- [ ] Fonction downloadChart(chartId)

---

### 3. 📎 UPLOAD PDF/IMAGES NEWSLETTER (2h)
**Page `/newsletter/create`:**
- [ ] Input file: PDF, JPG, PNG
- [ ] Upload vers backend `/api/v1/newsletter/upload-attachment`
- [ ] Preview des fichiers attachés
- [ ] Afficher dans email final

---

### 4. 📄 PAGE GÉNÉRATION RAPPORTS (4h)
**Créer `/reports/page.tsx` (Owner only):**
- [ ] Choix: Mensuel / Trimestriel / Annuel
- [ ] Sections: Activités, Visites, Presse, Newsletter, Terrains
- [ ] Format: PDF / Word / CSV
- [ ] Preview avant téléchargement
- [ ] Backend API `/generate-report`

---

### 5. 📊 COMPARAISON PÉRIODES (3h)
**Sur les graphiques mensuels:**
- [ ] Toggle "Comparer avec année précédente"
- [ ] Overlay 2 courbes (2025 vs 2024)
- [ ] Afficher % évolution
- [ ] Sélecteurs année 1 vs année 2

---

### 6. 🔔 NOTIFICATIONS (4h)
**Système d'alertes intelligent:**
- [ ] Composant NotificationCenter
- [ ] Badge avec nombre
- [ ] Panel coulissant
- [ ] Types: Baisse activités, Nouvel article, Objectifs
- [ ] Backend: table `notifications`

---

### 7. 📆 RAPPORTS PROGRAMMÉS (6h)
**Rapports automatiques:**
- [ ] Page `/reports/scheduled`
- [ ] Fréquence: Quotidien / Hebdo / Mensuel
- [ ] Destinataires emails
- [ ] Rapports → Brouillons
- [ ] Owner valide avant envoi
- [ ] Backend: Celery + Redis

---

### 8. 🤖 ORA PROACTIVE (3h)
**Ora avec suggestions (Owner only):**
- [ ] Analyse auto des données
- [ ] Insights avec emojis: 📊 ⚠️ 🎉
- [ ] Suggestions actionnables
- [ ] "Tu veux un rapport détaillé?"
- [ ] Modifier `/ora-ai-assistant/api/services/gemini.py`

---

### 9. 🔮 ANALYTICS PRÉDICTIFS (12h+)
**Machine Learning (complexe):**
- [ ] Prévisions participants mois prochain
- [ ] Détection anomalies
- [ ] Recommandations périodes optimales
- [ ] Python: scikit-learn ou prophet
- [ ] Nécessite 12+ mois données historiques

---

## ⏱️ TEMPS TOTAL ESTIMÉ

| Tâche | Temps |
|-------|-------|
| Graphiques mensuels | 2h |
| Boutons download | 1h |
| Upload PDF/images | 2h |
| Page rapports | 4h |
| Comparaison périodes | 3h |
| Notifications | 4h |
| Rapports programmés | 6h |
| Ora proactive | 3h |
| Analytics ML | 12h+ |
| **TOTAL** | **~37h** |

---

## 🎯 PLAN RECOMMANDÉ

### PHASE 1 (5h) - Core
1. Graphiques mensuels
2. Boutons download
3. Upload PDF/images

### PHASE 2 (17h) - Advanced
4. Page rapports
5. Comparaison périodes
6. Notifications
7. Rapports programmés

### PHASE 3 (15h) - AI
8. Ora proactive
9. Analytics ML

---

## 📂 FICHIERS CLÉS

- **Dashboard:** `frontend/src/app/dashboard/page.tsx`
- **Newsletter Create:** `frontend/src/app/newsletter/create/page.tsx`
- **Newsletter API:** `backend/app/api/v1/newsletter.py`
- **Ora AI:** `ora-ai-assistant/api/services/gemini.py`
- **Roadmap détaillé:** `FONCTIONNALITES-RESTANTES.md`

---

## 🚨 NOTES IMPORTANTES

1. **Graphiques mensuels** = Priorité #1 (visible immédiatement)
2. **Téléchargement** = Facile, gros impact UX
3. **Upload fichiers** = Demandé par l'utilisateur
4. **Rapports** = Fonctionnalité clé pour Owner
5. **ML/IA** = Peut attendre, nécessite + de données

---

**Pour reprendre:** Lire ce fichier + `FONCTIONNALITES-RESTANTES.md` 📖
