'use client'

import React from 'react'
import { Edit3, Save, Plus, Settings, Eye, EyeOff } from 'lucide-react'

interface DashboardToolbarProps {
  isEditMode: boolean
  onToggleEditMode: () => void
  onAddWidget: () => void
  onSaveLayout: () => void
  onManageLayouts: () => void
  layoutName: string
}

export default function DashboardToolbar({
  isEditMode,
  onToggleEditMode,
  onAddWidget,
  onSaveLayout,
  onManageLayouts,
  layoutName
}: DashboardToolbarProps) {
  return (
    <div className="flex items-center justify-between bg-zinc-800/50 border border-zinc-700 rounded-lg p-4">
      {/* Informations du layout */}
      <div className="flex items-center gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">{layoutName}</h2>
          <p className="text-sm text-zinc-400">
            {isEditMode ? 'Mode édition activé' : 'Mode visualisation'}
          </p>
        </div>

        {/* Indicateur de mode */}
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
          isEditMode
            ? 'bg-orange-900/20 text-orange-300 border border-orange-600'
            : 'bg-green-900/20 text-green-300 border border-green-600'
        }`}>
          {isEditMode ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {isEditMode ? 'Édition' : 'Visualisation'}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Basculer mode édition */}
        <button
          onClick={onToggleEditMode}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            isEditMode
              ? 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
              : 'bg-emerald-600 text-white hover:bg-emerald-500'
          }`}
        >
          {isEditMode ? <EyeOff className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
          {isEditMode ? 'Quitter édition' : 'Mode édition'}
        </button>

        {/* Ajouter widget (mode édition seulement) */}
        {isEditMode && (
          <button
            onClick={onAddWidget}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Ajouter Widget
          </button>
        )}

        {/* Sauvegarder layout (mode édition seulement) */}
        {isEditMode && (
          <button
            onClick={onSaveLayout}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            Sauvegarder
          </button>
        )}

        {/* Gérer layouts */}
        <button
          onClick={onManageLayouts}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-zinc-300 rounded-lg text-sm font-medium transition-colors"
        >
          <Settings className="w-4 h-4" />
          Layouts
        </button>
      </div>

      {/* Conseils en mode édition */}
      {isEditMode && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-blue-900/90 backdrop-blur-sm border border-blue-600 rounded-lg p-3">
          <div className="flex items-center gap-2 text-blue-300">
            <Edit3 className="w-4 h-4" />
            <span className="text-sm font-medium">Conseils d'édition :</span>
          </div>
          <ul className="text-xs text-blue-200 mt-1 space-y-1">
            <li>• Glissez les widgets pour les repositionner</li>
            <li>• Cliquez sur un widget pour le configurer</li>
            <li>• Glissez vers la zone rouge pour supprimer</li>
            <li>• Utilisez les poignées pour redimensionner</li>
          </ul>
        </div>
      )}
    </div>
  )
}