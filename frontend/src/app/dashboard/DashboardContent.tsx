'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import KPICard from '@/components/KPICard'
import { AdvancedTable, TableColumn } from '@/components/advanced-table'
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

const dashboardColumns: TableColumn[] = [
  { id: 'Date', header: 'Date', sortable: true, filterable: true },
  { id: 'Type', header: 'Type', sortable: true, filterable: true },
  { id: 'Secteur', header: 'Secteur', sortable: true, filterable: true },
  { id: 'Organisateur', header: 'Organisateur', sortable: true, filterable: true },
  { id: 'Total', header: 'Total', sortable: true, filterable: true }
]

const activitesColumns: TableColumn[] = [
  { id: 'Date', header: 'Date', sortable: true, filterable: true },
  { id: 'Type', header: 'Type', sortable: true, filterable: true },
  { id: 'Secteur', header: 'Secteur', sortable: true, filterable: true },
  { id: 'Organisateur', header: 'Organisateur', sortable: true, filterable: true },
  { id: 'Hommes', header: 'Hommes', sortable: true, filterable: true },
  { id: 'Femmes', header: 'Femmes', sortable: true, filterable: true },
  { id: 'Enfants', header: 'Enfants', sortable: true, filterable: true },
  { id: 'Total', header: 'Total', sortable: true, filterable: true }
]

const visitesColumns: TableColumn[] = [
  { id: 'Date', header: 'Date', sortable: true, filterable: true },
  { id: 'Type', header: 'Type', sortable: true, filterable: true },
  { id: 'Groupe', header: 'Groupe', sortable: true, filterable: true },
  { id: 'Nombre', header: 'Nombre', sortable: true, filterable: true },
  { id: 'Durée', header: 'Durée', sortable: true, filterable: true },
  { id: 'Secteur', header: 'Secteur', sortable: true, filterable: true }
]

const presseColumns: TableColumn[] = [
  { id: 'Date', header: 'Date', sortable: true, filterable: true },
  { id: 'Titre', header: 'Titre', sortable: true, filterable: true },
  { id: 'Média', header: 'Média', sortable: true, filterable: true },
  { id: 'Thème', header: 'Thème', sortable: true, filterable: true },
  { id: 'Secteur', header: 'Secteur', sortable: true, filterable: true },
  { id: 'Statut', header: 'Statut', sortable: true, filterable: true }
]

const terrainsColumns: TableColumn[] = [
  { id: 'Site', header: 'Site', sortable: true, filterable: true },
  { id: 'Secteur', header: 'Secteur', sortable: true, filterable: true },
  { id: 'Type', header: 'Type', sortable: true, filterable: true },
  { id: 'Superficie', header: 'Superficie', sortable: true, filterable: true },
  { id: 'Statut', header: 'Statut', sortable: true, filterable: true }
]

export default function DashboardContent() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')
  const [stats, setStats] = useState<Stats | null>(null)
  const [activitesData, setActivitesData] = useState<any[]>([])
  const [terrainsData, setTerrainsData] = useState<any[]>([])
  const [visitesData, setVisitesData] = useState<any[]>([])
  const [presseData, setPresseData] = useState<any[]>([])
  const [limitesData, setLimitesData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('Emmanuel M.')
  const [userRole, setUserRole] = useState('owner')

  useEffect(() => {
    fetchData()
    const user = localStorage.getItem('userName') || 'Emmanuel M.'
    const role = localStorage.getItem('userRole') || 'owner'
    setUserName(user)
    setUserRole(role)
  }, [])

  const fetchData = async () => {
    try {
      const [statsRes, activitesRes, terrainsRes, visitesRes, presseRes] = await Promise.all([
        fetch(`${API_URL}/api/v1/stats`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/activites`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/terrains`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/visites`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/presse`).catch(() => null),
      ])

      if (statsRes?.ok) {
        const statsData = await statsRes.json()
        setStats(statsData.stats)
      } else {
        setStats({
          activites: 0, visites: 0, presse: 0,
          newsletter: 0, limites: 0, terrains: 0
        })
      }

      if (activitesRes?.ok) {
        const data = await activitesRes.json()
        setActivitesData(data.data || [])
      } else {
        setActivitesData([])
      }

      if (terrainsRes?.ok) {
        const data = await terrainsRes.json()
        setTerrainsData(data.data || [])
      } else {
        setTerrainsData([])
      }

      if (visitesRes?.ok) {
        const data = await visitesRes.json()
        setVisitesData(data.data || [])
      } else {
        setVisitesData([])
      }

      if (presseRes?.ok) {
        const data = await presseRes.json()
        setPresseData(data.data || [])
      } else {
        setPresseData([])
      }

    } catch (error) {
      console.error('Error fetching data:', error)
      setStats({
        activites: 0, visites: 0, presse: 0,
        newsletter: 0, limites: 0, terrains: 0
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab as TabType)} userName={userName} userRole={userRole}>
      {activeTab === 'dashboard' && (
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Tableau de Bord - Virunga</h1>
          
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
              <KPICard title="Activités" value={stats.activites} />
              <KPICard title="Visites" value={stats.visites} />
              <KPICard title="Presse" value={stats.presse} />
              <KPICard title="Newsletter" value={stats.newsletter} />
              <KPICard title="Limites" value={stats.limites} />
              <KPICard title="Terrains" value={stats.terrains} />
            </div>
          )}

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Activités Récentes</h2>
              <p className="text-sm text-gray-600">{activitesData.length} activités trouvées</p>
            </div>
            <AdvancedTable data={activitesData.slice(0, 10)} columns={dashboardColumns} />
          </div>
        </div>
      )}

      {activeTab === 'activites' && (
        <div className="p-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Toutes les Activités</h2>
              <p className="text-sm text-gray-600">{activitesData.length} activités trouvées</p>
            </div>
            <AdvancedTable data={activitesData} columns={activitesColumns} />
          </div>
        </div>
      )}

      {activeTab === 'visites' && (
        <div className="p-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Visites</h2>
              <p className="text-sm text-gray-600">{visitesData.length} visites trouvées</p>
            </div>
            <AdvancedTable data={visitesData} columns={visitesColumns} />
          </div>
        </div>
      )}

      {activeTab === 'presse' && (
        <div className="p-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Presse</h2>
              <p className="text-sm text-gray-600">{presseData.length} articles trouvés</p>
            </div>
            <AdvancedTable data={presseData} columns={presseColumns} />
          </div>
        </div>
      )}

      {activeTab === 'terrains' && (
        <div className="p-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Terrains</h2>
              <p className="text-sm text-gray-600">{terrainsData.length} terrains trouvés</p>
            </div>
            <AdvancedTable data={terrainsData} columns={terrainsColumns} />
          </div>
        </div>
      )}

      {activeTab === 'limites' && (
        <div className="p-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Limites</h2>
            </div>
            <MapLimites data={limitesData} />
          </div>
        </div>
      )}

      <div className="fixed bottom-4 right-4 z-50">
        <OraFloatingChat oraApiUrl={ORA_API_URL} />
      </div>
    </DashboardLayout>
  )
}
