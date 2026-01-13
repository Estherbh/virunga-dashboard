'use client'

import React from 'react'
import { Layers, Satellite, Mountain, Map } from 'lucide-react'

interface MapLayersProps {
  currentLayer: string
  onLayerChange: (layer: string) => void
  layers: string[]
}

export function MapLayers({ currentLayer, onLayerChange, layers }: MapLayersProps) {
  const layerIcons = {
    satellite: Satellite,
    terrain: Mountain,
    streets: Map
  }

  const layerLabels = {
    satellite: 'Satellite',
    terrain: 'Terrain',
    streets: 'Rues'
  }

  return (
    <div className="bg-zinc-900/95 backdrop-blur-sm border border-zinc-700 rounded-lg p-2">
      <div className="flex items-center gap-2 mb-2">
        <Layers className="w-4 h-4 text-zinc-400" />
        <span className="text-xs font-medium text-zinc-300">Couches</span>
      </div>

      <div className="space-y-1">
        {layers.map((layer) => {
          const Icon = layerIcons[layer as keyof typeof layerIcons] || Layers
          const label = layerLabels[layer as keyof typeof layerLabels] || layer

          return (
            <button
              key={layer}
              onClick={() => onLayerChange(layer)}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors ${
                currentLayer === layer
                  ? 'bg-emerald-600 text-white'
                  : 'text-zinc-300 hover:bg-zinc-700 hover:text-white'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span className="text-xs">{label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}