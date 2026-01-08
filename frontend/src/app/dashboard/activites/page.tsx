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

export default function ActivitesPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showDetails, setShowDetails] = useState(false)
  const [search, setSearch] = useState('')
  const [showReportModal, setShowReportModal] = useState(false)

  // Filtres
  const [filterOrganisateur, setFilterOrganisateur] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterSecteur, setFilterSecteur] = useState('')
  const [filterMois, setFilterMois] = useState('')
  const [filterAnnee, setFilterAnnee] = useState('')

  // Filtre KPI actif
  const [activeKPI, setActiveKPI] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/activites`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.data || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Extraction des valeurs uniques pour filtres
  const getUniqueValues = (key: string) => {
    const values = data.map(d => d[key]).filter(Boolean)
    return [...new Set(values)].sort()
  }

  const getUniqueMois = () => {
    const mois = data.map(d => {
      const date = d['Date'] || d['Mois']
      return date ? date.substring(0, 7) : null
    }).filter(Boolean)
    return [...new Set(mois)].sort()
  }

  const getUniqueAnnees = () => {
    const annees = data.map(d => {
      const date = d['Date'] || d['Mois']
      return date ? date.substring(0, 4) : null
    }).filter(Boolean)
    return [...new Set(annees)].sort()
  }

  // Application des filtres
  const filteredData = data.filter(item => {
    const matchOrg = !filterOrganisateur || item['Organisateur'] === filterOrganisateur
    const matchType = !filterType || item["Type d'activité"] === filterType || item['Type'] === filterType
    const matchSecteur = !filterSecteur || item['Secteur'] === filterSecteur
    const date = item['Date'] || item['Mois'] || ''
    const matchMois = !filterMois || date.includes(filterMois)
    const matchAnnee = !filterAnnee || date.startsWith(filterAnnee)
    const matchSearch = !search || JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
    
    // Filtre KPI
    let matchKPI = true
    if (activeKPI === 'high_participation') {
      const total = parseInt(item['Nombre hommes'] || 0) + parseInt(item['Nombre femmes'] || 0) + parseInt(item['Nombre enfants'] || 0)
      matchKPI = total >= 50
    } else if (activeKPI === 'low_participation') {
      const total = parseInt(item['Nombre hommes'] || 0) + parseInt(item['Nombre femmes'] || 0) + parseInt(item['Nombre enfants'] || 0)
      matchKPI = total < 50
    }
    
    return matchOrg && matchType && matchSecteur && matchMois && matchAnnee && matchSearch && matchKPI
  })

  // Calculs pour KPIs
  const totalActivites = filteredData.length
  const totalParticipants = filteredData.reduce((sum, item) => {
    const h = parseInt(item['Nombre hommes'] || item['Hommes'] || 0)
    const f = parseInt(item['Nombre femmes'] || item['Femmes'] || 0)
    const e = parseInt(item['Nombre enfants'] || item['Enfants'] || 0)
    return sum + h + f + e
  }, 0)
  const avgParticipants = totalActivites > 0 ? Math.round(totalParticipants / totalActivites) : 0
  const highParticipation = filteredData.filter(item => {
    const total = parseInt(item['Nombre hommes'] || 0) + parseInt(item['Nombre femmes'] || 0) + parseInt(item['Nombre enfants'] || 0)
    return total >= 50
  }).length

  // Données pour graphiques
  const getTopOrganisateurs = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const org = item['Organisateur']
      if (org) counts[org] = (counts[org] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }

  const getTypeActivites = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const type = item["Type d'activité"] || item['Type']
      if (type) counts[type] = (counts[type] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }

  const getSecteurs = () => {
    const counts: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const secteur = item['Secteur']
      if (secteur) counts[secteur] = (counts[secteur] || 0) + 1
    })
    return Object.entries(counts)
  }

  const getDemographie = () => {
    let hommes = 0, femmes = 0, enfants = 0
    filteredData.forEach(item => {
      hommes += parseInt(item['Nombre hommes'] || item['Hommes'] || 0)
      femmes += parseInt(item['Nombre femmes'] || item['Femmes'] || 0)
      enfants += parseInt(item['Nombre enfants'] || item['Enfants'] || 0)
    })
    return { hommes, femmes, enfants }
  }

  const getEvolutionMensuelle = () => {
    const monthly: { [key: string]: number } = {}
    filteredData.forEach(item => {
      const date = item['Date'] || item['Mois']
      if (date) {
        const month = date.substring(0, 7)
        monthly[month] = (monthly[month] || 0) + 1
      }
    })
    return Object.entries(monthly).sort((a, b) => a[0].localeCompare(b[0])).slice(-12)
  }

  const topOrganisateurs = getTopOrganisateurs()
  const typeActivites = getTypeActivites()
  const secteurs = getSecteurs()
  const demographie = getDemographie()
  const evolution = getEvolutionMensuelle()
  const maxOrg = Math.max(...topOrganisateurs.map(o => o[1]), 1)
  const maxType = Math.max(...typeActivites.map(t => t[1]), 1)
  const maxEvo = Math.max(...evolution.map(e => e[1]), 1)
  const totalDemo = demographie.hommes + demographie.femmes + demographie.enfants

  // Reset tous les filtres
  const resetFilters = () => {
    setFilterOrganisateur('')
    setFilterType('')
    setFilterSecteur('')
    setFilterMois('')
    setFilterAnnee('')
    setActiveKPI(null)
    setSearch('')
  }

  // Export CSV
  const handleExport = () => {
    const headers = Object.keys(filteredData[0] || {}).join(',')
    const rows = filteredData.map(item => Object.values(item).map(v => `"${v || ''}"`).join(',')).join('\n')
    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `activites_terrain_${filterMois || filterAnnee || 'all'}.csv`
    a.click()
  }

  // Générer rapport
  const generateReport = (format: 'pdf' | 'word') => {
    // Créer le contenu du rapport
    const reportContent = `
