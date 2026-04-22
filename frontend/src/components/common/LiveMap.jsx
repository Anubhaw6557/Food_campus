import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Navigation } from 'lucide-react'

// --- Custom Icons ---
const agentIcon = L.divIcon({
    html: `<div class="relative flex items-center justify-center w-8 h-8">
           <div class="absolute inset-0 bg-primary/30 rounded-full animate-ping"></div>
           <div class="w-4 h-4 bg-primary rounded-full shadow-[0_0_10px_#6366F1] border-2 border-white"></div>
         </div>`,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
})

const destinationIcon = L.divIcon({
    html: `<div class="w-6 h-6 bg-danger rounded-full border-2 border-white shadow-lg flex items-center justify-center">
           <div class="w-2 h-2 bg-white rounded-full"></div>
         </div>`,
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
})

const shopIcon = L.divIcon({
    html: `<div class="w-6 h-6 bg-text-secondary rounded-lg border-2 border-bg-base shadow-lg flex items-center justify-center">
           <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
         </div>`,
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
})

// --- Component to handle dynamic map bounds/autofit ---
function MapAutoFitter({ agentPos, dropPos, shopPos }) {
    const map = useMap()

    useEffect(() => {
        const points = []
        if (agentPos && agentPos[0] && agentPos[1]) points.push(agentPos)
        if (dropPos && dropPos[0] && dropPos[1]) points.push(dropPos)
        if (shopPos && shopPos[0] && shopPos[1]) points.push(shopPos)

        if (points.length > 0) {
            const bounds = L.latLngBounds(points)
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16, animate: true, duration: 1 })
        }
    }, [map, agentPos, dropPos, shopPos])

    return null
}

export default function LiveMap({ agentLocation, dropLocation, shopLocation }) {
    const mapRef = useRef(null)

    // Default to a central campus fallback if all coordinates fail (IIT ISM Dhanbad)
    const defaultCenter = [23.8143, 86.4412]

    // Safely grab coordinates array if they exist validly
    const aPos = agentLocation?.latitude && agentLocation?.longitude ? [agentLocation.latitude, agentLocation.longitude] : null
    const dPos = dropLocation?.latitude && dropLocation?.longitude ? [dropLocation.latitude, dropLocation.longitude] : null
    const sPos = shopLocation?.latitude && shopLocation?.longitude ? [shopLocation.latitude, shopLocation.longitude] : null

    const center = aPos || dPos || sPos || defaultCenter

    const handleRecenter = () => {
        if (mapRef.current) {
            const map = mapRef.current
            const points = [aPos, dPos, sPos].filter(Boolean)
            if (points.length > 0) {
                map.fitBounds(L.latLngBounds(points), { padding: [50, 50], maxZoom: 16 })
            } else {
                map.setView(center, 15)
            }
        }
    }

    // Draw dashed line between agent and drop destination (if both exist)
    const routeLine = []
    if (aPos) routeLine.push(aPos)
    if (aPos && !dPos && sPos) routeLine.push(sPos) // if going to shop 
    if (dPos) routeLine.push(dPos)

    return (
        <div className="relative w-full h-full bg-bg-surface rounded-xl overflow-hidden border border-border group z-0">
            <MapContainer
                center={center}
                zoom={14}
                className="w-full h-full z-0"
                zoomControl={false}
                ref={mapRef}
            >
                <TileLayer
                    url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
                    attribution="&copy; Google Maps"
                />

                {sPos && <Marker position={sPos} icon={shopIcon} />}
                {dPos && <Marker position={dPos} icon={destinationIcon} />}
                {aPos && <Marker position={aPos} icon={agentIcon} />}

                {routeLine.length > 1 && (
                    <Polyline
                        positions={routeLine}
                        color="#6366F1"
                        weight={3}
                        opacity={0.7}
                        dashArray="10, 10"
                        className="animate-dash"
                    />
                )}

                <MapAutoFitter agentPos={aPos} dropPos={dPos} shopPos={sPos} />
            </MapContainer>

            {/* Recenter HUD Control */}
            <button
                onClick={handleRecenter}
                className="absolute bottom-4 right-4 z-[400] bg-bg-card/90 backdrop-blur-md border border-border p-3 rounded-full text-text-secondary hover:text-primary transition-colors hover:scale-105 active:scale-95 shadow-glass"
            >
                <Navigation className="w-5 h-5" />
            </button>

            <style>{`
        .animate-dash {
          stroke-dashoffset: 100;
          animation: dash 5s linear infinite
        }
        @keyframes dash {
          to { stroke-dashoffset: 0; }
        }
      `}</style>
        </div>
    )
}
