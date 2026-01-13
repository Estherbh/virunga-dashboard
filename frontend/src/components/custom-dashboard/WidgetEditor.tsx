'use client'

import React, { useState } from 'react'
import { X, Settings } from 'lucide-react'
import { DashboardWidget } from '../../types/dashboard'

interface WidgetEditorProps {
  widget: DashboardWidget
  onUpdateConfig: (config: Partial<DashboardWidget['config']>) => void
  onClose: () => void
}

export default function WidgetEditor({ widget, onUpdateConfig, onClose }: WidgetEditorProps) {
  const [config, setConfig] = useState(widget.config || {})

  const handleSave = () => {
    onUpdateConfig(config)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-800 border border-zinc-700 rounded-lg w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-zinc-700">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Configuration: {widget.title}
          </h3>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">
              Titre du widget
            </label>
            <input
              type="text"
              value={widget.title}
              className="w-full bg-zinc-700 border border-zinc-600 text-white rounded px-3 py-2"
              placeholder="Titre du widget"
            />
          </div>

          <div className="text-sm text-zinc-400">
            Configuration spécifique au type de widget disponible prochainement...
          </div>
        </div>

        <div className="flex gap-3 p-4 border-t border-zinc-700">
          <button
            onClick={handleSave}
            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 px-4 rounded transition-colors"
          >
            Sauvegarder
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-zinc-300 rounded transition-colors"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  )
}