RAPPORT DES ACTIVITÉS TERRAIN
${filterAnnee ? `Année: ${filterAnnee}` : ''}
${filterMois ? `Mois: ${filterMois}` : ''}
${filterSecteur ? `Secteur: ${filterSecteur}` : ''}
Généré le: ${new Date().toLocaleDateString('fr-FR')}

═══════════════════════════════════════════

RÉSUMÉ EXÉCUTIF
───────────────────────────────────────────
• Total Activités: ${totalActivites}
• Total Participants: ${totalParticipants.toLocaleString()}
• Moyenne par activité: ${avgParticipants}
• Activités à forte participation (50+): ${highParticipation}

DÉMOGRAPHIE
───────────────────────────────────────────
• Hommes: ${demographie.hommes.toLocaleString()} (${totalDemo > 0 ? Math.round(demographie.hommes / totalDemo * 100) : 0}%)
• Femmes: ${demographie.femmes.toLocaleString()} (${totalDemo > 0 ? Math.round(demographie.femmes / totalDemo * 100) : 0}%)
• Enfants: ${demographie.enfants.toLocaleString()} (${totalDemo > 0 ? Math.round(demographie.enfants / totalDemo * 100) : 0}%)

TOP 5 ORGANISATEURS
───────────────────────────────────────────
${topOrganisateurs.slice(0, 5).map((o, i) => `${i + 1}. ${o[0]}: ${o[1]} activités`).join('\n')}

TOP 5 TYPES D'ACTIVITÉS
───────────────────────────────────────────
${typeActivites.slice(0, 5).map((t, i) => `${i + 1}. ${t[0]}: ${t[1]} activités`).join('\n')}

RÉPARTITION PAR SECTEUR
───────────────────────────────────────────
${secteurs.map(s => `• ${s[0]}: ${s[1]} activités`).join('\n')}

ÉVOLUTION MENSUELLE (12 derniers mois)
───────────────────────────────────────────
${evolution.map(e => `${e[0]}: ${e[1]} activités`).join('\n')}

