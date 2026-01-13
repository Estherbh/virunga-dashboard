'use client'

import { useState, useMemo } from 'react'

export interface MapFilters {
  type: string
  sector: string
  status: string
  dateRange: {
    start: Date | null
    end: Date | null
  }
}

export function useMapData() {
  const [filters, setFilters] = useState<MapFilters>({
    type: 'all',
    sector: 'all',
    status: 'all',
    dateRange: {
      start: null,
      end: null
    }
  })

  const updateFilter = (key: keyof MapFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const clearFilters = () => {
    setFilters({
      type: 'all',
      sector: 'all',
      status: 'all',
      dateRange: {
        start: null,
        end: null
      }
    })
  }

  // Données de démonstration pour les cartes
  const sampleMapData = useMemo(() => [
    {
      id: '1',
      lat: -1.4,
      lng: 29.6,
      type: 'activity' as const,
      title: 'Patrouille Nord',
      description: 'Surveillance de la zone nord du parc',
      date: '2024-12-15',
      status: 'Terminé',
      sector: 'Nord',
      metadata: { participants: 4, duration: 8 }
    },
    {
      id: '2',
      lat: -1.6,
      lng: 29.4,
      type: 'visit' as const,
      title: 'Visite Éducative',
      description: 'Groupe d\'étudiants en visite guidée',
      date: '2024-12-14',
      status: 'En cours',
      sector: 'Centre',
      metadata: { visitors: 25, guide: 'Jean-Pierre' }
    },
    {
      id: '3',
      lat: -1.8,
      lng: 29.8,
      type: 'press' as const,
      title: 'Reportage CNN',
      description: 'Équipe de journalistes pour documentaire',
      date: '2024-12-13',
      status: 'Planifié',
      sector: 'Sud',
      metadata: { media: 'CNN', crew: 5 }
    },
    {
      id: '4',
      lat: -1.3,
      lng: 29.7,
      type: 'terrain' as const,
      title: 'Terrain de Recherche',
      description: 'Zone d\'étude des gorilles',
      date: '2024-12-12',
      status: 'Actif',
      sector: 'Nord',
      metadata: { species: 'Gorille', researchers: 3 }
    },
    {
      id: '5',
      lat: -1.9,
      lng: 29.3,
      type: 'limit' as const,
      title: 'Limite Parc',
      description: 'Point de contrôle frontière sud',
      date: '2024-12-11',
      status: 'Surveillé',
      sector: 'Sud',
      metadata: { checkpoint: 'CP-07', guards: 2 }
    }
  ], [])

  // Statistiques des données
  const stats = useMemo(() => {
    const totalPoints = sampleMapData.length
    const byType = sampleMapData.reduce((acc, point) => {
      acc[point.type] = (acc[point.type] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const bySector = sampleMapData.reduce((acc, point) => {
      acc[point.sector || 'Non spécifié'] = (acc[point.sector || 'Non spécifié'] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const byStatus = sampleMapData.reduce((acc, point) => {
      acc[point.status || 'Non spécifié'] = (acc[point.status || 'Non spécifié'] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return {
      total: totalPoints,
      byType,
      bySector,
      byStatus
    }
  }, [sampleMapData])

  return {
    filters,
    updateFilter,
    clearFilters,
    mapData: sampleMapData,
    stats
  }
}