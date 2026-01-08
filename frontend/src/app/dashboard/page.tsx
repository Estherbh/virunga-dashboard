'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'

// Dark Mode Colors - Professional Black Theme
const COLORS = {
  BG_PRIMARY: "#000000",      // Full Black
  BG_SECONDARY: "#0A0A0A",    // Card background
  BG_TERTIARY: "#141414",     // Hover states
  BORDER: "#1F1F1F",          // Subtle borders
  ORANGE: "#EF7D00",          // Virunga Orange
  GREEN: "#00A87D",           // Virunga Green
  BLUE: "#007D7D",            // Lake Blue
  PURPLE: "#8B5CF6",          // Accent
  TEXT_PRIMARY: "#FFFFFF",    // White text
  TEXT_SECONDARY: "#A1A1AA",  // Gray text
  TEXT_MUTED: "#71717A",      // Muted gray
}

interface Stats {
  activites: number
  visites: number
  presse: number
  newsletter: number
  limites: number
  terrains: number
}

type Tab = 'dashboard' | 'activites' | 'terrains' | 'visites' | 'presse' | 'newsletter' | 'limites'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [stats, setStats] = useState<Stats | null>(null)
  const [activitesData, setActivitesData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [lastSync, setLastSync] = useState<string>('')
  const [userName, setUserName] = useState('Utilisateur')

  const fetchData = async () => {
    try {
      const statsRes = await fetch(`${API_URL}/api/v1/stats`)
      const statsData = await statsRes.json()
      if (statsData.success) {
        setStats(statsData.stats)
      }

      const activitesRes = await fetch(`${API_URL}/api/v1/data/activites`)
      const activitesJson = await activitesRes.json()
      if (activitesJson.success) {
        setActivitesData(activitesJson.data || [])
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

  // Calcul total participants
  const getTotalParticipants = () => {
    return activitesData.reduce((sum, item) => {
      const h = parseInt(item['Nombre hommes'] || 0)
      const f = parseInt(item['Nombre femmes'] || 0)
      const e = parseInt(item['Nombre enfants'] || 0)
      return sum + h + f + e
    }, 0)
  }

  // Évolution mensuelle des activités (6 derniers mois)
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
  const maxValue = Math.max(...monthlyData.map(m => m[1]), 1)
  const totalParticipants = getTotalParticipants()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.BG_PRIMARY }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 rounded-full animate-spin" style={{ borderColor: COLORS.ORANGE, borderTopColor: 'transparent' }}></div>
          <div className="text-xl" style={{ color: COLORS.TEXT_PRIMARY }}>Chargement des données...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.BG_PRIMARY, color: COLORS.TEXT_PRIMARY }}>
      {/* HEADER FIXED */}
      <header className="sticky top-0 z-50 backdrop-blur-xl border-b" style={{ backgroundColor: 'rgba(0,0,0,0.8)', borderColor: COLORS.BORDER }}>
        <div className="max-w-7xl mx-auto px-6">
          {/* Top Bar */}
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <img src="/virunga-logo.jpg" alt="Virunga" className="h-10 w-auto rounded" />
              <div>
                <h1 className="text-lg font-bold" style={{ color: COLORS.TEXT_PRIMARY }}>
                  Relations Extérieures
                </h1>
                <p className="text-xs" style={{ color: COLORS.TEXT_MUTED }}>Parc National des Virunga</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => { setLoading(true); fetchData(); }}
                className="px-4 py-2 rounded-lg font-semibold transition-all hover:opacity-80"
                style={{ backgroundColor: COLORS.ORANGE, color: COLORS.TEXT_PRIMARY }}
              >
                ⟳ Rafraîchir
              </button>
              <div className="text-xs" style={{ color: COLORS.TEXT_MUTED }}>
                Sync: {lastSync}
              </div>
            </div>
          </div>

          {/* NAVIGATION TABS */}
          <nav className="flex gap-1 overflow-x-auto">
            <TabButton
              active={activeTab === 'dashboard'}
              onClick={() => setActiveTab('dashboard')}
              icon="🏠"
              label="Tableau de bord"
            />
            <TabButton
              active={activeTab === 'activites'}
              onClick={() => setActiveTab('activites')}
              icon="📊"
              label="Activités Terrain"
              badge={stats?.activites}
            />
            <TabButton
              active={activeTab === 'terrains'}
              onClick={() => setActiveTab('terrains')}
              icon="🏞️"
              label="BD Terrains"
              badge={stats?.terrains}
            />
            <TabButton
              active={activeTab === 'visites'}
              onClick={() => setActiveTab('visites')}
              icon="👥"
              label="Visites & Stages"
              badge={stats?.visites}
            />
            <TabButton
              active={activeTab === 'presse'}
              onClick={() => setActiveTab('presse')}
              icon="📰"
              label="Revue de Presse"
              badge={stats?.presse}
            />
            <TabButton
              active={activeTab === 'newsletter'}
              onClick={() => setActiveTab('newsletter')}
              icon="📧"
              label="Newsletter"
            />
            <TabButton
              active={activeTab === 'limites'}
              onClick={() => setActiveTab('limites')}
              icon="🗺️"
              label="Limites du Parc"
              badge={stats?.limites}
            />
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'dashboard' ? (
          <>
            {/* Message de Bienvenue */}
            <div
              className="rounded-xl p-8 mb-8 text-center border"
              style={{
                backgroundColor: COLORS.BG_SECONDARY,
                borderColor: COLORS.BORDER,
                borderLeft: `4px solid ${COLORS.GREEN}`
              }}
            >
              <p className="text-lg leading-relaxed" style={{ color: COLORS.TEXT_PRIMARY }}>
                Au Parc National des Virunga, nous accordons une importance particulière aux relations
                avec les communautés riveraines et l'ensemble de nos parties prenantes.
              </p>
              <p className="text-lg leading-relaxed mt-3" style={{ color: COLORS.TEXT_PRIMARY }}>
                En parcourant cette interface, vous le découvrirez très rapidement.
              </p>
              <p className="mt-6 font-bold text-2xl" style={{ color: COLORS.GREEN }}>
                C'est parti! 🦍
              </p>
            </div>

            {/* KPIs Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <KPICard
                label="Activités Terrain"
                value={stats?.activites || 0}
                color={COLORS.GREEN}
                icon="📊"
              />
              <KPICard
                label="Participants"
                value={totalParticipants}
                color={COLORS.ORANGE}
                icon="👥"
              />
              <KPICard
                label="Visites & Stages"
                value={stats?.visites || 0}
                color={COLORS.BLUE}
                icon="🏛️"
              />
              <KPICard
                label="Articles Presse"
                value={stats?.presse || 0}
                color={COLORS.PURPLE}
                icon="📰"
              />
            </div>

            {/* Évolution Temporelle */}
            <div
              className="rounded-xl p-6 border"
              style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}
            >
              <h3 className="text-xl font-semibold mb-6" style={{ color: COLORS.TEXT_PRIMARY }}>
                Évolution des Activités (6 derniers mois)
              </h3>
              <div className="h-64 flex items-end gap-3">
                {monthlyData.map(([month, count]) => {
                  const heightPercent = (count / maxValue) * 100
                  return (
                    <div key={month} className="flex-1 flex flex-col items-center gap-2">
                      <div className="text-sm font-bold" style={{ color: COLORS.TEXT_PRIMARY }}>
                        {count}
                      </div>
                      <div
                        className="w-full rounded-t-lg transition-all duration-500 hover:opacity-80 cursor-pointer"
                        style={{
                          height: `${heightPercent}%`,
                          backgroundColor: COLORS.ORANGE,
                          minHeight: '8px'
                        }}
                      ></div>
                      <div className="text-xs" style={{ color: COLORS.TEXT_MUTED }}>
                        {month.substring(5)}
                      </div>
                    </div>
                  )
                })}
              </div>
              {monthlyData.length === 0 && (
                <p className="text-center py-8" style={{ color: COLORS.TEXT_MUTED }}>
                  Aucune donnée disponible
                </p>
              )}
            </div>
          </>
        ) : activeTab === 'activites' ? (
          <RedirectCard
            title="Activités Terrain"
            description="Consultez toutes les activités terrain, rapports et statistiques détaillées"
            href="/dashboard/activites"
            icon="📊"
            color={COLORS.GREEN}
          />
        ) : activeTab === 'terrains' ? (
          <RedirectCard
            title="BD des Terrains"
            description="Base de données complète des terrains du Parc National des Virunga"
            href="/dashboard/terrains"
            icon="🏞️"
            color={COLORS.PURPLE}
          />
        ) : activeTab === 'visites' ? (
          <RedirectCard
            title="Visites & Stages"
            description="Gérez les visites, stages et partenariats avec les institutions"
            href="/dashboard/visites"
            icon="👥"
            color={COLORS.BLUE}
          />
        ) : activeTab === 'presse' ? (
          <RedirectCard
            title="Revue de Presse"
            description="Suivez la couverture médiatique et analysez le sentiment des articles"
            href="/dashboard/presse"
            icon="📰"
            color={COLORS.PURPLE}
          />
        ) : activeTab === 'newsletter' ? (
          <RedirectCard
            title="Newsletter"
            description="Gérez les abonnés et consultez les statistiques d'envoi"
            href="/dashboard/newsletter"
            icon="📧"
            color={COLORS.ORANGE}
          />
        ) : activeTab === 'limites' ? (
          <RedirectCard
            title="Limites du Parc"
            description="Visualisez les points GPS et la carte interactive des limites"
            href="/dashboard/limites"
            icon="🗺️"
            color={COLORS.GREEN}
          />
        ) : null}

        {/* Footer */}
        <div className="mt-12 text-center text-sm" style={{ color: COLORS.TEXT_MUTED }}>
          © 2025 Eureka.Px - Parc National des Virunga
        </div>
      </main>
    </div>
  )
}

