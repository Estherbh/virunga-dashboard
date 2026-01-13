'use client'

import React, { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet.markercluster'

// Étendre les types Leaflet pour inclure markerClusterGroup
declare module 'leaflet' {
  function markerClusterGroup(options?: any): any
}
import { MapPoint } from './AdvancedMap'

interface MapClusteringProps {
  points: MapPoint[]
  getIcon?: (point: MapPoint) => any
}

export function MapClustering({ points, getIcon }: MapClusteringProps) {
  const map = useMap()

  useEffect(() => {
    if (!points.length) return

    // Créer le groupe de clusters
    const markers = L.markerClusterGroup({
      chunkedLoading: true,
      chunkSize: 100,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      removeOutsideVisibleBounds: true,
      animate: true,
      animateAddingMarkers: true,
      disableClusteringAtZoom: 16, // Désactiver le clustering à partir du zoom 16
      maxClusterRadius: 50, // Rayon maximum des clusters en pixels
      spiderfyDistanceMultiplier: 2,
      iconCreateFunction: function(cluster: any) {
        const childCount = cluster.getChildCount()
        let className = 'marker-cluster-small'

        if (childCount < 10) {
          className = 'marker-cluster-small'
        } else if (childCount < 100) {
          className = 'marker-cluster-medium'
        } else {
          className = 'marker-cluster-large'
        }

        return new L.DivIcon({
          html: '<div><span>' + childCount + '</span></div>',
          className: 'marker-cluster ' + className,
          iconSize: new L.Point(40, 40)
        })
      }
    })

    // Ajouter les marqueurs
    points.forEach((point) => {
      const icon = getIcon ? getIcon(point) : null

      const markerOptions: any = {}

      if (icon) {
        markerOptions.icon = L.divIcon({
          className: 'custom-marker',
          html: `<div style="
            background-color: ${icon.fillColor};
            border: 2px solid ${icon.color};
            border-radius: 50%;
            width: ${icon.radius * 2}px;
            height: ${icon.radius * 2}px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 10px;
          ">${point.type.charAt(0).toUpperCase()}</div>`,
          iconSize: [icon.radius * 2, icon.radius * 2],
          iconAnchor: [icon.radius, icon.radius]
        })
      }

      const marker = L.marker([point.lat, point.lng], markerOptions)

      // Popup enrichi
      const popupContent = `
        <div style="min-width: 250px; font-family: system-ui, sans-serif;">
          <h3 style="margin: 0 0 8px 0; color: #1f2937; font-size: 16px; font-weight: 600;">
            ${point.title}
          </h3>
          ${point.description ? `<p style="margin: 0 0 12px 0; color: #6b7280; font-size: 14px;">${point.description}</p>` : ''}
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px; color: #6b7280;">
            ${point.date ? `<div><strong>Date:</strong> ${point.date}</div>` : ''}
            ${point.sector ? `<div><strong>Secteur:</strong> ${point.sector}</div>` : ''}
            ${point.status ? `<div><strong>Statut:</strong> ${point.status}</div>` : ''}
            <div><strong>Type:</strong> ${point.type}</div>
          </div>
          ${point.metadata ? `
            <div style="margin-top: 12px; padding-top: 8px; border-top: 1px solid #e5e7eb;">
              <div style="font-size: 12px; color: #6b7280;">
                ${Object.entries(point.metadata).map(([key, value]) =>
                  `<div><strong>${key}:</strong> ${value}</div>`
                ).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `

      marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: 'custom-popup'
      })

      markers.addLayer(marker)
    })

    // Ajouter le groupe de clusters à la carte
    map.addLayer(markers)

    // Nettoyer lors du démontage
    return () => {
      map.removeLayer(markers)
    }
  }, [points, map, getIcon])

  return null
}