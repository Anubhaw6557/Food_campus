import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Confetti from 'react-confetti'
import { CheckCircle2, Clock, MapPin, Share2, ReceiptText } from 'lucide-react'
import { useOrder } from '../../hooks/useOrders'

export default function OrderSuccess() {
    const { id } = useParams()
    const { data: order, isLoading } = useOrder(id)

    const [windowSize, setWindowSize] = useState({
        width: typeof window !== 'undefined' ? window.innerWidth : 0,
        height: typeof window !== 'undefined' ? window.innerHeight : 0,
    })

    // Basic screen dimension sync for Confetti bounding box
    useEffect(() => {
        const handleResize = () => {
            setWindowSize({ width: window.innerWidth, height: window.innerHeight })
        }
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    if (isLoading || !order) {
        return (
            <div className="min-h-screen bg-bg-base flex items-center justify-center p-6">
                <div className="text-center w-full max-w-md">
                    <div className="w-24 h-24 mx-auto rounded-full skeleton mb-6" />
                    <div className="h-8 skeleton w-3/4 mx-auto mb-4" />
                    <div className="h-4 skeleton w-1/2 mx-auto" />
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-bg-base overflow-hidden relative flex flex-col items-center justify-center px-4 md:px-6 py-20">

            {/* Celebration Overlay */}
            <Confetti
                width={windowSize.width}
                height={windowSize.height}
                recycle={false}
                numberOfPieces={500}
                gravity={0.15}
                colors={['#6366F1', '#F97316', '#FBBF24', '#ffffff', '#10B981']}
                className="fixed inset-0 z-50 pointer-events-none"
            />

            {/* Glow Backdrop */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[100px] mix-blend-screen pointer-events-none opacity-50" />

            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 30 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ type: "spring", duration: 0.8 }}
                className="glass-card w-full max-w-md p-8 sm:p-10 border border-border shadow-[0_0_50px_rgba(255,87,34,0.15)] relative z-10 text-center"
            >
                <div className="w-20 h-20 mx-auto bg-success/10 rounded-full flex items-center justify-center mb-6 relative group">
                    {/* Pulsing ring */}
                    <div className="absolute inset-0 rounded-full border-2 border-success/30 animate-pulse" />
                    <CheckCircle2 className="w-12 h-12 text-success drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                </div>

                <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Order Confirmed!</h1>
                <p className="text-text-secondary leading-relaxed mb-8">
                    Your food is being prepared. We'll alert you once it's out for delivery.
                </p>

                <div className="bg-bg-surface border border-border rounded-2xl p-5 mb-8 text-left space-y-4">

                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-bg-elevated flex items-center justify-center text-primary shrink-0">
                            <ReceiptText className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-text-muted uppercase tracking-wider font-bold mb-0.5">Order ID</p>
                            <p className="font-mono font-semibold text-text-primary">#{order.id}</p>
                        </div>
                    </div>

                    <div className="h-px bg-border my-2 block" />

                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-bg-elevated flex items-center justify-center text-primary shrink-0">
                            <Clock className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-text-muted uppercase tracking-wider font-bold mb-0.5">Est. Delivery Time</p>
                            <p className="font-semibold text-text-primary">{order.delivery_time || '25-35 Minutes'}</p>
                        </div>
                    </div>

                    <div className="h-px bg-border my-2 block" />

                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-bg-elevated flex items-center justify-center text-primary shrink-0">
                            <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-text-muted uppercase tracking-wider font-bold mb-0.5">Delivering To</p>
                            <p className="text-sm text-text-primary leading-tight line-clamp-2">
                                {order.delivery_address || 'Campus Default Block'}
                            </p>
                        </div>
                    </div>

                </div>

                <div className="space-y-3">
                    <Link to={`/orders/${order.id}/track`} className="btn-primary w-full shadow-glow py-4 text-base">
                        Track Live Status
                    </Link>
                    <div className="flex gap-3">
                        <button className="btn-ghost flex-1 py-3 text-sm flex items-center justify-center gap-2">
                            <Share2 className="w-4 h-4" /> Share
                        </button>
                        <Link to="/food-courts" className="btn-ghost flex-1 py-3 text-sm text-center">
                            Home
                        </Link>
                    </div>
                </div>

            </motion.div>
        </div>
    )
}
