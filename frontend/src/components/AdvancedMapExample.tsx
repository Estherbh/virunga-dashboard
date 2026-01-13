'use client'

import React from 'react'
import { AdvancedMap, MapPoint } from './advanced-map'

// Exemple de données pour la démonstration
const sampleMapPoints: MapPoint[] = [
  {
    id: '1',
    lat: -1.4,
    lng: 29.6,
    type: 'activity',
    title: 'Patrouille Nord',
    description: 'Surveillance de la zone nord du parc avec 4 rangers',
    date: '2024-12-15',
    status: 'Terminé',
    sector: 'Nord',
    metadata: { participants: 4, duration: '8h', vehicle: '4x4' }
  },
  {
    id: '2',
    lat: -1.6,
    lng: 29.4,
    type: 'visit',
    title: 'Visite Éducative',
    description: 'Groupe d\'étudiants de l\'université de Goma en visite guidée',
    date: '2024-12-14',
    status: 'En cours',
    sector: 'Centre',
    metadata: { visitors: 25, guide: 'Jean-Pierre', duration: '4h' }
  },
  {
    id: '3',
    lat: -1.8,
    lng: 29.8,
    type: 'press',
    title: 'Reportage CNN',
    description: 'Équipe de CNN pour documentaire sur la conservation',
    date: '2024-12-13',
    status: 'Planifié',
    sector: 'Sud',
    metadata: { media: 'CNN', crew: 5, equipment: 'Drone + Caméras' }
  },
  {
    id: '4',
    lat: -1.3,
    lng: 29.7,
    type: 'terrain',
    title: 'Terrain de Recherche',
    description: 'Zone d\'étude des gorilles des montagnes avec chercheurs',
    date: '2024-12-12',
    status: 'Actif',
    sector: 'Nord',
    metadata: { species: 'Gorille', researchers: 3, duration: '6 mois' }
  },
  {
    id: '5',
    lat: -1.9,
    lng: 29.3,
    type: 'limit',
    title: 'Limite Parc Sud',
    description: 'Point de contrôle frontière sud avec surveillance 24/7',
    date: '2024-12-11',
    status: 'Surveillé',
    sector: 'Sud',
    metadata: { checkpoint: 'CP-07', guards: 2, camera: true }
  },
  {
    id: '6',
    lat: -1.2,
    lng: 29.5,
    type: 'activity',
    title: 'Intervention Médicale',
    description: 'Équipe médicale pour soin d\'un gorille blessé',
    date: '2024-12-10',
    status: 'Urgent',
    sector: 'Nord',
    metadata: { veterinarian: 'Dr. Sarah', priority: 'HIGH' }
  },
  {
    id: '7',
    lat: -1.7,
    lng: 29.9,
    type: 'visit',
    title: 'Visite VIP',
    description: 'Délégation ministérielle en visite officielle',
    date: '2024-12-09',
    status: 'Confirmé',
    sector: 'Centre',
    metadata: { vip: true, security: 'High', participants: 8 }
  }
]

export default function AdvancedMapExample() {
  return (
    <div className="space-y-6">
      <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-4">Cartes Interactives Avancées</h2>
        <p className="text-zinc-400 mb-6">
          Démonstration des fonctionnalités cartographiques : clustering automatique, layers multiples,
          export (PNG/GeoJSON/KML), filtres avancés, géolocalisation et popups enrichis.
        </p>

        <AdvancedMap
          points={sampleMapPoints}
          center={[-1.5, 29.6]}
          zoom={11}
          height="600px"
          enableClustering={true}
          enableLayers={true}
          enableExport={true}
          enableGeolocation={true}
          className="rounded-lg"
        />
      </div>

      {/* Légende et informations */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-blue-900/20 border border-blue-600 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-300 mb-4">📍 Types de Points</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <div>
                <div className="text-white font-medium">Activités Terrain</div>
                <div className="text-zinc-400 text-sm">Patrouilles, interventions</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
              <div>
                <div className="text-white font-medium">Visites</div>
                <div className="text-zinc-400 text-sm">Visiteurs, groupes éducatifs</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-amber-500 rounded-full"></div>
              <div>
                <div className="text-white font-medium">Presse</div>
                <div className="text-zinc-400 text-sm">Journalistes, médias</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-emerald-500 rounded-full"></div>
              <div>
                <div className="text-white font-medium">Terrain</div>
                <div className="text-zinc-400 text-sm">Zones de recherche</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-violet-500 rounded-full"></div>
              <div>
                <div className="text-white font-medium">Limites</div>
                <div className="text-zinc-400 text-sm">Points de contrôle</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-emerald-900/20 border border-emerald-600 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-emerald-300 mb-4">🛠️ Fonctionnalités</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <div className="text-emerald-400 mt-1">🎯</div>
              <div>
                <div className="text-white font-medium">Clustering Automatique</div>
                <div className="text-zinc-400">Regroupement intelligent des points proches</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-emerald-400 mt-1">🗺️</div>
              <div>
                <div className="text-white font-medium">Layers Multiples</div>
                <div className="text-zinc-400">Satellite, terrain, rues - changement dynamique</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-emerald-400 mt-1">📤</div>
              <div>
                <div className="text-white font-medium">Export Avancé</div>
                <div className="text-zinc-400">PNG, GeoJSON, KML pour différentes utilisations</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-emerald-400 mt-1">🎛️</div>
              <div>
                <div className="text-white font-medium">Filtres Dynamiques</div>
                <div className="text-zinc-400">Par type, secteur, statut, période</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="text-emerald-400 mt-1">📍</div>
              <div>
                <div className="text-white font-medium">Géolocalisation</div>
                <div className="text-zinc-400">Position utilisateur et mesures de distance</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}