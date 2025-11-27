import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore'
import { db } from '../config/firebase'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || 'your-mapbox-token'

const MapboxMap = ({ lat, lng, sessionId }) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const marker = useRef(null)
  const [locations, setLocations] = useState([])

  useEffect(() => {
    if (!mapContainer.current || map.current) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [lng, lat],
      zoom: 15
    })

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl())

    // Add initial marker
    marker.current = new mapboxgl.Marker({ color: '#EF4444' })
      .setLngLat([lng, lat])
      .addTo(map.current)

    return () => {
      if (map.current) {
        map.current.remove()
      }
    }
  }, [])

  // Update map center and marker when location changes
  useEffect(() => {
    if (map.current && marker.current) {
      map.current.flyTo({
        center: [lng, lat],
        zoom: 15
      })
      marker.current.setLngLat([lng, lat])
    }
  }, [lat, lng])

  // Listen for location updates
  useEffect(() => {
    if (!sessionId) return

    const q = query(
      collection(db, 'sos_sessions', sessionId, 'locations'),
      orderBy('timestamp', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const locs = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        locs.push({
          lat: data.lat,
          lng: data.lng,
          timestamp: data.timestamp?.toDate() || new Date()
        })
      })
      setLocations(locs)

      // Draw path if multiple locations
      if (locs.length > 1 && map.current) {
        drawPath(locs)
      }
    })

    return unsubscribe
  }, [sessionId])

  const drawPath = (locs) => {
    if (!map.current) return

    // Remove existing path if any
    const existingSource = map.current.getSource('route')
    if (existingSource) {
      map.current.removeLayer('route')
      map.current.removeSource('route')
    }

    // Reverse to show chronological order
    const coordinates = locs.reverse().map(loc => [loc.lng, loc.lat])

    map.current.addSource('route', {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates
        }
      }
    })

    map.current.addLayer({
      id: 'route',
      type: 'line',
      source: 'route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round'
      },
      paint: {
        'line-color': '#EF4444',
        'line-width': 3
      }
    })
  }

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden">
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  )
}

export default MapboxMap

