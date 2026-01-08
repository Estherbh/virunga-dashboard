'use client'

import { useState, useEffect } from 'react'

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'

// Couleurs Virunga (comme dans l'app Streamlit)
const COLORS = {
  ORANGE: "#EF7D00",
  FOREST_GREEN: "#00A87D",
  LIME_GREEN: "#DCDF00",
  LAKE_BLUE: "#007D7D",
  DARK_HEADER: "#2C3E50",
  LIGHT_BG: "#F8F9FA",
  WHITE: "#FFFFFF",
  DANGER: "#DC3545",
  SUCCESS: "#28A745",
  GRAY: "#6c757d"
}

interface Stats {
  activites: number
  visites: number
  contenus: number
  newsletter: number
  presse: number
  limites: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [activitesData, setActivitesData] = useState<any[]>([])
  const [presseData, setPresseData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [lastSync, setLastSync] = useState<string>('')
  const [userName, setUserName] = useState('Utilisateur')

  const fetchData = async () => {
    try {
      // Fetch stats
      const statsRes = await fetch(`${API_URL}/api/v1/stats`)
      const statsData = await statsRes.json()
      if (statsData.success) {
        setStats(statsData.stats)
      }

      // Fetch activités pour graphique
      const activitesRes = await fetch(`${API_URL}/api/v1/data/activites`)
      const activitesJson = await activitesRes.json()
      if (activitesJson.success) {
        setActivitesData(activitesJson.data || [])
      }

      // Fetch presse pour graphique
      const presseRes = await fetch(`${API_URL}/api/v1/data/presse`)
      const presseJson = await presseRes.json()
      if (presseJson.success) {
        setPresseData(presseJson.data || [])
      }

      setLastSync(new Date().toLocaleTimeString('fr-FR'))
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const storedUser = localStorage.getItem('virunga_user')
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser)
        setUserName(user.nom || user.email?.split('@')[0] || 'Utilisateur')
      } catch {}
    }

