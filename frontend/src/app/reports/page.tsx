'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Download, Calendar, CheckSquare, HelpCircle, Loader2 } from 'lucide-react'
import DashboardLayout from '@/components/DashboardLayout'

const MODULES = [
  { id: 'activites', label: 'Activités Terrain', icon: '🏃' },
  { id: 'visites', label: 'Visites & Stages', icon: '👥' },
  { id: 'presse', label: 'Revue de Presse', icon: '📰' },
  { id: 'newsletter', label: 'Newsletter', icon: '📧' },
  { id: 'terrains', label: 'BD Terrains', icon: '🏞️' },
  { id: 'contenu-media', label: 'Contenu Média', icon: '📸' },
  { id: 'limites', label: 'Limites du Parc', icon: '📍' },
]

const PERIODES = [
  { id: 'mensuel', label: 'Mensuel', description: 'Rapport du mois sélectionné' },
  { id: 'trimestriel', label: 'Trimestriel', description: 'Rapport du trimestre sélectionné' },
  { id: 'annuel', label: 'Annuel', description: 'Rapport de l\'année sélectionnée' },
  { id: 'personnalise', label: 'Personnalisé', description: 'Période personnalisée' },
]

const FORMATS = [
  { id: 'pdf', label: 'PDF', description: 'Format professionnel avec graphiques' },
  { id: 'word', label: 'Word (.docx)', description: 'Éditable avec Microsoft Word' },
  { id: 'excel', label: 'Excel (.xlsx)', description: 'Données brutes avec graphiques' },
]

