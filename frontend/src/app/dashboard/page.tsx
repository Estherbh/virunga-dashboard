'use client'

import { useState, useEffect } from 'react'

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [lastSync, setLastSync] = useState<string>('')

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/api/v1/stats`)
      const data = await res.json()
      if (data.success) {
        setStats(data.stats)
        setLastSync(new Date().toLocaleTimeString('fr-FR'))
      }
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
    // Refresh toutes les 5 minutes
    const interval = setInterval(fetchStats, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <div className="text-xl">Chargement des données...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">
            🦍 Dashboard Virunga
          </h1>
          <div className="text-sm text-zinc-500">
            Dernière sync: {lastSync}
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <StatCard title="Activités" value={stats?.activites || 0} icon="📊" />
          <StatCard title="Visites" value={stats?.visites || 0} icon="👥" />
          <StatCard title="Contenus" value={stats?.contenus || 0} icon="🎬" />
          <StatCard title="Newsletter" value={stats?.newsletter || 0} icon="📧" />
          <StatCard title="Presse" value={stats?.presse || 0} icon="📰" />
          <StatCard title="Terrains" value={stats?.terrains || 0} icon="🗺️" />
        </div>

        {/* Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <NavCard 
            title="Activités" 
            description="Voir toutes les activités terrain"
            href="/dashboard/activites"
            icon="📊"
          />
          <NavCard 
            title="Visites & Stages" 
            description="Gérer les visites et stages"
            href="/dashboard/visites"
            icon="👥"
          />
          <NavCard 
            title="Newsletter" 
            description="Gérer les abonnés newsletter"
            href="/dashboard/newsletter"
            icon="📧"
          />
          <NavCard 
            title="Revue de Presse" 
            description="Articles et mentions presse"
            href="/dashboard/presse"
            icon="📰"
          />
          <NavCard 
            title="Ora AI" 
            description="Assistant intelligent"
            href="/dashboard/ora"
            icon="🤖"
          />
          <NavCard 
            title="Paramètres" 
            description="Configuration du compte"
            href="/dashboard/settings"
            icon="⚙️"
          />
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon }: { title: string, value: number, icon: string }) {
  return (
    <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-4 text-center">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-2xl font-bold text-[#FF8B3D]">{value}</div>
      <div className="text-xs text-zinc-500 mt-1">{title}</div>
    </div>
  )
}

function NavCard({ title, description, href, icon }: { title: string, description: string, href: string, icon: string }) {
  return (
    <a href={href} className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-6 hover:border-[#FF8B3D] transition-colors cursor-pointer block">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-zinc-500 text-sm">{description}</p>
    </a>
  )
}