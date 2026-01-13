'use client'

import React, { useState } from 'react'
import { Filter, MapPin, Calendar, X, Navigation } from 'lucide-react'
import { MapFilters } from '../../hooks/useMapData'

interface MapControlsProps {
  filters: MapFilters
  onFilterChange: (key: keyof MapFilters, value: any) => void
  onClearFilters: () => void
  enableGeolocation?: boolean
  userLocation?: [number, number] | null
  pointsCount: number
}

export function MapControls({
  filters,
  onFilterChange,
  onClearFilters,
  enableGeolocation = true,
  userLocation,
  pointsCount
}: MapControlsProps) {
  const [showFilters, setShowFilters] = useState(false)

  const hasActiveFilters = filters.type !== 'all' ||
                          filters.sector !== 'all' ||
                          filters.status !== 'all' ||
                          filters.dateRange.start ||
                          filters.dateRange.end

  const handleDateChange = (type: 'start' | 'end', value: string) => {
    const date = value ? new Date(value) : null
    onFilterChange('dateRange', {
      ...filters.dateRange,
      [type]: date
    })
  }

  return (
    <div className="space-y-2">
      {/* Bouton principal des filtres */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          showFilters || hasActiveFilters
            ? 'bg-emerald-600 text-white'
            : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
        }`}
      >
        <Filter className="w-4 h-4" />
        Filtres
        {hasActiveFilters && (
          <span className="bg-red-500 text-white text-xs px-1 py-0.5 rounded-full min-w-[18px] text-center">
            !
          </span>
        )}
      </button>

      {/* Géolocalisation */}
      {enableGeolocation && (
        <button
          onClick={() => {
            if (userLocation) {
              // Ici on pourrait déclencher un zoom sur la position utilisateur
              console.log('Zoom sur position:', userLocation)
            }
          }}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            userLocation
              ? 'bg-blue-600 text-white hover:bg-blue-500'
              : 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
          }`}
          disabled={!userLocation}
        >
          <Navigation className="w-4 h-4" />
          Ma position
        </button>
      )}

      {/* Panel des filtres */}
      {showFilters && (
        <div className="bg-zinc-900/95 backdrop-blur-sm border border-zinc-700 rounded-lg p-4 min-w-[280px] shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filtres de la carte
            </h3>
            <button
              onClick={() => setShowFilters(false)}
              className="text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Filtre par type */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">
                Type d'activité
              </label>
              <select
                value={filters.type}
                onChange={(e) => onFilterChange('type', e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-600 text-white rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Tous les types</option>
                <option value="activity">Activités Terrain</option>
                <option value="visit">Visites</option>
                <option value="press">Presse</option>
                <option value="terrain">Terrain</option>
                <option value="limit">Limites</option>
              </select>
            </div>

            {/* Filtre par secteur */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">
                Secteur
              </label>
              <select
                value={filters.sector}
                onChange={(e) => onFilterChange('sector', e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-600 text-white rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Tous les secteurs</option>
                <option value="Nord">Nord</option>
                <option value="Centre">Centre</option>
                <option value="Sud">Sud</option>
                <option value="Est">Est</option>
                <option value="Ouest">Ouest</option>
              </select>
            </div>

            {/* Filtre par statut */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">
                Statut
              </label>
              <select
                value={filters.status}
                onChange={(e) => onFilterChange('status', e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-600 text-white rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Tous les statuts</option>
                <option value="Terminé">Terminé</option>
                <option value="En cours">En cours</option>
                <option value="Planifié">Planifié</option>
                <option value="Actif">Actif</option>
                <option value="Surveillé">Surveillé</option>
              </select>
            </div>

            {/* Filtre par période */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">
                Période
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Du</label>
                  <input
                    type="date"
                    value={filters.dateRange.start ? filters.dateRange.start.toISOString().split('T')[0] : ''}
                    onChange={(e) => handleDateChange('start', e.target.value)}
                    className="w-full bg-zinc-800 border border-zinc-600 text-white rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Au</label>
                  <input
                    type="date"
                    value={filters.dateRange.end ? filters.dateRange.end.toISOString().split('T')[0] : ''}
                    onChange={(e) => handleDateChange('end', e.target.value)}
                    className="w-full bg-zinc-800 border border-zinc-600 text-white rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-4 pt-4 border-t border-zinc-700">
            <button
              onClick={onClearFilters}
              className="flex-1 px-3 py-2 bg-zinc-700 hover:bg-zinc-600 text-zinc-300 text-sm rounded transition-colors"
            >
              Effacer tout
            </button>
            <button
              onClick={() => setShowFilters(false)}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm rounded transition-colors"
            >
              Appliquer
            </button>
          </div>

          {/* Statistiques */}
          <div className="mt-4 pt-4 border-t border-zinc-700">
            <div className="text-xs text-zinc-400">
              <div className="flex items-center justify-between">
                <span>Points affichés:</span>
                <span className="text-emerald-400 font-medium">{pointsCount}</span>
              </div>
              {hasActiveFilters && (
                <div className="text-yellow-400 mt-1">
                  Filtres actifs appliqués
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}