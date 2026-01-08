'use client'

import { useState, useEffect } from 'react'

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'

export default function VisitesPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/visites`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = data.filter(item => 
    item["Objet "]?.toLowerCase().includes(search.toLowerCase()) ||
    item["Organisation /Institution de provenance"]?.toLowerCase().includes(search.toLowerCase()) ||
    item["Lieu de provenance"]?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <div className="text-xl">Chargement...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <a href="/dashboard" className="text-zinc-500 hover:text-white mb-2 inline-block">← Retour</a>
            <h1 className="text-3xl font-bold">👥 Visites & Stages ({data.length})</h1>
          </div>
          <input
            type="text"
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-lg px-4 py-2 text-white"
          />
        </div>

        <div className="space-y-4">
          {filtered.map((item, index) => (
            <div key={index} className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-[#FF8B3D]">{item["Objet "] || "Visite"}</h3>
                <span className="bg-[#1F1F1F] px-3 py-1 rounded-full text-sm">{item["Nombre visiteurs/stagiaires"]} personnes</span>
              </div>
              
              <p className="text-zinc-400 mb-4">{item["Description "] || item["Observation "]}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-zinc-500">Organisation:</span>
                  <span className="ml-2">{item["Organisation /Institution de provenance"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Provenance:</span>
                  <span className="ml-2">{item["Lieu de provenance"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Site:</span>
                  <span className="ml-2">{item["Site  concerné/Secteur Nord"] || item["Site concerné/ Secteur Centre"] || item["Site  concerné/ Secteur Sud"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Arrivée:</span>
                  <span className="ml-2">{item["Date d'arrivée"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Départ:</span>
                  <span className="ml-2">{item["Date de départ "]}</span>
                </div>
              </div>

              {item["Annexe ( Liste de présence, Photo, etc.)"] && (
                <a href={item["Annexe ( Liste de présence, Photo, etc.)"]} target="_blank" className="mt-4 inline-block text-[#FF8B3D] hover:underline text-sm">
                  📎 Voir annexes
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}