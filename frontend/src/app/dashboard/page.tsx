'use client'

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">
          🎉 Bienvenue sur le Dashboard Virunga !
        </h1>
        
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4"> Connexion réussie !</h2>
          <p className="text-zinc-400">
            Votre application est correctement configurée et fonctionne.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-2"> Activités</h3>
            <p className="text-zinc-500 text-sm">Gestion des activités terrain</p>
          </div>
          
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-2"> Newsletter</h3>
            <p className="text-zinc-500 text-sm">Gestion des abonnés</p>
          </div>
          
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-2"> Ora AI</h3>
            <p className="text-zinc-500 text-sm">Assistant intelligent</p>
          </div>
        </div>

        <div className="mt-8 text-center text-zinc-600 text-sm">
          © 2025 Eureka.Px - Parc National des Virunga
        </div>
      </div>
    </div>
  )
}