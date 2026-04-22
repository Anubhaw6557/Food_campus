import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Navigation, Compass, AlertTriangle, ArrowLeft } from 'lucide-react'
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import { toast } from 'sonner'
import { useAgentDelivery, useUpdateLiveLocation, useUpdateDeliveryStatus } from '../../hooks/useAgent'

// Map Icons identical to student tracking
const agentIcon = L.divIcon({
    html: `<div class="relative flex items-center justify-center w-8 h-8">
           <div class="absolute inset-0 bg-primary/30 rounded-full animate-ping"></div>
           <div class="w-4 h-4 bg-primary rounded-full shadow-[0_0_10px_#6366F1] border-2 border-white"></div>
         </div>`,
    className: '', iconSize: [32, 32], iconAnchor: [16, 16],
})
const destinationIcon = L.divIcon({
    html: `<div class="w-6 h-6 bg-danger rounded-full border-2 border-white shadow-lg flex items-center justify-center">
           <div class="w-2 h-2 bg-white rounded-full"></div>
         </div>`,
    className: '', iconSize: [24, 24], iconAnchor: [12, 12],
})

// Navigation URI helper
function openMapsNavigation(lat, lng) {
    if (lat && lng) {
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream
        const url = isIOS ? `maps://?q=${lat},${lng}` : `https://maps.google.com/?q=${lat},${lng}`
        window.open(url, '_blank')
    } else {
        toast.error("Coordinates unavailable")
    }
}

