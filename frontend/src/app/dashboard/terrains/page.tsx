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
  PURPLE: "#8B5CF6",
  TEXT_PRIMARY: "#FFFFFF",
  TEXT_SECONDARY: "#A1A1AA",
  TEXT_MUTED: "#71717A",
}

type ViewMode = 'graphiques' | 'details'

export default function TerrainsPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [viewMode, setViewMode] = useState<ViewMode>('graphiques')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/terrains`)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setData(json.data || [])
        } else {
          setError(json.detail || 'Erreur lors du chargement')
        }
        setLoading(false)
      })
      .catch(err => {
        setError('Erreur de connexion à l\'API')
        setLoading(false)
      })
  }, [])

  const filtered = data.filter(item => {
    if (!search) return true
    const values = Object.values(item).join(' ').toLowerCase()
    return values.includes(search.toLowerCase())
  })

  // KPIs
  const totalTerrains = filtered.length
  const totalSuperficie = filtered.reduce((sum, item) => sum + (parseFloat(item['Superficie'] || item['Surface'] || 0)), 0)
  const moyenneSuperficie = totalTerrains > 0 ? (totalSuperficie / totalTerrains).toFixed(2) : 0

  // Statistiques par localisation
  const getByLocalisation = () => {
    const counts: { [key: string]: number } = {}
    filtered.forEach(item => {
      const loc = item['Localisation'] || item['Village'] || item['Secteur'] || 'Non défini'
      counts[loc] = (counts[loc] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }

  // Statistiques par type d'utilisation
  const getByType = () => {
    const counts: { [key: string]: number } = {}
    filtered.forEach(item => {
      const type = item['Type'] || item['Utilisation'] || item['Usage'] || 'Non défini'
      counts[type] = (counts[type] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }

  const localisations = getByLocalisation()
  const types = getByType()
  const maxLoc = Math.max(...localisations.map(l => l[1]), 1)
  const maxType = Math.max(...types.map(t => t[1]), 1)

  const handleExport = () => {
    if (filtered.length === 0) return
    const headers = Object.keys(filtered[0]).join(',')
    const rows = filtered.map(item => Object.values(item).map(v => `"${v || ''}"`).join(',')).join('\n')
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'terrains_virunga.csv'
    a.click()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.BG_PRIMARY }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 rounded-full animate-spin" style={{ borderColor: COLORS.ORANGE, borderTopColor: 'transparent' }}></div>
          <div className="text-xl" style={{ color: COLORS.TEXT_PRIMARY }}>Chargement des terrains...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.BG_PRIMARY, color: COLORS.TEXT_PRIMARY }}>
      {/* Header */}
      <header className="border-b" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <a href="/dashboard" className="hover:opacity-70" style={{ color: COLORS.TEXT_MUTED }}>← Retour</a>
              <h1 className="text-2xl font-bold" style={{ color: COLORS.TEXT_PRIMARY }}>🏞️ BD des Terrains</h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode('graphiques')}
                className="px-4 py-2 rounded-lg font-semibold transition-all"
                style={{
                  backgroundColor: viewMode === 'graphiques' ? COLORS.PURPLE : COLORS.BG_TERTIARY,
                  color: COLORS.TEXT_PRIMARY
                }}
              >
                📊 Graphiques
              </button>
              <button
                onClick={() => setViewMode('details')}
                className="px-4 py-2 rounded-lg font-semibold transition-all"
                style={{
                  backgroundColor: viewMode === 'details' ? COLORS.BLUE : COLORS.BG_TERTIARY,
                  color: COLORS.TEXT_PRIMARY
                }}
              >
                📋 Détails
              </button>
              <button
                onClick={handleExport}
                className="px-4 py-2 rounded-lg font-semibold transition-all hover:opacity-80"
                style={{ backgroundColor: COLORS.GREEN, color: COLORS.TEXT_PRIMARY }}
                disabled={filtered.length === 0}
              >
                📥 Exporter CSV
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {error ? (
          /* ERREUR API */
          <div className="rounded-xl p-8 border text-center" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold mb-3" style={{ color: COLORS.TEXT_PRIMARY }}>
              Erreur de chargement
            </h2>
            <p className="text-base mb-4" style={{ color: COLORS.TEXT_SECONDARY }}>
              {error}
            </p>
            <div className="rounded-lg p-4 text-left text-sm" style={{ backgroundColor: COLORS.BG_TERTIARY, color: COLORS.TEXT_MUTED }}>
              <p><strong>Problème détecté :</strong></p>
              <p className="mt-2">Le sheet "BD des terrains_Virunga" contient des colonnes avec des noms identiques.</p>
              <p className="mt-2"><strong>Solution :</strong></p>
              <ul className="list-disc ml-6 mt-1">
                <li>Ouvrir le Google Sheet</li>
                <li>Renommer les colonnes en double avec des noms uniques</li>
                <li>Rafraîchir cette page</li>
              </ul>
            </div>
          </div>
        ) : (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div
                className="rounded-xl p-5 text-center border"
                style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER, borderTop: `3px solid ${COLORS.ORANGE}` }}
              >
                <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{totalTerrains}</div>
                <div className="text-sm uppercase mt-1" style={{ color: COLORS.TEXT_SECONDARY }}>Terrains Référencés</div>
              </div>
              <div
                className="rounded-xl p-5 text-center border"
                style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER, borderTop: `3px solid ${COLORS.GREEN}` }}
              >
                <div className="text-3xl font-bold" style={{ color: COLORS.GREEN }}>{totalSuperficie.toFixed(0)}</div>
                <div className="text-sm uppercase mt-1" style={{ color: COLORS.TEXT_SECONDARY }}>Surface Totale (ha)</div>
              </div>
              <div
                className="rounded-xl p-5 text-center border"
                style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER, borderTop: `3px solid ${COLORS.BLUE}` }}
              >
                <div className="text-3xl font-bold" style={{ color: COLORS.BLUE }}>{moyenneSuperficie}</div>
                <div className="text-sm uppercase mt-1" style={{ color: COLORS.TEXT_SECONDARY }}>Moyenne (ha)</div>
              </div>
            </div>

            {viewMode === 'graphiques' ? (
              /* GRAPHIQUES */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Terrains par localisation */}
                <div className="rounded-xl p-6 border" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
                  <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.TEXT_PRIMARY }}>
                    Terrains par Localisation (Top 10)
                  </h3>
                  <div className="space-y-3">
                    {localisations.map(([name, count]) => (
                      <div key={name} className="flex items-center gap-3">
                        <span className="text-sm w-32 truncate" style={{ color: COLORS.TEXT_MUTED }}>{name}</span>
                        <div className="flex-1 h-6 rounded-lg" style={{ backgroundColor: COLORS.BG_TERTIARY }}>
                          <div
                            className="h-full rounded-lg transition-all"
                            style={{
                              width: `${(count / maxLoc) * 100}%`,
                              backgroundColor: COLORS.ORANGE
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold w-8" style={{ color: COLORS.TEXT_PRIMARY }}>{count}</span>
                      </div>
                    ))}
                    {localisations.length === 0 && (
                      <p className="text-center py-4" style={{ color: COLORS.TEXT_MUTED }}>Aucune donnée</p>
                    )}
                  </div>
                </div>

                {/* Terrains par type */}
                <div className="rounded-xl p-6 border" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
                  <h3 className="text-lg font-semibold mb-4" style={{ color: COLORS.TEXT_PRIMARY }}>
                    Répartition par Type d'Utilisation
                  </h3>
                  <div className="space-y-3">
                    {types.map(([name, count]) => (
                      <div key={name} className="flex items-center gap-3">
                        <span className="text-sm w-32 truncate" style={{ color: COLORS.TEXT_MUTED }}>{name}</span>
                        <div className="flex-1 h-6 rounded-lg" style={{ backgroundColor: COLORS.BG_TERTIARY }}>
                          <div
                            className="h-full rounded-lg transition-all"
                            style={{
                              width: `${(count / maxType) * 100}%`,
                              backgroundColor: COLORS.GREEN
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold w-8" style={{ color: COLORS.TEXT_PRIMARY }}>{count}</span>
                      </div>
                    ))}
                    {types.length === 0 && (
                      <p className="text-center py-4" style={{ color: COLORS.TEXT_MUTED }}>Aucune donnée</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* TABLEAU DÉTAILS */
              <div className="rounded-xl border overflow-hidden" style={{ backgroundColor: COLORS.BG_SECONDARY, borderColor: COLORS.BORDER }}>
                <div className="p-4 border-b" style={{ borderColor: COLORS.BORDER }}>
                  <input
                    type="text"
                    placeholder="Rechercher un terrain..."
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
                        {filtered.length > 0 && Object.keys(filtered[0]).map((key, i) => (
                          <th key={i} className="text-left p-3 text-sm" style={{ color: COLORS.TEXT_SECONDARY }}>
                            {key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((item, i) => (
                        <tr
                          key={i}
                          className="border-b"
                          style={{
                            borderColor: COLORS.BORDER,
                            backgroundColor: i % 2 === 0 ? 'transparent' : COLORS.BG_TERTIARY
                          }}
                        >
                          {Object.values(item).map((val: any, j) => (
                            <td key={j} className="p-3 text-sm" style={{ color: COLORS.TEXT_PRIMARY }}>
                              {val || '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-3 text-sm text-center" style={{ color: COLORS.TEXT_MUTED, borderTop: `1px solid ${COLORS.BORDER}` }}>
                  {filtered.length} terrain{filtered.length > 1 ? 's' : ''}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
