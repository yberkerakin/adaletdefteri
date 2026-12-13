'use client'

import 'leaflet/dist/leaflet.css'

import L from 'leaflet'
import React, { useMemo } from 'react'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'

import type { HaritaNoktasi } from './AtlasHaritasi'

const igne = L.divIcon({
  className: '',
  html: '<svg width="28" height="36" viewBox="0 0 28 36" xmlns="http://www.w3.org/2000/svg"><path d="M14 35S2 22 2 13a12 12 0 0124 0c0 9-12 22-12 22z" fill="#782E32"/><circle cx="14" cy="13" r="4.5" fill="#F8F5ED"/></svg>',
  iconSize: [28, 36],
  iconAnchor: [14, 35],
  popupAnchor: [0, -32],
})

export default function HaritaIc({ noktalar }: { noktalar: HaritaNoktasi[] }) {
  const sinirlar = useMemo(() => L.latLngBounds(noktalar.map((n) => [n.enlem, n.boylam] as [number, number])), [noktalar])
  return (
    <MapContainer
      bounds={sinirlar}
      boundsOptions={{ padding: [60, 60], maxZoom: 12 }}
      scrollWheelZoom={false}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıda bulunanlar'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {noktalar.map((n) => (
        <Marker key={n.slug} position={[n.enlem, n.boylam]} icon={igne}>
          <Popup>
            <a href={`/atlas/${n.slug}`} style={{ fontWeight: 600, color: '#782E32' }}>
              {n.ad} →
            </a>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
