'use client'

import React, { useMemo } from 'react'
import { AdvancedTable, TableColumn } from './advanced-table'

// Exemple de données pour démontrer les tableaux avancés
const sampleActivitiesData = [
  {
    id: 1,
    date: '2024-12-15',
    secteur: 'Nord',
    type: 'Patrouille',
    duree: 8,
    participants: 4,
    observations: 'Rencontre avec population locale',
    statut: 'Terminé',
    urgence: true
  },
  {
    id: 2,
    date: '2024-12-14',
    secteur: 'Sud',
    type: 'Surveillance',
    duree: 12,
    participants: 3,
    observations: 'Observation d\'espèces endémiques',
    statut: 'En cours',
    urgence: false
  },
  {
    id: 3,
    date: '2024-12-13',
    secteur: 'Est',
    type: 'Intervention',
    duree: 6,
    participants: 6,
    observations: 'Aide à population affectée',
    statut: 'Terminé',
    urgence: true
  },
  {
    id: 4,
    date: '2024-12-12',
    secteur: 'Ouest',
    type: 'Patrouille',
    duree: 10,
    participants: 5,
    observations: 'Contrôle des limites du parc',
    statut: 'Terminé',
    urgence: false
  },
  // Plus de données pour tester la pagination
  ...Array.from({ length: 50 }, (_, i) => ({
    id: i + 5,
    date: `2024-12-${String(11 - i).padStart(2, '0')}`,
    secteur: ['Nord', 'Sud', 'Est', 'Ouest'][i % 4],
    type: ['Patrouille', 'Surveillance', 'Intervention'][i % 3],
    duree: Math.floor(Math.random() * 12) + 4,
    participants: Math.floor(Math.random() * 8) + 2,
    observations: `Observation ${i + 1}`,
    statut: ['Terminé', 'En cours', 'Planifié'][i % 3],
    urgence: Math.random() > 0.7
  }))
]

export default function AdvancedTableExample() {
  // Configuration des colonnes
  const activitiesColumns: TableColumn[] = useMemo(() => [
    {
      id: 'date',
      header: 'Date',
      type: 'date',
      sortable: true,
      filterable: true,
      width: 120,
      cell: (value) => new Date(value).toLocaleDateString('fr-FR')
    },
    {
      id: 'secteur',
      header: 'Secteur',
      type: 'select',
      sortable: true,
      filterable: true,
      width: 100
    },
    {
      id: 'type',
      header: 'Type',
      type: 'select',
      sortable: true,
      filterable: true,
      width: 120,
      cell: (value) => (
        <span className={`px-2 py-1 rounded text-xs ${
          value === 'Patrouille' ? 'bg-blue-900/20 text-blue-300' :
          value === 'Surveillance' ? 'bg-green-900/20 text-green-300' :
          'bg-orange-900/20 text-orange-300'
        }`}>
          {value}
        </span>
      )
    },
    {
      id: 'duree',
      header: 'Durée (h)',
      type: 'number',
      sortable: true,
      filterable: true,
      width: 100,
      cell: (value) => `${value}h`
    },
    {
      id: 'participants',
      header: 'Participants',
      type: 'number',
      sortable: true,
      filterable: true,
      width: 110
    },
    {
      id: 'statut',
      header: 'Statut',
      type: 'select',
      sortable: true,
      filterable: true,
      width: 100,
      cell: (value) => (
        <span className={`px-2 py-1 rounded text-xs ${
          value === 'Terminé' ? 'bg-emerald-900/20 text-emerald-300' :
          value === 'En cours' ? 'bg-yellow-900/20 text-yellow-300' :
          'bg-zinc-900/20 text-zinc-300'
        }`}>
          {value}
        </span>
      )
    },
    {
      id: 'urgence',
      header: 'Urgence',
      type: 'boolean',
      sortable: true,
      filterable: true,
      width: 90,
      cell: (value) => value ? (
        <span className="text-red-400 font-medium">Oui</span>
      ) : (
        <span className="text-zinc-400">Non</span>
      )
    },
    {
      id: 'observations',
      header: 'Observations',
      type: 'text',
      sortable: false,
      filterable: true,
      width: 200,
      cell: (value) => (
        <span className="truncate block max-w-full" title={value}>
          {value}
        </span>
      )
    }
  ], [])

  return (
    <div className="space-y-6">
      <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-4">Tableaux Interactifs Avancés</h2>
        <p className="text-zinc-400 mb-6">
          Démonstration des fonctionnalités : tri multi-colonnes, filtres inline, recherche globale,
          pagination intelligente et export CSV/Excel/JSON
        </p>

        <AdvancedTable
          data={sampleActivitiesData}
          columns={activitiesColumns}
          title="Activités Terrain - Tableau Interactif"
          searchable={true}
          exportable={true}
          pagination={true}
          pageSize={10}
          className="mt-6"
        />
      </div>

      {/* Instructions d'utilisation */}
      <div className="bg-blue-900/20 border border-blue-600 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-300 mb-4">📚 Comment utiliser le tableau</h3>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-zinc-300">
          <div>
            <h4 className="font-medium text-white mb-2">🔄 Tri Multi-Colonnes</h4>
            <ul className="space-y-1 text-zinc-400">
              <li>• Cliquez sur les en-têtes pour trier</li>
              <li>• Maj+clic pour tri secondaire</li>
              <li>• Indicateurs visuels de tri actif</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-white mb-2">🔍 Filtres Inline</h4>
            <ul className="space-y-1 text-zinc-400">
              <li>• Icône filtre dans chaque en-tête</li>
              <li>• Filtres adaptés au type (texte, nombre, date)</li>
              <li>• Opérateurs multiples (contient, égal, entre...)</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-white mb-2">📄 Pagination</h4>
            <ul className="space-y-1 text-zinc-400">
              <li>• Navigation intelligente</li>
              <li>• Taille de page ajustable</li>
              <li>• Indicateurs de progression</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-white mb-2">📤 Export</h4>
            <ul className="space-y-1 text-zinc-400">
              <li>• CSV, Excel, JSON</li>
              <li>• Données filtrées uniquement</li>
              <li>• Métadonnées incluses</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}