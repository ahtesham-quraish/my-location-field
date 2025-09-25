'use client'

import { useField } from '@payloadcms/ui'
// import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import React, { useEffect, useRef } from 'react'
// Import marker icons
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import 'leaflet-control-geocoder/dist/Control.Geocoder.css'

const DEFAULT = { type: 'Point', coordinates: [0, 0] }

type Props = {
  label?: string
  path: string
}

type GeoJSONPoint = {
  coordinates: [number, number]
  type: 'Point'
}

const LocationField: React.FC<Props> = ({ label, path }) => {
  const { setValue, value = DEFAULT } = useField<GeoJSONPoint>({ path })
  const [hasMounted, setHasMounted] = React.useState(false)

  const mapEl = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)

  const normalizedValue =
    value && Array.isArray(value)
      ? { type: 'Point', coordinates: value }
      : value || { type: 'Point', coordinates: [0, 0] }

  const [lng, lat] = normalizedValue?.coordinates || [0, 0]
  useEffect(() => {
    let map: L.Map

    const loadMap = async () => {
      const L = await import('leaflet')
      await import('leaflet-control-geocoder') // just run for side effects

      delete (L.Icon.Default.prototype as unknown as { _getIconUrl: unknown })._getIconUrl

      L.Icon.Default.mergeOptions({
        iconRetinaUrl: markerIcon2x,
        iconUrl: markerIcon,
        shadowUrl: markerShadow,
      })

      const [lng, lat] = normalizedValue.coordinates

      map = L.map(mapEl.current!).setView([lat, lng], lat === 0 && lng === 0 ? 2 : 12)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map)

      // Geocoder setup

      const Geocoder = L.Control.Geocoder

      const geocoderControl = L.Control.geocoder({
        defaultMarkGeocode: false,
        geocoder: Geocoder.nominatim(),
      }) as L.Control & L.Evented

      geocoderControl
        .on('markgeocode', (event) => {
          const e = event as unknown as {
            geocode: {
              bbox: L.LatLngBounds
              center: L.LatLng
              name: string
            }
          }

          const { center } = e.geocode
          const { lat, lng } = center

          if (markerRef.current) {
            markerRef.current.setLatLng(center)
          } else {
            markerRef.current = L.marker(center, { draggable: true }).addTo(map)
          }

          map.setView(center, 14)
          setValue({ type: 'Point', coordinates: [lng, lat] })
        })
        .addTo(map)

      markerRef.current = L.marker([lat, lng], { draggable: true }).addTo(map)

      map.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng
        markerRef.current?.setLatLng([lat, lng])
        setValue({ type: 'Point', coordinates: [lng, lat] })
      })

      markerRef.current.on('dragend', () => {
        const { lat, lng } = markerRef.current!.getLatLng()
        setValue({ type: 'Point', coordinates: [lng, lat] })
      })

      mapRef.current = map
    }

    void loadMap()

    return () => {
      map?.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapEl, setValue])

  useEffect(() => {
    if (!markerRef.current || !mapRef.current || !value?.coordinates) {
      return
    }
    const [lng, lat] = value.coordinates
    markerRef.current.setLatLng([lat, lng])
    mapRef.current.setView([lat, lng], mapRef.current.getZoom())
  }, [value])

  useEffect(() => {
    setHasMounted(true)
  }, [])

  if (!hasMounted) {
    return <div>Loading map...</div>
  }
  return (
    <div style={{ marginTop: 8 }}>
      {label && <label style={{ display: 'block', marginBottom: 6 }}>{label}</label>}
      <div
        ref={mapEl}
        style={{ borderRadius: 6, height: 360, overflow: 'hidden', width: '100%' }}
      />
      <div style={{ color: 'var(--theme-elevation-500, #666)', fontSize: 13, marginTop: 8 }}>
        {normalizedValue?.coordinates
          ? `lat: ${lat.toFixed(6)}, lng: ${lng.toFixed(6)}`
          : 'No location set'}
      </div>
    </div>
  )
}

export default LocationField
