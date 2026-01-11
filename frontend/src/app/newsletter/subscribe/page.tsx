'use client'

import { useState } from 'react'
import { Mail, CheckCircle, AlertCircle, Leaf, Users, BookOpen, Heart, Sparkles, Mountain } from 'lucide-react'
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
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.02] pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-900/10 to-emerald-950/50 pointer-events-none"></div>

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-4 pt-16 pb-8">
        <div className="max-w-6xl mx-auto">
          {/* Navigation Link */}
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-emerald-300 hover:text-white transition-colors mb-8 group"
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
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 border border-emerald-500/30 rounded-full text-emerald-300 text-sm font-medium backdrop-blur-sm">
                <Sparkles className="w-4 h-4" />
                Rejoignez notre communauté
              </div>

              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Restez Connecté à
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-300">
                  Virunga
                </span>
              </h1>

              <p className="text-xl text-emerald-100 leading-relaxed">
                Recevez en exclusivité les dernières nouvelles sur la conservation,
                le développement communautaire et les initiatives du Parc National des Virunga.
              </p>

              {/* Stats */}
              <div className="flex gap-8 pt-4">
                <div>
                  <div className="text-3xl font-bold text-white">2,500+</div>
                  <div className="text-sm text-emerald-300">Abonnés actifs</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">12</div>
                  <div className="text-sm text-emerald-300">Newsletters/an</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">5★</div>
                  <div className="text-sm text-emerald-300">Satisfaction</div>
                </div>
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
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
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-gray-900"
                    placeholder="votre.email@exemple.com"
                  />
                </div>

                {/* Prenom & Nom */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="prenom" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Prénom <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="prenom"
                      name="prenom"
                      required
                      value={formData.prenom}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-gray-900"
                      placeholder="Jean"
                    />
                  </div>

                  <div>
                    <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Nom <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="nom"
                      name="nom"
                      required
                      value={formData.nom}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-gray-900"
                      placeholder="Dupont"
                    />
                  </div>
                </div>

                {/* Organisation */}
                <div>
                  <label htmlFor="organisation" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Organisation
                  </label>
                  <input
                    type="text"
                    id="organisation"
                    name="organisation"
                    value={formData.organisation}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-gray-900"
                    placeholder="Votre organisation (optionnel)"
                  />
                </div>

                {/* Secteur d'interet */}
                <div>
                  <label htmlFor="secteur" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Secteur d'intérêt
                  </label>
                  <select
                    id="secteur"
                    name="secteur"
                    value={formData.secteur}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-gray-900 bg-white"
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
                  <div className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg animate-in fade-in slide-in-from-top-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-emerald-900">{message}</p>
                      <p className="text-xs text-emerald-700 mt-1">Vous recevrez bientôt votre première newsletter.</p>
                    </div>
                  </div>
                )}

                {status === 'error' && (
                  <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800">{message}</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold py-3.5 px-6 rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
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
                <p className="text-xs text-gray-500 text-center leading-relaxed">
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
              <div className="group relative overflow-hidden rounded-2xl aspect-[4/3] shadow-2xl hover:shadow-emerald-500/50 transition-all duration-300">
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
              <div className="group relative overflow-hidden rounded-2xl aspect-[4/3] shadow-2xl hover:shadow-green-500/50 transition-all duration-300">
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
              <div className="group relative overflow-hidden rounded-2xl aspect-[4/3] shadow-2xl hover:shadow-teal-500/50 transition-all duration-300">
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

          {/* Benefits Section */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <div className="bg-white/5 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-6 hover:bg-white/10 transition-all group">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Leaf className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Conservation</h3>
              <p className="text-emerald-200 text-sm">
                Découvrez nos actions pour protéger la biodiversité unique de Virunga
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-green-500/20 rounded-2xl p-6 hover:bg-white/10 transition-all group">
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Communauté</h3>
              <p className="text-green-200 text-sm">
                Suivez nos programmes de développement local et d'autonomisation
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-teal-500/20 rounded-2xl p-6 hover:bg-white/10 transition-all group">
              <div className="w-12 h-12 bg-teal-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6 text-teal-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Recherche</h3>
              <p className="text-teal-200 text-sm">
                Accédez aux dernières découvertes scientifiques et études terrain
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-emerald-500/20 rounded-2xl p-6 hover:bg-white/10 transition-all group">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Heart className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Impact</h3>
              <p className="text-emerald-200 text-sm">
                Mesurez l'impact de nos initiatives grâce à des rapports détaillés
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-emerald-300 mb-4">
              <Mountain className="w-5 h-5" />
              <span className="font-semibold">Parc National des Virunga</span>
            </div>
            <p className="text-emerald-400 text-sm">
              © 2025 Virunga - Tous droits réservés |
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
