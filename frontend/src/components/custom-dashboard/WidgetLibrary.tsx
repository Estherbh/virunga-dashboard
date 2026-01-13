'use client'

import React, { useState } from 'react'
import { X, Plus, BarChart3, Table, Map, Calendar, Activity, TrendingUp } from 'lucide-react'
import { WidgetType } from '../../types/dashboard'

interface WidgetTemplate {
  type: WidgetType
  title: string
  description: string
  icon: React.ComponentType<any>
  defaultSize: { w: number; h: number }
}

interface WidgetLibraryProps {
  templates: WidgetTemplate[]
  onAddWidget: (widget: any) => void
  onClose: () => void
}

const widgetTemplates: WidgetTemplate[] = [
  {
    type: 'kpi',
    title: 'Indicateur Clé (KPI)',
    description: 'Affiche une métrique importante avec tendance',
    icon: TrendingUp,
    defaultSize: { w: 3, h: 2 }
  },
  {
    type: 'chart',
    title: 'Graphique',
    description: 'Visualisation de données sous forme de graphique',
    icon: BarChart3,
    defaultSize: { w: 6, h: 4 }
  },
  {
    type: 'table',
    title: 'Tableau de Données',
    description: 'Affichage de données tabulaires avec tri et filtres',
    icon: Table,
    defaultSize: { w: 6, h: 4 }
  },
  {
    type: 'map',
    title: 'Carte Interactive',
    description: 'Carte du parc avec points d\'intérêt',
    icon: Map,
    defaultSize: { w: 6, h: 5 }
  },
  {
    type: 'calendar',
    title: 'Calendrier',
    description: 'Vue calendrier des événements',
    icon: Calendar,
    defaultSize: { w: 4, h: 4 }
  },
  {
    type: 'activity-feed',
    title: 'Flux d\'Activités',
    description: 'Liste des dernières activités en temps réel',
    icon: Activity,
    defaultSize: { w: 4, h: 4 }
  }
]

export default function WidgetLibrary({ onAddWidget, onClose }: WidgetLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const categories = [
    { id: 'all', label: 'Tous', count: widgetTemplates.length },
    { id: 'data', label: 'Données', count: widgetTemplates.filter(t => ['chart', 'table', 'kpi'].includes(t.type)).length },
    { id: 'location', label: 'Localisation', count: widgetTemplates.filter(t => t.type === 'map').length },
    { id: 'time', label: 'Temps', count: widgetTemplates.filter(t => ['calendar', 'activity-feed'].includes(t.type)).length },
  ]

  const filteredTemplates = selectedCategory === 'all'
    ? widgetTemplates
    : widgetTemplates.filter(template => {
        switch (selectedCategory) {
          case 'data':
            return ['chart', 'table', 'kpi'].includes(template.type)
          case 'location':
            return template.type === 'map'
          case 'time':
            return ['calendar', 'activity-feed'].includes(template.type)
          default:
            return true
        }
      })

  const handleAddWidget = (template: WidgetTemplate) => {
    const newWidget = {
      type: template.type,
      title: template.title,
      w: template.defaultSize.w,
      h: template.defaultSize.h,
      isVisible: true,
      config: {}
    }

    onAddWidget(newWidget)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-800 border border-zinc-700 rounded-lg w-full max-w-4xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-700">
          <div>
            <h2 className="text-xl font-semibold text-white">Bibliothèque de Widgets</h2>
            <p className="text-zinc-400 text-sm mt-1">
              Choisissez un widget à ajouter à votre dashboard
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Filtres par catégorie */}
        <div className="px-6 py-4 border-b border-zinc-700">
          <div className="flex gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
                }`}
              >
                {category.label} ({category.count})
              </button>
            ))}
          </div>
        </div>

        {/* Grille des widgets */}
        <div className="p-6 overflow-y-auto max-h-96">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTemplates.map((template) => {
              const Icon = template.icon
              return (
                <div
                  key={template.type}
                  className="bg-zinc-900/50 border border-zinc-700 rounded-lg p-4 hover:border-emerald-500 transition-colors cursor-pointer group"
                  onClick={() => handleAddWidget(template)}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-emerald-600/20 rounded-lg group-hover:bg-emerald-600/30 transition-colors">
                      <Icon className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-medium mb-1">{template.title}</h3>
                      <p className="text-zinc-400 text-sm mb-3">{template.description}</p>
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span>Taille: {template.defaultSize.w}×{template.defaultSize.h}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <button className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-sm rounded transition-colors opacity-0 group-hover:opacity-100">
                      <Plus className="w-3 h-3" />
                      Ajouter
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer avec informations */}
        <div className="px-6 py-4 bg-zinc-900/50 border-t border-zinc-700">
          <div className="flex items-center justify-between text-sm text-zinc-400">
            <span>{filteredTemplates.length} widget{filteredTemplates.length > 1 ? 's' : ''} disponible{filteredTemplates.length > 1 ? 's' : ''}</span>
            <span>Cliquez sur un widget pour l'ajouter</span>
          </div>
        </div>
      </div>
    </div>
  )
}