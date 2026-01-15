'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'

const MapLimites = dynamic(() => import('@/components/MapLimites'), { ssr: false })
const OraFloatingChat = dynamic(() => import('@/components/OraFloatingChat'), { ssr: false })

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://virunga-backend-330868703848.europe-west1.run.app'
const ORA_API_URL = process.env.NEXT_PUBLIC_ORA_API_URL || 'https://ora-ai-assistant-330868703848.europe-west1.run.app'

interface Stats {
  activites: number
  visites: number
  presse: number
  newsletter: number
  limites: number
  terrains: number
}

type TabType = 'dashboard' | 'activites' | 'contenu-media' | 'terrains' | 'visites' | 'presse' | 'newsletter' | 'limites' | 'ora'

export default function DashboardContentSimple() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')
  const [stats, setStats] = useState<Stats | null>(null)
  const [activitesData, setActivitesData] = useState<any[]>([])
  const [terrainsData, setTerrainsData] = useState<any[]>([])
  const [visitesData, setVisitesData] = useState<any[]>([])
  const [presseData, setPresseData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('Emmanuel M.')
  const [userRole, setUserRole] = useState('owner')

  // Ora Chat
  const [oraMessages, setOraMessages] = useState<any[]>([])
  const [oraInput, setOraInput] = useState('')
  const [oraLoading, setOraLoading] = useState(false)

  useEffect(() => {
    fetchData()
    const user = localStorage.getItem('userName') || 'Emmanuel M.'
    const role = localStorage.getItem('userRole') || 'owner'
    setUserName(user)
    setUserRole(role)
  }, [])

  const fetchData = async () => {
    try {
      // Récupérer toutes les données depuis l'API
      const [statsRes, activitesRes, terrainsRes, visitesRes, presseRes] = await Promise.all([
        fetch(`${API_URL}/api/v1/stats`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/activites`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/terrains`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/visites`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/presse`).catch(() => null),
      ])

      // Stats
      if (statsRes?.ok) {
        const statsData = await statsRes.json()
        setStats(statsData.stats)
      } else {
        setStats({
          activites: 0,
          visites: 0,
          presse: 0,
          newsletter: 0,
          limites: 0,
          terrains: 0
        })
      }

      // Activités - Données de l'API UNIQUEMENT
      if (activitesRes?.ok) {
        const data = await activitesRes.json()
        console.log('Activités API:', data.data)
        setActivitesData(data.data || [])
      } else {
        setActivitesData([])
      }

      // Terrains - Données de l'API
      if (terrainsRes?.ok) {
        const data = await terrainsRes.json()
        setTerrainsData(data.data || [])
      } else {
        setTerrainsData([])
      }

      // Visites - Données de l'API
      if (visitesRes?.ok) {
        const data = await visitesRes.json()
        setVisitesData(data.data || [])
      } else {
        setVisitesData([])
      }

      // Presse - Données de l'API
      if (presseRes?.ok) {
        const data = await presseRes.json()
        setPresseData(data.data || [])
      } else {
        setPresseData([])
      }

    } catch (error) {
      console.error('Error fetching data:', error)
      setStats({
        activites: 0,
        visites: 0,
        presse: 0,
        newsletter: 0,
        limites: 0,
        terrains: 0
      })
    } finally {
      setLoading(false)
    }
  }

  const sendOraMessage = async () => {
    if (!oraInput.trim()) return

    const userMessage = { role: 'user', content: oraInput }
    setOraMessages([...oraMessages, userMessage])
    setOraInput('')
    setOraLoading(true)

    try {
      const response = await fetch(`${ORA_API_URL}/api/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: oraInput,
          history: oraMessages
        })
      })

      if (response.ok) {
        const data = await response.json()
        setOraMessages([...oraMessages, userMessage, { role: 'assistant', content: data.response }])
      } else {
        setOraMessages([...oraMessages, userMessage, { role: 'assistant', content: 'Erreur de connexion à Ora AI.' }])
      }
    } catch (error) {
      setOraMessages([...oraMessages, userMessage, { role: 'assistant', content: 'Erreur de connexion à Ora AI.' }])
    } finally {
      setOraLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
          <p className="mt-4 text-gray-600">Chargement des données...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord - Virunga</h1>
        <p className="text-gray-600">Utilisateur: {userName} | Rôle: {userRole}</p>
      </div>

      {/* Navigation par onglets */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['dashboard', 'activites', 'visites', 'presse', 'newsletter'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as TabType)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab === 'dashboard' && 'Dashboard'}
              {tab === 'activites' && 'Activités'}
              {tab === 'visites' && 'Visites'}
              {tab === 'presse' && 'Presse'}
              {tab === 'newsletter' && 'Newsletter'}
            </button>
          ))}
        </nav>
      </div>

      {/* Contenu des onglets */}
      {activeTab === 'dashboard' && (
        <div>
          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900">Activités</h3>
                <p className="text-2xl font-bold text-green-600">{stats.activites}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900">Visites</h3>
                <p className="text-2xl font-bold text-blue-600">{stats.visites}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900">Presse</h3>
                <p className="text-2xl font-bold text-purple-600">{stats.presse}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900">Newsletter</h3>
                <p className="text-2xl font-bold text-orange-600">{stats.newsletter}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900">Limites</h3>
                <p className="text-2xl font-bold text-red-600">{stats.limites}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-900">Terrains</h3>
                <p className="text-2xl font-bold text-indigo-600">{stats.terrains}</p>
              </div>
            </div>
          )}

          {/* Tableau des activités récentes */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Activités Récentes</h2>
              <p className="text-sm text-gray-600">Données de l'API: {activitesData.length} activités trouvées</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Secteur</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organisateur</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participants</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {activitesData.slice(0, 10).map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Date || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item["Type d'activité"] || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Secteur || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Organisateur || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {parseInt(item["Nombre hommes"] || 0) + parseInt(item["Nombre femmes"] || 0) + parseInt(item["Nombre enfants"] || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {activitesData.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Aucune activité trouvée dans les données de l'API
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'activites' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Toutes les Activités</h2>
            <p className="text-sm text-gray-600">Données de l'API: {activitesData.length} activités trouvées</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Secteur</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organisateur</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hommes</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Femmes</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Enfants</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {activitesData.map((item, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Date || ''}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item["Type d'activité"] || ''}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Secteur || ''}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.Organisateur || ''}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item["Nombre hommes"] || 0}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item["Nombre femmes"] || 0}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item["Nombre enfants"] || 0}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {parseInt(item["Nombre hommes"] || 0) + parseInt(item["Nombre femmes"] || 0) + parseInt(item["Nombre enfants"] || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {activitesData.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                Aucune activité trouvée dans les données de l'API
              </div>
            )}
          </div>
        </div>
      )}

      {/* Assistant Ora */}
      <div className="fixed bottom-4 right-4 z-50">
        <div className="bg-white rounded-lg shadow-lg p-4 max-w-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Assistant Ora</h3>
          <div className="space-y-2">
            {oraMessages.map((message, index) => (
              <div key={index} className={`p-2 rounded ${message.role === 'user' ? 'bg-blue-100 ml-8' : 'bg-gray-100'}`}>
                <p className="text-sm">{message.content}</p>
              </div>
            ))}
          </div>
          <div className="flex space-x-2">
            <input
              type="text"
              value={oraInput}
              onChange={(e) => setOraInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendOraMessage()}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Posez votre question..."
              disabled={oraLoading}
            />
            <button
              onClick={sendOraMessage}
              disabled={oraLoading}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
            >
              {oraLoading ? 'Envoi...' : 'Envoyer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
