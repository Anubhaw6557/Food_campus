import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ArrowLeft, Clock, HelpCircle, XCircle, Store, RotateCcw, MapPin, CheckCircle2, AlertTriangle, Star
} from 'lucide-react'
import LiveMap from '../../components/common/LiveMap'
import StatusTimeline from '../../components/common/StatusTimeline'
import AgentCard from '../../components/common/AgentCard'
import { useOrder } from '../../hooks/useOrders'
import { useTracking } from '../../hooks/useTracking'
import { useCancelOrder } from '../../hooks/useOrderTracking'
import { useCreateReview } from '../../hooks/useReviews'

export default function OrderTracking() {
    const { orderId } = useParams()
    const navigate = useNavigate()

    // Hooks
    const { data: order, isLoading: isOrderLoading, isError: isOrderError } = useOrder(orderId)

    // Track location data if status warrants it
    const { data: trackingHistory, isLoading: isTrackLoading } = useTracking(orderId, order?.status)

    const cancelOrder = useCancelOrder()
    const { mutate: submitReview, isPending: isReviewing } = useCreateReview()
    const [showCancelModal, setShowCancelModal] = useState(false)
    const [rating, setRating] = useState(5)
    const [reviewComment, setReviewComment] = useState('')
    const [reviewDone, setReviewDone] = useState(false)
    const [hoveredStar, setHoveredStar] = useState(0)

    const handleConfirmCancel = () => {
        cancelOrder.mutate(orderId, {
            onSuccess: () => {
                setShowCancelModal(false)
                navigate('/orders')
            }
        })
    }

    const isLoading = isOrderLoading

    if (isLoading) {
        return (
            <div className="min-h-screen bg-bg-base flex items-center justify-center">
                <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
            </div>
        )
    }

    if (isOrderError || !order) {
        return (
            <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center p-6 text-center">
                <XCircle className="w-16 h-16 text-danger mb-4" />
                <h2 className="text-xl font-display font-semibold mb-2">Order Not Found</h2>
                <button onClick={() => navigate('/orders')} className="btn-primary mt-4">Go to Orders</button>
            </div>
        )
    }

    // Check map visibility conditionally
    const isAgentAssigned = order.status === 'OUT_FOR_DELIVERY' || order.status === 'READY' || !!order.delivery_agent
    const isActive = order.status !== 'DELIVERED' && order.status !== 'CANCELLED'

    // Coordinates Mapping (Fallback dummy vars for shop/drop if missing)
    const latestTracking = trackingHistory?.length > 0 ? trackingHistory[trackingHistory.length - 1] : null
    const agentLoc = latestTracking ? { latitude: latestTracking.latitude, longitude: latestTracking.longitude } : null

    // Fallback defaults so the map renders even if backend misses this metadata initially
    const dropLoc = order.delivery_coords || { latitude: 23.8143, longitude: 86.4412 }
    const shopLoc = (order.shop?.latitude && order.shop?.longitude)
        ? { latitude: Number(order.shop.latitude), longitude: Number(order.shop.longitude) }
        : { latitude: 23.8143, longitude: 86.4412 }

    return (
        <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
            <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row gap-8">

                {/* Left Column: Details & Timeline */}
                <div className="flex-1 space-y-6">

                    {/* Header Area */}
                    <div className="glass-card p-6 flex flex-wrap justify-between items-start gap-4 border border-border">
                        <div>
                            <button
                                onClick={() => navigate('/orders')}
                                className="flex items-center gap-2 text-text-secondary hover:text-white mb-4 transition-colors font-medium text-sm"
                            >
                                <ArrowLeft className="w-4 h-4" /> Back to Orders
                            </button>
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className="text-2xl font-display font-bold">Order #{order.order_number || order.id}</h1>
                                <span className="px-2 py-1 bg-primary/10 text-primary-light text-xs font-bold uppercase tracking-wider rounded border border-primary/20">
                                    {order.status}
                                </span>
                            </div>
                            <p className="text-sm font-semibold flex items-center gap-1.5 text-text-primary">
                                <Clock className="w-4 h-4 text-warning" /> ETA: {order.delivery_time || '25-35 mins'}
                            </p>
                            {/* OTP Display Block — shown as soon as agent is assigned */}
                            {isActive && order.assignment?.customer_otp && (
                                <div className="mt-4 p-4 bg-primary/10 border border-primary/30 rounded-xl flex flex-col gap-1 shadow-glow-sm animate-pulse-slow">
                                    <span className="text-xs text-primary-light font-bold uppercase tracking-wider flex items-center gap-1.5">
                                        🔐 Your Delivery PIN — Share with agent on arrival
                                    </span>
                                    <span className="font-mono text-4xl font-bold text-primary tracking-[0.25em] mt-1">
                                        {order.assignment.customer_otp}
                                    </span>
                                    <span className="text-xs text-text-muted mt-1">The delivery agent will ask for this code to complete your order.</span>
                                </div>
                            )}
                        </div>

                        <button className="w-10 h-10 rounded-full bg-bg-surface border border-border flex items-center justify-center text-text-secondary hover:text-white transition-colors" title="Help & Support">
                            <HelpCircle className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Mobile Map (Shows on top of timeline for mobile layout ONLY if there is map data active) */}
                    {isActive && (
                        <div className="lg:hidden h-[300px] rounded-xl overflow-hidden glass-card border border-border relative z-0">
                            <LiveMap agentLocation={agentLoc} dropLocation={dropLoc} shopLocation={shopLoc} />
                            <div className="absolute top-4 left-4 z-[400] bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs font-bold shadow-glass flex items-center gap-1.5 text-success">
                                <div className="w-2 h-2 rounded-full bg-success animate-pulse" /> Live Updating
                            </div>
                        </div>
                    )}

                    {/* Timeline Card */}
                    <div className="glass-card p-6 sm:p-8 border border-border">
                        <h3 className="font-display font-bold text-lg mb-6 border-b border-border/50 pb-4">Tracking History</h3>
                        <StatusTimeline currentStatus={order.status} orderDate={order.created_at || new Date()} />
                    </div>

                    {/* Order Summary Summary */}
                    <div className="glass-card overflow-hidden border border-border">
                        <div className="p-5 border-b border-border bg-bg-surface/50 flex items-center gap-3">
                            <Store className="w-5 h-5 text-text-muted" />
                            <span className="font-semibold">{order.shop?.name || 'Campus Kitchen'}</span>
                        </div>
                        <div className="p-5 space-y-3">
                            {order.items?.map((item, i) => (
                                <div key={i} className="flex justify-between items-start text-sm">
                                    <span>{item.quantity}x {item.menu_item_name}</span>
                                </div>
                            ))}

                            <div className="h-px bg-border my-2 !mt-4" />

                            <div className="flex justify-between font-bold">
                                <span>Total Paid</span>
                                <span className="font-mono text-primary">₹{order.total_price || order.total_amount}</span>
                            </div>

                            <div className="mt-4 p-3 bg-bg-elevated rounded-lg text-xs text-text-secondary leading-relaxed border border-border">
                                <span className="font-semibold block mb-1 text-text-primary flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5" /> Delivery Address
                                </span>
                                {order.delivery_address || 'Delivery logic instructions empty.'}
                            </div>
                        </div>
                    </div>

                    {/* ── Post-Delivery Feedback Card ── */}
                    {order.status === 'DELIVERED' && (
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card border border-success/30 bg-success/5 p-6"
                        >
                            {reviewDone ? (
                                <div className="text-center py-4">
                                    <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
                                    <p className="font-bold text-lg">Thanks for your feedback!</p>
                                    <p className="text-text-secondary text-sm mt-1">Your review helps others make better choices.</p>
                                </div>
                            ) : (
                                <>
                                    <h3 className="font-display font-bold text-lg mb-1">Rate Your Experience</h3>
                                    <p className="text-text-secondary text-sm mb-4">How was your order from <span className="text-text-primary font-semibold">{order.shop_name || 'the shop'}</span>?</p>

                                    {/* Star Rating */}
                                    <div className="flex gap-1 mb-4">
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setRating(star)}
                                                onMouseEnter={() => setHoveredStar(star)}
                                                onMouseLeave={() => setHoveredStar(0)}
                                                className="transition-transform hover:scale-110"
                                            >
                                                <Star
                                                    className={`w-9 h-9 transition-colors ${
                                                        (hoveredStar || rating) >= star
                                                            ? 'fill-warning text-warning'
                                                            : 'text-text-muted'
                                                    }`}
                                                />
                                            </button>
                                        ))}
                                        <span className="ml-2 text-sm font-bold text-text-secondary self-center">
                                            {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][hoveredStar || rating]}
                                        </span>
                                    </div>

                                    {/* Comment */}
                                    <textarea
                                        value={reviewComment}
                                        onChange={e => setReviewComment(e.target.value)}
                                        placeholder="Tell us what you loved (or didn't)…"
                                        className="input-field w-full h-20 resize-none mb-4 text-sm"
                                    />

                                    <button
                                        disabled={isReviewing}
                                        onClick={() => {
                                            if (!order.shop) return
                                            submitReview(
                                                { shop_id: order.shop, rating, comment: reviewComment },
                                                { onSuccess: () => setReviewDone(true) }
                                            )
                                        }}
                                        className="btn-primary w-full shadow-glow flex items-center justify-center gap-2"
                                    >
                                        <Star className="w-4 h-4" />
                                        {isReviewing ? 'Submitting…' : 'Submit Review'}
                                    </button>
                                </>
                            )}
                        </motion.div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        {isActive && order.status !== 'OUT_FOR_DELIVERY' && (
                            <button
                                onClick={() => setShowCancelModal(true)}
                                disabled={cancelOrder.isPending}
                                className="btn-ghost flex-1 border-danger text-danger hover:bg-danger hover:text-white"
                            >
                                {cancelOrder.isPending ? 'Cancelling...' : 'Cancel Order'}
                            </button>
                        )}
                        {order.status === 'DELIVERED' && (
                            <button
                                className="btn-ghost flex-1"
                                onClick={() => alert("Reorder mocked!")}
                            >
                                <RotateCcw className="w-4 h-4 mr-2" /> Reorder Again
                            </button>
                        )}
                        <button
                            onClick={() => window.open('mailto:support@foodcampus.com')}
                            className="btn-ghost flex-1 text-text-primary border-border hover:border-text-muted"
                        >
                            Contact Support
                        </button>
                    </div>
                </div>

                {/* Right Column: Live Desktop Map & Agent Card */}
                <div className="lg:w-[450px] shrink-0 h-[600px] sticky top-[100px] flex flex-col gap-6">

                    {/* Desktop Map Element */}
                    {isActive ? (
                        <div className="hidden lg:block flex-1 rounded-xl overflow-hidden glass-card border border-border relative z-0 shadow-xl shadow-black/20">
                            <LiveMap agentLocation={agentLoc} dropLocation={dropLoc} shopLocation={shopLoc} />
                            <div className="absolute top-4 left-4 z-[400] bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs font-bold shadow-glass flex items-center gap-1.5 text-success">
                                <div className="w-2 h-2 rounded-full bg-success animate-pulse" /> Live Updating
                            </div>
                        </div>
                    ) : (
                        <div className="hidden lg:flex flex-1 rounded-xl overflow-hidden glass-card border border-border items-center justify-center flex-col text-center p-8 bg-bg-surface/50">
                            <div className="w-20 h-20 rounded-full bg-bg-elevated flex items-center justify-center mb-4">
                                {order.status === 'DELIVERED' ? <CheckCircle2 className="w-8 h-8 text-success" /> : <XCircle className="w-8 h-8 text-danger" />}
                            </div>
                            <h3 className="text-xl font-display font-bold mb-2">Order {order.status}</h3>
                            <p className="text-sm text-text-secondary">Map disabled for completed orders.</p>
                        </div>
                    )}

                    {/* Assigned Agent Card */}
                    {isAgentAssigned && <AgentCard agent={order.delivery_agent || order.agent} />}

                </div>
            </div>

            {/* Cancel Order Modal */}
            <AnimatePresence>
                {showCancelModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="bg-bg-surface border border-border w-full max-w-sm rounded-[24px] shadow-2xl overflow-hidden glass-card"
                        >
                            <div className="p-6 text-center">
                                <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center mx-auto mb-4 border border-danger/20">
                                    <AlertTriangle className="w-8 h-8 text-danger" />
                                </div>
                                <h3 className="text-xl font-display font-bold text-text-primary mb-2">Cancel Order?</h3>
                                <p className="text-text-secondary text-sm mb-6">
                                    Are you sure you want to cancel this order? This action cannot be undone.
                                </p>
                                <div className="flex flex-col gap-3">
                                    <button
                                        onClick={() => setShowCancelModal(false)}
                                        disabled={cancelOrder.isPending}
                                        className="btn-primary w-full"
                                    >
                                        No, Keep Order
                                    </button>
                                    <button
                                        onClick={handleConfirmCancel}
                                        disabled={cancelOrder.isPending}
                                        className="btn-ghost w-full border-danger/30 text-danger hover:bg-danger hover:text-white hover:border-danger transition-colors"
                                    >
                                        {cancelOrder.isPending ? 'Cancelling...' : 'Yes, Cancel Order'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