// TAB BUTTON Component
function TabButton({
  active,
  onClick,
  icon,
  label,
  badge
}: {
  active: boolean
  onClick: () => void
  icon: string
  label: string
  badge?: number
}) {
  return (
    <button
      onClick={onClick}
      className="relative px-4 py-3 rounded-t-lg font-medium text-sm whitespace-nowrap transition-all"
      style={{
        backgroundColor: active ? COLORS.BG_SECONDARY : 'transparent',
        color: active ? COLORS.TEXT_PRIMARY : COLORS.TEXT_MUTED,
        borderBottom: active ? `2px solid ${COLORS.ORANGE}` : '2px solid transparent'
      }}
    >
      <span className="flex items-center gap-2">
        <span>{icon}</span>
        <span className="hidden md:inline">{label}</span>
        {badge !== undefined && badge > 0 && (
          <span
            className="px-2 py-0.5 rounded-full text-xs font-bold"
            style={{ backgroundColor: COLORS.ORANGE, color: COLORS.TEXT_PRIMARY }}
          >
            {badge}
          </span>
        )}
      </span>
    </button>
  )
}

// KPI CARD Component
function KPICard({
  label,
  value,
  color,
  icon
}: {
  label: string
  value: number
  color: string
  icon: string
}) {
  return (
    <div
      className="rounded-xl p-6 border transition-all hover:scale-105 cursor-pointer"
      style={{
        backgroundColor: COLORS.BG_SECONDARY,
        borderColor: COLORS.BORDER,
        borderTop: `3px solid ${color}`
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-3xl">{icon}</span>
        <div className="text-4xl font-bold" style={{ color: color }}>
          {value.toLocaleString('fr-FR')}
        </div>
      </div>
      <div className="text-sm font-medium" style={{ color: COLORS.TEXT_SECONDARY }}>
        {label}
      </div>
    </div>
  )
}

// REDIRECT CARD Component
function RedirectCard({
  title,
  description,
  href,
  icon,
  color
}: {
  title: string
  description: string
  href: string
  icon: string
  color: string
}) {
  return (
    <div
      className="rounded-xl p-8 border text-center"
      style={{
        backgroundColor: COLORS.BG_SECONDARY,
        borderColor: COLORS.BORDER
      }}
    >
      <div className="text-6xl mb-4">{icon}</div>
      <h2 className="text-2xl font-bold mb-3" style={{ color: COLORS.TEXT_PRIMARY }}>
        {title}
      </h2>
      <p className="text-base mb-6" style={{ color: COLORS.TEXT_SECONDARY }}>
        {description}
      </p>
      <Link
        href={href}
        className="inline-block px-8 py-3 rounded-lg font-semibold text-lg transition-all hover:opacity-80"
        style={{ backgroundColor: color, color: COLORS.TEXT_PRIMARY }}
      >
        Accéder à la section →
      </Link>
    </div>
  )
}
