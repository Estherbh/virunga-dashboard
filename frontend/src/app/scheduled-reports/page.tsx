'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Calendar,
  Clock,
  Play,
  Pause,
  Trash2,
  Edit,
  Plus,
  FileText,
  AlertCircle,
  CheckCircle,
  Loader2,
  Settings
} from 'lucide-react'
import Link from 'next/link'

interface ScheduledReport {
  id: number
  name: string
  description?: string
  period: string
  modules: string[]
  format: string
  schedule_type: string
  next_run: string
  last_run?: string
  is_active: boolean
  created_by: string
  created_at: string
  last_report_url?: string
  last_error?: string
}

interface ReportExecution {
  id: number
  scheduled_report_id: number
  started_at: string
  completed_at?: string
  status: string
  report_url?: string
  error_message?: string
  execution_time?: number
}

export default function ScheduledReportsPage() {
  const router = useRouter()
  const [userRole, setUserRole] = useState('viewer')
  const [reports, setReports] = useState<ScheduledReport[]>([])
  const [executions, setExecutions] = useState<ReportExecution[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [selectedReport, setSelectedReport] = useState<ScheduledReport | null>(null)
  const [runningReports, setRunningReports] = useState<Set<number>>(new Set())

  // États pour le formulaire de création
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    period: 'monthly',
    modules: [] as string[],
    format: 'pdf',
    schedule_type: 'monthly',
    schedule_config: {}
  })

  const availableModules = [
    { id: 'activites', label: 'Activités Terrain' },
    { id: 'visites', label: 'Visites & Stages' },
    { id: 'presse', label: 'Revue de Presse' },
    { id: 'newsletter', label: 'Newsletter' },
    { id: 'terrains', label: 'Terrain Virunga' },
    { id: 'limites', label: 'Limites du Parc' },
    { id: 'contenu-media', label: 'Contenu Multimédia' },
  ]

  useEffect(() => {
    const role = localStorage.getItem('userRole') || 'viewer'
    setUserRole(role)
    if (role === 'owner' || role === 'admin') {
      fetchReports()
      fetchRecentExecutions()
    }
  }, [])

  const fetchReports = async () => {
    try {
      const response = await fetch(`/api/v1/scheduled-reports?user_role=${userRole}`)
      if (response.ok) {
        const data = await response.json()
        setReports(data)
      }
    } catch (error) {
      console.error('Erreur chargement rapports:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecentExecutions = async () => {
    try {
      const response = await fetch(`/api/v1/scheduled-reports/executions/recent?user_role=${userRole}&limit=20`)
      if (response.ok) {
        const data = await response.json()
        setExecutions(data)
      }
    } catch (error) {
      console.error('Erreur chargement exécutions:', error)
    }
  }

  const handleCreateReport = async () => {
    try {
      const response = await fetch('/api/v1/scheduled-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          created_by: userRole
        }),
      })

      if (response.ok) {
        setShowCreateForm(false)
        setFormData({
          name: '',
          description: '',
          period: 'monthly',
          modules: [],
          format: 'pdf',
          schedule_type: 'monthly',
          schedule_config: {}
        })
        fetchReports()
      } else {
        const error = await response.json()
        alert(`Erreur: ${error.detail}`)
      }
    } catch (error) {
      console.error('Erreur création rapport:', error)
      alert('Erreur lors de la création du rapport')
    }
  }

  const handleRunNow = async (reportId: number) => {
    setRunningReports(prev => new Set(prev).add(reportId))
    try {
      const response = await fetch(`/api/v1/scheduled-reports/${reportId}/run?user_role=${userRole}`, {
        method: 'POST'
      })

      if (response.ok) {
        const data = await response.json()
        alert(`Rapport lancé! Task ID: ${data.task_id}`)
        fetchRecentExecutions()
      } else {
        const error = await response.json()
        alert(`Erreur: ${error.detail}`)
      }
    } catch (error) {
      console.error('Erreur exécution rapport:', error)
      alert('Erreur lors du lancement du rapport')
    } finally {
      setRunningReports(prev => {
        const newSet = new Set(prev)
        newSet.delete(reportId)
        return newSet
      })
    }
  }

  const handleDeleteReport = async (reportId: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce rapport programmé ?')) return

    try {
      const response = await fetch(`/api/v1/scheduled-reports/${reportId}?user_role=${userRole}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchReports()
      } else {
        const error = await response.json()
        alert(`Erreur: ${error.detail}`)
      }
    } catch (error) {
      console.error('Erreur suppression rapport:', error)
      alert('Erreur lors de la suppression')
    }
  }

  const toggleReportStatus = async (report: ScheduledReport) => {
    try {
      const response = await fetch(`/api/v1/scheduled-reports/${report.id}?user_role=${userRole}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !report.is_active }),
      })

      if (response.ok) {
        fetchReports()
      }
    } catch (error) {
      console.error('Erreur modification statut:', error)
    }
  }

  const handleModuleToggle = (moduleId: string) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.includes(moduleId)
        ? prev.modules.filter(id => id !== moduleId)
        : [...prev.modules, moduleId]
    }))
  }

  if (userRole === 'viewer') {
    return (
      <div className="min-h-full flex items-center justify-center bg-surfaceHighlight/50 border border-border rounded-lg p-8">
        <div className="text-center space-y-4">
          <Calendar className="w-16 h-16 text-zinc-500 mx-auto" />
          <h2 className="text-2xl font-bold text-white">Accès Restreint</h2>
          <p className="text-zinc-400">
            Les rapports programmés sont une fonctionnalité réservée aux administrateurs et propriétaires.
          </p>
          <Link href="/dashboard" className="text-emerald-400 hover:underline">
            Retour au Dashboard
          </Link>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin h-8 w-8 text-emerald-400" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Rapports Programmés</h1>
          <p className="text-zinc-400 mt-2">Automatisez la génération de vos rapports périodiques</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group"
          >
            <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Retour au Dashboard
          </Link>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nouveau Rapport
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-sm">Rapports Actifs</p>
              <p className="text-2xl font-bold text-white">{reports.filter(r => r.is_active).length}</p>
            </div>
            <Calendar className="w-8 h-8 text-emerald-400" />
          </div>
        </div>
        <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-sm">Exécutions Aujourd'hui</p>
              <p className="text-2xl font-bold text-white">
                {executions.filter(e => new Date(e.started_at).toDateString() === new Date().toDateString()).length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-blue-400" />
          </div>
        </div>
        <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-sm">Réussites</p>
              <p className="text-2xl font-bold text-white">
                {executions.filter(e => e.status === 'completed').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </div>
        <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-sm">Échecs</p>
              <p className="text-2xl font-bold text-white">
                {executions.filter(e => e.status === 'failed').length}
              </p>
            </div>
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
        </div>
      </div>

      {/* Liste des rapports */}
      <div className="bg-surfaceHighlight/50 border border-border rounded-lg">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-semibold text-white">Rapports Programmés</h2>
        </div>
        <div className="divide-y divide-border">
          {reports.map((report) => (
            <div key={report.id} className="p-6 hover:bg-surface/20 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-medium text-white">{report.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      report.is_active
                        ? 'bg-emerald-900/20 text-emerald-300 border border-emerald-600'
                        : 'bg-zinc-900/20 text-zinc-400 border border-zinc-600'
                    }`}>
                      {report.is_active ? 'Actif' : 'Inactif'}
                    </span>
                  </div>
                  {report.description && (
                    <p className="text-zinc-400 text-sm mb-2">{report.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-zinc-500">
                    <span>Période: {report.period}</span>
                    <span>Fréquence: {report.schedule_type}</span>
                    <span>Format: {report.format.toUpperCase()}</span>
                    <span>Prochaine exécution: {new Date(report.next_run).toLocaleString('fr-FR')}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {report.modules.map((module) => (
                      <span key={module} className="px-2 py-1 bg-zinc-800 text-zinc-300 text-xs rounded">
                        {availableModules.find(m => m.id === module)?.label || module}
                      </span>
                    ))}
                  </div>
                  {report.last_run && (
                    <div className="mt-2 text-sm text-zinc-500">
                      Dernière exécution: {new Date(report.last_run).toLocaleString('fr-FR')}
                      {report.last_report_url && (
                        <a
                          href={report.last_report_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-400 hover:underline ml-2"
                        >
                          Voir le rapport
                        </a>
                      )}
                    </div>
                  )}
                  {report.last_error && (
                    <div className="mt-2 text-sm text-red-400">
                      Erreur: {report.last_error}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRunNow(report.id)}
                    disabled={runningReports.has(report.id)}
                    className="p-2 text-zinc-400 hover:text-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Exécuter maintenant"
                  >
                    {runningReports.has(report.id) ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => toggleReportStatus(report)}
                    className={`p-2 ${report.is_active ? 'text-yellow-400 hover:text-yellow-300' : 'text-emerald-400 hover:text-emerald-300'}`}
                    title={report.is_active ? 'Désactiver' : 'Activer'}
                  >
                    {report.is_active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleDeleteReport(report.id)}
                    className="p-2 text-zinc-400 hover:text-red-400"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {reports.length === 0 && (
            <div className="p-12 text-center">
              <Calendar className="w-12 h-12 text-zinc-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">Aucun rapport programmé</h3>
              <p className="text-zinc-400">Créez votre premier rapport automatisé pour commencer.</p>
            </div>
          )}
        </div>
      </div>

      {/* Exécutions récentes */}
      <div className="bg-surfaceHighlight/50 border border-border rounded-lg">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-semibold text-white">Exécutions Récentes</h2>
        </div>
        <div className="divide-y divide-border max-h-96 overflow-y-auto">
          {executions.map((execution) => (
            <div key={execution.id} className="p-4 hover:bg-surface/20 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {execution.status === 'completed' && <CheckCircle className="w-5 h-5 text-green-400" />}
                  {execution.status === 'failed' && <AlertCircle className="w-5 h-5 text-red-400" />}
                  {execution.status === 'running' && <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />}
                  <div>
                    <p className="text-white font-medium">
                      Rapport #{execution.scheduled_report_id}
                    </p>
                    <p className="text-zinc-400 text-sm">
                      Démarré: {new Date(execution.started_at).toLocaleString('fr-FR')}
                      {execution.completed_at && (
                        <> • Terminé: {new Date(execution.completed_at).toLocaleString('fr-FR')}</>
                      )}
                      {execution.execution_time && (
                        <> • Durée: {execution.execution_time}s</>
                      )}
                    </p>
                    {execution.error_message && (
                      <p className="text-red-400 text-sm mt-1">{execution.error_message}</p>
                    )}
                  </div>
                </div>
                {execution.report_url && (
                  <a
                    href={execution.report_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <FileText className="w-4 h-4" />
                    Télécharger
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal de création */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-surface border border-border rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Nouveau Rapport Programmée</h2>
              <button
                onClick={() => setShowCreateForm(false)}
                className="text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Nom du Rapport</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Rapport Mensuel Activités"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 h-20"
                  placeholder="Description optionnelle..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">Période</label>
                  <select
                    value={formData.period}
                    onChange={(e) => setFormData(prev => ({ ...prev, period: e.target.value }))}
                    className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="daily">Quotidienne</option>
                    <option value="weekly">Hebdomadaire</option>
                    <option value="monthly">Mensuelle</option>
                    <option value="quarterly">Trimestrielle</option>
                    <option value="annual">Annuelle</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">Format</label>
                  <select
                    value={formData.format}
                    onChange={(e) => setFormData(prev => ({ ...prev, format: e.target.value }))}
                    className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="pdf">PDF</option>
                    <option value="word">Word (DOCX)</option>
                    <option value="excel">Excel (XLSX)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Fréquence</label>
                <select
                  value={formData.schedule_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, schedule_type: e.target.value }))}
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="once">Une fois</option>
                  <option value="daily">Quotidienne</option>
                  <option value="weekly">Hebdomadaire</option>
                  <option value="monthly">Mensuelle</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">Modules de Données</label>
                <div className="grid grid-cols-2 gap-3">
                  {availableModules.map(module => (
                    <button
                      key={module.id}
                      onClick={() => handleModuleToggle(module.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all
                        ${formData.modules.includes(module.id)
                          ? 'bg-emerald-600 text-white shadow-md'
                          : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                    >
                      {formData.modules.includes(module.id) && <CheckCircle className="w-4 h-4" />}
                      {module.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border">
                <button
                  onClick={handleCreateReport}
                  disabled={!formData.name || formData.modules.length === 0}
                  className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Créer le Rapport
                </button>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-6 py-3 bg-zinc-700 hover:bg-zinc-600 text-white font-medium rounded-lg transition-colors"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}