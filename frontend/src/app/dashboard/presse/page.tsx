'use client'

import { useState, useEffect } from 'react'

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'

export default function PressePage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterTon, setFilterTon] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/presse`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = data.filter(item => {
    const matchSearch = 
      item["Sujet de l'article"]?.toLowerCase().includes(search.toLowerCase()) ||
      item["Média"]?.toLowerCase().includes(search.toLowerCase()) ||
      item["Zone concernée"]?.toLowerCase().includes(search.toLowerCase())
    const matchTon = filterTon === '' || item["Ton"] === filterTon
    return matchSearch && matchTon
  })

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
            <h1 className="text-3xl font-bold">📰 Revue de Presse ({data.length})</h1>
          </div>
          <div className="flex gap-4">
            <select
              value={filterTon}
              onChange={(e) => setFilterTon(e.target.value)}
              className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-lg px-4 py-2 text-white"
            >
              <option value="">Tous les tons</option>
              <option value="Positif">Positif</option>
              <option value="Neutre">Neutre</option>
              <option value="Négatif">Négatif</option>
            </select>
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-lg px-4 py-2 text-white"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filtered.map((item, index) => (
            <div key={index} className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-[#FF8B3D] flex-1">{item["Sujet de l'article"]}</h3>
                <span className={`px-3 py-1 rounded-full text-sm ml-4 ${
                  item["Ton"] === "Positif" ? "bg-green-900 text-green-300" :
                  item["Ton"] === "Négatif" ? "bg-red-900 text-red-300" :
                  "bg-zinc-800 text-zinc-300"
                }`}>
                  {item["Ton"]}
                </span>
              </div>
              
              <p className="text-zinc-400 mb-4">{item["Message Clé"]}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-zinc-500">Média:</span>
                  <span className="ml-2">{item["Média"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Date:</span>
                  <span className="ml-2">{item["Date"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Zone:</span>
                  <span className="ml-2">{item["Zone concernée"]}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Thématique:</span>
                  <span className="ml-2">{item["Thématique"]}</span>
                </div>
              </div>

              {item["Lien"] && (
                <a href={item["Lien"]} target="_blank" className="mt-4 inline-block text-[#FF8B3D] hover:underline text-sm">
                  🔗 Lire l'article
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}