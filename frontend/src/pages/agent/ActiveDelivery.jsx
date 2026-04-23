import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapPin, Navigation, Phone, CheckCircle, AlertTriangle, X, Camera, Clock, CreditCard, ShoppingBag, Store, User, XCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { useAgentDelivery, useUpdateDeliveryStatus } from '../../hooks/useAgent'
import { format } from 'date-fns'

// Helper to open GMaps externally based on drop coords
function startNavigation(lat, lng) {
    if (lat && lng) {
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream
        const url = isIOS
            ? `maps://?q=${lat},${lng}`
            : `https://maps.google.com/?q=${lat},${lng}`
        window.open(url, '_blank')
    } else {
        toast.error("Coordinates unavailable")
    }
}

export default function ActiveDelivery() {
    const { assignmentId } = useParams()
    const navigate = useNavigate()

    const { data: assignment, isLoading, isError } = useAgentDelivery(assignmentId)
    const updateStatus = useUpdateDeliveryStatus()

    const [otpOpen, setOtpOpen] = useState(false)
    const [otpValue, setOtpValue] = useState('')

    if (isLoading) {
        return <div className="min-h-screen bg-bg-base flex items-center justify-center p-6"><div className="w-10 h-10 border-4 border-primary rounded-full animate-spin border-t-transparent" /></div>
    }

    if (isError || !assignment) {
        return (
            <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 text-center">
                <AlertTriangle className="w-16 h-16 text-danger mb-4" />
                <h2 className="text-xl font-bold mb-2">Delivery Not Found</h2>
                <button onClick={() => navigate('/agent')} className="btn-primary mt-4">Go Back</button>
            </div>
        )
    }

    if (assignment.status === 'failed' || assignment?.order?.status === 'CANCELLED') {
        return (
            <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 text-center">
                <XCircle className="w-16 h-16 text-danger mb-4" />
                <h2 className="text-xl font-bold mb-2">Order Cancelled</h2>
                <p className="text-text-secondary mb-6">The customer has cancelled this order. You are no longer assigned.</p>
                <button onClick={() => navigate('/agent')} className="btn-primary">Return to Dashboard</button>
            </div>
        )
    }

    const order = assignment.order || {}
    const shopName = assignment.shop_name || order?.shop_name || 'Campus Shop'
    const studentName = assignment.student_name || order?.user || 'Customer'
    const studentPhone = assignment.student_phone || order?.contact_number || '+91 0000000000'
    const deliveryAddress = assignment.delivery_address || order?.delivery_address || 'No Address Provided'

    // OTP Verification Submission
    const handleVerifyOTP = async (e) => {
        e.preventDefault()
        if (otpValue.length !== 6) {
            toast.error("OTP must be 6 digits")
            return
        }

        updateStatus.mutate({
            assignmentId,
            payload: { status: 'DELIVERED', otp: otpValue }
        }, {
            onSuccess: () => {
                toast.success("Delivery Successful!")
                setOtpOpen(false)
                navigate('/agent/history')
            },
            onError: (err) => {
                toast.error(err?.response?.data?.detail || err?.response?.data?.error || "Invalid OTP")
            }
        })
    }

    // Pre-Delivery Handlers
    const handleUpdateStatus = (newStatus) => {
        updateStatus.mutate({
            assignmentId,
            payload: { status: newStatus }
        }, {
            onSuccess: () => toast.success(`Status updated to ${newStatus}`)
        })
    }

    const orderDate = order.created_at ? format(new Date(order.created_at), 'dd MMM yyyy, hh:mm a') : '--'
    const statusFormatted = (assignment.status || order.status || 'UNKNOWN').replace(/_/g, ' ')

    return (
        <div className="min-h-screen bg-bg-base pt-24 pb-48 px-4 md:px-6 relative">
            <div className="max-w-[800px] mx-auto space-y-6">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-3xl font-display font-bold">Active Delivery</h1>
                    <span className="px-3 py-1 bg-primary/20 text-primary-light font-bold text-xs uppercase tracking-wider rounded-lg border border-primary/30">
                        {statusFormatted}
                    </span>
                </div>

                {/* 1. ORDER DETAILS CARD */}
                <div className="glass-card overflow-hidden border border-border">
                    <div className="p-4 border-b border-border bg-bg-surface flex items-center gap-3">
                        <ShoppingBag className="w-5 h-5 text-primary" />
                        <h3 className="font-bold text-lg">Order Details</h3>
                    </div>
                    <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-y-6 gap-x-4 text-sm">
                        <div>
                            <p className="text-text-muted text-xs uppercase font-bold mb-1">Order ID</p>
                            <p className="font-mono font-semibold">#{order.order_number || order.id || assignment.id}</p>
                        </div>
                        <div className="col-span-1 sm:col-span-2">
                            <p className="text-text-muted text-xs uppercase font-bold mb-1">Date & Time</p>
                            <p className="font-semibold text-text-primary">{orderDate}</p>
                        </div>
                        <div>
                            <p className="text-text-muted text-xs uppercase font-bold mb-1 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> ETA</p>
                            <p className="font-semibold text-warning">{order.delivery_time || '25-35 mins'}</p>
                        </div>
                        <div>
                            <p className="text-text-muted text-xs uppercase font-bold mb-1 flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" /> Payment</p>
                            <p className="font-semibold text-text-primary">
                                {order.payment_method || 'COD'}
                                <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded font-bold ${order.payment_status === 'PAID' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                                    {order.payment_status || 'PENDING'}
                                </span>
                            </p>
                        </div>
                        <div>
                            <p className="text-text-muted text-xs uppercase font-bold mb-1">Total Amount</p>
                            <p className="font-semibold text-primary font-mono text-base">₹{parseFloat(order.total_price || 0).toFixed(2)}</p>
                        </div>
                    </div>
                </div>

                {/* 2. CUSTOMER DETAILS CARD */}
                <div className="glass-card overflow-hidden border border-border">
                    <div className="p-4 border-b border-border bg-bg-surface flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <User className="w-5 h-5 text-info" />
                            <h3 className="font-bold text-lg">Student Details</h3>
                        </div>
                        <button
                            onClick={() => window.location.href = `tel:${studentPhone}`}
                            className="p-2.5 bg-success/20 hover:bg-success/30 border border-success/30 rounded-full text-success transition-colors flex items-center justify-center"
                        >
                            <Phone className="w-4 h-4 fill-success/50" />
                        </button>
                    </div>
                    <div className="p-4 space-y-3">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="font-bold text-base text-text-primary">{studentName}</p>
                                <p className="text-sm text-text-secondary mt-0.5">{studentPhone}</p>
                            </div>
                        </div>
                        <div className="bg-bg-elevated p-3 rounded-lg border border-border mt-2">
                            <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2 mb-2">
                                <MapPin className="w-3.5 h-3.5 text-warning" /> Delivery Details
                            </h4>
                            <p className="font-semibold text-sm leading-relaxed text-text-primary whitespace-pre-wrap">
                                {deliveryAddress}
                            </p>
                        </div>
                        {order.delivery_instructions && (
                            <div className="bg-info/10 text-info font-medium p-3 rounded-lg text-sm border border-info/20 mt-2">
                                <span className="font-bold text-xs uppercase block mb-1">Special Instructions:</span>
                                {order.delivery_instructions}
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. PICKUP DETAILS CARD */}
                <div className="glass-card overflow-hidden border border-border">
                    <div className="p-4 border-b border-border bg-bg-surface flex items-center gap-3">
                        <Store className="w-5 h-5 text-indigo-500" />
                        <h3 className="font-bold text-lg">Pickup Details</h3>
                    </div>
                    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Food Court</p>
                            <p className="font-semibold text-sm text-text-primary mb-3">{order.food_court_name || 'Main Campus'}</p>

                            <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Shop Name</p>
                            <p className="font-semibold text-sm text-white">{shopName}</p>
                        </div>
                        <button
                            onClick={() => startNavigation(order?.shop?.location?.latitude, order?.shop?.location?.longitude)}
                            className="btn-ghost border border-border flex items-center justify-center gap-2 sm:w-auto w-full"
                        >
                            <MapPin className="w-4 h-4" /> Nav to Shop
                        </button>
                    </div>
                </div>

                {/* 4. ORDERED ITEMS CARD */}
                <div className="glass-card overflow-hidden border border-border">
                    <div className="p-4 border-b border-border bg-black/20">
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Ordered Items</h4>
                    </div>
                    <div className="p-0">
                        <ul className="divide-y divide-border">
                            {order?.items?.map((item, i) => (
                                <li key={i} className="p-4 flex flex-col hover:bg-bg-surface/30 transition-colors">
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex-1">
                                            <span className="font-bold text-text-primary flex items-start gap-2">
                                                <span className="bg-bg-elevated px-1.5 py-0.5 rounded text-xs border border-border mt-0.5 shrink-0 whitespace-nowrap">{item.quantity} x</span>
                                                <span className="leading-snug">{item.menu_item_details?.name || item.menu_item_name || 'Item'}</span>
                                            </span>
                                            {item.special_instructions && (
                                                <p className="text-xs text-text-muted mt-1.5 ml-9 italic border-l-2 border-border pl-2">Note: {item.special_instructions}</p>
                                            )}
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="font-mono font-bold text-primary text-base">₹{parseFloat(item.subtotal || item.price_at_order * item.quantity || 0).toFixed(2)}</p>
                                            <p className="text-[10px] text-text-muted mt-0.5 font-mono">₹{parseFloat(item.price_at_order || 0).toFixed(2)}/each</p>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

            </div>

            {/* FIXED BOTTOM ACTIONS AREA */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-bg-base/90 backdrop-blur-xl border-t border-border z-50">
                <div className="max-w-[800px] mx-auto space-y-3">
                    <div className="flex gap-3 hidden sm:flex mb-3">
                        <button
                            onClick={() => startNavigation(order?.shop?.location?.latitude, order?.shop?.location?.longitude)}
                            className="btn-ghost flex-1 border border-border flex items-center justify-center gap-2 text-sm py-2"
                        >
                            <Store className="w-4 h-4" /> Go to Shop
                        </button>
                        <button
                            onClick={() => startNavigation(order?.delivery_coords?.latitude, order?.delivery_coords?.longitude)}
                            className="btn-ghost flex-1 border border-primary text-primary flex items-center justify-center gap-2 bg-primary/5 hover:bg-primary/20 text-sm py-2"
                        >
                            <Navigation className="w-4 h-4" /> Go to Drop
                        </button>
                    </div>

                    {/* Status Flow Buttons - uses BOTH assignment status and order status */}

                    {/* Agent accepted but vendor still cooking → show waiting */}
                    {(assignment.status === 'accepted' || assignment.status === 'ACCEPTED') &&
                     (order?.status === 'PLACED' || order?.status === 'ACCEPTED' || order?.status === 'PREPARING') && (
                        <div className="bg-info/10 border border-info/20 text-info font-medium p-4 rounded-xl text-center text-sm">
                            <Clock className="w-5 h-5 mx-auto mb-2 opacity-80" />
                            Waiting for the vendor to prepare the order...
                        </div>
                    )}

                    {/* Agent accepted AND order is READY → allow pickup */}
                    {(assignment.status === 'accepted' || assignment.status === 'ACCEPTED') &&
                     (order?.status === 'READY' || order?.status === 'READY_FOR_PICKUP') && (
                        <button onClick={() => handleUpdateStatus('picked_up')} className="btn-primary w-full py-4 text-lg bg-teal-500 border-teal-500 text-white font-bold tracking-wide shadow-glow-sm">
                            ✅ Order is Ready — Confirm Pickup
                        </button>
                    )}

                    {/* Assignment explicitly marked ready_for_pickup */}
                    {(assignment.status === 'READY_FOR_PICKUP' || assignment.status === 'ready_for_pickup' || assignment.status === 'READY' || assignment.status === 'ready') && (
                        <button onClick={() => handleUpdateStatus('picked_up')} className="btn-primary w-full py-4 text-lg bg-teal-500 border-teal-500 text-white font-bold tracking-wide shadow-glow-sm">
                            Confirm Pickup
                        </button>
                    )}

                    {(assignment.status === 'PICKED_UP' || assignment.status === 'picked_up') && (
                        <button onClick={() => handleUpdateStatus('out_for_delivery')} className="btn-primary w-full py-4 text-lg bg-info border-info-light font-bold tracking-wide shadow-glow-sm text-white">
                            Start Delivery Route
                        </button>
                    )}

                    {(assignment.status === 'OUT_FOR_DELIVERY' || assignment.status === 'out_for_delivery') && (
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={() => startNavigation(order?.delivery_coords?.latitude, order?.delivery_coords?.longitude)}
                                className="sm:hidden btn-ghost flex-1 border border-primary text-primary flex items-center justify-center gap-2 bg-primary/5 hover:bg-primary/20 text-sm py-3"
                            >
                                <Navigation className="w-4 h-4" /> Navigate to Drop
                            </button>
                            <button onClick={() => setOtpOpen(true)} className="btn-primary w-full shadow-glow py-4 text-lg bg-success border-success-light text-white font-bold flex items-center justify-center gap-2">
                                <CheckCircle className="w-6 h-6" /> Deliver Order
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* OTP Modal Overlay */}
            <AnimatePresence>
                {otpOpen && (
                    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 100 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 100 }}
                            className="glass-card w-full max-w-sm p-6 sm:p-8 border border-border shadow-glass relative"
                        >
                            <button onClick={() => setOtpOpen(false)} className="absolute top-4 right-4 text-text-muted hover:text-white">
                                <X className="w-5 h-5" />
                            </button>

                            <div className="text-center mb-6 pt-4">
                                <div className="w-16 h-16 rounded-full bg-success/20 text-success mx-auto flex items-center justify-center mb-4">
                                    <CheckCircle className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-display font-bold">Complete Delivery</h3>
                                <p className="text-sm text-text-secondary mt-1">Ask the customer for their 6-digit confirmation pin.</p>
                            </div>

                            <form onSubmit={handleVerifyOTP} className="space-y-6">
                                <div className="relative">
                                    <input
                                        type="number"
                                        autoFocus
                                        required
                                        value={otpValue}
                                        onChange={(e) => setOtpValue(e.target.value)}
                                        placeholder="• • • • • •"
                                        className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-4 text-center text-3xl font-mono tracking-[1em] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-primary"
                                        maxLength="6"
                                    />
                                </div>

                                <div className="flex gap-2 text-xs text-text-muted justify-center cursor-pointer hover:text-primary transition-colors">
                                    <Camera className="w-4 h-4" /> Provide Photo Proof Instead
                                </div>

                                <button
                                    type="submit"
                                    disabled={updateStatus.isPending || otpValue.length < 6}
                                    className="btn-primary w-full font-bold uppercase tracking-wider py-4 shadow-glow"
                                >
                                    {updateStatus.isPending ? 'Verifying...' : 'Verify Pin'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}
