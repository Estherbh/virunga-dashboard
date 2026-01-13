'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import CountUp from '@/components/CountUp'
import AnimatedExportButton from '@/components/AnimatedExportButton'
import KPICard from '@/components/KPICard'
import KeyboardShortcutsHelp from '@/components/KeyboardShortcutsHelp'
import AnimatedChart from '@/components/AnimatedChart'
import RecentActivitiesTimeline from '@/components/RecentActivitiesTimeline'
import SpotlightLoader from '@/components/SpotlightLoader'
import ChartDownloadButton from '@/components/ChartDownloadButton'
import TabKPI from '@/components/TabKPI'
import HorizontalActivityCard from '@/components/HorizontalActivityCard'
import AdvancedTableExample from '@/components/AdvancedTableExample'
import AdvancedMapExample from '@/components/AdvancedMapExample'
import CustomDashboardExample from '@/components/CustomDashboardExample'
import PeriodComparisonToggle from '@/components/PeriodComparisonToggle'
import MonthlyComparisonIndicators from '@/components/MonthlyComparisonIndicators'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { usePeriodComparison } from '@/hooks/usePeriodComparison'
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
const OraFloatingChat = dynamic(() => import('@/components/OraFloatingChat'), { ssr: false })

// Import des données de démo
import { presseDataDemo } from '@/data/presseData'
import { newsletterDataDemo } from '@/data/newsletterData'
import { terrainVirungaData } from '@/data/terrainData'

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

  // Filtres globaux
  const [filterMois, setFilterMois] = useState<string>('all')
  const [filterActiviteType, setFilterActiviteType] = useState<string>('all')
  const [filterVisiteType, setFilterVisiteType] = useState<string>('all')
  const [filterVisiteOrganisation, setFilterVisiteOrganisation] = useState<string>('all')
  const [filterPresseTon, setFilterPresseTon] = useState<string>('all')
  const [filterPresseTheme, setFilterPresseTheme] = useState<string>('all')
  const [filterPresseMedia, setFilterPresseMedia] = useState<string>('all')
  const [filterNewsletterTheme, setFilterNewsletterTheme] = useState<string>('all')
  const [filterNewsletterSecteur, setFilterNewsletterSecteur] = useState<string>('all')
  const [filterContenuMois, setFilterContenuMois] = useState<string>('all')
  const [filterContenuType, setFilterContenuType] = useState<string>('all')
  const [filterContenuSecteur, setFilterContenuSecteur] = useState<string>('all')
  const [filterContenuStatut, setFilterContenuStatut] = useState<string>('all')
  const [filterTerrainMois, setFilterTerrainMois] = useState<string>('all')
  const [filterTerrainType, setFilterTerrainType] = useState<string>('all')
  const [filterTerrainTheme, setFilterTerrainTheme] = useState<string>('all')
  const [filterTerrainSecteur, setFilterTerrainSecteur] = useState<string>('all')
  const [filterLimitesMois, setFilterLimitesMois] = useState<string>('all')
  const [filterLimitesCategorie, setFilterLimitesCategorie] = useState<string>('all')
  const [filterLimitesSecteur, setFilterLimitesSecteur] = useState<string>('all')

  // Hook pour la comparaison de périodes
  const {
    selectedPeriod,
    setSelectedPeriod,
    getChartData,
    monthlyComparisons,
    overallComparison
  } = usePeriodComparison()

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

      // Terrains Virunga - Propriétés foncières
      if (terrainsRes?.ok) {
        const data = await terrainsRes.json()
        setTerrainsData(data.data || [])
      } else {
        setTerrainsData(terrainVirungaData)
      }

      // Visites - Données de démo (6 mois)
      if (visitesRes?.ok) {
        const data = await visitesRes.json()
        setVisitesData(data.data || [])
      } else {
        setVisitesData([
          // Janvier 2025
          { 'Date': '2025-01-18', 'Mois': '2025-01', 'Type': 'Touristes', 'Groupe': 'International', 'Nombre': '145', 'Durée': '3 jours', 'Secteur': 'Mikeno' },
          { 'Date': '2025-01-12', 'Mois': '2025-01', 'Type': 'Stagiaires', 'Groupe': 'Universitaires', 'Nombre': '22', 'Durée': '2 semaines', 'Secteur': 'Nyiragongo' },
          { 'Date': '2025-01-05', 'Mois': '2025-01', 'Type': 'Touristes', 'Groupe': 'National', 'Nombre': '68', 'Durée': '1 jour', 'Secteur': 'Bukima' },

          // Décembre 2024
          { 'Date': '2024-12-22', 'Mois': '2024-12', 'Type': 'Touristes', 'Groupe': 'International', 'Nombre': '198', 'Durée': '4 jours', 'Secteur': 'Djomba' },
          { 'Date': '2024-12-15', 'Mois': '2024-12', 'Type': 'Stagiaires', 'Groupe': 'Chercheurs', 'Nombre': '15', 'Durée': '1 mois', 'Secteur': 'Tongo' },
          { 'Date': '2024-12-08', 'Mois': '2024-12', 'Type': 'Touristes', 'Groupe': 'National', 'Nombre': '85', 'Durée': '2 jours', 'Secteur': 'Mikeno' },

          // Novembre 2024
          { 'Date': '2024-11-25', 'Mois': '2024-11', 'Type': 'Touristes', 'Groupe': 'International', 'Nombre': '167', 'Durée': '3 jours', 'Secteur': 'Nyiragongo' },
          { 'Date': '2024-11-18', 'Mois': '2024-11', 'Type': 'Stagiaires', 'Groupe': 'Universitaires', 'Nombre': '28', 'Durée': '3 semaines', 'Secteur': 'Bukima' },
          { 'Date': '2024-11-10', 'Mois': '2024-11', 'Type': 'Touristes', 'Groupe': 'National', 'Nombre': '72', 'Durée': '1 jour', 'Secteur': 'Djomba' },

          // Octobre 2024
          { 'Date': '2024-10-22', 'Mois': '2024-10', 'Type': 'Touristes', 'Groupe': 'International', 'Nombre': '189', 'Durée': '5 jours', 'Secteur': 'Tongo' },
          { 'Date': '2024-10-15', 'Mois': '2024-10', 'Type': 'Stagiaires', 'Groupe': 'Chercheurs', 'Nombre': '18', 'Durée': '6 semaines', 'Secteur': 'Mikeno' },
          { 'Date': '2024-10-08', 'Mois': '2024-10', 'Type': 'Touristes', 'Groupe': 'National', 'Nombre': '95', 'Durée': '2 jours', 'Secteur': 'Nyiragongo' },

          // Septembre 2024
          { 'Date': '2024-09-20', 'Mois': '2024-09', 'Type': 'Touristes', 'Groupe': 'International', 'Nombre': '176', 'Durée': '4 jours', 'Secteur': 'Bukima' },
          { 'Date': '2024-09-15', 'Mois': '2024-09', 'Type': 'Stagiaires', 'Groupe': 'Universitaires', 'Nombre': '25', 'Durée': '2 semaines', 'Secteur': 'Djomba' },
          { 'Date': '2024-09-08', 'Mois': '2024-09', 'Type': 'Touristes', 'Groupe': 'National', 'Nombre': '78', 'Durée': '1 jour', 'Secteur': 'Tongo' },

          // Août 2024
          { 'Date': '2024-08-25', 'Mois': '2024-08', 'Type': 'Touristes', 'Groupe': 'International', 'Nombre': '203', 'Durée': '3 jours', 'Secteur': 'Mikeno' },
          { 'Date': '2024-08-18', 'Mois': '2024-08', 'Type': 'Stagiaires', 'Groupe': 'Chercheurs', 'Nombre': '20', 'Durée': '4 semaines', 'Secteur': 'Nyiragongo' },
          { 'Date': '2024-08-10', 'Mois': '2024-08', 'Type': 'Touristes', 'Groupe': 'National', 'Nombre': '88', 'Durée': '2 jours', 'Secteur': 'Bukima' },
        ])
      }

      // Presse - Données complètes de démo
      if (presseRes?.ok) {
        const data = await presseRes.json()
        setPresseData(data.data || [])
      } else {
        setPresseData(presseDataDemo)
      }

      // Newsletter campaigns - Données enrichies avec secteurs
      setNewsletterCampaigns(newsletterDataDemo)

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
      <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab as any} userName={userName} userRole={userRole}>
        <div className="flex items-center justify-center h-full">
          <SpotlightLoader text="VIRUNGA" size={200} />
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
      userRole={userRole}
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
                title="Newsletters"
                value={newsletterCampaigns?.length || 0}
                trend="up"
                trendValue="+8%"
                trendLabel="ce mois"
                sparklineData={[8, 9, 10, 11, 12, newsletterCampaigns?.length || 12]}
                icon={
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                }
              />

              <KPICard
                title="Visites et Stages"
                value={visitesData?.length || 0}
                trend="up"
                trendValue="+15%"
                trendLabel="vs mois dernier"
                sparklineData={[45, 52, 58, 65, 70, visitesData?.length || 75]}
                icon={
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                }
              />
            </div>

            {/* Cartes Interactives Avancées - Temporairement désactivé */}
            {/* <AdvancedMapExample /> */}
            <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">🗺️ Cartes Interactives Avancées</h3>
              <p className="text-zinc-400 mb-4">
                Fonctionnalité temporairement désactivée en raison d'un conflit avec les dépendances Leaflet.
              </p>
              <div className="bg-zinc-900/50 rounded-lg p-4 text-center">
                <div className="text-4xl mb-2">🗺️</div>
                <p className="text-zinc-400">Clustering • Layers • Export PNG/GeoJSON/KML</p>
                <p className="text-sm text-zinc-500 mt-2">Disponible prochainement</p>
              </div>
            </div>

            {/* Dashboard Personnalisable - Temporairement désactivé */}
            {/* <CustomDashboardExample /> */}
            <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">🎛️ Dashboard Personnalisable</h3>
              <p className="text-zinc-400 mb-4">
                Fonctionnalité temporairement désactivée en raison de conflits de dépendances.
              </p>
              <div className="bg-zinc-900/50 rounded-lg p-4 text-center">
                <div className="text-4xl mb-2">🎛️</div>
                <p className="text-zinc-400">Drag & Drop • Redimensionnement • Sauvegarde</p>
                <p className="text-sm text-zinc-500 mt-2">Disponible prochainement</p>
              </div>
            </div>

            {/* 5 Dernières Entrées - GLOBAL */}
            <HorizontalActivityCard
              activities={[
                ...activitesData.map(a => ({ ...a, _type: 'activites' })),
                ...visitesData.map(v => ({ ...v, _type: 'visites' })),
                ...presseData.map(p => ({ ...p, _type: 'presse' })),
                ...newsletterCampaigns.map(n => ({ ...n, _type: 'newsletter' })),
                ...contenuMediaData.map(c => ({ ...c, _type: 'contenu-media' })),
                ...terrainsData.map(t => ({ ...t, _type: 'terrains' })),
                ...limitesData.map(l => ({ ...l, _type: 'limites' }))
              ].sort((a, b) => {
                const dateA = a.Date || a.sent_at || a.dateEmission || '';
                const dateB = b.Date || b.sent_at || b.dateEmission || '';
                return dateB.localeCompare(dateA);
              })}
              type="global"
            />

            {/* Comparaison de Périodes */}
            <PeriodComparisonToggle
              selectedPeriod={selectedPeriod}
              onPeriodChange={setSelectedPeriod}
              overallComparison={selectedPeriod === 'comparison' ? overallComparison : undefined}
            />

            {/* Indicateurs de comparaison mensuelle */}
            {selectedPeriod === 'comparison' && (
              <MonthlyComparisonIndicators comparisons={monthlyComparisons} />
            )}

            {/* Main Chart */}
            <div className="bg-surfaceHighlight/30 border border-border rounded-lg p-5">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-medium text-white">
                  Évolution des Activités {selectedPeriod === '2024' ? '(2024)' : selectedPeriod === '2025' ? '(2025)' : '(Comparaison 2024 vs 2025)'}
                </h3>
                <div className="flex items-center gap-3">
                  <div className="flex bg-surface border border-border rounded-md p-0.5">
                    <button className="px-2 py-0.5 text-[10px] text-white bg-zinc-800 rounded shadow-sm">12M</button>
                  </div>
                  <ChartDownloadButton
                    chartId="dashboard-evolution-chart"
                    filename={`Evolution_Activites_${selectedPeriod}`}
                  />
                </div>
              </div>
              <AnimatedChart delay={0}>
                <div id="dashboard-evolution-chart" className="w-full h-[300px]">
                  <Line data={getChartData('line')} options={chartOptions} />
                </div>
              </AnimatedChart>
            </div>
          </>
        )}

        {/* ACTIVITES TAB */}
        {activeTab === 'activites' && (
          <div className="space-y-4">
            {/* Filtres - AU DESSUS DES KPI */}
            <div className="flex gap-2 items-center">
              <select
                value={filterMois}
                onChange={(e) => setFilterMois(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les mois</option>
                {Array.from(new Set(activitesData.map(a => a.Mois))).sort().reverse().map(mois => (
                  <option key={mois} value={mois}>{mois}</option>
                ))}
              </select>

              <select
                value={filterActiviteType}
                onChange={(e) => setFilterActiviteType(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les types</option>
                {Array.from(new Set(activitesData.map(a => a["Type d'activité"] || a.Type))).sort().map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>

              <select
                onChange={(e) => {
                  const secteur = e.target.value
                }}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les secteurs</option>
                {Array.from(new Set(activitesData.map(a => a.Secteur))).sort().map(secteur => (
                  <option key={secteur} value={secteur}>{secteur}</option>
                ))}
              </select>
            </div>

            {/* KPI Cards */}
            <TabKPI
              metrics={[
                {
                  label: 'Total Activités',
                  value: activitesData.filter(a => filterMois === 'all' || a.Mois === filterMois).filter(a => filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType).length,
                  trend: 'up',
                  trendValue: '+12%'
                },
                {
                  label: 'Participants',
                  value: activitesData.filter(a => filterMois === 'all' || a.Mois === filterMois).filter(a => filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType).reduce((sum, item) => sum + parseInt(item['Nombre hommes'] || 0) + parseInt(item['Nombre femmes'] || 0) + parseInt(item['Nombre enfants'] || 0), 0),
                  trend: 'up',
                  trendValue: '+18%'
                },
                {
                  label: 'Secteurs Actifs',
                  value: Array.from(new Set(activitesData.filter(a => filterMois === 'all' || a.Mois === filterMois).map(a => a.Secteur))).length,
                  trend: 'stable',
                  trendValue: '0%'
                },
                {
                  label: 'Types d\'Activités',
                  value: Array.from(new Set(activitesData.filter(a => filterMois === 'all' || a.Mois === filterMois).map(a => a["Type d'activité"] || a.Type))).length,
                  trend: 'up',
                  trendValue: '+5%'
                }
              ]}
            />

            {/* Ancien bloc filtres - SUPPRIMÉ */}

            {/* Recent Activities Horizontal */}
            <HorizontalActivityCard
              activities={activitesData.filter(a =>
                (filterMois === 'all' || a.Mois === filterMois) &&
                (filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
              )}
              type="activites"
            />

            {/* Graphiques KPI Style Google Forms - EN HAUT */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Par Type d'Activité */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Type</h3>
                  <ChartDownloadButton chartId="activites-type-chart" filename="Activites_Par_Type" />
                </div>
                <AnimatedChart delay={25}>
                  <div id="activites-type-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: (() => {
                          const filtered = activitesData.filter(a =>
                            filterMois === 'all' || a.Mois === filterMois
                          )
                          const types: { [key: string]: number } = {}
                          filtered.forEach(a => {
                            const type = a["Type d'activité"] || a.Type
                            types[type] = (types[type] || 0) + 1
                          })
                          return Object.keys(types)
                        })(),
                        datasets: [{
                          data: (() => {
                            const filtered = activitesData.filter(a =>
                              filterMois === 'all' || a.Mois === filterMois
                            )
                            const types: { [key: string]: number } = {}
                            filtered.forEach(a => {
                              const type = a["Type d'activité"] || a.Type
                              types[type] = (types[type] || 0) + 1
                            })
                            return Object.values(types)
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 10 } } },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Secteur */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Secteur</h3>
                  <ChartDownloadButton chartId="activites-secteur-chart" filename="Activites_Par_Secteur" />
                </div>
                <AnimatedChart delay={50}>
                  <div id="activites-secteur-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const filtered = activitesData.filter(a =>
                            (filterMois === 'all' || a.Mois === filterMois) &&
                            (filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                          )
                          const secteurs: { [key: string]: number } = {}
                          filtered.forEach(a => {
                            secteurs[a.Secteur] = (secteurs[a.Secteur] || 0) + 1
                          })
                          return Object.keys(secteurs).sort((a, b) => secteurs[b] - secteurs[a]).slice(0, 5)
                        })(),
                        datasets: [{
                          label: 'Activités',
                          data: (() => {
                            const filtered = activitesData.filter(a =>
                              (filterMois === 'all' || a.Mois === filterMois) &&
                              (filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                            )
                            const secteurs: { [key: string]: number } = {}
                            filtered.forEach(a => {
                              secteurs[a.Secteur] = (secteurs[a.Secteur] || 0) + 1
                            })
                            return Object.keys(secteurs).sort((a, b) => secteurs[b] - secteurs[a]).slice(0, 5).map(s => secteurs[s])
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Participants par Type */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Participants par Type</h3>
                  <ChartDownloadButton chartId="activites-participants-chart" filename="Participants_Par_Type" />
                </div>
                <AnimatedChart delay={75}>
                  <div id="activites-participants-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const filtered = activitesData.filter(a =>
                            filterMois === 'all' || a.Mois === filterMois
                          )
                          const types: { [key: string]: number } = {}
                          filtered.forEach(a => {
                            const type = a["Type d'activité"] || a.Type
                            const participants = parseInt(a['Nombre hommes'] || 0) + parseInt(a['Nombre femmes'] || 0) + parseInt(a['Nombre enfants'] || 0)
                            types[type] = (types[type] || 0) + participants
                          })
                          return Object.keys(types)
                        })(),
                        datasets: [{
                          label: 'Participants',
                          data: (() => {
                            const filtered = activitesData.filter(a =>
                              filterMois === 'all' || a.Mois === filterMois
                            )
                            const types: { [key: string]: number } = {}
                            filtered.forEach(a => {
                              const type = a["Type d'activité"] || a.Type
                              const participants = parseInt(a['Nombre hommes'] || 0) + parseInt(a['Nombre femmes'] || 0) + parseInt(a['Nombre enfants'] || 0)
                              types[type] = (types[type] || 0) + participants
                            })
                            return Object.values(types)
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>
            </div>

            {/* Nouveaux Graphiques - Deuxième Ligne */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Par Organisateur */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Activités par Organisateur</h3>
                  <ChartDownloadButton chartId="activites-organisateur-chart" filename="Activites_Par_Organisateur" />
                </div>
                <AnimatedChart delay={100}>
                  <div id="activites-organisateur-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const filtered = activitesData.filter(a =>
                            (filterMois === 'all' || a.Mois === filterMois) &&
                            (filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                          )
                          const organisateurs: { [key: string]: number } = {}
                          filtered.forEach(a => {
                            const org = a.Organisateur || 'Non spécifié'
                            organisateurs[org] = (organisateurs[org] || 0) + 1
                          })
                          return Object.keys(organisateurs).sort((a, b) => organisateurs[b] - organisateurs[a])
                        })(),
                        datasets: [{
                          label: 'Activités',
                          data: (() => {
                            const filtered = activitesData.filter(a =>
                              (filterMois === 'all' || a.Mois === filterMois) &&
                              (filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                            )
                            const organisateurs: { [key: string]: number } = {}
                            filtered.forEach(a => {
                              const org = a.Organisateur || 'Non spécifié'
                              organisateurs[org] = (organisateurs[org] || 0) + 1
                            })
                            return Object.keys(organisateurs).sort((a, b) => organisateurs[b] - organisateurs[a]).map(o => organisateurs[o])
                          })(),
                          backgroundColor: '#4285F4',
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        indexAxis: 'y',
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Démographie (Hommes/Femmes/Enfants) */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Démographie (H/F/E)</h3>
                  <ChartDownloadButton chartId="activites-demographie-chart" filename="Demographie_HFE" />
                </div>
                <AnimatedChart delay={125}>
                  <div id="activites-demographie-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: ['Hommes', 'Femmes', 'Enfants'],
                        datasets: [{
                          data: (() => {
                            const filtered = activitesData.filter(a =>
                              (filterMois === 'all' || a.Mois === filterMois) &&
                              (filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                            )
                            const totalHommes = filtered.reduce((sum, a) => sum + parseInt(a['Nombre hommes'] || 0), 0)
                            const totalFemmes = filtered.reduce((sum, a) => sum + parseInt(a['Nombre femmes'] || 0), 0)
                            const totalEnfants = filtered.reduce((sum, a) => sum + parseInt(a['Nombre enfants'] || 0), 0)
                            return [totalHommes, totalFemmes, totalEnfants]
                          })(),
                          backgroundColor: ['#4285F4', '#EA4335', '#FBBC04'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 10 } } },
                          tooltip: {
                            backgroundColor: '#0A0A0A',
                            titleColor: '#ffffff',
                            bodyColor: '#a1a1aa',
                            callbacks: {
                              label: function (context) {
                                const label = context.label || ''
                                const value = context.parsed || 0
                                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0)
                                const percentage = ((value / total) * 100).toFixed(1)
                                return `${label}: ${value} (${percentage}%)`
                              }
                            }
                          }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Lieu Précis */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Activités par Lieu Précis</h3>
                  <ChartDownloadButton chartId="activites-lieu-chart" filename="Activites_Par_Lieu" />
                </div>
                <AnimatedChart delay={150}>
                  <div id="activites-lieu-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const filtered = activitesData.filter(a =>
                            (filterMois === 'all' || a.Mois === filterMois) &&
                            (filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                          )
                          const lieux: { [key: string]: number } = {}
                          filtered.forEach(a => {
                            const lieu = a['Lieu précis'] || a.Lieu || 'Non spécifié'
                            lieux[lieu] = (lieux[lieu] || 0) + 1
                          })
                          return Object.keys(lieux).sort((a, b) => lieux[b] - lieux[a])
                        })(),
                        datasets: [{
                          label: 'Activités',
                          data: (() => {
                            const filtered = activitesData.filter(a =>
                              (filterMois === 'all' || a.Mois === filterMois) &&
                              (filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                            )
                            const lieux: { [key: string]: number } = {}
                            filtered.forEach(a => {
                              const lieu = a['Lieu précis'] || a.Lieu || 'Non spécifié'
                              lieux[lieu] = (lieux[lieu] || 0) + 1
                            })
                            return Object.keys(lieux).sort((a, b) => lieux[b] - lieux[a]).map(l => lieux[l])
                          })(),
                          backgroundColor: '#34A853',
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 9 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>
            </div>

            {/* Graphique Mensuel - Activités par Mois */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white">Activités par Mois</h3>
                <ChartDownloadButton chartId="activites-mensuel-chart" filename="Activites_Par_Mois" />
              </div>
              <AnimatedChart delay={150}>
                <div id="activites-mensuel-chart" className="w-full h-[250px]">
                  <Line
                    data={{
                      labels: (() => {
                        const monthly: { [key: string]: number } = {}
                        activitesData
                          .filter(a => filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                          .forEach(a => {
                            monthly[a.Mois] = (monthly[a.Mois] || 0) + 1
                          })
                        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
                        return Object.keys(monthly).sort().map(m => {
                          const [year, month] = m.split('-')
                          return `${monthNames[parseInt(month) - 1]} ${year}`
                        })
                      })(),
                      datasets: [{
                        label: 'Activités',
                        data: (() => {
                          const monthly: { [key: string]: number } = {}
                          activitesData
                            .filter(a => filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                            .forEach(a => {
                              monthly[a.Mois] = (monthly[a.Mois] || 0) + 1
                            })
                          return Object.keys(monthly).sort().map(m => monthly[m])
                        })(),
                        borderColor: '#4285F4',
                        backgroundColor: 'rgba(66, 133, 244, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointBackgroundColor: '#0A0A0A',
                        pointBorderColor: '#4285F4',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                      }]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                        tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                      },
                      scales: {
                        x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                        y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } }, beginAtZero: true }
                      }
                    }}
                  />
                </div>
              </AnimatedChart>
            </div>

            {/* Évolution Temporelle - EN BAS */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white">Évolution des Activités</h3>
                <ChartDownloadButton chartId="activites-evolution-chart" filename="Evolution_Activites" />
              </div>
              <AnimatedChart delay={175}>
                <div id="activites-evolution-chart" className="w-full h-[250px]">
                  <Line data={chartData} options={chartOptions} />
                </div>
              </AnimatedChart>
            </div>

            {/* Table de données - Interactif */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-white">Activités Terrain - Tableau Interactif</h3>
                  <div className="text-zinc-400 text-sm mt-1">
                    {activitesData
                      .filter(a => filterMois === 'all' || a.Mois === filterMois)
                      .filter(a => filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                      .length} activités affichées
                  </div>
                </div>
              </div>
              <AdvancedTable
                data={activitesData
                  .filter(a => filterMois === 'all' || a.Mois === filterMois)
                  .filter(a => filterActiviteType === 'all' || a["Type d'activité"] === filterActiviteType || a.Type === filterActiviteType)
                  .map(a => ({
                    id: `${a.Date || a.Mois}-${Math.random()}`,
                    date: a.Date || a.Mois,
                    type: a["Type d'activité"] || a.Type,
                    secteur: a.Secteur,
                    organisateur: a.Organisateur,
                    participants: parseInt(a['Nombre hommes'] || 0) + parseInt(a['Nombre femmes'] || 0) + parseInt(a['Nombre enfants'] || 0),
                    hommes: parseInt(a['Nombre hommes'] || 0),
                    femmes: parseInt(a['Nombre femmes'] || 0),
                    enfants: parseInt(a['Nombre enfants'] || 0),
                    observations: a.Observations || ''
                  }))}
                columns={[
                  {
                    id: 'date',
                    header: 'Date',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 120
                  },
                  {
                    id: 'type',
                    header: 'Type',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 140
                  },
                  {
                    id: 'secteur',
                    header: 'Secteur',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 100
                  },
                  {
                    id: 'organisateur',
                    header: 'Organisateur',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 130
                  },
                  {
                    id: 'participants',
                    header: 'Total Participants',
                    type: 'number',
                    sortable: true,
                    filterable: true,
                    width: 120
                  },
                  {
                    id: 'hommes',
                    header: 'Hommes',
                    type: 'number',
                    sortable: true,
                    filterable: true,
                    width: 80
                  },
                  {
                    id: 'femmes',
                    header: 'Femmes',
                    type: 'number',
                    sortable: true,
                    filterable: true,
                    width: 80
                  },
                  {
                    id: 'enfants',
                    header: 'Enfants',
                    type: 'number',
                    sortable: true,
                    filterable: true,
                    width: 80
                  }
                ]}
                searchable={true}
                exportable={true}
                pagination={true}
                pageSize={15}
              />
            </div>
          </div>
        )}

        {/* NEWSLETTER TAB */}
        {activeTab === 'newsletter' && (
          <div className="space-y-4">
            {/* Gestion des abonnes - OWNER ONLY */}
            {userRole === 'owner' && (
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Gestion des Abonnés</h3>
                  <div className="flex gap-3">
                    <a
                      href="/newsletter/create"
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Créer Newsletter
                    </a>
                    <a
                      href="/newsletter/subscribe"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-virunga-green hover:bg-emerald-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Page d'Inscription
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div className="bg-surface border border-border rounded-lg p-4">
                    <div className="text-zinc-400 text-xs mb-1">Total Abonnés</div>
                    <div className="text-2xl font-bold text-white font-mono"><CountUp end={1247} duration={1.5} /></div>
                    <div className="text-emerald-400 text-xs mt-1">+8% ce mois</div>
                  </div>
                  <div className="bg-surface border border-border rounded-lg p-4">
                    <div className="text-zinc-400 text-xs mb-1">Taux d'Ouverture Moyen</div>
                    <div className="text-2xl font-bold text-white font-mono"><CountUp end={68} duration={1.5} />%</div>
                    <div className="text-emerald-400 text-xs mt-1">+12% ce mois</div>
                  </div>
                  <div className="bg-surface border border-border rounded-lg p-4">
                    <div className="text-zinc-400 text-xs mb-1">Taux de Clic Moyen</div>
                    <div className="text-2xl font-bold text-white font-mono"><CountUp end={24} duration={1.5} />%</div>
                    <div className="text-yellow-400 text-xs mt-1">-2% ce mois</div>
                  </div>
                  <div className="bg-surface border border-border rounded-lg p-4">
                    <div className="text-zinc-400 text-xs mb-1">Newsletters Envoyées</div>
                    <div className="text-2xl font-bold text-white font-mono"><CountUp end={newsletterCampaigns.length} duration={1.5} /></div>
                    <div className="text-zinc-400 text-xs mt-1">Total</div>
                  </div>
                </div>

                <div className="text-sm text-zinc-400">
                  <p>Lien public d'inscription: <code className="bg-surface px-2 py-1 rounded text-virunga-green">{typeof window !== 'undefined' ? window.location.origin : ''}/newsletter/subscribe</code></p>
                  <p className="mt-2 text-xs">Partagez ce lien sur vos réseaux sociaux pour permettre aux gens de s'inscrire à votre newsletter.</p>
                </div>
              </div>
            )}

            {/* Filtres - AU DESSUS DES KPI */}
            <div className="flex gap-2 items-center">
              <select
                value={filterMois}
                onChange={(e) => setFilterMois(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les mois</option>
                {Array.from(new Set(newsletterCampaigns.map(c => c.mois))).sort().reverse().map(mois => (
                  <option key={mois} value={mois}>{mois}</option>
                ))}
              </select>

              <select
                value={filterNewsletterTheme}
                onChange={(e) => setFilterNewsletterTheme(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les thèmes</option>
                {Array.from(new Set(newsletterCampaigns.map(c => c.theme))).sort().map(theme => (
                  <option key={theme} value={theme}>{theme}</option>
                ))}
              </select>

              <select
                value={filterNewsletterSecteur}
                onChange={(e) => setFilterNewsletterSecteur(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les secteurs</option>
                {Array.from(new Set(newsletterCampaigns.map(c => c.secteur))).sort().map(secteur => (
                  <option key={secteur} value={secteur}>{secteur}</option>
                ))}
              </select>
            </div>

            {/* KPI Cards */}
            <TabKPI
              metrics={[
                {
                  label: 'Campagnes Envoyées',
                  value: newsletterCampaigns.filter(c => (filterMois === 'all' || c.mois === filterMois) && (filterNewsletterTheme === 'all' || c.theme === filterNewsletterTheme) && (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)).length,
                  trend: 'up',
                  trendValue: '+8%'
                },
                {
                  label: 'Thèmes Couverts',
                  value: Array.from(new Set(newsletterCampaigns.filter(c => filterMois === 'all' || c.mois === filterMois).map(c => c.theme))).length,
                  trend: 'stable',
                  trendValue: '0%'
                },
                {
                  label: 'Secteurs Touchés',
                  value: Array.from(new Set(newsletterCampaigns.filter(c => filterMois === 'all' || c.mois === filterMois).map(c => c.secteur))).length,
                  trend: 'up',
                  trendValue: '+15%'
                },
                {
                  label: 'Taux Ouverture Moyen',
                  value: Math.round(newsletterCampaigns.filter(c => filterMois === 'all' || c.mois === filterMois).reduce((sum, c) => sum + (c.open_rate || 0), 0) / newsletterCampaigns.filter(c => filterMois === 'all' || c.mois === filterMois).length) + '%',
                  trend: 'up',
                  trendValue: '+12%'
                }
              ]}
            />

            {/* Ancien bloc filtres Newsletter - SUPPRIMÉ */}

            {/* Recent Activities Horizontal */}
            <HorizontalActivityCard
              activities={newsletterCampaigns.filter(c =>
                (filterMois === 'all' || c.mois === filterMois) &&
                (filterNewsletterTheme === 'all' || c.theme === filterNewsletterTheme) &&
                (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
              )}
              type="newsletter"
            />

            {/* Graphiques KPI Style Google Forms - EN HAUT */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Répartition par Thème */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Thème</h3>
                  <ChartDownloadButton chartId="newsletter-theme-chart" filename="Newsletter_Par_Theme" />
                </div>
                <AnimatedChart delay={25}>
                  <div id="newsletter-theme-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: (() => {
                          const filtered = newsletterCampaigns.filter(c =>
                            (filterMois === 'all' || c.mois === filterMois) &&
                            (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                          )
                          return [...new Set(filtered.map(c => c.theme))]
                        })(),
                        datasets: [{
                          data: (() => {
                            const filtered = newsletterCampaigns.filter(c =>
                              (filterMois === 'all' || c.mois === filterMois) &&
                              (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                            )
                            return [...new Set(filtered.map(c => c.theme))].map(theme =>
                              filtered.filter(c => c.theme === theme).length
                            )
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 10 } } },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Répartition par Secteur */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Secteur</h3>
                  <ChartDownloadButton chartId="newsletter-secteur-chart" filename="Newsletter_Par_Secteur" />
                </div>
                <AnimatedChart delay={50}>
                  <div id="newsletter-secteur-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: (() => {
                          const filtered = newsletterCampaigns.filter(c =>
                            (filterMois === 'all' || c.mois === filterMois) &&
                            (filterNewsletterTheme === 'all' || c.theme === filterNewsletterTheme)
                          )
                          return [...new Set(filtered.map(c => c.secteur))]
                        })(),
                        datasets: [{
                          data: (() => {
                            const filtered = newsletterCampaigns.filter(c =>
                              (filterMois === 'all' || c.mois === filterMois) &&
                              (filterNewsletterTheme === 'all' || c.theme === filterNewsletterTheme)
                            )
                            return [...new Set(filtered.map(c => c.secteur))].map(secteur =>
                              filtered.filter(c => c.secteur === secteur).length
                            )
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6', '#EA4335'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 9 } } },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Taux d'Ouverture par Thème (Owner only) */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">
                    {userRole === 'owner' ? 'Taux d\'Ouverture par Thème' : 'Campagnes par Thème'}
                  </h3>
                  <ChartDownloadButton chartId="newsletter-taux-chart" filename="Newsletter_Taux_Ouverture" />
                </div>
                <AnimatedChart delay={75}>
                  <div id="newsletter-taux-chart" className="h-[200px]">
                    {userRole === 'owner' ? (
                      <Bar
                        data={{
                          labels: (() => {
                            const filtered = newsletterCampaigns.filter(c =>
                              (filterMois === 'all' || c.mois === filterMois) &&
                              (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                            )
                            return [...new Set(filtered.map(c => c.theme))]
                          })(),
                          datasets: [{
                            label: 'Taux (%)',
                            data: (() => {
                              const filtered = newsletterCampaigns.filter(c =>
                                (filterMois === 'all' || c.mois === filterMois) &&
                                (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                              )
                              return [...new Set(filtered.map(c => c.theme))].map(theme => {
                                const campaigns = filtered.filter(c => c.theme === theme)
                                const avgRate = campaigns.reduce((sum, c) => sum + (c.open_rate || 0), 0) / campaigns.length
                                return Math.round(avgRate)
                              })
                            })(),
                            backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                            borderWidth: 0,
                          }]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: { display: false },
                            tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                          },
                          scales: {
                            x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                            y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                          }
                        }}
                      />
                    ) : (
                      <Bar
                        data={{
                          labels: (() => {
                            const filtered = newsletterCampaigns.filter(c =>
                              (filterMois === 'all' || c.mois === filterMois) &&
                              (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                            )
                            return [...new Set(filtered.map(c => c.theme))]
                          })(),
                          datasets: [{
                            label: 'Nombre',
                            data: (() => {
                              const filtered = newsletterCampaigns.filter(c =>
                                (filterMois === 'all' || c.mois === filterMois) &&
                                (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                              )
                              return [...new Set(filtered.map(c => c.theme))].map(theme =>
                                filtered.filter(c => c.theme === theme).length
                              )
                            })(),
                            backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                            borderWidth: 0,
                          }]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: { display: false },
                            tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                          },
                          scales: {
                            x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                            y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                          }
                        }}
                      />
                    )}
                  </div>
                </AnimatedChart>
              </div>
            </div>

            {/* Évolution Temporelle - EN BAS */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white">Newsletters Envoyées par Mois</h3>
                <ChartDownloadButton chartId="newsletter-evolution-chart" filename="Evolution_Newsletters" />
              </div>
              <AnimatedChart delay={100}>
                <div id="newsletter-evolution-chart" className="w-full h-[250px]">
                  <Line
                    data={{
                      labels: (() => {
                        const monthly: { [key: string]: number } = {}
                        newsletterCampaigns
                          .filter(c =>
                            (filterNewsletterTheme === 'all' || c.theme === filterNewsletterTheme) &&
                            (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                          )
                          .forEach(c => {
                            monthly[c.mois] = (monthly[c.mois] || 0) + 1
                          })
                        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
                        return Object.keys(monthly).sort().map(m => {
                          const [year, month] = m.split('-')
                          return `${monthNames[parseInt(month) - 1]} ${year}`
                        })
                      })(),
                      datasets: [{
                        label: 'Newsletters Envoyées',
                        data: (() => {
                          const monthly: { [key: string]: number } = {}
                          newsletterCampaigns
                            .filter(c =>
                              (filterNewsletterTheme === 'all' || c.theme === filterNewsletterTheme) &&
                              (filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                            )
                            .forEach(c => {
                              monthly[c.mois] = (monthly[c.mois] || 0) + 1
                            })
                          return Object.keys(monthly).sort().map(m => monthly[m])
                        })(),
                        borderColor: '#8B5CF6',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointBackgroundColor: '#0A0A0A',
                        pointBorderColor: '#8B5CF6',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                      }]
                    }}
                    options={chartOptions}
                  />
                </div>
              </AnimatedChart>
            </div>

            {/* Campagnes */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-white">Newsletter - Campagnes</h3>
                  <div className="text-zinc-400 text-sm mt-1">
                    Total: {newsletterCampaigns
                      .filter(c => filterMois === 'all' || c.mois === filterMois)
                      .filter(c => filterNewsletterTheme === 'all' || c.theme === filterNewsletterTheme)
                      .filter(c => filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                      .length} campagnes
                  </div>
                </div>
                <div className="flex gap-2">
                  <AnimatedExportButton
                    data={newsletterCampaigns.map(c => ({
                      'Date Envoi': c.sent_at,
                      'Mois': c.mois,
                      'Titre': c.titre,
                      'Thème': c.theme,
                      'Secteur': c.secteur,
                      'Destinataires': c.total_recipients,
                      'Ouvertures': c.opens,
                      'Taux Ouverture': c.open_rate + '%',
                      'Clics': c.clicks,
                      'Taux Clic': c.click_rate + '%'
                    }))}
                    filename="Newsletters_Envoyees"
                    title="Newsletters Envoyées - Virunga"
                  />
                </div>
              </div>

              {userRole === 'owner' ? (
                <div className="space-y-3">
                  {newsletterCampaigns
                    .filter(c => filterMois === 'all' || c.mois === filterMois)
                    .filter(c => filterNewsletterTheme === 'all' || c.theme === filterNewsletterTheme)
                    .filter(c => filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                    .map(campaign => (
                      <div key={campaign.id} className="bg-surface border border-border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="text-white font-medium">{campaign.titre}</h4>
                            <p className="text-zinc-500 text-xs">
                              Thème: {campaign.theme} • Secteur: {campaign.secteur} • Envoyée le {campaign.sent_at}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-white text-xl font-mono">{campaign.total_recipients}</div>
                            <div className="text-zinc-500 text-[10px]">Destinataires</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div className="bg-surfaceHighlight/50 p-3 rounded">
                            <div className="text-emerald-500 text-lg font-mono">{campaign.opens}</div>
                            <div className="text-zinc-500 text-[10px]">Ouvertures ({campaign.open_rate}%)</div>
                          </div>
                          <div className="bg-surfaceHighlight/50 p-3 rounded">
                            <div className="text-blue-500 text-lg font-mono">{campaign.clicks}</div>
                            <div className="text-zinc-500 text-[10px]">Clics ({campaign.click_rate}%)</div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-zinc-400 text-sm mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded">
                    ⚠️ Statistiques détaillées (taux d'ouverture, clics) réservées au propriétaire
                  </div>
                  {newsletterCampaigns
                    .filter(c => filterMois === 'all' || c.mois === filterMois)
                    .filter(c => filterNewsletterTheme === 'all' || c.theme === filterNewsletterTheme)
                    .filter(c => filterNewsletterSecteur === 'all' || c.secteur === filterNewsletterSecteur)
                    .map(campaign => (
                      <div key={campaign.id} className="bg-surface border border-border rounded-lg p-4 flex justify-between items-center">
                        <div>
                          <div className="text-white font-medium">{campaign.titre}</div>
                          <div className="text-zinc-500 text-xs">Thème: {campaign.theme} • Secteur: {campaign.secteur}</div>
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
            {/* Filtres - AU DESSUS DES KPI */}
            <div className="flex gap-2 items-center">
              <select
                value={filterContenuMois}
                onChange={(e) => setFilterContenuMois(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les mois</option>
                {Array.from(new Set(contenuMediaData.map(c => c.Mois))).sort().reverse().map(mois => (
                  <option key={mois} value={mois}>{mois}</option>
                ))}
              </select>

              <select
                value={filterContenuType}
                onChange={(e) => setFilterContenuType(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les types</option>
                {Array.from(new Set(contenuMediaData.map(c => c.Type))).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>

              <select
                value={filterContenuSecteur}
                onChange={(e) => setFilterContenuSecteur(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les secteurs</option>
                {Array.from(new Set(contenuMediaData.map(c => c.Secteur))).map(secteur => (
                  <option key={secteur} value={secteur}>{secteur}</option>
                ))}
              </select>

              <select
                value={filterContenuStatut}
                onChange={(e) => setFilterContenuStatut(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les statuts</option>
                <option value="Publié">Publié</option>
                <option value="Brouillon">Brouillon</option>
              </select>
            </div>

            {/* KPI Cards */}
            <TabKPI
              metrics={[
                {
                  label: 'Contenus Créés',
                  value: contenuMediaData.filter(c => (filterContenuMois === 'all' || c.Mois === filterContenuMois) && (filterContenuType === 'all' || c.Type === filterContenuType) && (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) && (filterContenuStatut === 'all' || c.Statut === filterContenuStatut)).length,
                  trend: 'up',
                  trendValue: '+22%'
                },
                {
                  label: 'Contenus Publiés',
                  value: contenuMediaData.filter(c => (filterContenuMois === 'all' || c.Mois === filterContenuMois) && c.Statut === 'Publié').length,
                  trend: 'up',
                  trendValue: '+18%'
                },
                {
                  label: 'Vues Totales',
                  value: contenuMediaData.filter(c => filterContenuMois === 'all' || c.Mois === filterContenuMois).reduce((sum, c) => sum + parseInt(c.Vues || 0), 0),
                  trend: 'up',
                  trendValue: '+35%'
                },
                {
                  label: 'Secteurs Couverts',
                  value: Array.from(new Set(contenuMediaData.filter(c => filterContenuMois === 'all' || c.Mois === filterContenuMois).map(c => c.Secteur))).length,
                  trend: 'stable',
                  trendValue: '0%'
                }
              ]}
            />

            {/* Ancien bloc filtres Contenu - SUPPRIMÉ */}

            {/* Recent Activities Horizontal */}
            <HorizontalActivityCard
              activities={contenuMediaData.filter(c =>
                (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                (filterContenuType === 'all' || c.Type === filterContenuType) &&
                (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                (filterContenuStatut === 'all' || c.Statut === filterContenuStatut)
              )}
              type="contenu-media"
            />

            {/* Graphiques Google Forms - EN HAUT */}
            <div className="grid grid-cols-3 gap-4">
              {/* Répartition par Type */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Type</h3>
                  <ChartDownloadButton chartId="contenu-type-chart" filename="Contenu_Par_Type" />
                </div>
                <AnimatedChart delay={50}>
                  <div id="contenu-type-chart" className="w-full h-[200px] flex items-center justify-center">
                    <Doughnut
                      data={{
                        labels: ['Video', 'Photo', 'Article'],
                        datasets: [{
                          data: [
                            contenuMediaData.filter(c =>
                              (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                              (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                              (filterContenuStatut === 'all' || c.Statut === filterContenuStatut) &&
                              c.Type === 'Video'
                            ).length,
                            contenuMediaData.filter(c =>
                              (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                              (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                              (filterContenuStatut === 'all' || c.Statut === filterContenuStatut) &&
                              c.Type === 'Photo'
                            ).length,
                            contenuMediaData.filter(c =>
                              (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                              (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                              (filterContenuStatut === 'all' || c.Statut === filterContenuStatut) &&
                              c.Type === 'Article'
                            ).length,
                          ],
                          backgroundColor: ['#4285F4', '#8B5CF6', '#34A853'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          legend: { display: true, position: 'bottom', labels: { color: '#fff', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Répartition par Statut */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Statut</h3>
                  <ChartDownloadButton chartId="contenu-statut-chart" filename="Contenu_Par_Statut" />
                </div>
                <AnimatedChart delay={75}>
                  <div id="contenu-statut-chart" className="w-full h-[200px] flex items-center justify-center">
                    <Doughnut
                      data={{
                        labels: ['Publié', 'Brouillon'],
                        datasets: [{
                          data: [
                            contenuMediaData.filter(c =>
                              (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                              (filterContenuType === 'all' || c.Type === filterContenuType) &&
                              (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                              c.Statut === 'Publié'
                            ).length,
                            contenuMediaData.filter(c =>
                              (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                              (filterContenuType === 'all' || c.Type === filterContenuType) &&
                              (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                              c.Statut === 'Brouillon'
                            ).length,
                          ],
                          backgroundColor: ['#34A853', '#FBBC04'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          legend: { display: true, position: 'bottom', labels: { color: '#fff', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Contenus par Secteur */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Contenus par Secteur</h3>
                  <ChartDownloadButton chartId="contenu-secteur-chart" filename="Contenu_Par_Secteur" />
                </div>
                <AnimatedChart delay={100}>
                  <div id="contenu-secteur-chart" className="w-full h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const secteurs: { [key: string]: number } = {}
                          contenuMediaData
                            .filter(c =>
                              (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                              (filterContenuType === 'all' || c.Type === filterContenuType) &&
                              (filterContenuStatut === 'all' || c.Statut === filterContenuStatut)
                            )
                            .forEach(c => {
                              secteurs[c.Secteur] = (secteurs[c.Secteur] || 0) + 1
                            })
                          return Object.entries(secteurs)
                            .sort((a, b) => b[1] - a[1])
                            .map(([secteur]) => secteur)
                        })(),
                        datasets: [{
                          label: 'Contenus',
                          data: (() => {
                            const secteurs: { [key: string]: number } = {}
                            contenuMediaData
                              .filter(c =>
                                (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                                (filterContenuType === 'all' || c.Type === filterContenuType) &&
                                (filterContenuStatut === 'all' || c.Statut === filterContenuStatut)
                              )
                              .forEach(c => {
                                secteurs[c.Secteur] = (secteurs[c.Secteur] || 0) + 1
                              })
                            return Object.entries(secteurs)
                              .sort((a, b) => b[1] - a[1])
                              .map(([, count]) => count)
                          })(),
                          backgroundColor: '#FBBC04',
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        ...chartOptions,
                        indexAxis: 'y' as const,
                        plugins: {
                          ...chartOptions.plugins,
                          legend: { display: false }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>
            </div>

            {/* Évolution Temporelle - EN BAS */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white">Évolution de la Production (6 mois)</h3>
                <ChartDownloadButton chartId="contenu-evolution-chart" filename="Evolution_Production" />
              </div>
              <AnimatedChart delay={500}>
                <div id="contenu-evolution-chart" className="w-full h-[250px]">
                  <Line
                    data={{
                      labels: (() => {
                        const monthly: { [key: string]: number } = {}
                        contenuMediaData
                          .filter(c =>
                            (filterContenuType === 'all' || c.Type === filterContenuType) &&
                            (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                            (filterContenuStatut === 'all' || c.Statut === filterContenuStatut)
                          )
                          .forEach((item: any) => {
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
                          contenuMediaData
                            .filter(c =>
                              (filterContenuType === 'all' || c.Type === filterContenuType) &&
                              (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                              (filterContenuStatut === 'all' || c.Statut === filterContenuStatut)
                            )
                            .forEach((item: any) => {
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
              </AnimatedChart>
            </div>

            {/* Table de données */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-white">Contenu Média</h3>
                  <div className="text-zinc-400 text-sm mt-1">
                    Total: {contenuMediaData.filter(c =>
                      (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                      (filterContenuType === 'all' || c.Type === filterContenuType) &&
                      (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                      (filterContenuStatut === 'all' || c.Statut === filterContenuStatut)
                    ).length} contenus créés
                  </div>
                </div>
                <AnimatedExportButton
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
                    {contenuMediaData
                      .filter(c =>
                        (filterContenuMois === 'all' || c.Mois === filterContenuMois) &&
                        (filterContenuType === 'all' || c.Type === filterContenuType) &&
                        (filterContenuSecteur === 'all' || c.Secteur === filterContenuSecteur) &&
                        (filterContenuStatut === 'all' || c.Statut === filterContenuStatut)
                      )
                      .map((item, i) => (
                        <tr key={i} className="border-t border-border hover:bg-surfaceHighlight/30">
                          <td className="p-2">{item['Date']}</td>
                          <td className="p-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] ${item['Type'] === 'Video' ? 'bg-blue-500/20 text-blue-400' :
                                item['Type'] === 'Photo' ? 'bg-purple-500/20 text-purple-400' :
                                  'bg-green-500/20 text-green-400'
                              }`}>
                              {item['Type']}
                            </span>
                          </td>
                          <td className="p-2">{item['Titre']}</td>
                          <td className="p-2">{item['Secteur']}</td>
                          <td className="p-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] ${item['Statut'] === 'Publié' ? 'bg-emerald-500/20 text-emerald-400' :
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
          <div className="space-y-4">
            {/* Filtres - AU DESSUS DES KPI */}
            <div className="flex gap-2 items-center">
              <select
                value={filterLimitesMois}
                onChange={(e) => setFilterLimitesMois(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les mois</option>
                {Array.from(new Set(limitesData.map(b => b.Mois).filter(Boolean))).sort().map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>

              <select
                value={filterLimitesCategorie}
                onChange={(e) => setFilterLimitesCategorie(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Toutes les catégories</option>
                {Array.from(new Set(limitesData.map(b => b.Catégorie).filter(Boolean))).sort().map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={filterLimitesSecteur}
                onChange={(e) => setFilterLimitesSecteur(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les secteurs</option>
                {Array.from(new Set(limitesData.map(b => b.Secteur).filter(Boolean))).sort().map(secteur => (
                  <option key={secteur} value={secteur}>{secteur}</option>
                ))}
              </select>
            </div>

            {/* KPI Cards */}
            <TabKPI
              metrics={[
                {
                  label: 'Bornes GPS',
                  value: limitesData.filter(b => (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) && (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) && (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)).length,
                  trend: 'up',
                  trendValue: '+5%'
                },
                {
                  label: 'Bornes Primaires',
                  value: limitesData.filter(b => (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) && b.Catégorie === 'Borne Primaire').length,
                  trend: 'stable',
                  trendValue: '0%'
                },
                {
                  label: 'Bornes Secondaires',
                  value: limitesData.filter(b => (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) && b.Catégorie === 'Borne Secondaire').length,
                  trend: 'up',
                  trendValue: '+8%'
                },
                {
                  label: 'Secteurs Cartographiés',
                  value: Array.from(new Set(limitesData.filter(b => filterLimitesMois === 'all' || b.Mois === filterLimitesMois).map(b => b.Secteur))).length,
                  trend: 'stable',
                  trendValue: '0%'
                }
              ]}
            />

            {/* Ancien bloc filtres Limites - SUPPRIMÉ */}

            {/* Graphiques KPI Style Google Forms - AU DESSUS DE LA CARTE */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Par Catégorie de Borne */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Catégorie</h3>
                  <ChartDownloadButton chartId="limites-categorie-chart" filename="Limites_Par_Categorie" />
                </div>
                <AnimatedChart delay={150}>
                  <div id="limites-categorie-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: (() => {
                          const filtered = limitesData.filter(b =>
                            (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) &&
                            (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                            (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                          )
                          const categories = Array.from(new Set(filtered.map(b => b.Catégorie || 'Non spécifié')))
                          return categories
                        })(),
                        datasets: [{
                          data: (() => {
                            const filtered = limitesData.filter(b =>
                              (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) &&
                              (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                              (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                            )
                            const categories = Array.from(new Set(filtered.map(b => b.Catégorie || 'Non spécifié')))
                            return categories.map(cat => filtered.filter(b => b.Catégorie === cat).length)
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 10 } } },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Secteur */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Bornes par Secteur</h3>
                  <ChartDownloadButton chartId="limites-secteur-chart" filename="Limites_Par_Secteur" />
                </div>
                <AnimatedChart delay={175}>
                  <div id="limites-secteur-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const filtered = limitesData.filter(b =>
                            (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) &&
                            (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                            (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                          )
                          const secteurs: { [key: string]: number } = {}
                          filtered.forEach(b => {
                            const secteur = b.Secteur || 'Non spécifié'
                            secteurs[secteur] = (secteurs[secteur] || 0) + 1
                          })
                          return Object.keys(secteurs).sort((a, b) => secteurs[b] - secteurs[a])
                        })(),
                        datasets: [{
                          label: 'Bornes',
                          data: (() => {
                            const filtered = limitesData.filter(b =>
                              (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) &&
                              (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                              (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                            )
                            const secteurs: { [key: string]: number } = {}
                            filtered.forEach(b => {
                              const secteur = b.Secteur || 'Non spécifié'
                              secteurs[secteur] = (secteurs[secteur] || 0) + 1
                            })
                            return Object.keys(secteurs).sort((a, b) => secteurs[b] - secteurs[a]).map(s => secteurs[s])
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Site */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Bornes par Site</h3>
                  <ChartDownloadButton chartId="limites-site-chart" filename="Limites_Par_Site" />
                </div>
                <AnimatedChart delay={200}>
                  <div id="limites-site-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const filtered = limitesData.filter(b =>
                            (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) &&
                            (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                            (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                          )
                          const sites: { [key: string]: number } = {}
                          filtered.forEach(b => {
                            const site = b.Site || 'Non spécifié'
                            sites[site] = (sites[site] || 0) + 1
                          })
                          return Object.keys(sites).sort((a, b) => sites[b] - sites[a])
                        })(),
                        datasets: [{
                          label: 'Bornes',
                          data: (() => {
                            const filtered = limitesData.filter(b =>
                              (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) &&
                              (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                              (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                            )
                            const sites: { [key: string]: number } = {}
                            filtered.forEach(b => {
                              const site = b.Site || 'Non spécifié'
                              sites[site] = (sites[site] || 0) + 1
                            })
                            return Object.keys(sites).sort((a, b) => sites[b] - sites[a]).map(s => sites[s])
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        indexAxis: 'y',
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>
            </div>

            {/* Graphique Mensuel - Bornes par Mois */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white">Bornes Posées par Mois</h3>
                <ChartDownloadButton chartId="limites-mensuel-chart" filename="Bornes_Par_Mois" />
              </div>
              <AnimatedChart delay={100}>
                <div id="limites-mensuel-chart" className="w-full h-[250px]">
                  <Line
                    data={{
                      labels: (() => {
                        const monthly: { [key: string]: number } = {}
                        limitesData
                          .filter(b =>
                            (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                            (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                          )
                          .forEach(b => {
                            monthly[b.Mois] = (monthly[b.Mois] || 0) + 1
                          })
                        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
                        return Object.keys(monthly).sort().map(m => {
                          const [year, month] = m.split('-')
                          return `${monthNames[parseInt(month) - 1]} ${year}`
                        })
                      })(),
                      datasets: [{
                        label: 'Bornes',
                        data: (() => {
                          const monthly: { [key: string]: number } = {}
                          limitesData
                            .filter(b =>
                              (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                              (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                            )
                            .forEach(b => {
                              monthly[b.Mois] = (monthly[b.Mois] || 0) + 1
                            })
                          return Object.keys(monthly).sort().map(m => monthly[m])
                        })(),
                        borderColor: '#EA4335',
                        backgroundColor: 'rgba(234, 67, 53, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointBackgroundColor: '#0A0A0A',
                        pointBorderColor: '#EA4335',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                      }]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                        tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                      },
                      scales: {
                        x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                        y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } }, beginAtZero: true }
                      }
                    }}
                  />
                </div>
              </AnimatedChart>
            </div>

            {/* Carte Interactive Avancée */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <h3 className="text-sm font-medium text-white mb-4">Limites du Parc National des Virunga - Carte Interactive</h3>
              <AdvancedMap
                points={limitesData
                  .filter(b =>
                    (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) &&
                    (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                    (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                  )
                  .map(b => ({
                    id: `borne-${b.Wpt_Id}`,
                    lat: parseFloat(b.Latitude),
                    lng: parseFloat(b.Longitude),
                    type: 'limit' as const,
                    title: `Borne ${b.Wpt_Id} - ${b.Site}`,
                    description: `${b.Catégorie} - Secteur ${b.Secteur}`,
                    date: b.Date,
                    status: 'Actif',
                    sector: b.Secteur,
                    metadata: {
                      categorie: b.Catégorie,
                      site: b.Site,
                      wptId: b.Wpt_Id
                    }
                  }))}
                center={[-1.4, 29.6]} // Centre du Parc National des Virunga
                zoom={12}
                height="600px"
                enableClustering={true}
                enableLayers={true}
                enableExport={true}
                enableGeolocation={true}
              />
            </div>

            {/* Table de données - Interactif */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-white">Bornes GPS - Tableau Interactif</h3>
                  <div className="text-zinc-400 text-sm mt-1">
                    {limitesData
                      .filter(b =>
                        (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) &&
                        (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                        (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                      )
                      .length} bornes affichées
                  </div>
                </div>
              </div>
              <AdvancedTable
                data={limitesData
                  .filter(b =>
                    (filterLimitesMois === 'all' || b.Mois === filterLimitesMois) &&
                    (filterLimitesCategorie === 'all' || b.Catégorie === filterLimitesCategorie) &&
                    (filterLimitesSecteur === 'all' || b.Secteur === filterLimitesSecteur)
                  )
                  .map(b => ({
                    id: `borne-${b.Wpt_Id}`,
                    wptId: b.Wpt_Id,
                    site: b.Site,
                    secteur: b.Secteur,
                    categorie: b.Catégorie,
                    latitude: parseFloat(b.Latitude),
                    longitude: parseFloat(b.Longitude),
                    date: b.Date,
                    precision: b.Précision || '',
                    altitude: b.Altitude || ''
                  }))}
                columns={[
                  {
                    id: 'wptId',
                    header: 'ID Borne',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 100
                  },
                  {
                    id: 'site',
                    header: 'Site',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 140
                  },
                  {
                    id: 'secteur',
                    header: 'Secteur',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 100
                  },
                  {
                    id: 'categorie',
                    header: 'Catégorie',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 120,
                    cell: (value) => (
                      <span className={`px-2 py-1 rounded text-xs ${
                        value === 'Borne Primaire' ? 'bg-blue-900/20 text-blue-300' :
                        'bg-green-900/20 text-green-300'
                      }`}>
                        {value}
                      </span>
                    )
                  },
                  {
                    id: 'latitude',
                    header: 'Latitude',
                    type: 'number',
                    sortable: true,
                    filterable: true,
                    width: 120,
                    cell: (value) => value.toFixed(6)
                  },
                  {
                    id: 'longitude',
                    header: 'Longitude',
                    type: 'number',
                    sortable: true,
                    filterable: true,
                    width: 120,
                    cell: (value) => value.toFixed(6)
                  },
                  {
                    id: 'altitude',
                    header: 'Altitude',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 100
                  },
                  {
                    id: 'precision',
                    header: 'Précision',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 100
                  },
                  {
                    id: 'date',
                    header: 'Date',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 110
                  }
                ]}
                searchable={true}
                exportable={true}
                pagination={true}
                pageSize={15}
              />
            </div>
          </div>
        )}

        {/* VISITES TAB */}
        {activeTab === 'visites' && (
          <div className="space-y-4">
            {/* Filtres - AU DESSUS DES KPI */}
            <div className="flex gap-2 items-center">
              <select
                value={filterMois}
                onChange={(e) => setFilterMois(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les mois</option>
                {Array.from(new Set(visitesData.map(v => v.Mois))).sort().reverse().map(mois => (
                  <option key={mois} value={mois}>{mois}</option>
                ))}
              </select>

              <select
                value={filterVisiteType}
                onChange={(e) => setFilterVisiteType(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les types</option>
                <option value="Touristes">Touristes</option>
                <option value="Stagiaires">Stagiaires</option>
              </select>

              <select
                onChange={(e) => { }}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les groupes</option>
                {Array.from(new Set(visitesData.map(v => v.Groupe))).sort().map(groupe => (
                  <option key={groupe} value={groupe}>{groupe}</option>
                ))}
              </select>

              <select
                value={filterVisiteOrganisation}
                onChange={(e) => setFilterVisiteOrganisation(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Toutes les organisations</option>
                {Array.from(new Set(visitesData.map(v => v.Organisation || 'Non spécifié'))).sort().map(org => (
                  <option key={org} value={org}>{org}</option>
                ))}
              </select>
            </div>

            {/* KPI Cards */}
            <TabKPI
              metrics={[
                {
                  label: 'Total Visiteurs',
                  value: visitesData.filter(v => (filterMois === 'all' || v.Mois === filterMois) && (filterVisiteType === 'all' || v.Type === filterVisiteType) && (filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)).reduce((sum, v) => sum + parseInt(v['Nombre'] || 0), 0),
                  trend: 'up',
                  trendValue: '+15%'
                },
                {
                  label: 'Touristes',
                  value: visitesData.filter(v => (filterMois === 'all' || v.Mois === filterMois) && v.Type === 'Touristes').reduce((sum, v) => sum + parseInt(v['Nombre'] || 0), 0),
                  trend: 'up',
                  trendValue: '+20%'
                },
                {
                  label: 'Stagiaires',
                  value: visitesData.filter(v => (filterMois === 'all' || v.Mois === filterMois) && v.Type === 'Stagiaires').reduce((sum, v) => sum + parseInt(v['Nombre'] || 0), 0),
                  trend: 'up',
                  trendValue: '+8%'
                },
                {
                  label: 'Groupes Reçus',
                  value: visitesData.filter(v => (filterMois === 'all' || v.Mois === filterMois) && (filterVisiteType === 'all' || v.Type === filterVisiteType)).length,
                  trend: 'up',
                  trendValue: '+12%'
                }
              ]}
            />

            {/* Ancien bloc filtres Visites - SUPPRIMÉ */}

            {/* Recent Activities Horizontal */}
            <HorizontalActivityCard
              activities={visitesData.filter(v =>
                (filterMois === 'all' || v.Mois === filterMois) &&
                (filterVisiteType === 'all' || v["Type de visite"] === filterVisiteType) &&
                (filterVisiteOrganisation === 'all' || v.Organisation === filterVisiteOrganisation)
              )}
              type="visites"
            />

            {/* Graphiques KPI Style Google Forms - EN HAUT */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Par Type */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Type</h3>
                  <ChartDownloadButton chartId="visites-type-chart" filename="Visites_Par_Type" />
                </div>
                <AnimatedChart delay={225}>
                  <div id="visites-type-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: ['Touristes', 'Stagiaires'],
                        datasets: [{
                          data: [
                            visitesData
                              .filter(v => filterMois === 'all' || v.Mois === filterMois)
                              .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                              .filter(v => v['Type'] === 'Touristes')
                              .reduce((sum, v) => sum + parseInt(v['Nombre'] || 0), 0),
                            visitesData
                              .filter(v => filterMois === 'all' || v.Mois === filterMois)
                              .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                              .filter(v => v['Type'] === 'Stagiaires')
                              .reduce((sum, v) => sum + parseInt(v['Nombre'] || 0), 0)
                          ],
                          backgroundColor: ['#4285F4', '#FBBC04'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 10 } } },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Groupe */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Groupe</h3>
                  <ChartDownloadButton chartId="visites-groupe-chart" filename="Visites_Par_Groupe" />
                </div>
                <AnimatedChart delay={250}>
                  <div id="visites-groupe-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: ['International', 'National', 'Universitaires', 'Chercheurs'],
                        datasets: [{
                          label: 'Visiteurs',
                          data: [
                            visitesData
                              .filter(v => filterMois === 'all' || v.Mois === filterMois)
                              .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                              .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                              .filter(v => v['Groupe'] === 'International')
                              .reduce((sum, v) => sum + parseInt(v['Nombre'] || 0), 0),
                            visitesData
                              .filter(v => filterMois === 'all' || v.Mois === filterMois)
                              .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                              .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                              .filter(v => v['Groupe'] === 'National')
                              .reduce((sum, v) => sum + parseInt(v['Nombre'] || 0), 0),
                            visitesData
                              .filter(v => filterMois === 'all' || v.Mois === filterMois)
                              .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                              .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                              .filter(v => v['Groupe'] === 'Universitaires')
                              .reduce((sum, v) => sum + parseInt(v['Nombre'] || 0), 0),
                            visitesData
                              .filter(v => filterMois === 'all' || v.Mois === filterMois)
                              .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                              .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                              .filter(v => v['Groupe'] === 'Chercheurs')
                              .reduce((sum, v) => sum + parseInt(v['Nombre'] || 0), 0)
                          ],
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Organisation */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Visiteurs par Organisation</h3>
                  <ChartDownloadButton chartId="visites-organisation-chart" filename="Visites_Par_Organisation" />
                </div>
                <AnimatedChart delay={275}>
                  <div id="visites-organisation-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const filtered = visitesData
                            .filter(v => filterMois === 'all' || v.Mois === filterMois)
                            .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                          const organisations: { [key: string]: number } = {}
                          filtered.forEach(v => {
                            const org = v.Organisation || 'Non spécifié'
                            const nombre = parseInt(v['Nombre'] || 0)
                            organisations[org] = (organisations[org] || 0) + nombre
                          })
                          return Object.keys(organisations).sort((a, b) => organisations[b] - organisations[a])
                        })(),
                        datasets: [{
                          label: 'Visiteurs',
                          data: (() => {
                            const filtered = visitesData
                              .filter(v => filterMois === 'all' || v.Mois === filterMois)
                              .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                            const organisations: { [key: string]: number } = {}
                            filtered.forEach(v => {
                              const org = v.Organisation || 'Non spécifié'
                              const nombre = parseInt(v['Nombre'] || 0)
                              organisations[org] = (organisations[org] || 0) + nombre
                            })
                            return Object.keys(organisations).sort((a, b) => organisations[b] - organisations[a]).map(o => organisations[o])
                          })(),
                          backgroundColor: '#8B5CF6',
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        indexAxis: 'y',
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 9 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>
            </div>

            {/* Évolution Temporelle - EN BAS */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white">Évolution des Visites</h3>
                <ChartDownloadButton chartId="visites-evolution-chart" filename="Evolution_Visites" />
              </div>
              <AnimatedChart delay={300}>
                <div id="visites-evolution-chart" className="w-full h-[250px]">
                  <Line
                    data={{
                      labels: (() => {
                        const monthly: { [key: string]: number } = {}
                        visitesData
                          .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                          .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                          .forEach((item: any) => {
                            const month = item['Mois']
                            if (month) {
                              const nombre = parseInt(item['Nombre'] || 0)
                              monthly[month] = (monthly[month] || 0) + nombre
                            }
                          })
                        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
                        return Object.keys(monthly).sort().map(m => {
                          const [year, monthNum] = m.split('-')
                          return `${monthNames[parseInt(monthNum) - 1]} ${year}`
                        })
                      })(),
                      datasets: [{
                        label: 'Visiteurs',
                        data: (() => {
                          const monthly: { [key: string]: number } = {}
                          visitesData
                            .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                            .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                            .forEach((item: any) => {
                              const month = item['Mois']
                              if (month) {
                                const nombre = parseInt(item['Nombre'] || 0)
                                monthly[month] = (monthly[month] || 0) + nombre
                              }
                            })
                          return Object.entries(monthly).sort().map(([, count]) => count)
                        })(),
                        borderColor: '#8B5CF6',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointBackgroundColor: '#0A0A0A',
                        pointBorderColor: '#8B5CF6',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                      }]
                    }}
                    options={chartOptions}
                  />
                </div>
              </AnimatedChart>
            </div>

            {/* Table de données - Interactif */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-white">Visites & Stages - Tableau Interactif</h3>
                  <div className="text-zinc-400 text-sm mt-1">
                    {visitesData
                      .filter(v => filterMois === 'all' || v.Mois === filterMois)
                      .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                      .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                      .length} visites affichées
                  </div>
                </div>
              </div>
              <AdvancedTable
                data={visitesData
                  .filter(v => filterMois === 'all' || v.Mois === filterMois)
                  .filter(v => filterVisiteType === 'all' || v.Type === filterVisiteType)
                  .filter(v => filterVisiteOrganisation === 'all' || (v.Organisation || 'Non spécifié') === filterVisiteOrganisation)
                  .map(v => ({
                    id: `${v.Date}-${Math.random()}`,
                    date: v.Date,
                    type: v.Type,
                    groupe: v.Groupe,
                    organisation: v.Organisation || 'Non spécifié',
                    nombre: parseInt(v.Nombre || 0),
                    duree: v.Durée,
                    secteur: v.Secteur,
                    guide: v.Guide || '',
                    observations: v.Observations || ''
                  }))}
                columns={[
                  {
                    id: 'date',
                    header: 'Date',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 120
                  },
                  {
                    id: 'type',
                    header: 'Type',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 120
                  },
                  {
                    id: 'groupe',
                    header: 'Groupe',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 120
                  },
                  {
                    id: 'organisation',
                    header: 'Organisation',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 140
                  },
                  {
                    id: 'nombre',
                    header: 'Nombre',
                    type: 'number',
                    sortable: true,
                    filterable: true,
                    width: 100
                  },
                  {
                    id: 'duree',
                    header: 'Durée',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 100
                  },
                  {
                    id: 'secteur',
                    header: 'Secteur',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 100
                  },
                  {
                    id: 'guide',
                    header: 'Guide',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 120
                  }
                ]}
                searchable={true}
                exportable={true}
                pagination={true}
                pageSize={15}
              />
            </div>
          </div>
        )}

        {/* PRESSE TAB */}
        {activeTab === 'presse' && (
          <div className="space-y-4">
            {/* Filtres - AU DESSUS DES KPI */}
            <div className="flex gap-2 items-center">
              <select
                value={filterMois}
                onChange={(e) => setFilterMois(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les mois</option>
                {Array.from(new Set(presseData.map(p => p.Mois))).sort().reverse().map(mois => (
                  <option key={mois} value={mois}>{mois}</option>
                ))}
              </select>

              <select
                value={filterPresseTon}
                onChange={(e) => setFilterPresseTon(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les tons</option>
                <option value="Positif">Positif</option>
                <option value="Neutre">Neutre</option>
                <option value="Négatif">Négatif</option>
              </select>

              <select
                value={filterPresseTheme}
                onChange={(e) => setFilterPresseTheme(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les thèmes</option>
                {Array.from(new Set(presseData.map(p => p.Thematique))).sort().map(theme => (
                  <option key={theme} value={theme}>{theme}</option>
                ))}
              </select>

              <select
                value={filterPresseMedia}
                onChange={(e) => setFilterPresseMedia(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les médias</option>
                {Array.from(new Set(presseData.map(p => p.Media))).sort().map(media => (
                  <option key={media} value={media}>{media}</option>
                ))}
              </select>
            </div>

            {/* KPI Cards */}
            <TabKPI
              metrics={[
                {
                  label: 'Articles Presse',
                  value: presseData.filter(p => (filterMois === 'all' || p.Mois === filterMois) && (filterPresseTon === 'all' || p.Ton === filterPresseTon) && (filterPresseTheme === 'all' || p.Thematique === filterPresseTheme) && (filterPresseMedia === 'all' || p.Media === filterPresseMedia)).length,
                  trend: 'up',
                  trendValue: '+25%'
                },
                {
                  label: 'Articles Positifs',
                  value: presseData.filter(p => (filterMois === 'all' || p.Mois === filterMois) && p.Ton === 'Positif').length,
                  trend: 'up',
                  trendValue: '+30%'
                },
                {
                  label: 'Médias Couverts',
                  value: Array.from(new Set(presseData.filter(p => filterMois === 'all' || p.Mois === filterMois).map(p => p.Media))).length,
                  trend: 'up',
                  trendValue: '+10%'
                },
                {
                  label: 'Thématiques',
                  value: Array.from(new Set(presseData.filter(p => filterMois === 'all' || p.Mois === filterMois).map(p => p.Thematique))).length,
                  trend: 'stable',
                  trendValue: '0%'
                }
              ]}
            />

            {/* Ancien bloc filtres Presse - SUPPRIMÉ */}

            {/* Recent Activities Horizontal */}
            <HorizontalActivityCard
              activities={presseData.filter(p =>
                (filterMois === 'all' || p.Mois === filterMois) &&
                (filterPresseTon === 'all' || p.Ton === filterPresseTon) &&
                (filterPresseTheme === 'all' || p.Thematique === filterPresseTheme) &&
                (filterPresseMedia === 'all' || p.Media === filterPresseMedia)
              )}
              type="presse"
            />

            {/* Graphiques KPI Style Google Forms - EN HAUT */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Par Ton */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Ton</h3>
                  <ChartDownloadButton chartId="presse-ton-chart" filename="Presse_Par_Ton" />
                </div>
                <AnimatedChart delay={25}>
                  <div id="presse-ton-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: ['Positif', 'Neutre', 'Négatif'],
                        datasets: [{
                          data: [
                            presseData.filter(p => (filterMois === 'all' || p.Mois === filterMois) && p.Ton === 'Positif').length,
                            presseData.filter(p => (filterMois === 'all' || p.Mois === filterMois) && p.Ton === 'Neutre').length,
                            presseData.filter(p => (filterMois === 'all' || p.Mois === filterMois) && p.Ton === 'Négatif').length
                          ],
                          backgroundColor: ['#34A853', '#FBBC04', '#EA4335'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 10 } } },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Thématique */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Articles par Thématique</h3>
                  <ChartDownloadButton chartId="presse-thematique-chart" filename="Presse_Par_Thematique" />
                </div>
                <AnimatedChart delay={50}>
                  <div id="presse-thematique-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const themes: { [key: string]: number } = {}
                          presseData
                            .filter(p => filterMois === 'all' || p.Mois === filterMois)
                            .forEach(p => {
                              themes[p.Thematique] = (themes[p.Thematique] || 0) + 1
                            })
                          return Object.entries(themes).sort((a, b) => b[1] - a[1]).map(([theme]) => theme)
                        })(),
                        datasets: [{
                          label: 'Articles',
                          data: (() => {
                            const themes: { [key: string]: number } = {}
                            presseData
                              .filter(p => filterMois === 'all' || p.Mois === filterMois)
                              .forEach(p => {
                                themes[p.Thematique] = (themes[p.Thematique] || 0) + 1
                              })
                            return Object.entries(themes).sort((a, b) => b[1] - a[1]).map(([, count]) => count)
                          })(),
                          backgroundColor: '#EA4335',
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 9 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Média */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Articles par Média</h3>
                  <ChartDownloadButton chartId="presse-media-chart" filename="Presse_Par_Media" />
                </div>
                <AnimatedChart delay={75}>
                  <div id="presse-media-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const medias: { [key: string]: number } = {}
                          presseData
                            .filter(p => filterMois === 'all' || p.Mois === filterMois)
                            .forEach(p => {
                              medias[p.Media] = (medias[p.Media] || 0) + 1
                            })
                          return Object.entries(medias).sort((a, b) => b[1] - a[1]).map(([media]) => media.split('.')[0])
                        })(),
                        datasets: [{
                          label: 'Articles',
                          data: (() => {
                            const medias: { [key: string]: number } = {}
                            presseData
                              .filter(p => filterMois === 'all' || p.Mois === filterMois)
                              .forEach(p => {
                                medias[p.Media] = (medias[p.Media] || 0) + 1
                              })
                            return Object.entries(medias).sort((a, b) => b[1] - a[1]).map(([, count]) => count)
                          })(),
                          backgroundColor: '#FBBC04',
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 9 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>
            </div>

            {/* Évolution Temporelle - EN BAS */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white">Évolution de la Couverture Presse</h3>
                <ChartDownloadButton chartId="presse-evolution-chart" filename="Evolution_Presse" />
              </div>
              <AnimatedChart delay={400}>
                <div id="presse-evolution-chart" className="w-full h-[250px]">
                  <Line
                    data={{
                      labels: (() => {
                        const monthly: { [key: string]: number } = {}
                        presseData
                          .filter(p => filterPresseTon === 'all' || p.Ton === filterPresseTon)
                          .filter(p => filterPresseTheme === 'all' || p.Thematique === filterPresseTheme)
                          .filter(p => filterPresseMedia === 'all' || p.Media === filterPresseMedia)
                          .forEach((item: any) => {
                            const month = item.Mois
                            if (month) monthly[month] = (monthly[month] || 0) + 1
                          })
                        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
                        return Object.keys(monthly).sort().map(m => {
                          const [year, monthNum] = m.split('-')
                          return `${monthNames[parseInt(monthNum) - 1]} ${year}`
                        })
                      })(),
                      datasets: [{
                        label: 'Articles',
                        data: (() => {
                          const monthly: { [key: string]: number } = {}
                          presseData
                            .filter(p => filterPresseTon === 'all' || p.Ton === filterPresseTon)
                            .filter(p => filterPresseTheme === 'all' || p.Thematique === filterPresseTheme)
                            .filter(p => filterPresseMedia === 'all' || p.Media === filterPresseMedia)
                            .forEach((item: any) => {
                              const month = item.Mois
                              if (month) monthly[month] = (monthly[month] || 0) + 1
                            })
                          return Object.entries(monthly).sort().map(([, count]) => count)
                        })(),
                        borderColor: '#EA4335',
                        backgroundColor: 'rgba(234, 67, 53, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2,
                        pointBackgroundColor: '#0A0A0A',
                        pointBorderColor: '#EA4335',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                      }]
                    }}
                    options={chartOptions}
                  />
                </div>
              </AnimatedChart>
            </div>

            {/* Table de données - Interactif */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-white">Revue de Presse - Tableau Interactif</h3>
                  <div className="text-zinc-400 text-sm mt-1">
                    {presseData
                      .filter(p => filterMois === 'all' || p.Mois === filterMois)
                      .filter(p => filterPresseTon === 'all' || p.Ton === filterPresseTon)
                      .filter(p => filterPresseTheme === 'all' || p.Thematique === filterPresseTheme)
                      .filter(p => filterPresseMedia === 'all' || p.Media === filterPresseMedia)
                      .length} articles affichés
                  </div>
                </div>
              </div>
              <AdvancedTable
                data={presseData
                  .filter(p => filterMois === 'all' || p.Mois === filterMois)
                  .filter(p => filterPresseTon === 'all' || p.Ton === filterPresseTon)
                  .filter(p => filterPresseTheme === 'all' || p.Thematique === filterPresseTheme)
                  .filter(p => filterPresseMedia === 'all' || p.Media === filterPresseMedia)
                  .map(p => ({
                    id: `${p.Date}-${p.Sujet?.slice(0, 10)}-${Math.random()}`,
                    date: p.Date,
                    sujet: p.Sujet,
                    media: p.Media.split('/')[2] || p.Media,
                    zone: p.Zone,
                    thematique: p.Thematique,
                    ton: p.Ton,
                    lien: p.Lien,
                    auteur: p.Auteur || '',
                    impact: p.Impact || ''
                  }))}
                columns={[
                  {
                    id: 'date',
                    header: 'Date',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 120
                  },
                  {
                    id: 'sujet',
                    header: 'Sujet',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 200,
                    cell: (value) => (
                      <span className="truncate block max-w-full" title={value}>
                        {value}
                      </span>
                    )
                  },
                  {
                    id: 'media',
                    header: 'Média',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 120
                  },
                  {
                    id: 'zone',
                    header: 'Zone',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 100
                  },
                  {
                    id: 'thematique',
                    header: 'Thématique',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 140
                  },
                  {
                    id: 'ton',
                    header: 'Ton',
                    type: 'select',
                    sortable: true,
                    filterable: true,
                    width: 100,
                    cell: (value) => (
                      <span className={`px-2 py-1 rounded text-xs ${
                        value === 'Positif' ? 'bg-green-900/20 text-green-300' :
                        value === 'Neutre' ? 'bg-yellow-900/20 text-yellow-300' :
                        'bg-red-900/20 text-red-300'
                      }`}>
                        {value}
                      </span>
                    )
                  },
                  {
                    id: 'auteur',
                    header: 'Auteur',
                    type: 'text',
                    sortable: true,
                    filterable: true,
                    width: 120
                  },
                  {
                    id: 'lien',
                    header: 'Lien',
                    type: 'text',
                    sortable: false,
                    filterable: false,
                    width: 80,
                    cell: (value) => value ? (
                      <a
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-400 hover:text-emerald-300 underline text-xs"
                      >
                        Voir
                      </a>
                    ) : null
                  }
                ]}
                searchable={true}
                exportable={true}
                pagination={true}
                pageSize={15}
              />
            </div>
          </div>
        )}

        {/* TERRAINS TAB */}
        {activeTab === 'terrains' && (
          <div className="space-y-4">
            {/* Filtres - AU DESSUS DES KPI */}
            <div className="flex gap-2 items-center">
              <select
                value={filterTerrainType}
                onChange={(e) => setFilterTerrainType(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Toutes les entités</option>
                {Array.from(new Set(terrainsData.map(t => t.entite))).sort().map(entite => (
                  <option key={entite} value={entite}>{entite}</option>
                ))}
              </select>

              <select
                value={filterTerrainTheme}
                onChange={(e) => setFilterTerrainTheme(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les usages</option>
                {Array.from(new Set(terrainsData.map(t => t.usage))).sort().map(usage => (
                  <option key={usage} value={usage}>{usage}</option>
                ))}
              </select>

              <select
                value={filterTerrainSecteur}
                onChange={(e) => setFilterTerrainSecteur(e.target.value)}
                className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 hover:border-zinc-700 transition-all"
              >
                <option value="all">Tous les statuts</option>
                {Array.from(new Set(terrainsData.map(t => t.statut))).sort().map(statut => (
                  <option key={statut} value={statut}>{statut}</option>
                ))}
              </select>
            </div>

            {/* KPI Cards */}
            <TabKPI
              metrics={[
                {
                  label: 'Propriétés Foncières',
                  value: terrainsData.filter(t => (filterTerrainType === 'all' || t.entite === filterTerrainType) && (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) && (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)).length,
                  trend: 'up',
                  trendValue: '+3%'
                },
                {
                  label: 'Statut Actif',
                  value: terrainsData.filter(t => (filterTerrainType === 'all' || t.entite === filterTerrainType) && t.statut === 'Actif').length,
                  trend: 'stable',
                  trendValue: '0%'
                },
                {
                  label: 'Entités',
                  value: Array.from(new Set(terrainsData.filter(t => (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) && (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)).map(t => t.entite))).length,
                  trend: 'stable',
                  trendValue: '0%'
                },
                {
                  label: 'Usages Différents',
                  value: Array.from(new Set(terrainsData.filter(t => (filterTerrainType === 'all' || t.entite === filterTerrainType) && (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)).map(t => t.usage))).length,
                  trend: 'up',
                  trendValue: '+5%'
                }
              ]}
            />

            {/* Ancien bloc filtres Terrains - SUPPRIMÉ */}

            {/* Graphiques Google Forms - EN HAUT */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Par Entité */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Entité</h3>
                  <ChartDownloadButton chartId="terrains-entite-chart" filename="Terrains_Par_Entite" />
                </div>
                <AnimatedChart delay={400}>
                  <div id="terrains-entite-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: (() => {
                          const entites = Array.from(new Set(terrainsData
                            .filter(t =>
                              (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                              (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                            )
                            .map(t => t.entite)))
                          return entites
                        })(),
                        datasets: [{
                          data: (() => {
                            const entites = Array.from(new Set(terrainsData
                              .filter(t =>
                                (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                                (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                              )
                              .map(t => t.entite)))
                            return entites.map(entite => terrainsData.filter(t =>
                              (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                              (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur) &&
                              t.entite === entite
                            ).length)
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6', '#10b981'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 9 } } },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Usage */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Propriétés par Usage</h3>
                  <ChartDownloadButton chartId="terrains-usage-chart" filename="Terrains_Par_Usage" />
                </div>
                <AnimatedChart delay={450}>
                  <div id="terrains-usage-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const usages: { [key: string]: number } = {}
                          terrainsData
                            .filter(t =>
                              (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                              (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                            )
                            .forEach(t => {
                              usages[t.usage] = (usages[t.usage] || 0) + 1
                            })
                          return Object.entries(usages)
                            .sort((a, b) => b[1] - a[1])
                            .map(([usage]) => usage.length > 15 ? usage.substring(0, 15) + '...' : usage)
                        })(),
                        datasets: [{
                          label: 'Propriétés',
                          data: (() => {
                            const usages: { [key: string]: number } = {}
                            terrainsData
                              .filter(t =>
                                (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                                (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                              )
                              .forEach(t => {
                                usages[t.usage] = (usages[t.usage] || 0) + 1
                              })
                            return Object.entries(usages)
                              .sort((a, b) => b[1] - a[1])
                              .map(([, count]) => count)
                          })(),
                          backgroundColor: '#34A853',
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        indexAxis: 'y' as const,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 9 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Statut */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Statut</h3>
                  <ChartDownloadButton chartId="terrains-statut-chart" filename="Terrains_Par_Statut" />
                </div>
                <AnimatedChart delay={475}>
                  <div id="terrains-statut-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: (() => {
                          const statuts = Array.from(new Set(terrainsData
                            .filter(t =>
                              (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                              (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme)
                            )
                            .map(t => t.statut)))
                          return statuts
                        })(),
                        datasets: [{
                          data: (() => {
                            const statuts = Array.from(new Set(terrainsData
                              .filter(t =>
                                (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                                (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme)
                              )
                              .map(t => t.statut)))
                            return statuts.map(statut => terrainsData.filter(t =>
                              (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                              (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                              t.statut === statut
                            ).length)
                          })(),
                          backgroundColor: ['#34A853', '#4285F4', '#FBBC04', '#EA4335'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 10 } } },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>
            </div>

            {/* Deuxième ligne de graphiques */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Par Durée */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Répartition par Durée</h3>
                  <ChartDownloadButton chartId="terrains-duree-chart" filename="Terrains_Par_Duree" />
                </div>
                <AnimatedChart delay={500}>
                  <div id="terrains-duree-chart" className="h-[200px]">
                    <Doughnut
                      data={{
                        labels: (() => {
                          const durees = Array.from(new Set(terrainsData
                            .filter(t =>
                              (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                              (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                              (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                            )
                            .map(t => t.duree)))
                          return durees
                        })(),
                        datasets: [{
                          data: (() => {
                            const durees = Array.from(new Set(terrainsData
                              .filter(t =>
                                (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                                (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                                (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                              )
                              .map(t => t.duree)))
                            return durees.map(duree => terrainsData.filter(t =>
                              (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                              (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                              (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur) &&
                              t.duree === duree
                            ).length)
                          })(),
                          backgroundColor: ['#4285F4', '#34A853', '#FBBC04', '#EA4335', '#8B5CF6'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: 'bottom', labels: { color: '#a1a1aa', font: { size: 10 } } },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Documents Manquants */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Top Documents Manquants</h3>
                  <ChartDownloadButton chartId="terrains-documents-chart" filename="Terrains_Documents_Manquants" />
                </div>
                <AnimatedChart delay={525}>
                  <div id="terrains-documents-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const docs: { [key: string]: number } = {}
                          terrainsData
                            .filter(t =>
                              (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                              (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                              (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur) &&
                              t.documentManquants && t.documentManquants.trim() !== ''
                            )
                            .forEach(t => {
                              const doc = t.documentManquants.length > 20
                                ? t.documentManquants.substring(0, 20) + '...'
                                : t.documentManquants
                              docs[doc] = (docs[doc] || 0) + 1
                            })
                          return Object.entries(docs)
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 5)
                            .map(([doc]) => doc)
                        })(),
                        datasets: [{
                          label: 'Propriétés',
                          data: (() => {
                            const docs: { [key: string]: number } = {}
                            terrainsData
                              .filter(t =>
                                (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                                (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                                (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur) &&
                                t.documentManquants && t.documentManquants.trim() !== ''
                              )
                              .forEach(t => {
                                const doc = t.documentManquants.length > 20
                                  ? t.documentManquants.substring(0, 20) + '...'
                                  : t.documentManquants
                                docs[doc] = (docs[doc] || 0) + 1
                              })
                            return Object.entries(docs)
                              .sort((a, b) => b[1] - a[1])
                              .slice(0, 5)
                              .map(([, count]) => count)
                          })(),
                          backgroundColor: ['#EA4335', '#FBBC04', '#4285F4', '#34A853', '#8B5CF6'],
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        indexAxis: 'y' as const,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 8 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>

              {/* Par Année d'Émission */}
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-white">Titres par Année d'Émission</h3>
                  <ChartDownloadButton chartId="terrains-annee-chart" filename="Terrains_Par_Annee" />
                </div>
                <AnimatedChart delay={550}>
                  <div id="terrains-annee-chart" className="h-[200px]">
                    <Bar
                      data={{
                        labels: (() => {
                          const annees: { [key: string]: number } = {}
                          terrainsData
                            .filter(t =>
                              (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                              (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                              (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                            )
                            .forEach(t => {
                              if (t.dateEmission) {
                                const annee = t.dateEmission.substring(0, 4)
                                annees[annee] = (annees[annee] || 0) + 1
                              }
                            })
                          return Object.keys(annees).sort()
                        })(),
                        datasets: [{
                          label: 'Titres émis',
                          data: (() => {
                            const annees: { [key: string]: number } = {}
                            terrainsData
                              .filter(t =>
                                (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                                (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                                (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                              )
                              .forEach(t => {
                                if (t.dateEmission) {
                                  const annee = t.dateEmission.substring(0, 4)
                                  annees[annee] = (annees[annee] || 0) + 1
                                }
                              })
                            return Object.keys(annees).sort().map(a => annees[a])
                          })(),
                          backgroundColor: '#8B5CF6',
                          borderWidth: 0,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: { backgroundColor: '#0A0A0A', titleColor: '#ffffff', bodyColor: '#a1a1aa' }
                        },
                        scales: {
                          x: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } },
                          y: { grid: { color: 'rgba(255, 255, 255, 0.03)' }, ticks: { color: '#71717a', font: { size: 10 } } }
                        }
                      }}
                    />
                  </div>
                </AnimatedChart>
              </div>
            </div>

            {/* Table */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-medium text-white">Terrain Virunga</h3>
                  <div className="text-zinc-400 text-sm mt-1">
                    Total: {terrainsData
                      .filter(t =>
                        (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                        (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                        (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                      ).length} propriétés
                  </div>
                </div>
                <AnimatedExportButton data={terrainsData} filename="Terrain_Virunga" title="Terrain Virunga - Virunga" />
              </div>
              <div className="mt-4 max-h-[400px] overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-surfaceHighlight sticky top-0">
                    <tr className="text-left text-zinc-500">
                      <th className="p-2">N°</th>
                      <th className="p-2">Nom</th>
                      <th className="p-2">Entité</th>
                      <th className="p-2">Usage</th>
                      <th className="p-2">Superficie</th>
                      <th className="p-2">Statut</th>
                      <th className="p-2">Échéance</th>
                    </tr>
                  </thead>
                  <tbody className="text-zinc-300">
                    {terrainsData
                      .filter(t =>
                        (filterTerrainType === 'all' || t.entite === filterTerrainType) &&
                        (filterTerrainTheme === 'all' || t.usage === filterTerrainTheme) &&
                        (filterTerrainSecteur === 'all' || t.statut === filterTerrainSecteur)
                      )
                      .map((item, i) => (
                        <tr key={i} className="border-t border-border hover:bg-surfaceHighlight/30">
                          <td className="p-2 font-mono text-zinc-500">{item.numero}</td>
                          <td className="p-2">{item.nom}</td>
                          <td className="p-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] ${item.entite.includes('SPRL') ? 'bg-blue-500/20 text-blue-400' :
                                item.entite.includes('Developpement') ? 'bg-green-500/20 text-green-400' :
                                  item.entite.includes('Energie') ? 'bg-yellow-500/20 text-yellow-400' :
                                    item.entite.includes('Fondation') ? 'bg-purple-500/20 text-purple-400' :
                                      'bg-red-500/20 text-red-400'
                              }`}>
                              {item.entite}
                            </span>
                          </td>
                          <td className="p-2 text-xs">{item.usage}</td>
                          <td className="p-2 font-mono">{item.superficie}</td>
                          <td className="p-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] ${item.statut === 'Actif' ? 'bg-emerald-500/20 text-emerald-400' :
                                item.statut === 'Paye' ? 'bg-blue-500/20 text-blue-400' :
                                  item.statut === 'En cours' ? 'bg-yellow-500/20 text-yellow-400' :
                                    'bg-purple-500/20 text-purple-400'
                              }`}>
                              {item.statut}
                            </span>
                          </td>
                          <td className="p-2 text-xs text-zinc-400">{item.echeance}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Keyboard Shortcuts Help Modal */}
      <KeyboardShortcutsHelp
        isOpen={showShortcutsHelp}
        onClose={() => setShowShortcutsHelp(false)}
      />

      {/* Ora Floating Chat - Visible sur tous les onglets */}
      <OraFloatingChat oraApiUrl={ORA_API_URL} />
    </DashboardLayout>
  )
}
