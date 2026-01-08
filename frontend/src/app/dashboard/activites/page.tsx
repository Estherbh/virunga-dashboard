'use client'

import { useState, useEffect } from 'react'

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'

export default function ActivitesPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/activites`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = data.filter(item => 
    item["Nom de l'activité"]?.toLowerCase().includes(search.toLowerCase()) ||
    item["Type d'activité"]?.toLowerCase().includes(search.toLowerCase()) ||
    item["Lieu de l'activité ( Secteur)"]?.toLowerCase().includes(search.toLowerCase())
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
            <h1 className="text-3xl font-bold">📊 Activités ({data.length})</h1>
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
                <h3 className="text-xl font-semibold text-[#FF8B3D]">{item["Nom de l'activité"]}</h3>
                <span className="bg-[#1F1F1F] px-3 py-1 rounded-full text-sm">{item["Type d'activité"]}</span>
              </div>
              
              <p className="text-zinc-400 mb-4">{item["Description de l'activité"]}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-zinc-500">Date:</span>
                  <span className="ml-2">{item["Date de l'activité"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Secteur:</span>
                  <span className="ml-2">{item["Lieu de l'activité ( Secteur)"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Lieu:</span>
                  <span className="ml-2">{item["Préciser le lieu"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Durée:</span>
                  <span className="ml-2">{item["Durée de l'activité"]}</span>
                </div>
              </div>

              <div className="mt-4 flex gap-4 text-sm">
                <span className="text-zinc-500">👨 Hommes: <span className="text-white">{item["Nombre de participants - Hommes"]}</span></span>
                <span className="text-zinc-500">👩 Femmes: <span className="text-white">{item["Nombre de participants - Femmes"]}</span></span>
                <span className="text-zinc-500">👶 Enfants: <span className="text-white">{item["Nombre de participants - Enfants"]}</span></span>
              </div>

              {item["Pièce jointe"] && (
                <a href={item["Pièce jointe"]} target="_blank" className="mt-4 inline-block text-[#FF8B3D] hover:underline text-sm">
                  📎 Voir pièce jointe
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}