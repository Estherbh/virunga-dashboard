'use client'

import React, { useState } from 'react'
import { Download, FileImage, FileJson, Map } from 'lucide-react'
import { MapPoint } from './AdvancedMap'

interface MapExportProps {
  points: MapPoint[]
  center: [number, number]
  zoom: number
  layer: string
}

export function MapExport({ points, center, zoom, layer }: MapExportProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [showOptions, setShowOptions] = useState(false)

  const exportOptions = [
    {
      id: 'png',
      label: 'PNG Image',
      description: 'Capture d\'écran de la carte',
      icon: FileImage,
      color: 'text-blue-400'
    },
    {
      id: 'geojson',
      label: 'GeoJSON',
      description: 'Données géographiques',
      icon: FileJson,
      color: 'text-green-400'
    },
    {
      id: 'kml',
      label: 'KML',
      description: 'Format Google Earth',
      icon: Map,
      color: 'text-orange-400'
    }
  ]

  const handleExport = async (format: string) => {
    setIsExporting(true)
    setShowOptions(false)

    try {
      const timestamp = new Date().toISOString().split('T')[0]
      const filename = `virunga-map-${timestamp}`

      switch (format) {
        case 'png':
          await exportToPNG(filename)
          break
        case 'geojson':
          await exportToGeoJSON(filename)
          break
        case 'kml':
          await exportToKML(filename)
          break
        default:
          throw new Error(`Format d'export non supporté: ${format}`)
      }
    } catch (error) {
      console.error('Erreur lors de l\'export:', error)
      alert('Erreur lors de l\'export de la carte')
    } finally {
      setIsExporting(false)
    }
  }

  const exportToPNG = async (filename: string) => {
    // Pour une vraie implémentation, on utiliserait html2canvas ou leaflet-image
    // Pour l'instant, on simule l'export
    console.log('Export PNG simulé:', { filename, center, zoom, layer })

    // Créer un canvas simulé
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 800
    const ctx = canvas.getContext('2d')!

    // Fond
    ctx.fillStyle = '#1f2937'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Titre
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 24px Arial'
    ctx.fillText('Carte du Parc National des Virunga', 50, 50)

    // Informations
    ctx.font = '16px Arial'
    ctx.fillStyle = '#9ca3af'
    ctx.fillText(`Centre: ${center[0].toFixed(4)}, ${center[1].toFixed(4)}`, 50, 80)
    ctx.fillText(`Zoom: ${zoom}`, 50, 100)
    ctx.fillText(`Couche: ${layer}`, 50, 120)
    ctx.fillText(`Points: ${points.length}`, 50, 140)

    // Télécharger
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${filename}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }
    })
  }

  const exportToGeoJSON = async (filename: string) => {
    const geoJson = {
      type: 'FeatureCollection',
      features: points.map((point, index) => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [point.lng, point.lat] // GeoJSON: [longitude, latitude]
        },
        properties: {
          id: point.id,
          type: point.type,
          title: point.title,
          description: point.description,
          date: point.date,
          status: point.status,
          sector: point.sector,
          ...point.metadata
        }
      })),
      metadata: {
        exportDate: new Date().toISOString(),
        center: center,
        zoom: zoom,
        layer: layer,
        totalPoints: points.length
      }
    }

    const blob = new Blob([JSON.stringify(geoJson, null, 2)], {
      type: 'application/geo+json'
    })

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename}.geojson`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const exportToKML = async (filename: string) => {
    const kmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Carte du Parc National des Virunga</name>
    <description>Export généré le ${new Date().toISOString()}</description>

    ${points.map(point => `
    <Placemark>
      <name>${point.title}</name>
      <description>
        <![CDATA[
          <div style="font-family: Arial, sans-serif;">
            <h3>${point.title}</h3>
            ${point.description ? `<p>${point.description}</p>` : ''}
            <ul>
              ${point.date ? `<li><b>Date:</b> ${point.date}</li>` : ''}
              ${point.sector ? `<li><b>Secteur:</b> ${point.sector}</li>` : ''}
              ${point.status ? `<li><b>Statut:</b> ${point.status}</li>` : ''}
              <li><b>Type:</b> ${point.type}</li>
            </ul>
          </div>
        ]]>
      </description>
      <Point>
        <coordinates>${point.lng},${point.lat},0</coordinates>
      </Point>
    </Placemark>
    `).join('')}

  </Document>
</kml>`

    const blob = new Blob([kmlContent], {
      type: 'application/vnd.google-earth.kml+xml'
    })

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename}.kml`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowOptions(!showOptions)}
        disabled={isExporting || points.length === 0}
        className="flex items-center gap-2 px-3 py-2 bg-zinc-700 hover:bg-zinc-600 text-zinc-300 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Exporter la carte"
      >
        {isExporting ? (
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-zinc-400 border-t-emerald-400" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        <span className="hidden sm:inline">Exporter</span>
      </button>

      {showOptions && (
        <div className="absolute top-full right-0 z-50 mt-1 w-64 bg-zinc-900/95 backdrop-blur-sm border border-zinc-700 rounded-lg shadow-lg overflow-hidden">
          <div className="p-2">
            <h4 className="text-sm font-medium text-white mb-2 px-2">Format d'export</h4>
            <div className="space-y-1">
              {exportOptions.map((option) => {
                const Icon = option.icon
                return (
                  <button
                    key={option.id}
                    onClick={() => handleExport(option.id)}
                    disabled={isExporting}
                    className="w-full flex items-center gap-3 p-2 rounded hover:bg-zinc-700 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Icon className={`w-5 h-5 ${option.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        {option.label}
                      </div>
                      <div className="text-xs text-zinc-400 truncate">
                        {option.description}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-t border-zinc-700 p-2">
            <p className="text-xs text-zinc-500">
              {points.length} point{points.length > 1 ? 's' : ''} inclus dans l'export
            </p>
          </div>
        </div>
      )}
    </div>
  )
}