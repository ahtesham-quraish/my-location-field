import 'leaflet'

declare module 'leaflet' {
  namespace Control {
    interface GeocoderObject {
      geocode: (query: string, cb: (results: unknown[]) => void) => void
      reverse: (coords: L.LatLng, scale: number, cb: (results: unknown[]) => void) => void
    }

    interface GeocoderOptions {
      defaultMarkGeocode?: boolean
      geocoder?: GeocoderObject
    }

    function geocoder(options?: GeocoderOptions): L.Control

    const Geocoder: {
      [key: string]: unknown
      nominatim: () => GeocoderObject
    }
  }
}
