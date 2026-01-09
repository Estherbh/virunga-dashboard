'use client'

import { useState, useEffect } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://virunga-backend-330868703848.europe-west1.run.app'

interface Stats {
  activites: number
  visites: number
  presse: number
  newsletter: number
  limites: number
  terrains: number
}

export default function NewDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState<Stats | null>(null)
  const [activitesData, setActivitesData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('Emmanuel M.')

  useEffect(() => {
    fetchData()
    const user = localStorage.getItem('userName') || 'Utilisateur'
    setUserName(user)
  }, [])

  const fetchData = async () => {
    try {
      const [statsRes, activitesRes] = await Promise.all([
        fetch(`${API_URL}/api/v1/stats`),
        fetch(`${API_URL}/api/v1/data/activites`)
      ])

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData.stats || {
          activites: 0,
          visites: 0,
          presse: 0,
          newsletter: 0,
          limites: 0,
          terrains: 0
        })
      }

      if (activitesRes.ok) {
        const activitesData = await activitesRes.json()
        setActivitesData(activitesData.data || [])
      }
    } catch (error) {
      console.error('Error fetching data:', error)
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
      legend: {
        display: false
      },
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
        grid: {
          color: 'rgba(255, 255, 255, 0.03)',
          drawBorder: false
        },
        ticks: {
          color: '#71717a',
          font: {
            size: 10,
            family: 'JetBrains Mono'
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.03)',
          drawBorder: false
        },
        ticks: {
          color: '#71717a',
          font: {
            size: 10,
            family: 'JetBrains Mono'
          }
        }
      }
    }
  }

  if (loading) {
    return (
      <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab} userName={userName}>
        <div className="flex items-center justify-center h-full">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 rounded-full animate-spin border-white border-t-transparent"></div>
            <div className="text-xl text-white">Chargement des données...</div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab} userName={userName}>
      <div className="max-w-6xl mx-auto space-y-6">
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
            C'est parti! 🦍
          </p>
        </div>

        {/* Top Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Metric 1 */}
          <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4 flex flex-col justify-between h-28 hover:border-zinc-700 transition-colors cursor-default group">
            <div className="flex items-start justify-between">
              <span className="text-[11px] text-zinc-500 uppercase tracking-wider font-mono">Activités Terrain</span>
              <svg className="w-3 h-3 text-zinc-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <div className="text-2xl text-white font-medium tracking-tight font-mono">{stats?.activites || 0}</div>
              <div className="text-[10px] text-emerald-500 mt-1">+12% ce mois</div>
            </div>
          </div>

          {/* Metric 2 */}
          <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4 flex flex-col justify-between h-28 hover:border-zinc-700 transition-colors cursor-default group">
            <div className="flex items-start justify-between">
              <span className="text-[11px] text-zinc-500 uppercase tracking-wider font-mono">Participants</span>
              <svg className="w-3 h-3 text-zinc-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <div className="text-2xl text-white font-medium tracking-tight font-mono">{totalParticipants.toLocaleString()}</div>
              <div className="w-full bg-zinc-800 h-0.5 mt-2 rounded-full overflow-hidden">
                <div className="bg-white h-full w-[70%]"></div>
              </div>
            </div>
          </div>

          {/* Metric 3 */}
          <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4 flex flex-col justify-between h-28 hover:border-zinc-700 transition-colors cursor-default group">
            <div className="flex items-start justify-between">
              <span className="text-[11px] text-zinc-500 uppercase tracking-wider font-mono">Articles Presse</span>
              <svg className="w-3 h-3 text-zinc-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
            <div>
              <div className="text-2xl text-white font-medium tracking-tight font-mono">{stats?.presse || 0}</div>
              <div className="text-[10px] text-zinc-500 mt-1">Dernière publication: Aujourd'hui</div>
            </div>
          </div>

          {/* Action Card */}
          <button className="bg-white border border-white rounded-lg p-4 flex flex-col items-center justify-center h-28 text-black hover:bg-zinc-200 transition-colors gap-2">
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
      </div>
    </DashboardLayout>
  )
}
