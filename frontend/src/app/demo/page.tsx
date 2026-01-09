'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function DemoPage() {
  const router = useRouter()

  useEffect(() => {
    // Configurer les données de démo dans localStorage
    const demoUser = {
      email: 'bienvenu@virunga.org',
      nom: 'Bwende',
      prenom: 'Bienvenu',
      role: 'owner'
    }

    localStorage.setItem('virunga_user', JSON.stringify(demoUser))
    localStorage.setItem('userName', 'Bienvenu Bwende')
    localStorage.setItem('userRole', 'owner')

    // Message de confirmation
    console.log('✅ Mode DÉMO activé !')
    console.log('👤 Utilisateur: Bienvenu Bwende (Owner)')

    // Rediriger vers le dashboard après 1 seconde
    setTimeout(() => {
      router.push('/dashboard')
    }, 1000)
  }, [router])

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <div className="text-center space-y-6">
        {/* Animation de chargement */}
        <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto"></div>

        <div>
          <h1 className="text-white text-2xl font-medium mb-2">Mode Démo</h1>
          <p className="text-zinc-400 text-sm">Configuration en cours...</p>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-6 py-4 max-w-md mx-4">
          <p className="text-emerald-400 text-sm">
            ✅ Connexion automatique en tant que<br />
            <strong>Bienvenu Bwende (Owner)</strong>
          </p>
        </div>
      </div>
    </div>
  )
}
