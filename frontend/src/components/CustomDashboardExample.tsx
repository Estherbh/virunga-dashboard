'use client'

import React from 'react'
import CustomDashboard from './custom-dashboard/CustomDashboard'

export default function CustomDashboardExample() {
  return (
    <div className="space-y-6">
      <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-4">Dashboard Personnalisable</h2>
        <p className="text-zinc-400 mb-6">
          Démonstration du système de dashboard entièrement personnalisable avec drag & drop,
          redimensionnement, sauvegarde de layouts et bibliothèque de widgets.
        </p>

        <CustomDashboard />
      </div>

      {/* Guide d'utilisation */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-blue-900/20 border border-blue-600 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-300 mb-4">🎛️ Fonctionnalités</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="text-blue-400 mt-1">🔄</div>
              <div>
                <div className="text-white font-medium">Drag & Drop</div>
                <div className="text-zinc-400 text-sm">Déplacez les widgets librement</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-blue-400 mt-1">📏</div>
              <div>
                <div className="text-white font-medium">Redimensionnement</div>
                <div className="text-zinc-400 text-sm">Ajustez la taille de chaque widget</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-blue-400 mt-1">💾</div>
              <div>
                <div className="text-white font-medium">Sauvegarde</div>
                <div className="text-zinc-400 text-sm">Enregistrez vos layouts personnalisés</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-blue-400 mt-1">🗂️</div>
              <div>
                <div className="text-white font-medium">Bibliothèque</div>
                <div className="text-zinc-400 text-sm">Choisissez parmi divers widgets</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-emerald-900/20 border border-emerald-600 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-emerald-300 mb-4">📋 Types de Widgets</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-emerald-400 rounded-full"></div>
              <div>
                <span className="text-white font-medium">KPI</span>
                <span className="text-zinc-400 ml-2">Métriques importantes</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
              <div>
                <span className="text-white font-medium">Graphiques</span>
                <span className="text-zinc-400 ml-2">Visualisations de données</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
              <div>
                <span className="text-white font-medium">Tableaux</span>
                <span className="text-zinc-400 ml-2">Données tabulaires</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-orange-400 rounded-full"></div>
              <div>
                <span className="text-white font-medium">Cartes</span>
                <span className="text-zinc-400 ml-2">Cartes interactives</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
              <div>
                <span className="text-white font-medium">Calendrier</span>
                <span className="text-zinc-400 ml-2">Événements temporels</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
              <div>
                <span className="text-white font-medium">Flux d'Activités</span>
                <span className="text-zinc-400 ml-2">Activités en temps réel</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions détaillées */}
      <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">📖 Guide d'Utilisation</h3>
        <div className="grid md:grid-cols-2 gap-6 text-sm">
          <div>
            <h4 className="font-medium text-emerald-300 mb-2">Mode Visualisation</h4>
            <ul className="space-y-1 text-zinc-300">
              <li>• Consultez vos widgets personnalisés</li>
              <li>• Les données se mettent à jour automatiquement</li>
              <li>• Cliquez sur les widgets pour interagir</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-orange-300 mb-2">Mode Édition</h4>
            <ul className="space-y-1 text-zinc-300">
              <li>• Activez le mode édition pour modifier</li>
              <li>• Glissez les widgets pour les repositionner</li>
              <li>• Utilisez les poignées pour redimensionner</li>
              <li>• Supprimez en glissant vers la zone rouge</li>
              <li>• Cliquez sur un widget pour le configurer</li>
              <li>• Sauvegardez votre layout personnalisé</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}