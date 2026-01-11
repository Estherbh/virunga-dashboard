# 🚀 VIRUNGA DASHBOARD - FONCTIONNALITÉS RESTANTES

## ✅ COMPLÉTÉ (Dernière session)

1. ✅ **Landing Page Newsletter** - Page magnifique avec backend complet SQLite
2. ✅ **Enlever Top 5** - Tous les graphiques montrent TOUTES les données
3. ✅ **Légende Carte Noir** - Texte bien visible
4. ✅ **Filtres Limites** - Mois, Catégorie, Secteur avec bouton reset

## 🚧 FONCTIONNALITÉS À COMPLÉTER

### PRIORITÉ HAUTE (Core Features)

#### 5. 📊 Graphiques Mensuels sur TOUS les Onglets
**Statut:** 🟡 Partiellement fait (Newsletter OK, reste les autres)

**À faire:**
- Onglet Activités: Ajouter graphique "Activités par Mois"
- Onglet Visites: Ajouter "Visiteurs par Mois"
- Onglet Presse: Ajouter "Articles par Mois"
- Onglet Limites: Ajouter "Bornes Posées par Mois"
- Onglet Terrains: Ajouter "Acquisitions par Mois"
- Onglet Contenu Média: Ajouter "Contenus par Mois"

**Code Pattern (comme Newsletter):**
```tsx
<div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
  <h3 className="text-sm font-medium text-white mb-4">[Type] par Mois</h3>
  <div className="w-full h-[250px]">
    <Line
      data={{
        labels: (() => {
          const monthly: { [key: string]: number } = {}
          filteredData.forEach(item => {
            monthly[item.Mois] = (monthly[item.Mois] || 0) + 1
          })
          const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
          return Object.keys(monthly).sort().map(m => {
            const [year, month] = m.split('-')
            return `${monthNames[parseInt(month) - 1]} ${year}`
          })
        })(),
        datasets: [{
          label: '[Type]',
          data: (() => {
            const monthly: { [key: string]: number} = {}
            filteredData.forEach(item => {
              monthly[item.Mois] = (monthly[item.Mois] || 0) + 1
            })
            return Object.keys(monthly).sort().map(m => monthly[m])
          })(),
          borderColor: '#4285F4',
          backgroundColor: 'rgba(66, 133, 244, 0.1)',
          fill: true,
          tension: 0.4
        }]
      }}
      options={chartOptions}
    />
  </div>
</div>
```

---

#### 6. 💾 Boutons Téléchargement sur TOUS les Graphiques
**Statut:** ❌ Pas commencé

**À faire:**
- Ajouter bouton téléchargement PNG/PDF sur chaque graphique
- Utiliser `html2canvas` ou `chartjs-plugin-download`
- Bouton avec icône download en haut à droite de chaque chart

**Code Pattern:**
```tsx
import { Download } from 'lucide-react'

// Dans chaque graphique:
<div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4 relative">
  <button
    onClick={() => downloadChart('chart-id-' + index)}
    className="absolute top-4 right-4 p-2 bg-surface hover:bg-surfaceHighlight rounded-lg transition-colors"
    title="Télécharger le graphique"
  >
    <Download className="w-4 h-4 text-zinc-400" />
  </button>
  <h3>...</h3>
  <div id={`chart-id-${index}`}>
    <Bar ... />
  </div>
</div>
```

**NPM Package à installer:**
```bash
npm install html2canvas
```

---

#### 7. 📍 Graphique "Lieu Précis" Activités Terrain
**Statut:** ✅ DÉJÀ FAIT! (ligne 879-933 du dashboard)

Il existe déjà un graphique "Activités par Lieu Précis" dans l'onglet activités. ✓

---

#### 8. 📎 Upload PDF/Images Newsletter
**Statut:** ❌ Pas commencé

**À faire:**
- Modifier `/frontend/src/app/newsletter/create/page.tsx`
- Ajouter input file pour PDF et images
- Upload vers backend FastAPI
- Stocker dans `/backend/uploads/` ou cloud storage
- Afficher les attachments dans preview

**Backend API:**
```python
# backend/app/api/v1/newsletter.py

from fastapi import UploadFile, File

@router.post("/upload-attachment")
async def upload_attachment(file: UploadFile = File(...)):
    # Sauvegarder le fichier
    file_path = f"uploads/{file.filename}"
    with open(file_path, "wb") as f:
        f.write(await file.read())
    return {"url": f"/uploads/{file.filename}"}
```

**Frontend:**
```tsx
const [attachments, setAttachments] = useState<File[]>([])

<input
  type="file"
  accept=".pdf,.jpg,.jpeg,.png"
  multiple
  onChange={(e) => setAttachments([...e.target.files])}
/>
```

---

### PRIORITÉ MOYENNE (Advanced Features)

#### 9. 📄 Page Génération Rapports (Owner Only)
**Statut:** ❌ Pas commencé

**À faire:**
- Créer `/frontend/src/app/reports/page.tsx`
- Interface pour choisir:
  - Type: Mensuel / Trimestriel / Annuel
  - Sections: Activités, Visites, Presse, Newsletter, etc.
  - Format: PDF / Word / CSV
  - Langue: FR / EN
- Bouton "Générer Rapport"
- Utiliser `react-pdf` ou `docx` pour génération
- Preview avant téléchargement
- Historique des rapports générés

**Backend:**
```python
@router.post("/generate-report")
async def generate_report(
    report_type: str,  # monthly, quarterly, annual
    sections: List[str],
    format: str,  # pdf, word, csv
    db: Session = Depends(get_db)
):
    # Générer le rapport
    # Retourner le fichier
    pass
```

---

