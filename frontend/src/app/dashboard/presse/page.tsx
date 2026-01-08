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
  SUCCESS: "#28A745",
  GRAY: "#6c757d"
}

export default function PressePage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showDetails, setShowDetails] = useState(false)
  const [search, setSearch] = useState('')
  const [showReportModal, setShowReportModal] = useState(false)

  // Filtres
  const [filterTon, setFilterTon] = useState('')
  const [filterMedia, setFilterMedia] = useState('')
  const [filterZone, setFilterZone] = useState('')
  const [filterThematique, setFilterThematique] = useState('')
  const [filterMois, setFilterMois] = useState('')
  const [filterAnnee, setFilterAnnee] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/presse`)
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

  const getUniqueMois = () => {
    const mois = data.map(d => (d['Date'] || '').substring(0, 7)).filter(Boolean)
    return [...new Set(mois)].sort()
  }

  const getUniqueAnnees = () => {
    const annees = data.map(d => (d['Date'] || '').substring(0, 4)).filter(Boolean)
    return [...new Set(annees)].sort()
  }

  // Application des filtres
  const filteredData = data.filter(item => {
    const matchTon = !filterTon || item['Ton'] === filterTon
    const matchMedia = !filterMedia || item['Média'] === filterMedia
    const matchZone = !filterZone || (item['Zone concernée'] || '').includes(filterZone)
    const matchThematique = !filterThematique || item['Thématique'] === filterThematique
    const date = item['Date'] || ''
    const matchMois = !filterMois || date.includes(filterMois)
    const matchAnnee = !filterAnnee || date.startsWith(filterAnnee)
    const matchSearch = !search || JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
    return matchTon && matchMedia && matchZone && matchThematique && matchMois && matchAnnee && matchSearch
  })

  // KPIs
  const totalArticles = filteredData.length
  const positifs = filteredData.filter(d => (d['Ton'] || '').toLowerCase().includes('positif')).length
  const neutres = filteredData.filter(d => (d['Ton'] || '').toLowerCase().includes('neutre') || (d['Ton'] || '').toLowerCase().includes('factuel')).length
  const negatifs = filteredData.filter(d => (d['Ton'] || '').toLowerCase().includes('négatif') || (d['Ton'] || '').toLowerCase().includes('negatif')).length

  // Données graphiques
  const getTonDistribution = () => {
    const tones: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const ton = item['Ton'] || 'Non défini'
      tones[ton] = (tones[ton] || 0) + 1
    })
    return Object.entries(tones)
  }

  const getTopMedias = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const media = item['Média']
      if (media) counts[media] = (counts[media] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }

  const getZones = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const zone = item['Zone concernée']
      if (zone) counts[zone] = (counts[zone] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }

  const getThematiques = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const theme = item['Thématique']
      if (theme) counts[theme] = (counts[theme] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }

  const getEvolutionMensuelle = () => {
    const monthly: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const date = item['Date']
      if (date) {
        const month = date.substring(0, 7)
        monthly[month] = (monthly[month] || 0) + 1
      }
    })
    return Object.entries(monthly).sort((a, b) => a[0].localeCompare(b[0])).slice(-12)
  }

  const tonDistribution = getTonDistribution()
  const topMedias = getTopMedias()
  const zones = getZones()
  const thematiques = getThematiques()
  const evolution = getEvolutionMensuelle()
  const maxMedia = Math.max(...topMedias.map(m => m[1]), 1)
  const maxZone = Math.max(...zones.map(z => z[1]), 1)
  const maxTheme = Math.max(...thematiques.map(t => t[1]), 1)
  const maxEvo = Math.max(...evolution.map(e => e[1]), 1)

  const resetFilters = () => {
    setFilterTon('')
    setFilterMedia('')
    setFilterZone('')
    setFilterThematique('')
    setFilterMois('')
    setFilterAnnee('')
    setSearch('')
  }

  const handleExport = () => {
    const headers = Object.keys(filteredData[0] || {}).join(',')
    const rows = filteredData.map(item => Object.values(item).map(v => `"${v || ''}"`).join(',')).join('\n')
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `revue_presse_${filterMois || filterAnnee || 'all'}.csv`
    a.click()
  }

  const generateReport = () => {
    const reportContent = `
RAPPORT REVUE DE PRESSE
${filterAnnee ? `Année: ${filterAnnee}` : ''}
${filterMois ? `Mois: ${filterMois}` : ''}
Généré le: ${new Date().toLocaleDateString('fr-FR')}

═══════════════════════════════════════════

