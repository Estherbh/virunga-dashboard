'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'

// Import dynamique pour éviter SSR issues avec Leaflet
const MapLimites = dynamic(() => import('@/components/MapLimites'), {
  ssr: false,
  loading: () => <div className="h-full flex items-center justify-center"><div className="text-gray-500">Chargement de la carte...</div></div>
})

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'

const COLORS = {
  ORANGE: "#EF7D00",
  FOREST_GREEN: "#00A87D",
  LIME_GREEN: "#DCDF00",
  LAKE_BLUE: "#007D7D",
  DARK_HEADER: "#2C3E50",
  LIGHT_BG: "#F8F9FA",
  WHITE: "#FFFFFF",
  DANGER: "#DC3545",
  GRAY: "#6c757d",
  PURPLE: "#8B5CF6"
}

type ViewMode = 'graphiques' | 'details' | 'carte'

export default function LimitesPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>('graphiques')
  const [search, setSearch] = useState('')

  // Filtres
  const [filterSecteur, setFilterSecteur] = useState('')
  const [filterCategorie, setFilterCategorie] = useState('')
  const [filterSite, setFilterSite] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/limites`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.data || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const getUniqueValues = (key: string) => {
    const values = data.map(d => d[key]).filter(Boolean)
    return [...new Set(values)].sort()
  }

  const filteredData = data.filter(item => {
    const matchSecteur = !filterSecteur || item['Secteur'] === filterSecteur
    const matchCategorie = !filterCategorie || (item['Catégorie'] || '').includes(filterCategorie)
    const matchSite = !filterSite || item['Site'] === filterSite
    const matchSearch = !search || JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
    return matchSecteur && matchCategorie && matchSite && matchSearch
  })

  // KPIs
  const totalPoints = filteredData.length
  const primaires = filteredData.filter(d => (d['Catégorie'] || '').toLowerCase().includes('primaire')).length
  const secondaires = filteredData.filter(d => (d['Catégorie'] || '').toLowerCase().includes('secondaire')).length

  // Données graphiques
  const getSecteurs = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const secteur = item['Secteur']
      if (secteur) counts[secteur] = (counts[secteur] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }

  const getSites = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const site = item['Site']
      if (site) counts[site] = (counts[site] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 15)
  }

  const getCategories = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const cat = item['Catégorie'] || 'Non défini'
      counts[cat] = (counts[cat] || 0) + 1
    })
    return Object.entries(counts)
  }

  const secteurs = getSecteurs()
  const sites = getSites()
  const categories = getCategories()
  const maxSecteur = Math.max(...secteurs.map(s => s[1]), 1)
  const maxSite = Math.max(...sites.map(s => s[1]), 1)

  const handleExport = () => {
    const headers = Object.keys(filteredData[0] || {}).join(',')
    const rows = filteredData.map(item => Object.values(item).map(v => `"${v || ''}"`).join(',')).join('\n')
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'limites_parc.csv'
    a.click()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.LIGHT_BG }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 rounded-full animate-spin" style={{ borderColor: COLORS.PURPLE, borderTopColor: 'transparent' }}></div>
          <div className="text-xl" style={{ color: COLORS.DARK_HEADER }}>Chargement...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.LIGHT_BG }}>
      {/* Header */}
      <header className="shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <a href="/dashboard" className="hover:opacity-70" style={{ color: COLORS.GRAY }}>← Retour</a>
              <h1 className="text-2xl font-bold" style={{ color: COLORS.DARK_HEADER }}>Limites du Parc</h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode('graphiques')}
                className="px-4 py-2 rounded font-semibold"
                style={{
                  backgroundColor: viewMode === 'graphiques' ? COLORS.PURPLE : COLORS.WHITE,
                  color: viewMode === 'graphiques' ? COLORS.WHITE : COLORS.DARK_HEADER,
                  border: `2px solid ${COLORS.PURPLE}`
                }}
              >
                📊 Graphiques
              </button>
              <button
                onClick={() => setViewMode('carte')}
                className="px-4 py-2 rounded font-semibold"
                style={{
                  backgroundColor: viewMode === 'carte' ? COLORS.FOREST_GREEN : COLORS.WHITE,
                  color: viewMode === 'carte' ? COLORS.WHITE : COLORS.DARK_HEADER,
                  border: `2px solid ${COLORS.FOREST_GREEN}`
                }}
              >
                🗺️ Carte
              </button>
              <button
                onClick={() => setViewMode('details')}
                className="px-4 py-2 rounded font-semibold"
                style={{
                  backgroundColor: viewMode === 'details' ? COLORS.LAKE_BLUE : COLORS.WHITE,
                  color: viewMode === 'details' ? COLORS.WHITE : COLORS.DARK_HEADER,
                  border: `2px solid ${COLORS.LAKE_BLUE}`
                }}
              >
                📋 Détails
              </button>
              <button onClick={handleExport} className="px-4 py-2 rounded font-semibold text-white" style={{ backgroundColor: COLORS.ORANGE }}>
                📥 CSV
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* Filtres */}
        <div className="rounded-lg p-4 mb-6 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
          <h3 className="font-semibold mb-3" style={{ color: COLORS.DARK_HEADER }}>Filtres</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <select value={filterSecteur} onChange={(e) => setFilterSecteur(e.target.value)} className="p-2 rounded border">
              <option value="">Tous les secteurs</option>
              {getUniqueValues('Secteur').map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterCategorie} onChange={(e) => setFilterCategorie(e.target.value)} className="p-2 rounded border">
              <option value="">Toutes catégories</option>
              {getUniqueValues('Catégorie').map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterSite} onChange={(e) => setFilterSite(e.target.value)} className="p-2 rounded border">
              <option value="">Tous les sites</option>
              {getUniqueValues('Site').map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="rounded-lg p-5 text-center shadow-sm" style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.PURPLE}` }}>
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{totalPoints}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Points GPS Total</div>
          </div>
          <div className="rounded-lg p-5 text-center shadow-sm" style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.FOREST_GREEN}` }}>
            <div className="text-3xl font-bold" style={{ color: COLORS.FOREST_GREEN }}>{primaires}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Bornes Primaires</div>
          </div>
          <div className="rounded-lg p-5 text-center shadow-sm" style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.LAKE_BLUE}` }}>
            <div className="text-3xl font-bold" style={{ color: COLORS.LAKE_BLUE }}>{secondaires}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Bornes Secondaires</div>
          </div>
        </div>

        {viewMode === 'details' ? (
          /* TABLEAU DÉTAILS */
          <div className="rounded-lg shadow-sm overflow-hidden" style={{ backgroundColor: COLORS.WHITE }}>
            <div className="p-4 border-b">
              <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full p-2 rounded border" />
            </div>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full">
                <thead className="sticky top-0" style={{ backgroundColor: COLORS.DARK_HEADER }}>
                  <tr>
                    <th className="text-left p-3 text-white">ID</th>
                    <th className="text-left p-3 text-white">Site</th>
                    <th className="text-left p-3 text-white">Secteur</th>
                    <th className="text-left p-3 text-white">Catégorie</th>
                    <th className="text-left p-3 text-white">Latitude</th>
                    <th className="text-left p-3 text-white">Longitude</th>
                    <th className="text-center p-3 text-white">Carte</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-sm font-mono" style={{ color: COLORS.PURPLE }}>{item['Wpt_Id'] || item['ID'] || '-'}</td>
                      <td className="p-3 text-sm">{item['Site'] || '-'}</td>
                      <td className="p-3 text-sm">{item['Secteur'] || '-'}</td>
                      <td className="p-3">
                        <span className="px-2 py-1 rounded text-xs font-semibold" style={{
                          backgroundColor: (item['Catégorie'] || '').toLowerCase().includes('primaire') ? '#D1FAE5' : '#DBEAFE',
                          color: (item['Catégorie'] || '').toLowerCase().includes('primaire') ? COLORS.FOREST_GREEN : COLORS.LAKE_BLUE
                        }}>
                          {item['Catégorie'] || '-'}
                        </span>
                      </td>
                      <td className="p-3 text-sm font-mono">{parseFloat(item['Latitude'] || 0).toFixed(6)}</td>
                      <td className="p-3 text-sm font-mono">{parseFloat(item['Longitude'] || 0).toFixed(6)}</td>
                      <td className="p-3 text-center">
                        {item['Latitude'] && item['Longitude'] && (
                          <a
                            href={`https://www.google.com/maps?q=${item['Latitude']},${item['Longitude']}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 rounded text-xs font-semibold text-white inline-block"
                            style={{ backgroundColor: COLORS.PURPLE }}
                          >
                            📍 Voir
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3 text-sm" style={{ color: COLORS.GRAY }}>{filteredData.length} résultats</div>
          </div>
        ) : viewMode === 'carte' ? (
          /* CARTE INTERACTIVE */
          <div className="rounded-lg shadow-sm overflow-hidden" style={{ backgroundColor: COLORS.WHITE, height: '600px' }}>
            <MapLimites data={filteredData} />
          </div>
        ) : (
          /* GRAPHIQUES */
          <>
            {/* Row 1: Secteurs + Catégories */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Points par Secteur</h3>
                <div className="space-y-2">
                  {secteurs.map(([name, count]) => (
                    <div key={name} className="flex items-center gap-2">
                      <span className="text-xs w-28 truncate" style={{ color: COLORS.GRAY }}>{name}</span>
                      <div className="flex-1 h-5 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                        <div className="h-full rounded" style={{ width: `${(count / maxSecteur) * 100}%`, backgroundColor: COLORS.PURPLE }}></div>
                      </div>
                      <span className="text-sm font-semibold w-8">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Répartition par Catégorie</h3>
                <div className="flex items-center justify-center gap-8">
                  <div className="relative w-32 h-32">
                    <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#E5E7EB" strokeWidth="12" />
                      {(() => {
                        let cumulativePercent = 0
                        const colorsArr = [COLORS.FOREST_GREEN, COLORS.LAKE_BLUE, COLORS.ORANGE]
                        return categories.map(([_, count], i) => {
                          const percent = totalPoints > 0 ? (count / totalPoints) * 100 : 0
                          const dashLength = percent * 2.51
                          const offset = -cumulativePercent * 2.51
                          cumulativePercent += percent
                          return <circle key={i} cx="50" cy="50" r="40" fill="none" stroke={colorsArr[i % 3]} strokeWidth="12" strokeDasharray={`${dashLength} 251`} strokeDashoffset={offset} />
                        })
                      })()}
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xl font-bold" style={{ color: COLORS.DARK_HEADER }}>{totalPoints}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {categories.map(([name, count], i) => (
                      <div key={name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded" style={{ backgroundColor: [COLORS.FOREST_GREEN, COLORS.LAKE_BLUE, COLORS.ORANGE][i % 3] }}></div>
                        <span className="text-sm">{name}: {count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: Sites */}
            <div className="rounded-lg p-5 shadow-sm mb-6" style={{ backgroundColor: COLORS.WHITE }}>
              <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Points par Site (Top 15)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                {sites.map(([name, count]) => (
                  <div key={name} className="flex items-center gap-2">
                    <span className="text-xs w-40 truncate" style={{ color: COLORS.GRAY }}>{name}</span>
                    <div className="flex-1 h-4 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                      <div className="h-full rounded" style={{ width: `${(count / maxSite) * 100}%`, backgroundColor: COLORS.LAKE_BLUE }}></div>
                    </div>
                    <span className="text-sm font-semibold w-6">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Info carte interactive */}
            <div className="rounded-lg p-5 shadow-sm text-center" style={{ backgroundColor: COLORS.WHITE }}>
              <div className="text-4xl mb-3">🗺️</div>
              <h3 className="font-semibold mb-2" style={{ color: COLORS.DARK_HEADER }}>Carte Interactive Disponible</h3>
              <p className="text-sm mb-4" style={{ color: COLORS.GRAY }}>
                Cliquez sur le bouton "🗺️ Carte" ci-dessus pour visualiser tous les points GPS sur une carte interactive Leaflet.
              </p>
              <button
                onClick={() => setViewMode('carte')}
                className="px-6 py-3 rounded font-semibold text-white"
                style={{ backgroundColor: COLORS.FOREST_GREEN }}
              >
                🗺️ Ouvrir la Carte Interactive
              </button>
              <p className="text-xs mt-3" style={{ color: COLORS.GRAY }}>
                Zone couverte : Latitude -0.5° à 1.5°, Longitude 29° à 30° (Parc National des Virunga)
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
