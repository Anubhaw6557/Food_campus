import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Navigation, ShieldCheck, BatteryWarning, Clock } from 'lucide-react'
import { useAgentStatus, useUpdateAgentStatus } from '../../hooks/useAgent'
import { toast } from 'sonner'
import { Switch } from '@headlessui/react'

export default function AgentAvailability() {
    const { data: statusData, isLoading } = useAgentStatus()
    const updateStatus = useUpdateAgentStatus()

    const [hasGps, setHasGps] = useState(false)
    const [accuracy, setAccuracy] = useState(null)

    // Local settings mocks
    const [autoAccept, setAutoAccept] = useState(true)
    const [radius, setRadius] = useState(3) // km

    const isAvailable = statusData?.status === 'available'

    useEffect(() => {
        // Check initial GPS permission
        if ('permissions' in navigator) {
            navigator.permissions.query({ name: 'geolocation' }).then((result) => {
                if (result.state === 'granted') setHasGps(true)
            })
        }
    }, [])

    const requestGps = () => {
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported by your browser")
            return
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setHasGps(true)
                setAccuracy(Math.round(pos.coords.accuracy))
                toast.success("GPS Location secured")
            },
            (err) => {
                toast.error("GPS access denied. Required for delivery.")
            },
            { enableHighAccuracy: true }
        )
    }

    const handleToggle = () => {
        if (!hasGps) {
            toast.error("Please enable GPS first")
            requestGps()
            return
        }
        const newStatus = isAvailable ? 'offline' : 'available'
        updateStatus.mutate({ status: newStatus })
    }

    if (isLoading) {
        return <div className="min-h-screen bg-bg-base flex items-center justify-center p-6"><div className="w-10 h-10 border-4 border-primary rounded-full animate-spin border-t-transparent" /></div>
    }

    return (
        <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
            <div className="max-w-[600px] mx-auto space-y-8">

                <div>
                    <h1 className="text-3xl font-display font-bold mb-2">Availability Settings</h1>
                    <p className="text-text-secondary">Manage your working hours and delivery preferences.</p>
                </div>

                {/* Big Online Toggle */}
                <div className="glass-card p-8 border border-border flex flex-col items-center justify-center relative overflow-hidden text-center">
                    {/* Pulsing ring behind button if active */}
                    {isAvailable && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-success/20 rounded-full blur-[40px] mix-blend-screen pointer-events-none" />
                    )}

                    <h2 className="text-xl font-display font-bold mb-6">
                        You are currently <span className={`${isAvailable ? 'text-success' : 'text-text-muted'}`}>
                            {isAvailable ? 'Online' : 'Offline'}
                        </span>
                    </h2>

                    <button
                        onClick={handleToggle}
                        disabled={updateStatus.isPending}
                        className={`relative mx-auto rounded-full transition-all w-32 h-14 flex items-center p-1.5 focus:outline-none ${isAvailable ? 'bg-success border-success/50' : 'bg-bg-elevated border-text-muted/30'
                            } border-2`}
                    >
                        <motion.div
                            layout
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            className={`w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center ${isAvailable ? 'ml-auto' : 'ml-0'
                                }`}
                        >
                            <Navigation className={`w-5 h-5 ${isAvailable ? 'text-success' : 'text-text-muted'} ${isAvailable ? '' : '-rotate-45'}`} />
                        </motion.div>
                    </button>
                    <p className="mt-4 text-sm text-text-secondary">
                        {isAvailable ? 'Ready to catch new deliveries.' : 'Stop receiving new delivery requests.'}
                    </p>
                </div>

                {/* GPS Permission Logic */}
                {!hasGps ? (
                    <div className="bg-warning/10 border border-warning/30 rounded-xl p-5 flex items-start gap-4">
                        <MapPin className="w-6 h-6 shrink-0 text-warning" />
                        <div>
                            <h4 className="font-bold text-lg text-warning-light mb-1">GPS Required</h4>
                            <p className="text-sm opacity-90 text-text-secondary mb-3">Food Campus Agent needs continuous background location to map routes.</p>
                            <button onClick={requestGps} className="bg-warning text-bg-base font-bold text-sm px-4 py-2 rounded-lg mt-2">
                                Enable Location
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="bg-bg-surface/50 border border-border rounded-xl p-5 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2"><MapPin className="w-5 h-5 text-success" /> GPS Active</span>
                        <span className="text-text-secondary">Accuracy: <span className="font-mono text-text-primary">{accuracy ? `${accuracy}m` : 'High'}</span></span>
                    </div>
                )}

                {/* Options */}
                <div className="space-y-4">

                    <div className="glass-card p-5 border border-border flex items-center justify-between">
                        <div>
                            <h4 className="font-bold mb-1">Auto-accept New Orders</h4>
                            <p className="text-sm text-text-secondary">Instantly locks in orders assigned to your queue.</p>
                        </div>
                        <Switch
                            checked={autoAccept}
                            onChange={setAutoAccept}
                            className={`group inline-flex h-8 w-14 items-center rounded-full transition ${autoAccept ? 'bg-primary' : 'bg-bg-elevated'
                                }`}
                        >
                            <span className={`size-6 rounded-full bg-white transition ${autoAccept ? 'translate-x-7' : 'translate-x-1'}`} />
                        </Switch>
                    </div>

                    <div className="glass-card p-5 border border-border">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-bold">Maximum Delivery Radius</h4>
                            <span className="text-primary font-mono font-bold">{radius} km</span>
                        </div>
                        <input
                            type="range"
                            min="1" max="10" step="0.5"
                            value={radius}
                            onChange={(e) => setRadius(parseFloat(e.target.value))}
                            className="w-full accent-primary bg-bg-elevated rounded-full appearance-none h-2"
                        />
                        <div className="flex justify-between text-xs text-text-muted mt-2 font-mono">
                            <span>1 km</span>
                            <span>10 km</span>
                        </div>
                    </div>

                    <div className="bg-info/10 border border-info/30 rounded-xl p-4 flex items-start gap-3 text-info-light">
                        <BatteryWarning className="w-5 h-5 shrink-0 mt-0.5" />
                        <p className="text-xs leading-relaxed opacity-90">
                            Keeping GPS on continuously may affect battery life. Ensure battery optimization is disabled for this PWA so location tracking doesn't sleep.
                        </p>
                    </div>

                </div>

            </div>
        </div>
    )
}
