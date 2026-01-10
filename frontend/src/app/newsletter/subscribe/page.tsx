'use client'

import { useState } from 'react'
import { Mail, CheckCircle, AlertCircle } from 'lucide-react'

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
        setMessage('Merci! Votre inscription a ete confirmee.')
        setFormData({ email: '', prenom: '', nom: '', organisation: '', secteur: '' })
      } else {
        setStatus('error')
        setMessage(data.error || 'Une erreur est survenue. Veuillez reessayer.')
      }
    } catch (error) {
      setStatus('error')
      setMessage('Erreur de connexion. Veuillez reessayer plus tard.')
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.015] pointer-events-none"></div>

      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden relative z-10">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-green-600 p-8 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Newsletter Virunga</h1>
              <p className="text-emerald-100 text-sm">Restez informe de nos actions</p>
            </div>
          </div>
          <p className="text-emerald-50 text-sm leading-relaxed">
            Recevez nos dernieres nouvelles sur la conservation, le developpement communautaire et les initiatives du Parc National des Virunga.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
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

          {/* Prenom */}
          <div>
            <label htmlFor="prenom" className="block text-sm font-medium text-gray-700 mb-1.5">
              Prenom <span className="text-red-500">*</span>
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

          {/* Nom */}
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
              placeholder="Nom de votre organisation"
            />
          </div>

          {/* Secteur d'interet */}
          <div>
            <label htmlFor="secteur" className="block text-sm font-medium text-gray-700 mb-1.5">
              Secteur d'interet
            </label>
            <select
              id="secteur"
              name="secteur"
              value={formData.secteur}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-gray-900 bg-white"
            >
              <option value="">Selectionnez un secteur</option>
              <option value="Mikeno">Mikeno</option>
              <option value="Nyiragongo">Nyiragongo</option>
              <option value="Rutshuru">Rutshuru</option>
              <option value="Ishango">Ishango</option>
              <option value="Mutsora">Mutsora</option>
              <option value="Tous">Tous les secteurs</option>
            </select>
          </div>

          {/* Status Messages */}
          {status === 'success' && (
            <div className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
              <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-emerald-800">{message}</p>
            </div>
          )}

          {status === 'error' && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{message}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-medium py-3 px-6 rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === 'loading' ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Inscription en cours...
              </span>
            ) : (
              "S'inscrire a la Newsletter"
            )}
          </button>

          {/* Privacy Note */}
          <p className="text-xs text-gray-500 text-center leading-relaxed">
            En vous inscrivant, vous acceptez de recevoir nos newsletters. Vous pouvez vous desinscrire a tout moment.
            Nous respectons votre vie privee et ne partagerons jamais vos donnees.
          </p>
        </form>

        {/* Footer */}
        <div className="bg-gray-50 px-8 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-600 text-center">
            Parc National des Virunga &copy; 2025 - Tous droits reserves
          </p>
        </div>
      </div>
    </div>
  )
}
