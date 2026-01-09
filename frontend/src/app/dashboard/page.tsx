'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import CountUp from '@/components/CountUp'
import ExportButton from '@/components/ExportButton'
import KPICard from '@/components/KPICard'
import KeyboardShortcutsHelp from '@/components/KeyboardShortcutsHelp'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { usePresentation } from '@/components/PresentationMode'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import dynamic from 'next/dynamic'

// Import dynamique pour éviter les erreurs SSR avec Leaflet
const MapLimites = dynamic(() => import('@/components/MapLimites'), { ssr: false })

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'
const ORA_API_URL = 'https://ora-ai-assistant-330868703848.europe-west1.run.app'

interface Stats {
  activites: number
  visites: number
  presse: number
  newsletter: number
  limites: number
  terrains: number
}

type TabType = 'dashboard' | 'activites' | 'contenu-media' | 'terrains' | 'visites' | 'presse' | 'newsletter' | 'limites' | 'ora'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')
  const [stats, setStats] = useState<Stats | null>(null)
  const [activitesData, setActivitesData] = useState<any[]>([])
  const [terrainsData, setTerrainsData] = useState<any[]>([])
  const [visitesData, setVisitesData] = useState<any[]>([])
  const [presseData, setPresseData] = useState<any[]>([])
  const [newsletterCampaigns, setNewsletterCampaigns] = useState<any[]>([])
  const [contenuMediaData, setContenuMediaData] = useState<any[]>([])
  const [limitesData, setLimitesData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('Emmanuel M.')
  const [userRole, setUserRole] = useState('owner') // owner, admin, viewer

  // Ora Chat
  const [oraMessages, setOraMessages] = useState<any[]>([])
  const [oraInput, setOraInput] = useState('')
  const [oraLoading, setOraLoading] = useState(false)

  // Keyboard shortcuts & presentation
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false)
  const { startPresentation } = usePresentation()

  // Keyboard shortcuts setup
  useKeyboardShortcuts([
    {
      key: 'p',
      ctrlKey: true,
      action: () => startPresentation(),
      description: 'Mode présentation'
    },
    {
      key: '?',
      action: () => setShowShortcutsHelp(!showShortcutsHelp),
      description: 'Afficher l\'aide'
    },
    {
      key: 'Escape',
      action: () => setShowShortcutsHelp(false),
      description: 'Fermer l\'aide'
    },
    {
      key: 'g+d',
      action: () => setActiveTab('dashboard'),
      description: 'Aller au Dashboard'
    },
    {
      key: 'g+a',
      action: () => setActiveTab('activites'),
      description: 'Aller aux Activités'
    },
    {
      key: 'g+v',
      action: () => setActiveTab('visites'),
      description: 'Aller aux Visites'
    },
    {
      key: 'g+p',
      action: () => setActiveTab('presse'),
      description: 'Aller à la Presse'
    },
    {
      key: 'g+n',
      action: () => setActiveTab('newsletter'),
      description: 'Aller à la Newsletter'
    },
    {
      key: 'g+l',
      action: () => setActiveTab('limites'),
      description: 'Aller aux Limites'
    },
    {
      key: 'g+o',
      action: () => setActiveTab('ora'),
      description: 'Aller à Ora'
    }
  ])

  useEffect(() => {
    fetchData()
    const user = localStorage.getItem('userName') || 'Utilisateur'
    const role = localStorage.getItem('userRole') || 'viewer'
    setUserName(user)
    setUserRole(role)
  }, [])

  const fetchData = async () => {
    try {
      // Essayer de charger depuis l'API, sinon utiliser des données de démo
      const [statsRes, activitesRes, terrainsRes, visitesRes, presseRes] = await Promise.all([
        fetch(`${API_URL}/api/v1/stats`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/activites`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/terrains`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/visites`).catch(() => null),
        fetch(`${API_URL}/api/v1/data/presse`).catch(() => null),
      ])

      // Stats - Données de démo si API non disponible
      if (statsRes?.ok) {
        const statsData = await statsRes.json()
        setStats(statsData.stats)
      } else {
        // Données de démo
        setStats({
          activites: 127,
          visites: 2847,
          presse: 34,
          newsletter: 1256,
          limites: 89,
          terrains: 156
        })
      }

      // Activités - Données de démo (6 mois de données)
      if (activitesRes?.ok) {
        const data = await activitesRes.json()
        setActivitesData(data.data || [])
      } else {
        setActivitesData([
          // Janvier 2025
          { 'Date': '2025-01-15', 'Mois': '2025-01', "Type d'activité": 'Sensibilisation', 'Secteur': 'Mikeno', 'Organisateur': 'PNVi', 'Nombre hommes': '45', 'Nombre femmes': '38', 'Nombre enfants': '22' },
          { 'Date': '2025-01-12', 'Mois': '2025-01', "Type d'activité": 'Formation', 'Secteur': 'Nyiragongo', 'Organisateur': 'WWF', 'Nombre hommes': '28', 'Nombre femmes': '32', 'Nombre enfants': '15' },
          { 'Date': '2025-01-08', 'Mois': '2025-01', "Type d'activité": 'Patrouille', 'Secteur': 'Tongo', 'Organisateur': 'PNVi', 'Nombre hommes': '15', 'Nombre femmes': '8', 'Nombre enfants': '0' },
          { 'Date': '2025-01-05', 'Mois': '2025-01', "Type d'activité": 'Reboisement', 'Secteur': 'Mikeno', 'Organisateur': 'PNVi', 'Nombre hommes': '52', 'Nombre femmes': '48', 'Nombre enfants': '30' },

          // Décembre 2024
          { 'Date': '2024-12-20', 'Mois': '2024-12', "Type d'activité": 'Sensibilisation', 'Secteur': 'Djomba', 'Organisateur': 'PNVi', 'Nombre hommes': '35', 'Nombre femmes': '42', 'Nombre enfants': '18' },
          { 'Date': '2024-12-15', 'Mois': '2024-12', "Type d'activité": 'Formation', 'Secteur': 'Bukima', 'Organisateur': 'WWF', 'Nombre hommes': '20', 'Nombre femmes': '25', 'Nombre enfants': '10' },
          { 'Date': '2024-12-10', 'Mois': '2024-12', "Type d'activité": 'Distribution', 'Secteur': 'Nyiragongo', 'Organisateur': 'PNVi', 'Nombre hommes': '60', 'Nombre femmes': '70', 'Nombre enfants': '45' },
          { 'Date': '2024-12-05', 'Mois': '2024-12', "Type d'activité": 'Réunion', 'Secteur': 'Tongo', 'Organisateur': 'PNVi', 'Nombre hommes': '30', 'Nombre femmes': '28', 'Nombre enfants': '5' },

          // Novembre 2024
          { 'Date': '2024-11-25', 'Mois': '2024-11', "Type d'activité": 'Sensibilisation', 'Secteur': 'Mikeno', 'Organisateur': 'PNVi', 'Nombre hommes': '40', 'Nombre femmes': '35', 'Nombre enfants': '20' },
          { 'Date': '2024-11-18', 'Mois': '2024-11', "Type d'activité": 'Formation', 'Secteur': 'Bukima', 'Organisateur': 'ICCN', 'Nombre hommes': '25', 'Nombre femmes': '30', 'Nombre enfants': '12' },
          { 'Date': '2024-11-10', 'Mois': '2024-11', "Type d'activité": 'Patrouille', 'Secteur': 'Djomba', 'Organisateur': 'PNVi', 'Nombre hommes': '12', 'Nombre femmes': '8', 'Nombre enfants': '0' },

          // Octobre 2024
          { 'Date': '2024-10-22', 'Mois': '2024-10', "Type d'activité": 'Reboisement', 'Secteur': 'Nyiragongo', 'Organisateur': 'PNVi', 'Nombre hommes': '55', 'Nombre femmes': '50', 'Nombre enfants': '35' },
          { 'Date': '2024-10-15', 'Mois': '2024-10', "Type d'activité": 'Sensibilisation', 'Secteur': 'Tongo', 'Organisateur': 'WWF', 'Nombre hommes': '38', 'Nombre femmes': '40', 'Nombre enfants': '22' },
          { 'Date': '2024-10-08', 'Mois': '2024-10', "Type d'activité": 'Formation', 'Secteur': 'Mikeno', 'Organisateur': 'PNVi', 'Nombre hommes': '22', 'Nombre femmes': '28', 'Nombre enfants': '15' },
          { 'Date': '2024-10-03', 'Mois': '2024-10', "Type d'activité": 'Distribution', 'Secteur': 'Bukima', 'Organisateur': 'PNVi', 'Nombre hommes': '48', 'Nombre femmes': '52', 'Nombre enfants': '28' },

          // Septembre 2024
          { 'Date': '2024-09-20', 'Mois': '2024-09', "Type d'activité": 'Sensibilisation', 'Secteur': 'Djomba', 'Organisateur': 'PNVi', 'Nombre hommes': '42', 'Nombre femmes': '38', 'Nombre enfants': '25' },
          { 'Date': '2024-09-12', 'Mois': '2024-09', "Type d'activité": 'Réunion', 'Secteur': 'Nyiragongo', 'Organisateur': 'ICCN', 'Nombre hommes': '35', 'Nombre femmes': '30', 'Nombre enfants': '8' },
          { 'Date': '2024-09-05', 'Mois': '2024-09', "Type d'activité": 'Patrouille', 'Secteur': 'Tongo', 'Organisateur': 'PNVi', 'Nombre hommes': '18', 'Nombre femmes': '10', 'Nombre enfants': '0' },

          // Août 2024
          { 'Date': '2024-08-25', 'Mois': '2024-08', "Type d'activité": 'Formation', 'Secteur': 'Mikeno', 'Organisateur': 'WWF', 'Nombre hommes': '30', 'Nombre femmes': '35', 'Nombre enfants': '18' },
          { 'Date': '2024-08-18', 'Mois': '2024-08', "Type d'activité": 'Sensibilisation', 'Secteur': 'Bukima', 'Organisateur': 'PNVi', 'Nombre hommes': '45', 'Nombre femmes': '42', 'Nombre enfants': '20' },
          { 'Date': '2024-08-10', 'Mois': '2024-08', "Type d'activité": 'Reboisement', 'Secteur': 'Djomba', 'Organisateur': 'PNVi', 'Nombre hommes': '50', 'Nombre femmes': '48', 'Nombre enfants': '32' },
          { 'Date': '2024-08-03', 'Mois': '2024-08', "Type d'activité": 'Distribution', 'Secteur': 'Nyiragongo', 'Organisateur': 'PNVi', 'Nombre hommes': '40', 'Nombre femmes': '45', 'Nombre enfants': '25' },
        ])
      }

      // Terrains
      if (terrainsRes?.ok) {
        const data = await terrainsRes.json()
        setTerrainsData(data.data || [])
      }

      // Visites
      if (visitesRes?.ok) {
        const data = await visitesRes.json()
        setVisitesData(data.data || [])
      }

      // Presse
      if (presseRes?.ok) {
        const data = await presseRes.json()
        setPresseData(data.data || [])
      }

      // Mock newsletter campaigns
      setNewsletterCampaigns([
        { id: 1, titre: 'Newsletter Décembre 2024', theme: 'Conservation', sent_at: '2024-12-15', total_recipients: 245, opens: 189, clicks: 67 },
        { id: 2, titre: 'Newsletter Novembre 2024', theme: 'Communauté', sent_at: '2024-11-15', total_recipients: 238, opens: 175, clicks: 54 },
        { id: 3, titre: 'Newsletter Octobre 2024', theme: 'Tourisme', sent_at: '2024-10-15', total_recipients: 230, opens: 168, clicks: 49 },
      ])

      // Mock contenu media data (6 mois)
      setContenuMediaData([
        // Janvier 2025
        { 'Date': '2025-01-18', 'Mois': '2025-01', 'Type': 'Video', 'Titre': 'Patrouille Mikeno', 'Secteur': 'Mikeno', 'Statut': 'Publié', 'Vues': '1245' },
        { 'Date': '2025-01-10', 'Mois': '2025-01', 'Type': 'Photo', 'Titre': 'Formation Rangers', 'Secteur': 'Nyiragongo', 'Statut': 'Publié', 'Vues': '856' },
        { 'Date': '2025-01-05', 'Mois': '2025-01', 'Type': 'Article', 'Titre': 'Reboisement Communautaire', 'Secteur': 'Djomba', 'Statut': 'En cours', 'Vues': '0' },

        // Décembre 2024
        { 'Date': '2024-12-22', 'Mois': '2024-12', 'Type': 'Video', 'Titre': 'Gorilles de Montagne', 'Secteur': 'Bukima', 'Statut': 'Publié', 'Vues': '3245' },
        { 'Date': '2024-12-15', 'Mois': '2024-12', 'Type': 'Photo', 'Titre': 'Sensibilisation Écoles', 'Secteur': 'Tongo', 'Statut': 'Publié', 'Vues': '1102' },
        { 'Date': '2024-12-08', 'Mois': '2024-12', 'Type': 'Article', 'Titre': 'Protection Biodiversité', 'Secteur': 'Mikeno', 'Statut': 'Publié', 'Vues': '2145' },

        // Novembre 2024
        { 'Date': '2024-11-25', 'Mois': '2024-11', 'Type': 'Video', 'Titre': 'Volcan Nyiragongo', 'Secteur': 'Nyiragongo', 'Statut': 'Publié', 'Vues': '4532' },
        { 'Date': '2024-11-18', 'Mois': '2024-11', 'Type': 'Photo', 'Titre': 'Tourisme Durable', 'Secteur': 'Djomba', 'Statut': 'Publié', 'Vues': '1876' },
        { 'Date': '2024-11-10', 'Mois': '2024-11', 'Type': 'Article', 'Titre': 'Partenariat Local', 'Secteur': 'Bukima', 'Statut': 'Publié', 'Vues': '945' },

        // Octobre 2024
        { 'Date': '2024-10-20', 'Mois': '2024-10', 'Type': 'Video', 'Titre': 'Conservation Faune', 'Secteur': 'Mikeno', 'Statut': 'Publié', 'Vues': '2876' },
        { 'Date': '2024-10-12', 'Mois': '2024-10', 'Type': 'Photo', 'Titre': 'Réunion Communauté', 'Secteur': 'Tongo', 'Statut': 'Publié', 'Vues': '1234' },
        { 'Date': '2024-10-05', 'Mois': '2024-10', 'Type': 'Article', 'Titre': 'Éducation Environnement', 'Secteur': 'Nyiragongo', 'Statut': 'Publié', 'Vues': '1567' },

        // Septembre 2024
        { 'Date': '2024-09-22', 'Mois': '2024-09', 'Type': 'Video', 'Titre': 'Projet Apiculture', 'Secteur': 'Djomba', 'Statut': 'Publié', 'Vues': '1987' },
        { 'Date': '2024-09-15', 'Mois': '2024-09', 'Type': 'Photo', 'Titre': 'Récolte Miel', 'Secteur': 'Bukima', 'Statut': 'Publié', 'Vues': '1432' },
        { 'Date': '2024-09-08', 'Mois': '2024-09', 'Type': 'Article', 'Titre': 'Agriculture Durable', 'Secteur': 'Mikeno', 'Statut': 'Publié', 'Vues': '1098' },

        // Août 2024
        { 'Date': '2024-08-25', 'Mois': '2024-08', 'Type': 'Video', 'Titre': 'Inauguration Centre', 'Secteur': 'Tongo', 'Statut': 'Publié', 'Vues': '3456' },
        { 'Date': '2024-08-18', 'Mois': '2024-08', 'Type': 'Photo', 'Titre': 'Formation Femmes', 'Secteur': 'Nyiragongo', 'Statut': 'Publié', 'Vues': '2145' },
        { 'Date': '2024-08-10', 'Mois': '2024-08', 'Type': 'Article', 'Titre': 'Impact Communautaire', 'Secteur': 'Djomba', 'Statut': 'Publié', 'Vues': '1876' },
      ])

      // Mock limites GPS data
      setLimitesData([
        { 'Wpt_Id': 'BP001', 'Site': 'Mikeno', 'Secteur': 'Sud', 'Catégorie': 'Borne Primaire', 'Latitude': '-1.4589', 'Longitude': '29.4532', 'Date': '2024-01-15' },
        { 'Wpt_Id': 'BP002', 'Site': 'Nyiragongo', 'Secteur': 'Centre', 'Catégorie': 'Borne Primaire', 'Latitude': '-1.5208', 'Longitude': '29.2500', 'Date': '2024-01-20' },
        { 'Wpt_Id': 'BP003', 'Site': 'Bukima', 'Secteur': 'Nord', 'Catégorie': 'Borne Primaire', 'Latitude': '-1.3500', 'Longitude': '29.5000', 'Date': '2024-02-10' },
        { 'Wpt_Id': 'BP004', 'Site': 'Djomba', 'Secteur': 'Nord-Ouest', 'Catégorie': 'Borne Primaire', 'Latitude': '-1.3200', 'Longitude': '29.3800', 'Date': '2024-02-15' },
        { 'Wpt_Id': 'BP005', 'Site': 'Tongo', 'Secteur': 'Est', 'Catégorie': 'Borne Primaire', 'Latitude': '-1.4800', 'Longitude': '29.5800', 'Date': '2024-03-05' },
        { 'Wpt_Id': 'BS001', 'Site': 'Mikeno', 'Secteur': 'Sud', 'Catégorie': 'Borne Secondaire', 'Latitude': '-1.4700', 'Longitude': '29.4650', 'Date': '2024-03-12' },
        { 'Wpt_Id': 'BS002', 'Site': 'Nyiragongo', 'Secteur': 'Centre', 'Catégorie': 'Borne Secondaire', 'Latitude': '-1.5300', 'Longitude': '29.2650', 'Date': '2024-03-18' },
        { 'Wpt_Id': 'BS003', 'Site': 'Bukima', 'Secteur': 'Nord', 'Catégorie': 'Borne Secondaire', 'Latitude': '-1.3600', 'Longitude': '29.5100', 'Date': '2024-04-05' },
      ])
    } catch (error) {
      console.error('Error fetching data:', error)
      // Fallback sur données de démo en cas d'erreur
      setStats({
        activites: 127,
        visites: 2847,
        presse: 34,
        newsletter: 1256,
        limites: 89,
        terrains: 156
      })
    } finally {
      setLoading(false)
    }
  }

  const getTotalParticipants = () => {
    return activitesData.reduce((sum, item) => {
      const h = parseInt(item['Nombre hommes'] || 0)
      const f = parseInt(item['Nombre femmes'] || 0)
      const e = parseInt(item['Nombre enfants'] || 0)
      return sum + h + f + e
    }, 0)
  }

  const getMonthlyActivites = () => {
    const monthly: { [key: string]: number } = {}
    activitesData.forEach((item: any) => {
      const date = item['Date'] || item['Mois']
      if (date) {
        const month = date.substring(0, 7)
        monthly[month] = (monthly[month] || 0) + 1
      }
    })
    return Object.entries(monthly)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
  }

  const sendOraMessage = async () => {
    if (!oraInput.trim()) return

    const userMessage = { role: 'user', content: oraInput }
    setOraMessages([...oraMessages, userMessage])
    setOraInput('')
    setOraLoading(true)

    try {
      const response = await fetch(`${ORA_API_URL}/chat`, {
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
      <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab as any} userName={userName}>
        <div className="flex items-center justify-center h-full">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 rounded-full animate-spin border-white border-t-transparent"></div>
            <div className="text-xl text-white">Chargement des données...</div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  const monthlyData = getMonthlyActivites()
  const totalParticipants = getTotalParticipants()

  const chartData = {
    labels: monthlyData.map(([month]) => {
      const [year, monthNum] = month.split('-')
      const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
      return monthNames[parseInt(monthNum) - 1]
    }),
    datasets: [
      {
        label: 'Activités',
        data: monthlyData.map(([, count]) => count),
        borderColor: '#ffffff',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 1.5,
        pointBackgroundColor: '#0A0A0A',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0A0A0A',
        titleColor: '#ffffff',
        bodyColor: '#a1a1aa',
        borderColor: '#1F1F1F',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.03)', drawBorder: false },
        ticks: { color: '#71717a', font: { size: 10, family: 'JetBrains Mono' } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.03)', drawBorder: false },
        ticks: { color: '#71717a', font: { size: 10, family: 'JetBrains Mono' } }
      }
    }
  }

  return (
    <DashboardLayout
      activeTab={activeTab}
      onTabChange={setActiveTab as any}
      userName={userName}
      title={activeTab === 'dashboard' ? 'Vue Générale' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
      subtitle={activeTab === 'dashboard' ? 'Tableau de Bord' : 'Données'}
    >
      <div className="max-w-6xl mx-auto space-y-6">

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <>
            {/* Welcome Message */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-8 text-center">
              <p className="text-lg leading-relaxed text-zinc-200">
                Au Parc National des Virunga, nous accordons une importance particulière aux relations
                avec les communautés riveraines et l'ensemble de nos parties prenantes.
              </p>
              <p className="text-lg leading-relaxed mt-3 text-zinc-200">
                En parcourant cette interface, vous le découvrirez très rapidement.
              </p>
              <p className="mt-6 font-bold text-2xl text-virunga-green">
                C'est parti! 😊
              </p>
            </div>

            {/* Top Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <KPICard
                title="Activités Terrain"
                value={stats?.activites || 0}
                trend="up"
                trendValue="+12%"
                trendLabel="ce mois"
                sparklineData={[45, 52, 48, 58, 65, 72]}
                progress={72}
                progressLabel="Objectif mensuel"
                icon={
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                }
              />

              <KPICard
                title="Participants"
                value={totalParticipants}
                trend="up"
                trendValue="+18%"
                trendLabel="vs mois dernier"
                sparklineData={[12000, 13500, 14200, 15800, 16500, totalParticipants]}
                progress={85}
                progressLabel="Objectif annuel"
                icon={
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                }
              />

              <KPICard
                title="Articles Presse"
                value={stats?.presse || 0}
                trend="down"
                trendValue="-5%"
                trendLabel="cette semaine"
                sparklineData={[28, 32, 35, 30, 26, stats?.presse || 24]}
                icon={
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                }
              />

              <button className="bg-white border border-white rounded-lg p-4 flex flex-col items-center justify-center h-32 text-black hover:bg-zinc-200 transition-colors gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-xs font-medium">Nouveau Rapport</span>
              </button>
            </div>

            {/* Main Chart */}
            <div className="bg-surfaceHighlight/30 border border-border rounded-lg p-5">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-medium text-white">Évolution des Activités (6 derniers mois)</h3>
                <div className="flex bg-surface border border-border rounded-md p-0.5">
                  <button className="px-2 py-0.5 text-[10px] text-white bg-zinc-800 rounded shadow-sm">6M</button>
                  <button className="px-2 py-0.5 text-[10px] text-zinc-500 hover:text-zinc-300">1A</button>
                  <button className="px-2 py-0.5 text-[10px] text-zinc-500 hover:text-zinc-300">Tout</button>
                </div>
              </div>
              <div className="w-full h-[300px]">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>
          </>
        )}

        {/* ACTIVITES TAB */}
        {activeTab === 'activites' && (
          <div className="space-y-4">
            {/* Évolution Temporelle */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <h3 className="text-sm font-medium text-white mb-4">Évolution des Activités (6 mois)</h3>
              <div className="w-full h-[250px]">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>

            {/* Table de données */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-white">Activités Terrain</h3>
                  <div className="text-zinc-400 text-sm mt-1">
                    Total: {activitesData.length} activités | Participants: {totalParticipants}
                  </div>
                </div>
                <ExportButton
                  data={activitesData}
                  filename="Activites_Terrain"
                  title="Activités Terrain - Virunga"
                />
              </div>
              <div className="mt-4 max-h-[500px] overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-surfaceHighlight sticky top-0">
                    <tr className="text-left text-zinc-500">
                      <th className="p-2">Date</th>
                      <th className="p-2">Type</th>
                      <th className="p-2">Secteur</th>
                      <th className="p-2">Organisateur</th>
                      <th className="p-2">Participants</th>
                    </tr>
                  </thead>
                  <tbody className="text-zinc-300">
                    {activitesData.slice(0, 50).map((item, i) => {
                      const total = parseInt(item['Nombre hommes'] || 0) + parseInt(item['Nombre femmes'] || 0) + parseInt(item['Nombre enfants'] || 0)
                      return (
                        <tr key={i} className="border-t border-border hover:bg-surfaceHighlight/30">
                          <td className="p-2">{item['Date'] || item['Mois']}</td>
                          <td className="p-2">{item["Type d'activité"] || item['Type']}</td>
                          <td className="p-2">{item['Secteur']}</td>
                          <td className="p-2">{item['Organisateur']}</td>
                          <td className="p-2">{total}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* NEWSLETTER TAB */}
        {activeTab === 'newsletter' && (
          <div className="space-y-4">
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white">Newsletter - Campagnes</h3>
                <ExportButton
                  data={newsletterCampaigns}
                  filename="Newsletter_Campagnes"
                  title="Campagnes Newsletter - Virunga"
                />
              </div>

              {userRole === 'owner' ? (
                <div className="space-y-3">
                  {newsletterCampaigns.map(campaign => (
                    <div key={campaign.id} className="bg-surface border border-border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="text-white font-medium">{campaign.titre}</h4>
                          <p className="text-zinc-500 text-xs">Theme: {campaign.theme} • Envoyée le {campaign.sent_at}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-white text-xl font-mono">{campaign.total_recipients}</div>
                          <div className="text-zinc-500 text-[10px]">Destinataires</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div className="bg-surfaceHighlight/50 p-3 rounded">
                          <div className="text-emerald-500 text-lg font-mono">{campaign.opens}</div>
                          <div className="text-zinc-500 text-[10px]">Ouvertures ({Math.round(campaign.opens / campaign.total_recipients * 100)}%)</div>
                        </div>
                        <div className="bg-surfaceHighlight/50 p-3 rounded">
                          <div className="text-blue-500 text-lg font-mono">{campaign.clicks}</div>
                          <div className="text-zinc-500 text-[10px]">Clics ({Math.round(campaign.clicks / campaign.opens * 100)}%)</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-zinc-400 text-sm mb-4">Vue limitée aux statistiques globales</div>
                  {newsletterCampaigns.map(campaign => (
                    <div key={campaign.id} className="bg-surface border border-border rounded-lg p-4 flex justify-between items-center">
                      <div>
                        <div className="text-white font-medium">{campaign.titre}</div>
                        <div className="text-zinc-500 text-xs">Theme: {campaign.theme}</div>
                      </div>
                      <div className="text-zinc-400 text-sm">{campaign.sent_at}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ORA AI TAB */}
        {activeTab === 'ora' && (
          <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4 h-[600px] flex flex-col">
            <h3 className="text-sm font-medium text-white mb-4">Assistant IA - Ora</h3>

            {/* Restriction pour viewers */}
            {userRole === 'viewer' ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="bg-surface border border-border rounded-lg p-6 max-w-md text-center">
                  <div className="text-4xl mb-4">🔒</div>
                  <h4 className="text-white font-medium mb-2">Accès Restreint</h4>
                  <p className="text-zinc-400 text-sm mb-4">
                    L'assistant Ora est réservé aux administrateurs et propriétaires du système.
                  </p>
                  <div className="bg-surfaceHighlight/50 border border-border rounded p-3 text-xs">
                    <p className="text-zinc-300 mb-1">Pour obtenir l'accès, contactez :</p>
                    <p className="text-white font-medium">Bienvenu Bwende</p>
                    <p className="text-virunga-green">owner@virunga.org</p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                  {oraMessages.length === 0 ? (
                    <div className="text-center text-zinc-300 mt-20">
                      <p className="text-lg font-medium mb-2">
                        Bonjour {userName === 'Emmanuel M.' ? 'Bienvenu' : userName} ! 😊
                      </p>
                      <p className="text-zinc-500">Je suis Ora, ton assistant personnel.</p>
                      <p className="text-zinc-500 mt-1">En quoi puis-je t'aider aujourd'hui ?</p>
                    </div>
                  ) : (
                    oraMessages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg ${msg.role === 'user'
                            ? 'bg-white text-black'
                            : 'bg-surface border border-border text-zinc-300'
                          }`}>
                          {msg.content}
                        </div>
                      </div>
                    ))
                  )}
                  {oraLoading && (
                    <div className="flex justify-start">
                      <div className="bg-surface border border-border p-3 rounded-lg">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-zinc-600 rounded-full animate-pulse"></div>
                          <div className="w-2 h-2 bg-zinc-600 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                          <div className="w-2 h-2 bg-zinc-600 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={oraInput}
                    onChange={(e) => setOraInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendOraMessage()}
                    placeholder="Tapez votre message..."
                    className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 text-sm"
                  />
                  <button
                    onClick={sendOraMessage}
                    disabled={oraLoading}
                    className="bg-white text-black px-4 py-2 rounded-lg hover:bg-zinc-200 transition-colors text-sm font-medium disabled:opacity-50"
                  >
                    Envoyer
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* CONTENU MEDIA TAB */}
        {activeTab === 'contenu-media' && (
          <div className="space-y-4">
            {/* Évolution Temporelle */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <h3 className="text-sm font-medium text-white mb-4">Évolution de la Production (6 mois)</h3>
              <div className="w-full h-[250px]">
                <Line
                  data={{
                    labels: (() => {
                      const monthly: { [key: string]: number } = {}
                      contenuMediaData.forEach((item: any) => {
                        const month = item['Mois']
                        if (month) monthly[month] = (monthly[month] || 0) + 1
                      })
                      return Object.keys(monthly).sort().slice(-6).map(m => {
                        const [year, monthNum] = m.split('-')
                        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
                        return monthNames[parseInt(monthNum) - 1]
                      })
                    })(),
                    datasets: [{
                      label: 'Contenus Créés',
                      data: (() => {
                        const monthly: { [key: string]: number } = {}
                        contenuMediaData.forEach((item: any) => {
                          const month = item['Mois']
                          if (month) monthly[month] = (monthly[month] || 0) + 1
                        })
                        return Object.entries(monthly).sort().slice(-6).map(([, count]) => count)
                      })(),
                      borderColor: '#10b981',
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      fill: true,
                      tension: 0.4,
                      borderWidth: 2,
                      pointBackgroundColor: '#0A0A0A',
                      pointBorderColor: '#10b981',
                      pointBorderWidth: 2,
                      pointRadius: 4,
                      pointHoverRadius: 6,
                    }]
                  }}
                  options={chartOptions}
                />
              </div>
            </div>

            {/* Table de données */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-white">Contenu Média</h3>
                  <div className="text-zinc-400 text-sm mt-1">
                    Total: {contenuMediaData.length} contenus créés
                  </div>
                </div>
                <ExportButton
                  data={contenuMediaData}
                  filename="Contenu_Media"
                  title="Contenu Média - Virunga"
                />
              </div>
              <div className="mt-4 max-h-[500px] overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-surfaceHighlight sticky top-0">
                    <tr className="text-left text-zinc-500">
                      <th className="p-2">Date</th>
                      <th className="p-2">Type</th>
                      <th className="p-2">Titre</th>
                      <th className="p-2">Secteur</th>
                      <th className="p-2">Statut</th>
                      <th className="p-2">Vues</th>
                    </tr>
                  </thead>
                  <tbody className="text-zinc-300">
                    {contenuMediaData.map((item, i) => (
                      <tr key={i} className="border-t border-border hover:bg-surfaceHighlight/30">
                        <td className="p-2">{item['Date']}</td>
                        <td className="p-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] ${
                            item['Type'] === 'Video' ? 'bg-blue-500/20 text-blue-400' :
                            item['Type'] === 'Photo' ? 'bg-purple-500/20 text-purple-400' :
                            'bg-green-500/20 text-green-400'
                          }`}>
                            {item['Type']}
                          </span>
                        </td>
                        <td className="p-2">{item['Titre']}</td>
                        <td className="p-2">{item['Secteur']}</td>
                        <td className="p-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] ${
                            item['Statut'] === 'Publié' ? 'bg-emerald-500/20 text-emerald-400' :
                            'bg-yellow-500/20 text-yellow-400'
                          }`}>
                            {item['Statut']}
                          </span>
                        </td>
                        <td className="p-2 font-mono">{item['Vues']}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* LIMITES TAB */}
        {activeTab === 'limites' && (
          <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-white mb-4">Limites du Parc National des Virunga</h3>
            <div className="h-[600px] rounded-lg overflow-hidden">
              <MapLimites data={limitesData} />
            </div>
          </div>
        )}

        {/* OTHER TABS - Simple placeholders */}
        {(activeTab === 'terrains' || activeTab === 'visites' || activeTab === 'presse') && (
          <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-white mb-4">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h3>
            <div className="text-zinc-400 text-sm">
              Module en cours de développement...
            </div>
          </div>
        )}

      </div>

      {/* Keyboard Shortcuts Help Modal */}
      <KeyboardShortcutsHelp
        isOpen={showShortcutsHelp}
        onClose={() => setShowShortcutsHelp(false)}
      />
    </DashboardLayout>
  )
}