export default function ReportsPage() {
  const router = useRouter()
  const [userRole, setUserRole] = useState('viewer')
  const [loading, setLoading] = useState(false)
  const [oraLoading, setOraLoading] = useState(false)
  const [oraSuggestion, setOraSuggestion] = useState('')
  
  // Formulaire
  const [periodeType, setPeriodeType] = useState('mensuel')
  const [selectedModules, setSelectedModules] = useState<string[]>(['activites'])
  const [format, setFormat] = useState('pdf')
  const [mois, setMois] = useState('')
  const [trimestre, setTrimestre] = useState('')
  const [annee, setAnnee] = useState('2025')
  const [dateDebut, setDateDebut] = useState('')
  const [dateFin, setDateFin] = useState('')
  const [langue, setLangue] = useState('fr')

  useEffect(() => {
    const role = localStorage.getItem('userRole') || 'viewer'
    setUserRole(role)
    
    if (role !== 'owner' && role !== 'admin') {
      router.push('/dashboard')
      return
    }

    // Initialiser les dates par défaut
    const now = new Date()
    setMois(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)
    setAnnee(String(now.getFullYear()))
  }, [router])

  const toggleModule = (moduleId: string) => {
    setSelectedModules(prev =>
      prev.includes(moduleId)
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    )
  }

  const askOra = async () => {
    setOraLoading(true)
    try {
      const response = await fetch('/api/v1/ora/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Je veux générer un rapport ${periodeType} pour les modules: ${selectedModules.join(', ')}. Format: ${format}. Période: ${periodeType === 'mensuel' ? mois : periodeType === 'trimestriel' ? trimestre : periodeType === 'annuel' ? annee : `${dateDebut} à ${dateFin}`}. Peux-tu me conseiller sur les sections à inclure et le format le plus adapté?`,
          role: userRole
        })
      })
      const data = await response.json()
      setOraSuggestion(data.response || data.message || 'Ora est en cours de configuration...')
    } catch (error) {
      setOraSuggestion('Erreur de connexion avec Ora. Vous pouvez continuer sans aide.')
    } finally {
      setOraLoading(false)
    }
  }

  const generateReport = async () => {
    if (selectedModules.length === 0) {
      alert('Veuillez sélectionner au moins un module')
      return
    }

    setLoading(true)
    try {
      const reportData = {
        periode_type: periodeType,
        modules: selectedModules,
        format,
        langue,
        periode: periodeType === 'mensuel' ? mois :
                 periodeType === 'trimestriel' ? trimestre :
                 periodeType === 'annuel' ? annee :
                 { date_debut: dateDebut, date_fin: dateFin }
      }

      const response = await fetch('/api/v1/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportData)
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `Rapport_Virunga_${periodeType}_${new Date().toISOString().split('T')[0]}.${format === 'word' ? 'docx' : format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        alert('✅ Rapport généré avec succès!')
      } else {
        const error = await response.json()
        alert(`Erreur: ${error.message || 'Impossible de générer le rapport'}`)
      }
    } catch (error) {
      console.error(error)
      alert('Erreur de connexion au serveur')
    } finally {
      setLoading(false)
    }
  }

  if (userRole !== 'owner' && userRole !== 'admin') {
    return null
  }

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">Génération de Rapports</h1>
            <p className="text-zinc-400">Créez des rapports professionnels avec vos données</p>
          </div>
          <div className="flex items-center gap-2 text-zinc-500 text-sm">
            <FileText className="w-5 h-5" />
            <span>Owner/Admin uniquement</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Formulaire Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Période */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-virunga-green" />
                <h2 className="text-lg font-semibold text-white">Période</h2>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                {PERIODES.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setPeriodeType(p.id)}
                    className={`p-3 rounded-lg border transition-all text-left ${
                      periodeType === p.id
                        ? 'border-virunga-green bg-virunga-green/10 text-white'
                        : 'border-border bg-surface text-zinc-400 hover:border-zinc-600'
                    }`}
                  >
                    <div className="font-medium">{p.label}</div>
                    <div className="text-xs mt-1">{p.description}</div>
                  </button>
                ))}
              </div>

              {/* Sélecteurs selon période */}
              {periodeType === 'mensuel' && (
                <input
                  type="month"
                  value={mois}
                  onChange={(e) => setMois(e.target.value)}
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2 text-white"
                />
              )}
              
              {periodeType === 'trimestriel' && (
                <select
                  value={trimestre}
                  onChange={(e) => setTrimestre(e.target.value)}
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2 text-white"
                >
                  <option value="">Sélectionner trimestre</option>
                  <option value="2025-Q1">Q1 2025 (Jan-Mar)</option>
                  <option value="2025-Q2">Q2 2025 (Avr-Jun)</option>
                  <option value="2025-Q3">Q3 2025 (Jul-Sep)</option>
                  <option value="2025-Q4">Q4 2025 (Oct-Déc)</option>
                  <option value="2024-Q1">Q1 2024 (Jan-Mar)</option>
                  <option value="2024-Q2">Q2 2024 (Avr-Jun)</option>
                  <option value="2024-Q3">Q3 2024 (Jul-Sep)</option>
                  <option value="2024-Q4">Q4 2024 (Oct-Déc)</option>
                </select>
              )}
              
              {periodeType === 'annuel' && (
                <select
                  value={annee}
                  onChange={(e) => setAnnee(e.target.value)}
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2 text-white"
                >
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                </select>
              )}
              
              {periodeType === 'personnalise' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-zinc-400 mb-1">Date début</label>
                    <input
                      type="date"
                      value={dateDebut}
                      onChange={(e) => setDateDebut(e.target.value)}
                      className="w-full bg-surface border border-border rounded-lg px-4 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-zinc-400 mb-1">Date fin</label>
                    <input
                      type="date"
                      value={dateFin}
                      onChange={(e) => setDateFin(e.target.value)}
                      className="w-full bg-surface border border-border rounded-lg px-4 py-2 text-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modules */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckSquare className="w-5 h-5 text-virunga-green" />
                <h2 className="text-lg font-semibold text-white">Modules à Inclure</h2>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {MODULES.map(module => (
                  <button
                    key={module.id}
                    onClick={() => toggleModule(module.id)}
                    className={`p-4 rounded-lg border transition-all text-left ${
                      selectedModules.includes(module.id)
                        ? 'border-virunga-green bg-virunga-green/10 text-white'
                        : 'border-border bg-surface text-zinc-400 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{module.icon}</span>
                      <span className="font-medium text-sm">{module.label}</span>
                    </div>
                    {selectedModules.includes(module.id) && (
                      <div className="mt-2 text-xs text-virunga-green">✓ Sélectionné</div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Format & Langue */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-3">Format</label>
                  <div className="space-y-2">
                    {FORMATS.map(f => (
                      <button
                        key={f.id}
                        onClick={() => setFormat(f.id)}
                        className={`w-full p-3 rounded-lg border transition-all text-left ${
                          format === f.id
                            ? 'border-virunga-green bg-virunga-green/10 text-white'
                            : 'border-border bg-surface text-zinc-400 hover:border-zinc-600'
                        }`}
                      >
                        <div className="font-medium">{f.label}</div>
                        <div className="text-xs mt-1">{f.description}</div>
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-white mb-3">Langue</label>
                  <select
                    value={langue}
                    onChange={(e) => setLangue(e.target.value)}
                    className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white"
                  >
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bouton Génération */}
            <button
              onClick={generateReport}
              disabled={loading || selectedModules.length === 0}
              className="w-full bg-gradient-to-r from-virunga-green to-emerald-600 hover:from-emerald-600 hover:to-virunga-green text-white font-semibold py-4 px-6 rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Génération en cours...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Générer le Rapport
                </>
              )}
            </button>
          </div>

          {/* Aide Ora */}
          <div className="lg:col-span-1">
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6 sticky top-6">
              <div className="flex items-center gap-2 mb-4">
                <HelpCircle className="w-5 h-5 text-virunga-green" />
                <h2 className="text-lg font-semibold text-white">Aide Ora</h2>
              </div>
              
              <p className="text-zinc-400 text-sm mb-4">
                Besoin d'aide pour choisir les sections ou le format? Ora peut vous conseiller!
              </p>
              
              <button
                onClick={askOra}
                disabled={oraLoading}
                className="w-full bg-surface border border-border hover:border-virunga-green text-white py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 mb-4"
              >
                {oraLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Ora réfléchit...
                  </>
                ) : (
                  <>
                    <HelpCircle className="w-4 h-4" />
                    Demander à Ora
                  </>
                )}
              </button>

              {oraSuggestion && (
                <div className="bg-surface border border-border rounded-lg p-4">
                  <div className="text-xs text-zinc-500 mb-2">💡 Suggestion d'Ora:</div>
                  <div className="text-sm text-zinc-300 leading-relaxed">{oraSuggestion}</div>
                </div>
              )}

              <div className="mt-6 pt-6 border-t border-border">
                <div className="text-xs text-zinc-500 mb-2">💡 Conseils rapides:</div>
                <ul className="text-xs text-zinc-400 space-y-1">
                  <li>• PDF pour présentation formelle</li>
                  <li>• Word pour édition ultérieure</li>
                  <li>• Excel pour analyses approfondies</li>
                  <li>• Sélectionnez plusieurs modules pour rapport complet</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