export default function AgentLiveTracking() {
    const { assignmentId } = useParams()
    const navigate = useNavigate()

    const { data: assignment, isLoading } = useAgentDelivery(assignmentId)
    const updateLocation = useUpdateLiveLocation()
    const updateStatus = useUpdateDeliveryStatus()

    const mapRef = useRef(null)

    const [currentLoc, setCurrentLoc] = useState(null)
    const [accuracy, setAccuracy] = useState(null)
    const [eta, setEta] = useState(null)

    useEffect(() => {
        // Live Location Broadcaster
        if (!navigator.geolocation) {
            toast.error("GPS not supported. Cannot start live tracking.")
            return
        }

        const watchId = navigator.geolocation.watchPosition(
            (pos) => {
                const loc = { latitude: pos.coords.latitude, longitude: pos.coords.longitude }
                setCurrentLoc(loc)
                setAccuracy(Math.round(pos.coords.accuracy))

                // Simulated ETA calculation simply
                setEta('12-15 mins')

                // Broadcast to backend
                updateLocation.mutate({ assignmentId, ...loc })
            },
            (err) => console.error("GPS Error", err),
            { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
        )

        return () => navigator.geolocation.clearWatch(watchId)
    }, [assignmentId, updateLocation])

    const handleRecenter = () => {
        if (mapRef.current && currentLoc) {
            mapRef.current.setView([currentLoc.latitude, currentLoc.longitude], 16, { animate: true })
        }
    }

    // Pre-calculated target coords and dynamic routing
    let targetCoords = null
    let targetName = 'Unknown Destination'
    let isPickUp = false

    if (assignment) {
        const status = assignment.status || assignment.order?.status
        if (['ACCEPTED', 'PREPARING', 'READY'].includes(status)) {
            // Need to pick up first!
            isPickUp = true
            if (assignment.order?.shop?.latitude && assignment.order?.shop?.longitude) {
                targetCoords = [Number(assignment.order.shop.latitude), Number(assignment.order.shop.longitude)]
            } else {
                targetCoords = [23.8143, 86.4412] // IIT fallback
            }
            targetName = `${assignment.order?.shop?.name} (Pick-up)`
        } else if (assignment.order?.delivery_coords) {
            // Out for delivery
            targetCoords = [Number(assignment.order.delivery_coords.latitude), Number(assignment.order.delivery_coords.longitude)]
            targetName = `${assignment.order?.delivery_address} (Drop-off)`
        }
    }

    if (isLoading) return <div className="min-h-screen bg-bg-base flex items-center justify-center p-6"><div className="w-10 h-10 border-4 border-primary rounded-full animate-spin border-t-transparent" /></div>

    if (!assignment) {
        return (
            <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 text-center">
                <AlertTriangle className="w-16 h-16 text-danger mb-4" />
                <h2 className="text-xl font-bold mb-2">Tracking Session Expired</h2>
                <button onClick={() => navigate('/agent')} className="btn-primary mt-4">Dashboard</button>
            </div>
        )
    }

    return (
        <div className="h-screen w-full relative bg-bg-base">

            <button
                onClick={() => navigate(`/agent/delivery/${assignmentId}`)}
                className="absolute top-6 left-6 z-[400] bg-black/50 backdrop-blur-md p-3 rounded-full border border-white/10 shadow-glass text-white hover:bg-black/80 transition-colors"
            >
                <ArrowLeft className="w-6 h-6" />
            </button>

            {/* Map Layer */}
            <div className="absolute inset-0 z-0">
                <MapContainer
                    center={currentLoc ? [currentLoc.latitude, currentLoc.longitude] : [23.8143, 86.4412]}
                    zoom={15}
                    className="w-full h-full"
                    zoomControl={false}
                    ref={mapRef}
                >
                    <TileLayer
                        url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
                        attribution="&copy; Google Maps"
                    />
                    {currentLoc && <Marker position={[currentLoc.latitude, currentLoc.longitude]} icon={agentIcon} />}
                    {targetCoords && <Marker position={targetCoords} icon={destinationIcon} />}

                    {currentLoc && targetCoords && (
                        <Polyline
                            positions={[[currentLoc.latitude, currentLoc.longitude], targetCoords]}
                            color="#6366F1" weight={4} dashArray="12, 12" className="animate-dash"
                        />
                    )}
                </MapContainer>
            </div>

            {/* HUD */}
            <div className="absolute top-6 right-6 z-[400] pointer-events-none flex flex-col items-end gap-3">
                <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-success text-xs font-bold shadow-glass flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-success animate-pulse" /> Live Broadcasting
                </div>
                <div className="text-right bg-bg-surface/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-border text-xs font-mono text-text-muted">
                    GPS Accuracy: {accuracy ? `${accuracy}m` : 'Scanning...'}
                </div>
            </div>

            <button
                onClick={handleRecenter}
                className="absolute bottom-40 right-6 z-[400] bg-primary text-white p-4 rounded-full shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
            >
                <Compass className="w-6 h-6" />
            </button>

            {/* Bottom Control Sheet */}
            <div className="absolute bottom-0 left-0 right-0 z-[400] bg-bg-card/90 backdrop-blur-xl border-t border-border p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] rounded-t-3xl">
                <div className="max-w-[600px] mx-auto">
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <h3 className="font-display font-bold text-2xl mb-1">{eta || 'Calculating ETA'}</h3>
                            <p className="text-text-secondary">
                                to <span className="font-bold text-white">{targetName}</span>
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-text-muted uppercase tracking-wider font-bold mb-1">Target</p>
                            <p className="font-mono text-sm max-w-[150px] truncate text-primary-light">
                                {targetCoords ? `${targetCoords[0].toFixed(4)}, ${targetCoords[1].toFixed(4)}` : 'Unknown'}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => openMapsNavigation(targetCoords?.[0], targetCoords?.[1])}
                            className="btn-primary flex-1 shadow-glow flex justify-center items-center py-4 text-base"
                        >
                            <Navigation className="w-5 h-5 mr-2" /> Start Navigation
                        </button>

                        {assignment.status === 'OUT_FOR_DELIVERY' ? (
                            <button
                                onClick={() => navigate(`/agent/delivery/${assignmentId}`)}
                                className="btn-ghost flex-none px-6 border-success text-success bg-success/10"
                            >
                                Complete
                            </button>
                        ) : (
                            <button
                                onClick={() => {
                                    updateStatus.mutate({ assignmentId, payload: { status: 'OUT_FOR_DELIVERY' } })
                                }}
                                className="btn-ghost flex-none px-6 border-info text-info bg-info/10 font-bold"
                            >
                                Set 'Out'
                            </button>
                        )}
                    </div>
                </div>
            </div>

        </div>
    )
}
