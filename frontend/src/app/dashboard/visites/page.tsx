'use client'

import { useState, useEffect } from 'react'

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
  GRAY: "#6c757d"
}

export default function VisitesPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showDetails, setShowDetails] = useState(false)
  const [search, setSearch] = useState('')

  // Filtres
  const [filterOrganisation, setFilterOrganisation] = useState('')
  const [filterObjet, setFilterObjet] = useState('')
  const [filterSite, setFilterSite] = useState('')
  const [filterMois, setFilterMois] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/visites`)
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

  // Application des filtres
  const filteredData = data.filter(item => {
    const matchOrg = !filterOrganisation || (item['Organisation /Institution de provenance'] || '').includes(filterOrganisation)
    const matchObjet = !filterObjet || item['Objet '] === filterObjet
    const matchSite = !filterSite || JSON.stringify(item).includes(filterSite)
    const matchMois = !filterMois || (item["Date d'arrivée"] || '').includes(filterMois)
    const matchSearch = !search || JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
    return matchOrg && matchObjet && matchSite && matchMois && matchSearch
  })

  // KPIs
  const totalVisites = filteredData.length
  const totalVisiteurs = filteredData.reduce((sum, item) => {
    return sum + parseInt(item['Nombre visiteurs/stagiaires'] || 0)
  }, 0)
  const avgVisiteurs = totalVisites > 0 ? Math.round(totalVisiteurs / totalVisites) : 0

  // Données graphiques
  const getTopOrganisations = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const org = item['Organisation /Institution de provenance']
      if (org) {
        const nb = parseInt(item['Nombre visiteurs/stagiaires'] || 1)
        counts[org] = (counts[org] || 0) + nb
      }
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }

  const getObjetsDistribution = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const objet = item['Objet '] || 'Non spécifié'
      const nb = parseInt(item['Nombre visiteurs/stagiaires'] || 1)
      counts[objet] = (counts[objet] || 0) + nb
    })
    return Object.entries(counts)
  }

  const getEvolutionMensuelle = () => {
    const monthly: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const date = item["Date d'arrivée"]
      if (date) {
        const month = date.substring(0, 7)
        monthly[month] = (monthly[month] || 0) + parseInt(item['Nombre visiteurs/stagiaires'] || 1)
      }
    })
    return Object.entries(monthly).sort((a, b) => a[0].localeCompare(b[0])).slice(-12)
  }

  const getProvenances = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const prov = item['Lieu de provenance']
      if (prov) counts[prov] = (counts[prov] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }

  const topOrgs = getTopOrganisations()
  const objets = getObjetsDistribution()
  const evolution = getEvolutionMensuelle()
  const provenances = getProvenances()
  const maxOrg = Math.max(...topOrgs.map(o => o[1]), 1)
  const maxProv = Math.max(...provenances.map(p => p[1]), 1)
  const maxEvo = Math.max(...evolution.map(e => e[1]), 1)

  const handleExport = () => {
    const headers = Object.keys(filteredData[0] || {}).join(',')
    const rows = filteredData.map(item => Object.values(item).map(v => `"${v || ''}"`).join(',')).join('\n')
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'visites_stages.csv'
    a.click()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.LIGHT_BG }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 rounded-full animate-spin" style={{ borderColor: COLORS.ORANGE, borderTopColor: 'transparent' }}></div>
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
              <h1 className="text-2xl font-bold" style={{ color: COLORS.DARK_HEADER }}>
                Visites & Stages
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="px-4 py-2 rounded font-semibold"
                style={{ 
                  backgroundColor: showDetails ? COLORS.ORANGE : COLORS.WHITE,
                  color: showDetails ? COLORS.WHITE : COLORS.DARK_HEADER,
                  border: `2px solid ${COLORS.ORANGE}`
                }}
              >
                {showDetails ? '📊 Voir Graphiques' : '📋 Voir Détails'}
              </button>
              <button onClick={handleExport} className="px-4 py-2 rounded font-semibold text-white" style={{ backgroundColor: COLORS.ORANGE }}>
                Exporter CSV
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* Filtres */}
        <div className="rounded-lg p-4 mb-6 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
          <h3 className="font-semibold mb-3" style={{ color: COLORS.DARK_HEADER }}>Filtres</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <select value={filterOrganisation} onChange={(e) => setFilterOrganisation(e.target.value)} className="p-2 rounded border">
              <option value="">Toutes organisations</option>
              {getUniqueValues('Organisation /Institution de provenance').map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
            <select value={filterObjet} onChange={(e) => setFilterObjet(e.target.value)} className="p-2 rounded border">
              <option value="">Tous objets</option>
              {getUniqueValues('Objet ').map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
            <select value={filterSite} onChange={(e) => setFilterSite(e.target.value)} className="p-2 rounded border">
              <option value="">Tous sites</option>
              {['Nord', 'Centre', 'Sud'].map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
            <select value={filterMois} onChange={(e) => setFilterMois(e.target.value)} className="p-2 rounded border">
              <option value="">Tous les mois</option>
              {[...new Set(data.map(d => (d["Date d'arrivée"] || '').substring(0, 7)).filter(Boolean))].sort().map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="rounded-lg p-5 text-center shadow-sm" style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.ORANGE}` }}>
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{totalVisites.toLocaleString()}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Total Visites</div>
          </div>
          <div className="rounded-lg p-5 text-center shadow-sm" style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.FOREST_GREEN}` }}>
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{totalVisiteurs.toLocaleString()}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Total Visiteurs</div>
          </div>
          <div className="rounded-lg p-5 text-center shadow-sm" style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.LAKE_BLUE}` }}>
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{avgVisiteurs.toLocaleString()}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Moyenne Visiteurs</div>
          </div>
        </div>

        {showDetails ? (
          /* TABLEAU DÉTAILS */
          <div className="rounded-lg shadow-sm overflow-hidden" style={{ backgroundColor: COLORS.WHITE }}>
            <div className="p-4 border-b">
              <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full p-2 rounded border" />
            </div>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full">
                <thead className="sticky top-0" style={{ backgroundColor: COLORS.DARK_HEADER }}>
                  <tr>
                    <th className="text-left p-3 text-white">Date arrivée</th>
                    <th className="text-left p-3 text-white">Objet</th>
                    <th className="text-left p-3 text-white">Organisation</th>
                    <th className="text-left p-3 text-white">Provenance</th>
                    <th className="text-right p-3 text-white">Visiteurs</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-sm">{item["Date d'arrivée"] || '-'}</td>
                      <td className="p-3 text-sm">{item['Objet '] || '-'}</td>
                      <td className="p-3 text-sm">{item['Organisation /Institution de provenance'] || '-'}</td>
                      <td className="p-3 text-sm">{item['Lieu de provenance'] || '-'}</td>
                      <td className="p-3 text-sm text-right">{item['Nombre visiteurs/stagiaires'] || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3 text-sm" style={{ color: COLORS.GRAY }}>{filteredData.length} résultats</div>
          </div>
        ) : (
          /* GRAPHIQUES */
          <>
            {/* Top Organisations + Répartition Visite/Stage */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Top Organisations (par visiteurs)</h3>
                <div className="space-y-2">
                  {topOrgs.map(([name, count]) => (
                    <div key={name} className="flex items-center gap-2">
                      <span className="text-xs w-40 truncate" style={{ color: COLORS.GRAY }}>{name}</span>
                      <div className="flex-1 h-5 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                        <div className="h-full rounded" style={{ width: `${(count / maxOrg) * 100}%`, backgroundColor: COLORS.FOREST_GREEN }}></div>
                      </div>
                      <span className="text-sm font-semibold w-12 text-right">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Répartition Visite/Stage</h3>
                <div className="flex items-center justify-center gap-8">
                  <DonutChart data={objets} colors={[COLORS.ORANGE, COLORS.FOREST_GREEN, COLORS.LAKE_BLUE]} total={totalVisiteurs} />
                  <div className="space-y-2">
                    {objets.map(([name, count], i) => (
                      <div key={name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded" style={{ backgroundColor: [COLORS.ORANGE, COLORS.FOREST_GREEN, COLORS.LAKE_BLUE][i % 3] }}></div>
                        <span className="text-sm">{name}: {count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Provenances */}
            <div className="rounded-lg p-5 shadow-sm mb-6" style={{ backgroundColor: COLORS.WHITE }}>
              <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Lieux de Provenance</h3>
              <div className="space-y-2">
                {provenances.map(([name, count]) => (
                  <div key={name} className="flex items-center gap-2">
                    <span className="text-xs w-40 truncate" style={{ color: COLORS.GRAY }}>{name}</span>
                    <div className="flex-1 h-5 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                      <div className="h-full rounded" style={{ width: `${(count / maxProv) * 100}%`, backgroundColor: COLORS.LAKE_BLUE }}></div>
                    </div>
                    <span className="text-sm font-semibold w-8">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Evolution temporelle */}
            <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
              <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Évolution Temporelle (visiteurs/mois)</h3>
              <div className="h-64 flex items-end gap-2">
                {evolution.map(([month, count]) => (
                  <div key={month} className="flex-1 flex flex-col items-center">
                    <div className="w-full rounded-t" style={{ height: `${(count / maxEvo) * 100}%`, backgroundColor: COLORS.ORANGE, minHeight: '4px' }}></div>
                    <span className="text-xs mt-2" style={{ color: COLORS.GRAY }}>{month.substring(5)}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

function DonutChart({ data, colors, total }: { data: [string, number][]; colors: string[]; total: number }) {
  let cumulativePercent = 0
  return (
    <div className="relative w-32 h-32">
      <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#E5E7EB" strokeWidth="12" />
        {data.map(([_, count], i) => {
          const percent = total > 0 ? (count / total) * 100 : 0
          const dashLength = percent * 2.51
          const offset = -cumulativePercent * 2.51
          cumulativePercent += percent
          return <circle key={i} cx="50" cy="50" r="40" fill="none" stroke={colors[i % colors.length]} strokeWidth="12" strokeDasharray={`${dashLength} 251`} strokeDashoffset={offset} />
        })}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold" style={{ color: '#2C3E50' }}>{total}</span>
      </div>
    </div>
  )
}
