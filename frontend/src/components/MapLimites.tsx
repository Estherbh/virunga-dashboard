'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const COLORS = {
  ORANGE: "#EF7D00",
  FOREST_GREEN: "#00A87D",
  LAKE_BLUE: "#007D7D",
  PURPLE: "#8B5CF6"
}

// Fix pour les icônes Leaflet qui ne s'affichent pas par défaut
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Créer des icônes SVG personnalisées par catégorie
const createCustomIcon = (color: string) => {
  const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
      <path fill="${color}" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `
  return new L.Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(svgIcon)}`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  })
}

// Icônes par catégorie
const icons = {
  primaire: createCustomIcon(COLORS.FOREST_GREEN),
  secondaire: createCustomIcon(COLORS.LAKE_BLUE),
  autre: createCustomIcon(COLORS.ORANGE)
}

interface MapLimitesProps {
  data: any[]
}

// Composant pour mettre à jour la vue de la carte quand les données changent
function MapUpdater({ data }: { data: any[] }) {
  const map = useMap()

  useEffect(() => {
    if (data.length > 0) {
      const bounds = data
        .filter(item => item.Latitude && item.Longitude)
        .map(item => [parseFloat(item.Latitude), parseFloat(item.Longitude)] as [number, number])

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] })
      }
    }
  }, [data, map])

  return null
}

export default function MapLimites({ data }: MapLimitesProps) {
  // Fonction pour déterminer l'icône selon la catégorie
  const getIcon = (categorie: string) => {
    const cat = (categorie || '').toLowerCase()
    if (cat.includes('primaire')) return icons.primaire
    if (cat.includes('secondaire')) return icons.secondaire
    return icons.autre
  }

  // Fonction pour déterminer la couleur selon la catégorie
  const getColor = (categorie: string) => {
    const cat = (categorie || '').toLowerCase()
    if (cat.includes('primaire')) return COLORS.FOREST_GREEN
    if (cat.includes('secondaire')) return COLORS.LAKE_BLUE
    return COLORS.ORANGE
  }

  // Filtrer les points valides
  const validPoints = data.filter(item =>
    item.Latitude &&
    item.Longitude &&
    !isNaN(parseFloat(item.Latitude)) &&
    !isNaN(parseFloat(item.Longitude))
  )

  if (validPoints.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg">
        <p className="text-gray-500">Aucun point GPS à afficher</p>
      </div>
    )
  }

  return (
    <div className="relative h-full w-full rounded-lg overflow-hidden shadow-sm">
      <MapContainer
        center={[-0.5, 29.5]}
        zoom={9}
        minZoom={7}
        maxZoom={18}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater data={validPoints} />

        {validPoints.map((item, index) => {
          const lat = parseFloat(item.Latitude)
          const lng = parseFloat(item.Longitude)

          return (
            <Marker
              key={index}
              position={[lat, lng]}
              icon={getIcon(item['Catégorie'])}
            >
              <Popup>
                <div style={{ minWidth: '200px' }}>
                  <h3 className="font-bold text-sm mb-2" style={{ color: getColor(item['Catégorie']) }}>
                    {item['Wpt_Id'] || item['ID'] || 'Point GPS'}
                  </h3>
                  <div className="text-xs space-y-1">
                    <p><strong>Site:</strong> {item['Site'] || 'N/A'}</p>
                    <p><strong>Secteur:</strong> {item['Secteur'] || 'N/A'}</p>
                    <p><strong>Catégorie:</strong> {item['Catégorie'] || 'N/A'}</p>
                    <p><strong>Coordonnées:</strong> {lat.toFixed(6)}, {lng.toFixed(6)}</p>
                    {item['Date'] && <p><strong>Date:</strong> {item['Date']}</p>}
                  </div>
                  <a
                    href={`https://www.google.com/maps?q=${lat},${lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block px-2 py-1 rounded text-xs font-semibold text-white"
                    style={{ backgroundColor: COLORS.PURPLE }}
                  >
                    📍 Ouvrir dans Google Maps
                  </a>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>

      {/* Légende */}
      <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-md p-3 z-[1000]">
        <h4 className="text-xs font-semibold mb-2 text-gray-900">Légende</h4>
        <div className="space-y-1 text-xs text-gray-900">
          <div className="flex items-center gap-2">
            <div style={{ width: '12px', height: '12px', backgroundColor: COLORS.FOREST_GREEN, borderRadius: '50%' }}></div>
            <span className="text-gray-900">Borne Primaire</span>
          </div>
          <div className="flex items-center gap-2">
            <div style={{ width: '12px', height: '12px', backgroundColor: COLORS.LAKE_BLUE, borderRadius: '50%' }}></div>
            <span className="text-gray-900">Borne Secondaire</span>
          </div>
          <div className="flex items-center gap-2">
            <div style={{ width: '12px', height: '12px', backgroundColor: COLORS.ORANGE, borderRadius: '50%' }}></div>
            <span className="text-gray-900">Autre</span>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t text-xs text-gray-900 font-medium">
          {validPoints.length} points
        </div>
      </div>
    </div>
  )
}
