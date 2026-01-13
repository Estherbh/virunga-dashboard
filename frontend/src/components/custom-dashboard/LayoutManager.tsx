'use client'

import React from 'react'
import { X, Save, Trash2, Star } from 'lucide-react'

interface LayoutManagerProps {
  onClose: () => void
}

export default function LayoutManager({ onClose }: LayoutManagerProps) {
  // Données de démonstration pour les layouts sauvegardés
  const savedLayouts = [
    {
      id: '1',
      name: 'Dashboard Principal',
      description: 'Vue d\'ensemble avec tous les KPIs principaux',
      isDefault: true,
      widgets: 8,
      lastModified: '2024-12-15',
      thumbnail: '📊'
    },
    {
      id: '2',
      name: 'Focus Activités',
      description: 'Tableaux de bord centrés sur les activités terrain',
      isDefault: false,
      widgets: 6,
      lastModified: '2024-12-14',
      thumbnail: '🎯'
    },
    {
      id: '3',
      name: 'Monitoring Presse',
      description: 'Suivi des couvertures média et communications',
      isDefault: false,
      widgets: 4,
      lastModified: '2024-12-13',
      thumbnail: '📰'
    }
  ]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-800 border border-zinc-700 rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-zinc-700">
          <div>
            <h2 className="text-xl font-semibold text-white">Gestion des Layouts</h2>
            <p className="text-zinc-400 text-sm mt-1">
              Sauvegardez et gérez vos configurations de dashboard
            </p>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-96">
          <div className="space-y-4">
            {savedLayouts.map((layout) => (
              <div
                key={layout.id}
                className="flex items-center gap-4 p-4 bg-zinc-900/50 border border-zinc-700 rounded-lg hover:border-emerald-500 transition-colors"
              >
                <div className="text-2xl">{layout.thumbnail}</div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-white font-medium">{layout.name}</h3>
                    {layout.isDefault && (
                      <span className="px-2 py-0.5 bg-emerald-600/20 text-emerald-300 text-xs rounded-full flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        Défaut
                      </span>
                    )}
                  </div>
                  <p className="text-zinc-400 text-sm mb-2">{layout.description}</p>
                  <div className="flex items-center gap-4 text-xs text-zinc-500">
                    <span>{layout.widgets} widgets</span>
                    <span>Modifié: {layout.lastModified}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button className="p-2 text-zinc-400 hover:text-emerald-400 transition-colors">
                    <Save className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-zinc-400 hover:text-red-400 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 bg-zinc-900/50 border-t border-zinc-700">
          <div className="flex items-center justify-between text-sm text-zinc-400">
            <span>{savedLayouts.length} layout{savedLayouts.length > 1 ? 's' : ''} sauvegardé{savedLayouts.length > 1 ? 's' : ''}</span>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm rounded transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}