RÉSUMÉ EXÉCUTIF
───────────────────────────────────────────
• Total Articles: ${totalArticles}
• Articles Positifs: ${positifs} (${totalArticles > 0 ? Math.round(positifs/totalArticles*100) : 0}%)
• Articles Neutres: ${neutres} (${totalArticles > 0 ? Math.round(neutres/totalArticles*100) : 0}%)
• Articles Négatifs: ${negatifs} (${totalArticles > 0 ? Math.round(negatifs/totalArticles*100) : 0}%)

ANALYSE DU TON
───────────────────────────────────────────
${positifs > negatifs ? '✅ Couverture médiatique globalement POSITIVE' : 
  negatifs > positifs ? '⚠️ Couverture médiatique nécessitant ATTENTION' : 
  '➡️ Couverture médiatique ÉQUILIBRÉE'}

TOP 5 MÉDIAS
───────────────────────────────────────────
${topMedias.slice(0, 5).map((m, i) => `${i + 1}. ${m[0]}: ${m[1]} articles`).join('\n')}

TOP 5 THÉMATIQUES
───────────────────────────────────────────
${thematiques.slice(0, 5).map((t, i) => `${i + 1}. ${t[0]}: ${t[1]} articles`).join('\n')}

ZONES CONCERNÉES
───────────────────────────────────────────
${zones.map(z => `• ${z[0]}: ${z[1]} articles`).join('\n')}

ÉVOLUTION MENSUELLE
───────────────────────────────────────────
${evolution.map(e => `${e[0]}: ${e[1]} articles`).join('\n')}

