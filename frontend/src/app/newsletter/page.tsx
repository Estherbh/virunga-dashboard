'use client'

import { useState } from 'react'
import Image from 'next/image'

export default function NewsletterPage() {
  const [email, setEmail] = useState('')
  const [prenom, setPrenom] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, prenom, source: 'Site web' })
      })

      if (res.ok) {
        setSuccess(true)
        setEmail('')
        setPrenom('')
      } else {
        const data = await res.json()
        setError(data.message || 'Une erreur est survenue')
      }
    } catch (err) {
      setError('Erreur de connexion au serveur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Header */}
      <header className="border-b border-[#1F1F1F] backdrop-blur-sm sticky top-0 z-50 bg-[#050505]/80">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14 rounded-full overflow-hidden border border-[#1F1F1F]">
              <Image
                src="/virunga-logo.jpg"
                alt="Virunga"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h1 className="font-semibold text-base text-white">
                Newsletter - Parc National des Virunga
              </h1>
              <p className="text-xs text-white/80">Parc National des Virunga</p>
              <p className="text-[10px] text-white/60">République Démocratique du Congo</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
          Restez informé des actualités du parc
        </h2>
        <p className="text-zinc-400 text-lg mb-8 max-w-2xl mx-auto">
          Recevez nos dernières nouvelles sur la conservation, les activités communautaires, 
          et les événements du Parc National des Virunga.
        </p>

        {/* Formulaire d'inscription */}
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-8 max-w-md mx-auto">
          {success ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border border-green-500/20">
                <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold">Inscription réussie !</h3>
              <p className="text-zinc-400 text-sm">
                Merci de vous être inscrit à notre newsletter. 
                Vous recevrez bientôt nos actualités.
              </p>
              <button
                onClick={() => setSuccess(false)}
                className="text-sm text-zinc-500 hover:text-white transition underline"
              >
                Inscrire une autre personne
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Votre prénom"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  required
                  className="w-full bg-[#050505] border border-[#1F1F1F] rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all"
                />
              </div>

              <div>
                <input
                  type="email"
                  placeholder="Votre adresse email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-[#050505] border border-[#1F1F1F] rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all"
                />
              </div>

              {error && (
                <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-white text-black hover:bg-zinc-200 font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Inscription en cours..." : "M'inscrire à la newsletter"}
              </button>

              <p className="text-xs text-zinc-600 mt-4">
                En vous inscrivant, vous acceptez de recevoir nos emails d'information.
                Vous pouvez vous désinscrire à tout moment.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* Section Avantages */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="w-12 h-12 bg-[#FF8B3D]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-[#FF8B3D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 className="font-semibold mb-2">Actualités Conservation</h3>
            <p className="text-sm text-zinc-500">
              Suivez nos efforts de protection des gorilles et de la biodiversité unique du parc.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-[#3B82F6]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-[#3B82F6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="font-semibold mb-2">Activités Communautaires</h3>
            <p className="text-sm text-zinc-500">
              Découvrez nos projets avec les communautés locales et leur impact positif.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-semibold mb-2">Événements</h3>
            <p className="text-sm text-zinc-500">
              Soyez informé en avant-première des événements et occasions spéciales.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1F1F1F] mt-16">
        <div className="max-w-6xl mx-auto px-6 py-8 text-center text-zinc-600 text-sm">
          <p>© 2025 Eureka.Px - All Rights Reserved</p>
          <p className="mt-2 text-xs text-zinc-700">
            Parc National des Virunga - République Démocratique du Congo
          </p>
        </div>
      </footer>
    </div>
  )
}
