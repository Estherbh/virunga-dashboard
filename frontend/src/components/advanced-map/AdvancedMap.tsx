'use client'

import React, { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { MapControls } from './MapControls'
import { MapLayers } from './MapLayers'
import { MapClustering } from './MapClustering'
import { MapExport } from './MapExport'
import { useMapData } from '../../hooks/useMapData'

// Placeholder temporaire pour éviter les erreurs d'import
const MapContainer = () => null
const TileLayer = () => null
const Marker = () => null
const Popup = () => null

export interface MapPoint {
  id: string
  lat: number
  lng: number
  type: 'activity' | 'visit' | 'press' | 'terrain' | 'limit'
  title: string
  description?: string
  date?: string
  status?: string
  sector?: string
  metadata?: Record<string, any>
}

export interface AdvancedMapProps {
  points: MapPoint[]
  center?: [number, number]
  zoom?: number
  height?: string
  enableClustering?: boolean
  enableLayers?: boolean
  enableExport?: boolean
  enableGeolocation?: boolean
  className?: string
}

export default function AdvancedMap({
  points = [],
  center = [-1.9403, 29.8739], // Coordonnées du Parc National des Virunga
  zoom = 10,
  height = '600px',
  enableClustering = true,
  enableLayers = true,
  enableExport = true,
  enableGeolocation = true,
  className = ''
}: AdvancedMapProps) {
  const [isClient, setIsClient] = useState(false)
  const [currentLayer, setCurrentLayer] = useState('satellite')
  const [showClustering, setShowClustering] = useState(enableClustering)
  const [filteredPoints, setFilteredPoints] = useState<MapPoint[]>(points)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)

  const { filters, updateFilter, clearFilters } = useMapData()

  // Assurer que le composant ne s'affiche que côté client
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Géolocalisation
  useEffect(() => {
    if (enableGeolocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude])
        },
        (error) => {
          console.warn('Erreur de géolocalisation:', error)
        }
      )
    }
  }, [enableGeolocation])

  // Filtrage des points
  useEffect(() => {
    let filtered = points

    if (filters.type !== 'all') {
      filtered = filtered.filter(point => point.type === filters.type)
    }

    if (filters.sector !== 'all') {
      filtered = filtered.filter(point => point.sector === filters.sector)
    }

    if (filters.status !== 'all') {
      filtered = filtered.filter(point => point.status === filters.status)
    }

    if (filters.dateRange.start && filters.dateRange.end) {
      filtered = filtered.filter(point => {
        if (!point.date) return false
        const pointDate = new Date(point.date)
        const startDate = filters.dateRange.start!
        const endDate = filters.dateRange.end!
        return pointDate >= startDate && pointDate <= endDate
      })
    }

    setFilteredPoints(filtered)
  }, [points, filters])

  // Configuration des couches de carte
  const layerConfigs = {
    satellite: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
    },
    terrain: {
      url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
      attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
    },
    streets: {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  }

  const getPointIcon = (point: MapPoint) => {
    // Cette fonction devrait retourner une icône Leaflet personnalisée
    // Pour l'instant, on utilise une couleur par type
    const colors = {
      activity: '#ef4444', // red
      visit: '#3b82f6',    // blue
      press: '#f59e0b',    // amber
      terrain: '#10b981',  // emerald
      limit: '#8b5cf6'     // violet
    }

    return {
      color: colors[point.type] || '#6b7280',
      fillColor: colors[point.type] || '#6b7280',
      fillOpacity: 0.8,
      radius: 8
    }
  }

  if (!isClient) {
    return (
      <div
        className={`bg-zinc-800 border border-zinc-700 rounded-lg flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <div className="text-zinc-400">Chargement de la carte...</div>
      </div>
    )
  }

  return (
    <div className={`relative bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden ${className}`}>
      {/* Contrôles de la carte */}
      <div className="absolute top-4 left-4 z-[1000] space-y-2">
        {enableLayers && (
          <MapLayers
            currentLayer={currentLayer}
            onLayerChange={setCurrentLayer}
            layers={Object.keys(layerConfigs)}
          />
        )}

        <MapControls
          filters={filters}
          onFilterChange={updateFilter}
          onClearFilters={clearFilters}
          enableGeolocation={enableGeolocation}
          userLocation={userLocation}
          pointsCount={filteredPoints.length}
        />
      </div>

      {/* Bouton d'export */}
      {enableExport && (
        <div className="absolute top-4 right-4 z-[1000]">
          <MapExport
            points={filteredPoints}
            center={center}
            zoom={zoom}
            layer={currentLayer}
          />
        </div>
      )}

      {/* Toggle clustering */}
      {enableClustering && (
        <div className="absolute bottom-4 left-4 z-[1000]">
          <button
            onClick={() => setShowClustering(!showClustering)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              showClustering
                ? 'bg-emerald-600 text-white'
                : 'bg-zinc-700 text-zinc-300 hover:bg-zinc-600'
            }`}
          >
            {showClustering ? 'Clustering ✓' : 'Clustering ✗'}
          </button>
        </div>
      )}

      {/* Informations */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-zinc-900/90 backdrop-blur-sm border border-zinc-700 rounded-lg p-3">
        <div className="text-xs text-zinc-400 space-y-1">
          <div>Points affichés: {filteredPoints.length}</div>
          <div>Zoom: {zoom}</div>
          {userLocation && (
            <div className="text-emerald-400">
              📍 Position détectée
            </div>
          )}
        </div>
      </div>

      {/* Carte Leaflet */}
      <div style={{ height }}>
        <MapContainer
          center={center}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
          className="rounded-lg"
        >
          <TileLayer
            url={layerConfigs[currentLayer as keyof typeof layerConfigs].url}
            attribution={layerConfigs[currentLayer as keyof typeof layerConfigs].attribution}
          />

          {/* Points sur la carte */}
          {showClustering ? (
            <MapClustering points={filteredPoints} getIcon={getPointIcon} />
          ) : (
            filteredPoints.map((point) => (
              <Marker
                key={point.id}
                position={[point.lat, point.lng]}
                // Ici on devrait définir une icône personnalisée
              >
                <Popup>
                  <div className="p-2 min-w-[200px]">
                    <h3 className="font-semibold text-gray-800 mb-1">{point.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{point.description}</p>
                    <div className="text-xs text-gray-500 space-y-1">
                      {point.date && <div>Date: {point.date}</div>}
                      {point.sector && <div>Secteur: {point.sector}</div>}
                      {point.status && <div>Statut: {point.status}</div>}
                      <div>Type: {point.type}</div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))
          )}
        </MapContainer>
      </div>
    </div>
  )
}