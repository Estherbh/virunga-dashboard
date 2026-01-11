'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import AnimatedRobot from '@/components/AnimatedRobot'

export default function LoginPage() {
  // Pré-remplir avec les identifiants owner par défaut
  const [email, setEmail] = useState('bbwende@virunga.org')
  const [password, setPassword] = useState('admin123')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [robotState, setRobotState] = useState<'idle' | 'typing' | 'success' | 'error' | 'loading'>('idle')
  const [isTyping, setIsTyping] = useState(false)

  // Connexion automatique au chargement de la page
  useEffect(() => {
    const autoLogin = () => {
      setRobotState('loading')

      // Simuler un délai pour voir le robot
      setTimeout(() => {
        // Mock user owner
        const mockUser = {
          id: 1,
          email: 'bbwende@virunga.org',
          nom: 'Bwende',
          prenom: 'Bienvenu',
          role: 'owner'
        }

        // Sauvegarder dans localStorage
        localStorage.setItem('virunga_user', JSON.stringify(mockUser))
        localStorage.setItem('userName', mockUser.nom)
        localStorage.setItem('userRole', mockUser.role)

        setRobotState('success')

        // Rediriger vers le dashboard
        setTimeout(() => {
          window.location.href = '/dashboard'
        }, 1000)
      }, 500)
    }

    autoLogin()
  }, [])

  // Détecter la saisie utilisateur
  useEffect(() => {
    if (email || password) {
      setIsTyping(true)
      setRobotState('typing')
      const timer = setTimeout(() => {
        setIsTyping(false)
        setRobotState('idle')
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [email, password])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setRobotState('loading')
    setError('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setRobotState('success')
        // Sauvegarder l'utilisateur dans localStorage
        localStorage.setItem('virunga_user', JSON.stringify(data.user))
        localStorage.setItem('userName', data.user.nom)
        localStorage.setItem('userRole', data.user.role)
        setTimeout(() => {
          window.location.href = '/dashboard'
        }, 1000)
      } else {
        setRobotState('error')
        setError(data.message || 'Email ou mot de passe incorrect')
        setTimeout(() => setRobotState('idle'), 2000)
      }
    } catch (err) {
      setRobotState('error')
      setError('Erreur de connexion au serveur')
      setTimeout(() => setRobotState('idle'), 2000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center relative overflow-hidden">
      {/* Texture de bruit */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <svg className="w-full h-full">
          <filter id="noiseFilter">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>
      </div>

      {/* Grille de fond */}
      <div 
        className="absolute inset-0 z-0 opacity-[0.03]" 
        style={{
          backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      />

      <div className="z-10 w-full max-w-[450px] px-6">
        {/* Logo et Identité */}
        <div className="text-center space-y-6 mb-8">
          <div className="flex justify-center mb-6">
            <div className="relative w-32 h-32 rounded-full overflow-hidden border-2 border-[#1F1F1F]">
              <Image
                src="/virunga-logo.jpg"
                alt="Parc National des Virunga"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>

          {/* Robot Animé */}
          <div className="flex justify-center my-6">
            <AnimatedRobot state={robotState} size={100} />
          </div>

          <div>
            <h1 className="text-white font-semibold tracking-tight text-lg mb-3 leading-tight">
              Relations Extérieures<br />
              Parc National des Virunga
            </h1>
            <p className="text-white/70 text-sm mb-1">
              Parc National des Virunga
            </p>
            <p className="text-white/60 text-xs">
              République Démocratique du Congo
            </p>
          </div>
        </div>

        {/* Formulaire de connexion */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <input
              type="email"
              placeholder="Adresse email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#0A0A0A] border border-[#1F1F1F] rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-all text-sm"
            />
          </div>

          <div>
            <input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#0A0A0A] border border-[#1F1F1F] rounded-lg px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-all text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black hover:bg-zinc-200 font-medium py-3 rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Connexion en cours...' : 'Se connecter'}
          </button>

          {/* Bouton connexion auto (DEV) */}
          <div className="text-center text-xs text-zinc-600 mt-2">
            Identifiants pré-remplis : {email}
          </div>
        </form>

        {/* Copyright */}
        <div className="text-center mt-12">
          <p className="text-[10px] text-zinc-800">
            © 2025 Eureka.Px - All Rights Reserved
          </p>
        </div>
      </div>
    </div>
  )
}