    fetchData()
    const interval = setInterval(fetchData, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  // Calculs pour graphiques
  const getMonthlyActivites = () => {
    const monthly: { [key: string]: number } = {}
    activitesData.forEach((item: any) => {
      const date = item['Date'] || item['Mois']
      if (date) {
        const month = date.substring(0, 7) // YYYY-MM
        monthly[month] = (monthly[month] || 0) + 1
      }
    })
    return Object.entries(monthly)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
  }

  const getMonthlyPresse = () => {
    const monthly: { [key: string]: number } = {}
    presseData.forEach((item: any) => {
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

  const getTonDistribution = () => {
    const tones: { [key: string]: number } = { Positif: 0, Neutre: 0, Négatif: 0 }
    presseData.forEach((item: any) => {
      const ton = (item['Ton'] || '').toLowerCase()
      if (ton.includes('positif')) tones.Positif++
      else if (ton.includes('négatif') || ton.includes('negatif')) tones.Négatif++
      else tones.Neutre++
    })
    return tones
  }

  // Calcul total participants
  const getTotalParticipants = () => {
    return activitesData.reduce((sum, item) => {
      const h = parseInt(item['Nombre hommes'] || item['Hommes'] || 0)
      const f = parseInt(item['Nombre femmes'] || item['Femmes'] || 0)
      const e = parseInt(item['Nombre enfants'] || item['Enfants'] || 0)
      return sum + h + f + e
    }, 0)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.LIGHT_BG }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 rounded-full animate-spin" style={{ borderColor: COLORS.FOREST_GREEN, borderTopColor: 'transparent' }}></div>
          <div className="text-xl" style={{ color: COLORS.DARK_HEADER }}>Chargement des données...</div>
        </div>
      </div>
    )
  }

  const monthlyActivites = getMonthlyActivites()
  const monthlyPresse = getMonthlyPresse()
  const tonDistribution = getTonDistribution()
  const totalParticipants = getTotalParticipants()
  const maxActivites = Math.max(...monthlyActivites.map(m => m[1]), 1)
  const maxPresse = Math.max(...monthlyPresse.map(m => m[1]), 1)

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.LIGHT_BG }}>
      {/* Header */}
      <header className="shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <img src="/virunga-logo.jpg" alt="Virunga" className="h-12 w-auto" />
            <div>
              <h1 className="text-xl font-bold" style={{ color: COLORS.DARK_HEADER }}>
                Relations Extérieures - Système de Monitoring
              </h1>
              <p className="text-sm" style={{ color: COLORS.GRAY }}>Parc National des Virunga</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => { setLoading(true); fetchData(); }}
              className="px-4 py-2 rounded text-white font-semibold"
              style={{ backgroundColor: COLORS.ORANGE }}
            >
              Rafraîchir
            </button>
            <span className="text-sm" style={{ color: COLORS.GRAY }}>Sync: {lastSync}</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Message de bienvenue - Style Streamlit */}
        <div
          className="rounded-lg p-6 mb-8 text-center shadow-sm"
          style={{
            backgroundColor: COLORS.WHITE,
            borderLeft: `5px solid ${COLORS.FOREST_GREEN}`,
            fontSize: '1.1em',
            lineHeight: '1.8'
          }}
        >
          <p style={{ color: COLORS.DARK_HEADER }}>
            Au Parc National des Virunga, nous accordons une importance particulière aux relations
            avec les communautés riveraines et l'ensemble de nos parties prenantes.
          </p>
          <p style={{ color: COLORS.DARK_HEADER }} className="mt-2">
            En parcourant cette interface, vous le découvrirez très rapidement.
          </p>
          <p className="mt-4 font-bold text-lg" style={{ color: COLORS.FOREST_GREEN }}>
            C'est parti! 😊
          </p>
        </div>

        {/* KPIs - Style Streamlit */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <KPICard
            label="Activités"
            value={stats?.activites || 0}
            color={COLORS.FOREST_GREEN}
          />
          <KPICard
            label="Participants"
            value={totalParticipants}
            color={COLORS.ORANGE}
          />
          <KPICard
            label="Visiteurs"
            value={stats?.visites || 0}
            color={COLORS.LAKE_BLUE}
          />
          <KPICard
            label="Articles Presse"
            value={stats?.presse || 0}
            color={COLORS.FOREST_GREEN}
          />
        </div>

        {/* Graphiques - Style Plotly/Streamlit */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Graphique Activités */}
          <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>
              Activités Récentes (6 derniers mois)
            </h3>
            <div className="space-y-3">
              {monthlyActivites.map(([month, count]) => (
                <div key={month} className="flex items-center gap-3">
                  <span className="text-sm w-20" style={{ color: COLORS.GRAY }}>{month}</span>
                  <div className="flex-1 h-6 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                    <div
                      className="h-full rounded transition-all duration-500"
                      style={{
                        width: `${(count / maxActivites) * 100}%`,
                        backgroundColor: COLORS.FOREST_GREEN
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold w-8" style={{ color: COLORS.DARK_HEADER }}>{count}</span>
                </div>
              ))}
              {monthlyActivites.length === 0 && (
                <p className="text-center py-4" style={{ color: COLORS.GRAY }}>Aucune donnée</p>
              )}
            </div>
          </div>

          {/* Graphique Presse */}
          <div className="rounded-lg p-6 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>
              Couverture Médiatique (6 derniers mois)
            </h3>
            <div className="space-y-3">
              {monthlyPresse.map(([month, count]) => (
                <div key={month} className="flex items-center gap-3">
                  <span className="text-sm w-20" style={{ color: COLORS.GRAY }}>{month}</span>
                  <div className="flex-1 h-6 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                    <div
                      className="h-full rounded transition-all duration-500"
                      style={{
                        width: `${(count / maxPresse) * 100}%`,
                        backgroundColor: COLORS.ORANGE
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold w-8" style={{ color: COLORS.DARK_HEADER }}>{count}</span>
                </div>
              ))}
              {monthlyPresse.length === 0 && (
                <p className="text-center py-4" style={{ color: COLORS.GRAY }}>Aucune donnée</p>
              )}
            </div>
          </div>
        </div>

        {/* Distribution Ton Presse - Donut Chart */}
        <div className="rounded-lg p-6 shadow-sm mb-8" style={{ backgroundColor: COLORS.WHITE }}>
          <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>
            Répartition des Articles par Ton
          </h3>
          <div className="flex items-center justify-center gap-8">
            {/* Donut simple */}
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                {(() => {
                  const total = tonDistribution.Positif + tonDistribution.Neutre + tonDistribution.Négatif
                  if (total === 0) return null

                  const positifPct = (tonDistribution.Positif / total) * 100
                  const neutrePct = (tonDistribution.Neutre / total) * 100
                  const negatifPct = (tonDistribution.Négatif / total) * 100

                  const positifDash = positifPct * 2.51
                  const neutreDash = neutrePct * 2.51
                  const negatifDash = negatifPct * 2.51

                  return (
                    <>
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#E5E7EB" strokeWidth="15" />
                      <circle
                        cx="50" cy="50" r="40"
                        fill="none"
                        stroke={COLORS.FOREST_GREEN}
                        strokeWidth="15"
                        strokeDasharray={`${positifDash} 251`}
                        strokeDashoffset="0"
                        transform="rotate(-90 50 50)"
                      />
                      <circle
                        cx="50" cy="50" r="40"
                        fill="none"
                        stroke={COLORS.GRAY}
                        strokeWidth="15"
                        strokeDasharray={`${neutreDash} 251`}
                        strokeDashoffset={`${-positifDash}`}
                        transform="rotate(-90 50 50)"
                      />
                      <circle
                        cx="50" cy="50" r="40"
                        fill="none"
                        stroke={COLORS.DANGER}
                        strokeWidth="15"
                        strokeDasharray={`${negatifDash} 251`}
                        strokeDashoffset={`${-(positifDash + neutreDash)}`}
                        transform="rotate(-90 50 50)"
                      />
                    </>
                  )
                })()}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold" style={{ color: COLORS.DARK_HEADER }}>
                  {presseData.length}
                </span>
              </div>
            </div>

            {/* Légende */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.FOREST_GREEN }}></div>
                <span style={{ color: COLORS.DARK_HEADER }}>Positif: {tonDistribution.Positif}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.GRAY }}></div>
                <span style={{ color: COLORS.DARK_HEADER }}>Neutre: {tonDistribution.Neutre}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.DANGER }}></div>
                <span style={{ color: COLORS.DARK_HEADER }}>Négatif: {tonDistribution.Négatif}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>
          Accès Rapide
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <NavCard
            title="Activités Terrain"
            description={`${stats?.activites || 0} activités enregistrées`}
            href="/dashboard/activites"
            color={COLORS.FOREST_GREEN}
          />
          <NavCard
            title="Visites & Stages"
            description={`${stats?.visites || 0} visites documentées`}
            href="/dashboard/visites"
            color={COLORS.ORANGE}
          />
          <NavCard
            title="Revue de Presse"
            description={`${stats?.presse || 0} articles médiatiques`}
            href="/dashboard/presse"
            color={COLORS.LAKE_BLUE}
          />
          <NavCard
            title="Limites du Parc"
            description={`${stats?.limites || 0} points GPS documentés`}
            href="/dashboard/limites"
            color={COLORS.FOREST_GREEN}
          />
          <NavCard
            title="Newsletter"
            description="Gérer les abonnés"
            href="/dashboard/newsletter"
            color={COLORS.ORANGE}
          />
          <NavCard
            title="Ora AI"
            description="Assistant intelligent"
            href="/dashboard/ora"
            color={COLORS.DARK_HEADER}
          />
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm" style={{ color: COLORS.GRAY }}>
          © 2025 Eureka.Px - Parc National des Virunga
        </div>
      </main>
    </div>
  )
}

// Composant KPI Card - Style Streamlit
function KPICard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div
      className="rounded-lg p-5 text-center shadow-sm"
      style={{
        backgroundColor: COLORS.WHITE,
        borderTop: `5px solid ${color}`
      }}
    >
      <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>
        {value.toLocaleString('fr-FR')}
      </div>
      <div className="text-sm uppercase tracking-wider mt-1" style={{ color: COLORS.GRAY }}>
        {label}
      </div>
    </div>
  )
}

// Composant Navigation Card
function NavCard({ title, description, href, color }: {
  title: string;
  description: string;
  href: string;
  color: string
}) {
  return (
    <a
      href={href}
      className="block rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow"
      style={{
        backgroundColor: COLORS.WHITE,
        borderLeft: `5px solid ${color}`
      }}
    >
      <h4 className="font-semibold text-lg" style={{ color: COLORS.DARK_HEADER }}>{title}</h4>
      <p className="text-sm mt-1" style={{ color: COLORS.GRAY }}>{description}</p>
    </a>
  )
}
