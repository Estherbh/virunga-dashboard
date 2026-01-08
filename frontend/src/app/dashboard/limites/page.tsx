'use client'

import { useState, useEffect } from 'react'

const API_URL = 'https://virunga-backend-330868703848.europe-west1.run.app'

export default function NewsletterPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/v1/data/newsletter`)
      .then(res => res.json())
      .then(json => {
        if (json.success) setData(json.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = data.filter(item => {
    const values = Object.values(item).join(' ').toLowerCase()
    return values.includes(search.toLowerCase())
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
            <h1 className="text-3xl font-bold">📧 Newsletter ({data.length} abonnés)</h1>
          </div>
          <input
            type="text"
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-lg px-4 py-2 text-white"
          />
        </div>

        {data.length === 0 ? (
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-semibold mb-2">Aucun abonné pour l'instant</h3>
            <p className="text-zinc-500">Les abonnés à la newsletter apparaîtront ici.</p>
          </div>
        ) : (
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-[#1F1F1F]">
                <tr>
                  {Object.keys(data[0] || {}).map((key, i) => (
                    <th key={i} className="px-6 py-3 text-left text-sm font-semibold">{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, index) => (
                  <tr key={index} className="border-t border-[#1F1F1F] hover:bg-[#1F1F1F]/50">
                    {Object.values(item).map((value: any, i) => (
                      <td key={i} className="px-6 py-4 text-sm">{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}