═══════════════════════════════════════════
Parc National des Virunga - Relations Extérieures
    `

    // Pour l'instant, télécharger en TXT (PDF/Word nécessite backend)
    const blob = new Blob([reportContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rapport_activites_${filterMois || filterAnnee || new Date().toISOString().slice(0,7)}.txt`
    a.click()
    
    setShowReportModal(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: COLORS.LIGHT_BG }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 rounded-full animate-spin" style={{ borderColor: COLORS.FOREST_GREEN, borderTopColor: 'transparent' }}></div>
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
              <h1 className="text-2xl font-bold" style={{ color: COLORS.DARK_HEADER }}>Activités Terrain</h1>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowReportModal(true)}
                className="px-4 py-2 rounded font-semibold text-white"
                style={{ backgroundColor: COLORS.FOREST_GREEN }}
              >
                📄 Générer Rapport
              </button>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="px-4 py-2 rounded font-semibold"
                style={{ 
                  backgroundColor: showDetails ? COLORS.FOREST_GREEN : COLORS.WHITE,
                  color: showDetails ? COLORS.WHITE : COLORS.DARK_HEADER,
                  border: `2px solid ${COLORS.FOREST_GREEN}`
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
            <button onClick={resetFilters} className="text-sm underline" style={{ color: COLORS.ORANGE }}>
              Réinitialiser
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <select value={filterAnnee} onChange={(e) => setFilterAnnee(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Toutes années</option>
              {getUniqueAnnees().map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterMois} onChange={(e) => setFilterMois(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Tous les mois</option>
              {getUniqueMois().map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterOrganisateur} onChange={(e) => setFilterOrganisateur(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Tous organisateurs</option>
              {getUniqueValues('Organisateur').map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Tous types</option>
              {getUniqueValues("Type d'activité").map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select value={filterSecteur} onChange={(e) => setFilterSecteur(e.target.value)} className="p-2 rounded border text-sm">
              <option value="">Tous secteurs</option>
              {getUniqueValues('Secteur').map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        </div>

        {/* KPIs CLIQUABLES */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <button
            onClick={() => setActiveKPI(activeKPI === 'all' ? null : 'all')}
            className={`rounded-lg p-5 text-center shadow-sm transition-all ${activeKPI === 'all' ? 'ring-2 ring-offset-2' : ''}`}
            style={{ 
              backgroundColor: COLORS.WHITE, 
              borderTop: `5px solid ${COLORS.FOREST_GREEN}`,
              ringColor: COLORS.FOREST_GREEN
            }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{totalActivites.toLocaleString()}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Activités</div>
          </button>
          
          <button
            onClick={() => setActiveKPI(null)}
            className="rounded-lg p-5 text-center shadow-sm"
            style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.ORANGE}` }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{totalParticipants.toLocaleString()}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Participants</div>
          </button>
          
          <button
            onClick={() => setActiveKPI(activeKPI === 'high_participation' ? null : 'high_participation')}
            className={`rounded-lg p-5 text-center shadow-sm transition-all ${activeKPI === 'high_participation' ? 'ring-2 ring-offset-2' : ''}`}
            style={{ 
              backgroundColor: COLORS.WHITE, 
              borderTop: `5px solid ${COLORS.LAKE_BLUE}`,
              ringColor: COLORS.LAKE_BLUE
            }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{highParticipation}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Fort impact (50+)</div>
            <div className="text-xs mt-1" style={{ color: COLORS.LAKE_BLUE }}>Cliquer pour filtrer</div>
          </button>
          
          <button
            onClick={() => setActiveKPI(null)}
            className="rounded-lg p-5 text-center shadow-sm"
            style={{ backgroundColor: COLORS.WHITE, borderTop: `5px solid ${COLORS.GRAY}` }}
          >
            <div className="text-3xl font-bold" style={{ color: COLORS.ORANGE }}>{avgParticipants}</div>
            <div className="text-sm uppercase" style={{ color: COLORS.GRAY }}>Moyenne</div>
          </button>
        </div>

        {/* Indicateur filtre actif */}
        {(activeKPI || filterMois || filterAnnee || filterSecteur || filterOrganisateur || filterType) && (
          <div className="mb-4 p-3 rounded-lg flex items-center justify-between" style={{ backgroundColor: '#FEF3C7' }}>
            <span className="text-sm">
              <strong>Filtres actifs:</strong>
              {filterAnnee && ` Année: ${filterAnnee}`}
              {filterMois && ` | Mois: ${filterMois}`}
              {filterSecteur && ` | Secteur: ${filterSecteur}`}
              {filterOrganisateur && ` | Org: ${filterOrganisateur}`}
              {filterType && ` | Type: ${filterType}`}
              {activeKPI === 'high_participation' && ` | Fort impact (50+)`}
            </span>
            <button onClick={resetFilters} className="text-sm font-semibold" style={{ color: COLORS.ORANGE }}>
              ✕ Effacer
            </button>
          </div>
        )}

        {showDetails ? (
          /* VUE DÉTAILS - TABLEAU */
          <div className="rounded-lg shadow-sm overflow-hidden" style={{ backgroundColor: COLORS.WHITE }}>
            <div className="p-4 border-b">
              <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full p-2 rounded border" />
            </div>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full">
                <thead className="sticky top-0" style={{ backgroundColor: COLORS.DARK_HEADER }}>
                  <tr>
                    <th className="text-left p-3 text-white">Date</th>
                    <th className="text-left p-3 text-white">Nom</th>
                    <th className="text-left p-3 text-white">Organisateur</th>
                    <th className="text-left p-3 text-white">Type</th>
                    <th className="text-left p-3 text-white">Secteur</th>
                    <th className="text-left p-3 text-white">Lieu</th>
                    <th className="text-right p-3 text-white">H</th>
                    <th className="text-right p-3 text-white">F</th>
                    <th className="text-right p-3 text-white">E</th>
                    <th className="text-right p-3 text-white">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item, i) => {
                    const total = parseInt(item['Nombre hommes'] || 0) + parseInt(item['Nombre femmes'] || 0) + parseInt(item['Nombre enfants'] || 0)
                    return (
                      <tr key={i} className="border-b hover:bg-gray-50">
                        <td className="p-3 text-sm">{item['Date'] || item['Mois'] || '-'}</td>
                        <td className="p-3 text-sm">{item["Nom de l'activite"] || item['Nom'] || '-'}</td>
                        <td className="p-3 text-sm">{item['Organisateur'] || '-'}</td>
                        <td className="p-3 text-sm">{item["Type d'activité"] || item['Type'] || '-'}</td>
                        <td className="p-3 text-sm">{item['Secteur'] || '-'}</td>
                        <td className="p-3 text-sm">{item['Lieu précis'] || item['Lieu'] || '-'}</td>
                        <td className="p-3 text-sm text-right">{item['Nombre hommes'] || 0}</td>
                        <td className="p-3 text-sm text-right">{item['Nombre femmes'] || 0}</td>
                        <td className="p-3 text-sm text-right">{item['Nombre enfants'] || 0}</td>
                        <td className="p-3 text-sm text-right font-semibold" style={{ color: total >= 50 ? COLORS.FOREST_GREEN : COLORS.GRAY }}>
                          {total}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="p-3 text-sm" style={{ color: COLORS.GRAY }}>{filteredData.length} résultats</div>
          </div>
        ) : (
          /* VUE GRAPHIQUES */
          <>
            {/* Row 1: Top Organisateurs + Types d'activité */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Top Organisateurs</h3>
                <div className="space-y-2">
                  {topOrganisateurs.map(([name, count]) => (
                    <button 
                      key={name} 
                      onClick={() => setFilterOrganisateur(filterOrganisateur === name ? '' : name)}
                      className={`flex items-center gap-2 w-full text-left p-1 rounded hover:bg-gray-50 ${filterOrganisateur === name ? 'bg-green-50' : ''}`}
                    >
                      <span className="text-xs w-32 truncate" style={{ color: COLORS.GRAY }}>{name}</span>
                      <div className="flex-1 h-5 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                        <div className="h-full rounded" style={{ width: `${(count / maxOrg) * 100}%`, backgroundColor: COLORS.FOREST_GREEN }}></div>
                      </div>
                      <span className="text-sm font-semibold w-8">{count}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Types d'Activité</h3>
                <div className="space-y-2">
                  {typeActivites.map(([name, count]) => (
                    <button 
                      key={name}
                      onClick={() => setFilterType(filterType === name ? '' : name)}
                      className={`flex items-center gap-2 w-full text-left p-1 rounded hover:bg-gray-50 ${filterType === name ? 'bg-orange-50' : ''}`}
                    >
                      <span className="text-xs w-32 truncate" style={{ color: COLORS.GRAY }}>{name}</span>
                      <div className="flex-1 h-5 rounded" style={{ backgroundColor: '#E5E7EB' }}>
                        <div className="h-full rounded" style={{ width: `${(count / maxType) * 100}%`, backgroundColor: COLORS.ORANGE }}></div>
                      </div>
                      <span className="text-sm font-semibold w-8">{count}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Secteurs (Pie) + Démographie (Donut) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Répartition par Secteur</h3>
                <div className="flex items-center justify-center gap-8">
                  <DonutChart data={secteurs} colors={[COLORS.FOREST_GREEN, COLORS.ORANGE, COLORS.LAKE_BLUE, COLORS.LIME_GREEN, COLORS.DANGER]} total={totalActivites} />
                  <div className="space-y-2">
                    {secteurs.map(([name, count], i) => (
                      <button 
                        key={name}
                        onClick={() => setFilterSecteur(filterSecteur === name ? '' : name)}
                        className={`flex items-center gap-2 p-1 rounded hover:bg-gray-50 ${filterSecteur === name ? 'bg-blue-50' : ''}`}
                      >
                        <div className="w-3 h-3 rounded" style={{ backgroundColor: [COLORS.FOREST_GREEN, COLORS.ORANGE, COLORS.LAKE_BLUE, COLORS.LIME_GREEN, COLORS.DANGER][i % 5] }}></div>
                        <span className="text-sm">{name}: {count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
                <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Démographie des Participants</h3>
                <div className="flex items-center justify-center gap-8">
                  <DonutChart 
                    data={[['Hommes', demographie.hommes], ['Femmes', demographie.femmes], ['Enfants', demographie.enfants]]} 
                    colors={[COLORS.FOREST_GREEN, COLORS.ORANGE, COLORS.LIME_GREEN]}
                    total={totalDemo}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS.FOREST_GREEN }}></div>
                      <span className="text-sm">Hommes: {demographie.hommes.toLocaleString()} ({totalDemo > 0 ? Math.round(demographie.hommes/totalDemo*100) : 0}%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS.ORANGE }}></div>
                      <span className="text-sm">Femmes: {demographie.femmes.toLocaleString()} ({totalDemo > 0 ? Math.round(demographie.femmes/totalDemo*100) : 0}%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS.LIME_GREEN }}></div>
                      <span className="text-sm">Enfants: {demographie.enfants.toLocaleString()} ({totalDemo > 0 ? Math.round(demographie.enfants/totalDemo*100) : 0}%)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: Evolution temporelle - CLIQUABLE */}
            <div className="rounded-lg p-5 shadow-sm" style={{ backgroundColor: COLORS.WHITE }}>
              <h3 className="font-semibold mb-4" style={{ color: COLORS.DARK_HEADER }}>Évolution Temporelle (cliquer pour filtrer)</h3>
              <div className="h-64 flex items-end gap-2">
                {evolution.map(([month, count]) => (
                  <button
                    key={month}
                    onClick={() => setFilterMois(filterMois === month ? '' : month)}
                    className={`flex-1 flex flex-col items-center transition-all ${filterMois === month ? 'opacity-100' : 'opacity-70 hover:opacity-100'}`}
                  >
                    <div 
                      className="w-full rounded-t transition-all"
                      style={{ 
                        height: `${(count / maxEvo) * 100}%`,
                        backgroundColor: filterMois === month ? COLORS.ORANGE : COLORS.FOREST_GREEN,
                        minHeight: '4px'
                      }}
                    ></div>
                    <span className="text-xs mt-2" style={{ color: filterMois === month ? COLORS.ORANGE : COLORS.GRAY }}>
                      {month.substring(5)}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: COLORS.DARK_HEADER }}>{count}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </main>

      {/* MODAL GÉNÉRATION RAPPORT */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="rounded-lg p-6 max-w-md w-full" style={{ backgroundColor: COLORS.WHITE }}>
            <h3 className="text-xl font-bold mb-4" style={{ color: COLORS.DARK_HEADER }}>Générer un Rapport</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold mb-1">Période</label>
                <select 
                  value={filterMois || filterAnnee || ''} 
                  onChange={(e) => {
                    if (e.target.value.length === 4) setFilterAnnee(e.target.value)
                    else setFilterMois(e.target.value)
                  }}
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
                <label className="block text-sm font-semibold mb-1">Secteur (optionnel)</label>
                <select value={filterSecteur} onChange={(e) => setFilterSecteur(e.target.value)} className="w-full p-2 rounded border">
                  <option value="">Tous les secteurs</option>
                  {getUniqueValues('Secteur').map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>

              <div className="p-3 rounded" style={{ backgroundColor: COLORS.LIGHT_BG }}>
                <p className="text-sm"><strong>Données incluses:</strong></p>
                <p className="text-sm" style={{ color: COLORS.GRAY }}>
                  {filteredData.length} activités, {totalParticipants.toLocaleString()} participants
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => generateReport('pdf')}
                className="flex-1 py-2 rounded font-semibold text-white"
                style={{ backgroundColor: COLORS.DANGER }}
              >
                📄 Télécharger Rapport
              </button>
              <button
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 rounded font-semibold border"
                style={{ borderColor: COLORS.GRAY, color: COLORS.GRAY }}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Composant Donut Chart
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
