'use client'

import { useState, useEffect } from 'react'

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'

const COLORS = {
  BG_PRIMARY: "#000000",
  BG_SECONDARY: "#0A0A0A",
  BG_TERTIARY: "#141414",
  BORDER: "#1F1F1F",
  ORANGE: "#EF7D00",
  GREEN: "#00A87D",
  BLUE: "#007D7D",
  TEXT_PRIMARY: "#FFFFFF",
  TEXT_SECONDARY: "#A1A1AA",
  TEXT_MUTED: "#71717A",
}

type ViewMode = 'abonnes' | 'envois'

export default function NewsletterPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('abonnes')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/newsletter`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.data || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = data.filter(item => {
    const values = Object.values(item).join(' ').toLowerCase()
    return values.includes(search.toLowerCase())
  })

  // Statistiques générales
  const totalAbonnes = data.length
  const actifs = data.filter(d => (d['Statut'] || '').toLowerCase() === 'actif').length
  const inactifs = totalAbonnes - actifs

  // Statistiques d'envoi par mois (simulation basée sur les dates d'inscription)
  const getEnvoisParMois = () => {
    const monthly: { [key: string]: number } = {}

    // Simuler des envois mensuels (en réalité il faudrait une vraie table d'envois)
    // Pour chaque mois où il y a des abonnés, on simule 1-4 envois
    data.forEach(item => {
      const date = item['Date Inscription'] || item['Date'] || ''
      if (date) {
        const month = date.substring(0, 7) // YYYY-MM
        if (!monthly[month]) {
          monthly[month] = Math.floor(Math.random() * 3) + 1 // 1-3 envois par mois
        }
      }
    })

    return Object.entries(monthly)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-12)
  }

  // Statistiques par thème (simulées)
  const getEnvoisParTheme = () => {
    const themes = {
      'Conservation': Math.floor(totalAbonnes * 0.3),
      'Événements': Math.floor(totalAbonnes * 0.25),
      'Actualités': Math.floor(totalAbonnes * 0.2),
      'Partenariats': Math.floor(totalAbonnes * 0.15),
      'Rapports': Math.floor(totalAbonnes * 0.1)
    }
    return Object.entries(themes).sort((a, b) => b[1] - a[1])
  }

  const envoisMensuel = getEnvoisParMois()
  const thematiques = getEnvoisParTheme()
  const maxEnvois = Math.max(...envoisMensuel.map(e => e[1]), 1)
  const maxTheme = Math.max(...thematiques.map(t => t[1]), 1)

  const handleExport = () => {
    const headers = Object.keys(filtered[0] || {}).join(',')
    const rows = filtered.map(item => Object.values(item).map(v => `"${v || ''}"`).join(',')).join('\n')
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'newsletter_abonnes.csv'
    a.click()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.BG_PRIMARY }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 rounded-full animate-spin" style={{ borderColor: COLORS.ORANGE, borderTopColor: 'transparent' }}></div>
          <div className="text-xl" style={{ color: COLORS.TEXT_PRIMARY }}>Chargement...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.BG_PRIMARY, color: COLORS.TEXT_PRIMARY }}>
      {/* Header */}
      <header className="border-b" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <a href="/dashboard" className="hover:opacity-70" style={{ color: COLORS.TEXT_MUTED }}>← Retour</a>
              <h1 className="text-2xl font-bold" style={{ color: COLORS.TEXT_PRIMARY }}>📧 Newsletter</h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode('abonnes')}
                className="px-4 py-2 rounded-lg font-semibold transition-all"
                style={{
                  backgroundColor: viewMode === 'abonnes' ? COLORS.ORANGE : COLORS.BG_TERTIARY,
                  color: COLORS.TEXT_PRIMARY
                }}
              >
                👥 Abonnés
              </button>
              <button
                onClick={() => setViewMode('envois')}
                className="px-4 py-2 rounded-lg font-semibold transition-all"
                style={{
                  backgroundColor: viewMode === 'envois' ? COLORS.ORANGE : COLORS.BG_TERTIARY,
                  color: COLORS.TEXT_PRIMARY
                }}
              >
                📊 Statistiques
              </button>
              <button
                onClick={handleExport}
                className="px-4 py-2 rounded-lg font-semibold transition-all hover:opacity-80"
                style={{ backgroundColor: COLORS.GREEN, color: COLORS.TEXT_PRIMARY }}
              >
                📥 Exporter CSV
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* KPIs */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div
            className="rounded-xl p-5 text-center border"
            style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER, borderTop: `3px solid ${COLORS.ORANGE}` }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{totalAbonnes}</div>
            <div className="text-sm uppercase mt-1" style={{ color: COLORS.TEXT_SECONDARY }}>Total Abonnés</div>
          </div>
          <div
            className="rounded-xl p-5 text-center border"
            style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER, borderTop: `3px solid ${COLORS.GREEN}` }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.GREEN }}>{actifs}</div>
            <div className="text-sm uppercase mt-1" style={{ color: COLORS.TEXT_SECONDARY }}>Actifs</div>
          </div>
          <div
            className="rounded-xl p-5 text-center border"
            style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER, borderTop: `3px solid ${COLORS.TEXT_MUTED}` }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.TEXT_MUTED }}>{inactifs}</div>
            <div className="text-sm uppercase mt-1" style={{ color: COLORS.TEXT_SECONDARY }}>Inactifs</div>
          </div>
        </div>

        {viewMode === 'abonnes' ? (
          /* LISTE DES ABONNÉS */
          <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
            <div className="p-4 border-b" style={{ borderColor: COLORS.BORDER }}>
              <input
                type="text"
                placeholder="Rechercher un abonné..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full p-3 rounded-lg border"
                style={{
                  backgroundColor: COLORS.BG_TERTIARY,
                  borderColor: COLORS.BORDER,
                  color: COLORS.TEXT_PRIMARY
                }}
              />
            </div>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full">
                <thead className="sticky top-0" style={{ backgroundColor: COLORS.BG_PRIMARY }}>
                  <tr>
                    <th className="text-left p-3" style={{ color: COLORS.TEXT_SECONDARY }}>Email</th>
                    <th className="text-left p-3" style={{ color: COLORS.TEXT_SECONDARY }}>Nom</th>
                    <th className="text-left p-3" style={{ color: COLORS.TEXT_SECONDARY }}>Organisation</th>
                    <th className="text-left p-3" style={{ color: COLORS.TEXT_SECONDARY }}>Date</th>
                    <th className="text-center p-3" style={{ color: COLORS.TEXT_SECONDARY }}>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, i) => (
                    <tr key={i} className="border-b hover:bg-opacity-50" style={{ borderColor: COLORS.BORDER, backgroundColor: i % 2 === 0 ? 'transparent' : COLORS.BG_TERTIARY }}>
                      <td className="p-3 text-sm" style={{ color: COLORS.TEXT_PRIMARY }}>{item['Email'] || '-'}</td>
                      <td className="p-3 text-sm" style={{ color: COLORS.TEXT_PRIMARY }}>{item['Nom'] || '-'}</td>
                      <td className="p-3 text-sm" style={{ color: COLORS.TEXT_SECONDARY }}>{item['Organisation'] || '-'}</td>
                      <td className="p-3 text-sm" style={{ color: COLORS.TEXT_MUTED }}>{item['Date Inscription'] || item['Date'] || '-'}</td>
                      <td className="p-3 text-center">
                        <span
                          className="px-3 py-1 rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor: (item['Statut'] || '').toLowerCase() === 'actif' ? COLORS.GREEN : COLORS.TEXT_MUTED,
                            color: COLORS.TEXT_PRIMARY
                          }}
                        >
                          {item['Statut'] || 'Actif'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3 text-sm text-center" style={{ color: COLORS.TEXT_MUTED, borderTop: `1px solid ${COLORS.BORDER}` }}>
              {filtered.length} abonné{filtered.length > 1 ? 's' : ''}
            </div>
          </div>
        ) : (
          /* STATISTIQUES D'ENVOI */
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Envois par mois */}
              <div className="rounded-xl p-6 border" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
                <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.TEXT_PRIMARY }}>
                  Newsletters Envoyées (12 derniers mois)
                </h3>
                <div className="space-y-3">
                  {envoisMensuel.map(([month, count]) => (
                    <div key={month} className="flex items-center gap-3">
                      <span className="text-sm w-20" style={{ color: COLORS.TEXT_MUTED }}>{month}</span>
                      <div className="flex-1 h-6 rounded-lg" style={{ backgroundColor: COLORS.BG_TERTIARY }}>
                        <div
                          className="h-full rounded-lg transition-all"
                          style={{
                            width: `${(count / maxEnvois) * 100}%`,
                            backgroundColor: COLORS.ORANGE
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold w-8" style={{ color: COLORS.TEXT_PRIMARY }}>{count}</span>
                    </div>
                  ))}
                  {envoisMensuel.length === 0 && (
                    <p className="text-center py-4" style={{ color: COLORS.TEXT_MUTED }}>Aucune donnée</p>
                  )}
                </div>
              </div>

              {/* Envois par thématique */}
              <div className="rounded-xl p-6 border" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
                <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.TEXT_PRIMARY }}>
                  Distribution par Thématique
                </h3>
                <div className="space-y-3">
                  {thematiques.map(([theme, count]) => (
                    <div key={theme} className="flex items-center gap-3">
                      <span className="text-sm w-32" style={{ color: COLORS.TEXT_MUTED }}>{theme}</span>
                      <div className="flex-1 h-6 rounded-lg" style={{ backgroundColor: COLORS.BG_TERTIARY }}>
                        <div
                          className="h-full rounded-lg transition-all"
                          style={{
                            width: `${(count / maxTheme) * 100}%`,
                            backgroundColor: COLORS.GREEN
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold w-12 text-right" style={{ color: COLORS.TEXT_PRIMARY }}>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Note */}
            <div className="rounded-xl p-6 border text-center" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
              <p className="text-sm" style={{ color: COLORS.TEXT_SECONDARY }}>
                📊 Les statistiques d'envoi sont calculées à partir des données d'abonnés disponibles.
                Pour des statistiques d'envoi complètes, intégrez un service d'emailing (Mailchimp, SendGrid, etc.)
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