═══════════════════════════════════════════
Parc National des Virunga - Relations Extérieures
    `

    const blob = new Blob([reportContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rapport_presse_${filterMois || filterAnnee || new Date().toISOString().slice(0,7)}.txt`
    a.click()
    setShowReportModal(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.LIGHT_BG }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 rounded-full animate-spin" style={{ borderColor: COLORS.LAKE_BLUE, borderTopColor: 'transparent' }}></div>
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
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-4">
              <a href="/dashboard" className="hover:opacity-70" style={{ color: COLORS.GRAY }}>← Retour</a>
              <h1 className="text-2xl font-bold" style={{ color: COLORS.DARK_HEADER }}>Revue de Presse</h1>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button onClick={() => setShowReportModal(true)} className="px-4 py-2 rounded font-semibold text-white" style={{ backgroundColor: COLORS.LAKE_BLUE }}>
                📄 Rapport
              </button>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="px-4 py-2 rounded font-semibold"
                style={{ 
                  backgroundColor: showDetails ? COLORS.LAKE_BLUE : COLORS.WHITE,
                  color: showDetails ? COLORS.WHITE : COLORS.DARK_HEADER,
                  border: `2px solid ${COLORS.LAKE_BLUE}`
                }}
              >
                {showDetails ? '📊 Graphiques' : '📋 Détails'}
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
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold" style={{ color: COLORS.DARK_HEADER }}>Filtres</h3>
            <button onClick={resetFilters} className="text-sm underline" style={{ color: COLORS.ORANGE }}>Réinitialiser</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            <select value={filterAnnee} onChange={(e) => setFilterAnnee(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Année</option>
              {getUniqueAnnees().map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterMois} onChange={(e) => setFilterMois(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Mois</option>
              {getUniqueMois().map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterTon} onChange={(e) => setFilterTon(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Ton</option>
              {getUniqueValues('Ton').map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterMedia} onChange={(e) => setFilterMedia(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Média</option>
              {getUniqueValues('Média').map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterZone} onChange={(e) => setFilterZone(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Zone</option>
              {getUniqueValues('Zone concernée').map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterThematique} onChange={(e) => setFilterThematique(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Thématique</option>
              {getUniqueValues('Thématique').map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        </div>

        {/* KPIs CLIQUABLES */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <button
            onClick={() => setFilterTon('')}
            className={`rounded-lg p-5 text-center shadow-sm transition-all ${!filterTon ? 'ring-2 ring-offset-2' : ''}`}
            style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.DARK_HEADER}`, ringColor: COLORS.DARK_HEADER }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{totalArticles}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Total</div>
          </button>
          
          <button
            onClick={() => setFilterTon(filterTon === 'Positif' ? '' : 'Positif')}
            className={`rounded-lg p-5 text-center shadow-sm transition-all ${filterTon === 'Positif' ? 'ring-2 ring-offset-2' : ''}`}
            style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.FOREST_GREEN}`, ringColor: COLORS.FOREST_GREEN }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.FOREST_GREEN }}>{positifs}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Positifs</div>
            <div className="text-xs mt-1" style={{ color: COLORS.FOREST_GREEN }}>Cliquer pour filtrer</div>
          </button>
          
          <button
            onClick={() => setFilterTon(filterTon === 'Neutre' ? '' : 'Neutre')}
            className={`rounded-lg p-5 text-center shadow-sm transition-all ${filterTon === 'Neutre' ? 'ring-2 ring-offset-2' : ''}`}
            style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.GRAY}`, ringColor: COLORS.GRAY }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.GRAY }}>{neutres}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Neutres</div>
            <div className="text-xs mt-1" style={{ color: COLORS.GRAY }}>Cliquer pour filtrer</div>
          </button>
          
          <button
            onClick={() => setFilterTon(filterTon === 'Négatif' ? '' : 'Négatif')}
            className={`rounded-lg p-5 text-center shadow-sm transition-all ${filterTon === 'Négatif' ? 'ring-2 ring-offset-2' : ''}`}
            style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.DANGER}`, ringColor: COLORS.DANGER }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.DANGER }}>{negatifs}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Négatifs</div>
            <div className="text-xs mt-1" style={{ color: COLORS.DANGER }}>Cliquer pour filtrer</div>
          </button>
        </div>

        {/* Indicateur filtres actifs */}
        {(filterTon || filterMedia || filterMois || filterAnnee || filterZone || filterThematique) && (
          <div className="mb-4 p-3 rounded-lg flex items-center justify-between" style={{ backgroundColor: '#FEF3C7' }}>
            <span className="text-sm">
              <strong>Filtres:</strong>
              {filterAnnee && ` ${filterAnnee}`}
              {filterMois && ` | ${filterMois}`}
              {filterTon && ` | Ton: ${filterTon}`}
              {filterMedia && ` | ${filterMedia}`}
              {filterZone && ` | ${filterZone}`}
              {filterThematique && ` | ${filterThematique}`}
            </span>
            <button onClick={resetFilters} className="text-sm font-semibold" style={{ color: COLORS.ORANGE }}>✕</button>
          </div>
        )}

        {showDetails ? (
          /* TABLEAU */
          <div className="rounded-lg shadow-sm overflow-hidden" style={{ backgroundColor: COLORS.WHITE }}>
            <div className="p-4 border-b">
              <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full p-2 rounded border" />
            </div>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full">
                <thead className="sticky top-0" style={{ backgroundColor: COLORS.DARK_HEADER }}>
                  <tr>
                    <th className="text-left p-3 text-white">Date</th>
                    <th className="text-left p-3 text-white">Sujet</th>
                    <th className="text-left p-3 text-white">Média</th>
                    <th className="text-left p-3 text-white">Ton</th>
                    <th className="text-left p-3 text-white">Zone</th>
                    <th className="text-left p-3 text-white">Thématique</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-sm">{item['Date'] || '-'}</td>
                      <td className="p-3 text-sm max-w-xs truncate">{item["Sujet de l'article"] || '-'}</td>
                      <td className="p-3 text-sm">{item['Média'] || '-'}</td>
                      <td className="p-3">
                        <span className="px-2 py-1 rounded text-xs font-semibold" style={{
                          backgroundColor: (item['Ton'] || '').toLowerCase().includes('positif') ? '#D1FAE5' : 
                                          (item['Ton'] || '').toLowerCase().includes('négatif') ? '#FEE2E2' : '#F3F4F6',
                          color: (item['Ton'] || '').toLowerCase().includes('positif') ? COLORS.FOREST_GREEN : 
                                 (item['Ton'] || '').toLowerCase().includes('négatif') ? COLORS.DANGER : COLORS.GRAY
                        }}>
                          {item['Ton'] || '-'}
                        </span>
                      </td>
                      <td className="p-3 text-sm">{item['Zone concernée'] || '-'}</td>
                      <td className="p-3 text-sm">{item['Thématique'] || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3 text-sm" style={{ color: COLORS.GRAY }}>{filteredData.length} résultats</div>
          </div>
        ) : (
          /* GRAPHIQUES avec clics */
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Top Médias - cliquables */}
              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Articles par Média (cliquer pour filtrer)</h3>
                <div className="space-y-2">
                  {topMedias.map(([name, count]) => (
                    <button 
                      key={name}
                      onClick={() => setFilterMedia(filterMedia === name ? '' : name)}
                      className={`flex items-center gap-2 w-full text-left p-1 rounded hover:bg-gray-50 ${filterMedia === name ? 'bg-orange-50' : ''}`}
                    >
                      <span className="text-xs w-32 truncate" style={{ color: COLORS.GRAY }}>{name}</span>
                      <div className="flex-1 h-5 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                        <div className="h-full rounded" style={{ width: `${(count / maxMedia) * 100}%`, backgroundColor: filterMedia === name ? COLORS.ORANGE : COLORS.LAKE_BLUE }}></div>
                      </div>
                      <span className="text-sm font-semibold w-8">{count}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Thématiques - cliquables */}
              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Thématiques (cliquer pour filtrer)</h3>
                <div className="space-y-2">
                  {thematiques.map(([name, count]) => (
                    <button 
                      key={name}
                      onClick={() => setFilterThematique(filterThematique === name ? '' : name)}
                      className={`flex items-center gap-2 w-full text-left p-1 rounded hover:bg-gray-50 ${filterThematique === name ? 'bg-green-50' : ''}`}
                    >
                      <span className="text-xs w-32 truncate" style={{ color: COLORS.GRAY }}>{name}</span>
                      <div className="flex-1 h-5 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                        <div className="h-full rounded" style={{ width: `${(count / maxTheme) * 100}%`, backgroundColor: filterThematique === name ? COLORS.ORANGE : COLORS.FOREST_GREEN }}></div>
                      </div>
                      <span className="text-sm font-semibold w-8">{count}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Zones - cliquables */}
            <div className="rounded-lg p-5 shadow-sm mb-6" style={{ backgroundColor: COLORS.WHITE }}>
              <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Zones Concernées (cliquer pour filtrer)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                {zones.map(([name, count]) => (
                  <button 
                    key={name}
                    onClick={() => setFilterZone(filterZone === name ? '' : name)}
                    className={`flex items-center gap-2 p-1 rounded hover:bg-gray-50 ${filterZone === name ? 'bg-blue-50' : ''}`}
                  >
                    <span className="text-xs w-40 truncate" style={{ color: COLORS.GRAY }}>{name}</span>
                    <div className="flex-1 h-4 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                      <div className="h-full rounded" style={{ width: `${(count / maxZone) * 100}%`, backgroundColor: filterZone === name ? COLORS.ORANGE : COLORS.LAKE_BLUE }}></div>
                    </div>
                    <span className="text-sm font-semibold w-6">{count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Evolution - cliquable */}
            <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
              <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Évolution Temporelle (cliquer pour filtrer)</h3>
              <div className="h-64 flex items-end gap-2">
                {evolution.map(([month, count]) => (
                  <button
                    key={month}
                    onClick={() => setFilterMois(filterMois === month ? '' : month)}
                    className={`flex-1 flex flex-col items-center ${filterMois === month ? 'opacity-100' : 'opacity-70 hover:opacity-100'}`}
                  >
                    <div className="w-full rounded-t" style={{ height: `${(count / maxEvo) * 100}%`, backgroundColor: filterMois === month ? COLORS.ORANGE : COLORS.LAKE_BLUE, minHeight: '4px' }}></div>
                    <span className="text-xs mt-2" style={{ color: filterMois === month ? COLORS.ORANGE : COLORS.GRAY }}>{month.substring(5)}</span>
                    <span className="text-xs font-semibold">{count}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </main>

      {/* MODAL RAPPORT */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="rounded-lg p-6 max-w-md w-full" style={{ backgroundColor: COLORS.WHITE }}>
            <h3 className="text-xl font-bold mb-4" style={{ color: COLORS.DARK_HEADER }}>Générer Rapport Presse</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold mb-1">Période</label>
                <select 
                  value={filterMois || filterAnnee || ''} 
                  onChange={(e) => e.target.value.length === 4 ? setFilterAnnee(e.target.value) : setFilterMois(e.target.value)}
                  className="w-full p-2 rounded border"
                >
                  <option value="">Toutes les données</option>
                  <optgroup label="Par année">
                    {getUniqueAnnees().map(v => <option key={v} value={v}>{v}</option>)}
                  </optgroup>
                  <optgroup label="Par mois">
                    {getUniqueMois().map(v => <option key={v} value={v}>{v}</option>)}
                  </optgroup>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1">Ton (optionnel)</label>
                <select value={filterTon} onChange={(e) => setFilterTon(e.target.value)} className="w-full p-2 rounded border">
                  <option value="">Tous les tons</option>
                  {getUniqueValues('Ton').map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>

              <div className="p-3 rounded" style={{ backgroundColor: COLORS.LIGHT_BG }}>
                <p className="text-sm"><strong>Données:</strong> {filteredData.length} articles</p>
                <p className="text-sm" style={{ color: COLORS.GRAY }}>
                  {positifs} positifs | {neutres} neutres | {negatifs} négatifs
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={generateReport} className="flex-1 py-2 rounded font-semibold text-white" style={{ backgroundColor: COLORS.LAKE_BLUE }}>
                📄 Télécharger
              </button>
              <button onClick={() => setShowReportModal(false)} className="px-4 py-2 rounded font-semibold border" style={{ borderColor: COLORS.GRAY, color: COLORS.GRAY }}>
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