#### 10. 📊 Comparaison Périodes (2025 vs 2024)
**Statut:** ❌ Pas commencé

**À faire:**
- Ajouter toggles "Comparer" sur les graphiques mensuels
- Overlay 2 courbes: année actuelle vs année précédente
- Afficher % d'évolution
- Exemple: Jan 2025 vs Jan 2024

**UI Pattern:**
```tsx
<div className="flex items-center gap-2 mb-2">
  <input
    type="checkbox"
    checked={compareYears}
    onChange={(e) => setCompareYears(e.target.checked)}
  />
  <label>Comparer avec l'année précédente</label>
</div>

{compareYears && (
  <div className="flex gap-4">
    <select value={year1}>
      <option value="2025">2025</option>
      <option value="2024">2024</option>
    </select>
    <span>vs</span>
    <select value={year2}>
      <option value="2024">2024</option>
      <option value="2023">2023</option>
    </select>
  </div>
)}
```

---

#### 11. 🔔 Notifications & Alertes Intelligentes
**Statut:** ❌ Pas commencé

**À faire:**
- Créer composant `/frontend/src/components/NotificationCenter.tsx`
- Types de notifications:
  - ⚠️ Baisse activités > 20%
  - 📰 Nouvel article presse
  - 🎯 Objectif atteint/non atteint
  - 📧 Newsletter envoyée
- Badge avec nombre de notifications
- Panel coulissant pour voir détails
- Marquer comme lu

**Backend:**
```python
class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True)
    type = Column(String(50))  # alert, info, success
    title = Column(String(200))
    message = Column(Text)
    read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
```

---

#### 12. 📆 Rapports Programmés (Automatiques)
**Statut:** ❌ Pas commencé

**À faire:**
- Page `/reports/scheduled`
- Créer nouveau rapport automatique:
  - Fréquence: Quotidien / Hebdo / Mensuel / Trimestriel
  - Jour et heure
  - Destinataires (emails)
  - Sections à inclure
- Les rapports générés vont dans "Brouillons"
- Owner valide avant envoi
- Utiliser Celery + Redis pour scheduling

**Backend (FastAPI + Celery):**
```python
from celery import Celery

celery_app = Celery('tasks', broker='redis://localhost:6379')

@celery_app.task
def generate_scheduled_report(schedule_id: int):
    # Générer le rapport
    # Sauvegarder en brouillon
    # Notifier l'owner
    pass
```

---

### PRIORITÉ BASSE (AI & Advanced Analytics)

#### 13. 🤖 Ora Proactive avec Suggestions (Owner Only)
**Statut:** ❌ Pas commencé

**À faire:**
- Modifier `/ora-ai-assistant/api/services/gemini.py`
- Ora analyse automatiquement les données chaque jour
- Génère des insights proactifs:
  - "📊 Activités janvier +12% vs décembre"
  - "⚠️ Secteur Mikeno: baisse -20%"
  - "🎉 Record participants atteint!"
- Suggestions actionnables:
  - "Tu veux un rapport détaillé?"
  - "Je peux analyser pourquoi?"
  - "Je prépare une newsletter?"
- Afficher dans l'onglet Ora

**Gemini Prompt:**
```python
PROACTIVE_ANALYSIS_PROMPT = """
Analyse ces données et génère 3 insights avec emojis:
- Tendances positives (📈)
- Points d'attention (⚠️)
- Recommandations actionnables (💡)

Données:
{stats}

Format: Liste courte, style conversationnel, avec emojis
"""
```

---

#### 14. 🔮 Analytics Prédictifs (ML)
**Statut:** ❌ Pas commencé (Complexe - nécessite ML)

**À faire:**
- Prévisions participants mois prochain
- Détection anomalies automatique
- Recommandations périodes optimales
- Scoring activités (succès prédit)

**Technologie:**
- Python: `scikit-learn` ou `prophet` (Facebook)
- Entraîner modèles sur données historiques
- API endpoint `/predict`

**Note:** Nécessite au moins 12 mois de données historiques!

---

## 📝 RÉSUMÉ PRIORISATION

| Tâche | Priorité | Complexité | Temps Estimé |
|-------|----------|------------|--------------|
| Graphiques mensuels | HAUTE | Faible | 2h |
| Boutons téléchargement | HAUTE | Faible | 1h |
| Upload PDF/images | HAUTE | Moyenne | 2h |
| Page rapports | MOYENNE | Moyenne | 4h |
| Comparaison périodes | MOYENNE | Moyenne | 3h |
| Notifications | MOYENNE | Moyenne | 4h |
| Rapports programmés | MOYENNE | Élevée | 6h |
| Ora proactive | BASSE | Moyenne | 3h |
| Analytics prédictifs | BASSE | Très Élevée | 12h+ |

**TOTAL:** ~37 heures de développement

---

## 🎯 PLAN D'ACTION RECOMMANDÉ

### Phase 1: Core (Priorité Haute) - 5h
1. Graphiques mensuels sur tous onglets
2. Boutons téléchargement
3. Upload PDF/images newsletter

### Phase 2: Advanced (Priorité Moyenne) - 17h
4. Page génération rapports
5. Comparaison périodes
6. Notifications
7. Rapports programmés

### Phase 3: AI (Priorité Basse) - 15h
8. Ora proactive
9. Analytics prédictifs

---

## 💡 CONSEIL

Vu l'ampleur du travail, je recommande:

1. **Finir Phase 1** en priorité (fonctionnalités visibles immédiatement)
2. **Tester** chaque fonctionnalité avant de passer à la suivante
3. **Commit** fréquemment
4. **Phase 2 et 3** peuvent être faites de manière itérative sur plusieurs jours

---

**Dernière mise à jour:** 2025-01-11
**Auteur:** Claude Code
