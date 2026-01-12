'use client'

import { useState } from 'react'
import { Mail, CheckCircle, AlertCircle, Instagram, Facebook, Linkedin } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default function NewsletterSubscribe() {
  const [formData, setFormData] = useState({
    email: '',
    prenom: '',
    nom: '',
    organisation: '',
    secteur: ''
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        setStatus('success')
        setMessage(data.message || 'Merci! Votre inscription a été confirmée.')
        setFormData({ email: '', prenom: '', nom: '', organisation: '', secteur: '' })
      } else {
        setStatus('error')
        setMessage(data.error || 'Une erreur est survenue. Veuillez réessayer.')
      }
    } catch (error) {
      setStatus('error')
      setMessage('Erreur de connexion. Veuillez réessayer plus tard.')
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.02] pointer-events-none"></div>

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-4 pt-16 pb-8">
        <div className="max-w-6xl mx-auto">
          {/* Navigation Link */}
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8 group"
          >
            <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Retour au Dashboard
          </Link>

          {/* Hero Content */}
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            {/* Left Column - Text */}
            <div className="text-white space-y-6">
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Restez Connecté au
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-300">
                  PNVi
                </span>
              </h1>

              <p className="text-xl text-zinc-300 leading-relaxed">
                Recevez en exclusivité les dernières nouvelles sur la conservation,
                le développement communautaire et les initiatives du Parc National des Virunga.
              </p>

              {/* Social Media Icons */}
              <div className="flex gap-4 pt-4">
                <a
                  href="https://instagram.com/virunga"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-12 h-12 bg-zinc-800 hover:bg-emerald-600 rounded-lg transition-all duration-300 hover:scale-110"
                >
                  <Instagram className="w-6 h-6" />
                </a>
                <a
                  href="https://facebook.com/virunga"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-12 h-12 bg-zinc-800 hover:bg-blue-600 rounded-lg transition-all duration-300 hover:scale-110"
                >
                  <Facebook className="w-6 h-6" />
                </a>
                <a
                  href="https://linkedin.com/company/virunga"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-12 h-12 bg-zinc-800 hover:bg-blue-500 rounded-lg transition-all duration-300 hover:scale-110"
                >
                  <Linkedin className="w-6 h-6" />
                </a>
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden hover:scale-105 transition-transform duration-300">
              {/* Form Header */}
              <div className="bg-gradient-to-r from-emerald-600 to-green-600 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <Mail className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Inscription Newsletter</h2>
                </div>
                <p className="text-emerald-100 text-sm">
                  Remplissez le formulaire ci-dessous pour ne rien manquer
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-1.5">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-white"
                    placeholder="votre.email@exemple.com"
                  />
                </div>

                {/* Prenom & Nom */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="prenom" className="block text-sm font-medium text-zinc-300 mb-1.5">
                      Prénom <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="prenom"
                      name="prenom"
                      required
                      value={formData.prenom}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-white"
                      placeholder="Jean"
                    />
                  </div>

                  <div>
                    <label htmlFor="nom" className="block text-sm font-medium text-zinc-300 mb-1.5">
                      Nom <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="nom"
                      name="nom"
                      required
                      value={formData.nom}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-white"
                      placeholder="Dupont"
                    />
                  </div>
                </div>

                {/* Organisation */}
                <div>
                  <label htmlFor="organisation" className="block text-sm font-medium text-zinc-300 mb-1.5">
                    Organisation
                  </label>
                  <input
                    type="text"
                    id="organisation"
                    name="organisation"
                    value={formData.organisation}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-white"
                    placeholder="Votre organisation (optionnel)"
                  />
                </div>

                {/* Secteur d'interet */}
                <div>
                  <label htmlFor="secteur" className="block text-sm font-medium text-zinc-300 mb-1.5">
                    Secteur d'intérêt
                  </label>
                  <select
                    id="secteur"
                    name="secteur"
                    value={formData.secteur}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-white"
                  >
                    <option value="">Sélectionnez un secteur</option>
                    <option value="Mikeno">🏔️ Mikeno</option>
                    <option value="Nyiragongo">🌋 Nyiragongo</option>
                    <option value="Rutshuru">🌿 Rutshuru</option>
                    <option value="Ishango">🏞️ Ishango</option>
                    <option value="Mutsora">🌾 Mutsora</option>
                    <option value="Tous">🌍 Tous les secteurs</option>
                  </select>
                </div>

                {/* Status Messages */}
                {status === 'success' && (
                  <div className="flex items-start gap-3 p-4 bg-emerald-900/20 border border-emerald-600 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-emerald-300">{message}</p>
                      <p className="text-xs text-emerald-400 mt-1">Vous recevrez bientôt votre première newsletter.</p>
                    </div>
                  </div>
                )}

                {status === 'error' && (
                  <div className="flex items-start gap-3 p-4 bg-red-900/20 border border-red-600 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-300">{message}</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold py-3.5 px-6 rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
                >
                  {status === 'loading' ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Inscription en cours...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Mail className="w-4 h-4" />
                      S'inscrire maintenant
                    </span>
                  )}
                </button>

                {/* Privacy Note */}
                <p className="text-xs text-zinc-500 text-center leading-relaxed">
                  🔒 En vous inscrivant, vous acceptez de recevoir nos newsletters.
                  Désinscription possible à tout moment. Vos données sont protégées.
                </p>
              </form>
            </div>
          </div>

          {/* Hero Images Gallery */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-center text-white mb-8">
              Découvrez la Beauté de Virunga
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {/* Gorillas */}
              <div className="group relative overflow-hidden rounded-2xl aspect-[4/3] shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300 hover:scale-105">
                <Image
                  src="/assets/photos/hero-wildlife.png"
                  alt="Gorilles des montagnes dans la forêt de Virunga"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-white font-bold text-xl mb-1">Gorilles de Montagne</h3>
                    <p className="text-emerald-200 text-sm">Protégeons nos plus proches cousins</p>
                  </div>
                </div>
              </div>

              {/* Elephants */}
              <div className="group relative overflow-hidden rounded-2xl aspect-[4/3] shadow-2xl hover:shadow-green-500/30 transition-all duration-300 hover:scale-105">
                <Image
                  src="/assets/photos/hero-elephants.png"
                  alt="Éléphants africains dans la savane de Virunga"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-white font-bold text-xl mb-1">Éléphants d'Afrique</h3>
                    <p className="text-green-200 text-sm">Gardiens de la savane</p>
                  </div>
                </div>
              </div>

              {/* Community */}
              <div className="group relative overflow-hidden rounded-2xl aspect-[4/3] shadow-2xl hover:shadow-teal-500/30 transition-all duration-300 hover:scale-105">
                <Image
                  src="/assets/photos/hero-community.png"
                  alt="Communauté locale du Parc National des Virunga"
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-white font-bold text-xl mb-1">Notre Communauté</h3>
                    <p className="text-teal-200 text-sm">Ensemble pour l'avenir</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center">
            <p className="text-zinc-500 text-sm">
              © 2025 Parc National des Virunga - Tous droits réservés |
              <Link href="/dashboard" className="hover:text-white transition-colors ml-1">
                Accès Dashboard
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
