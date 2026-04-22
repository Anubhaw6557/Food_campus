import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { XCircle } from 'lucide-react'

const TIMELINE_STAGES = [
    { id: 'PENDING', label: 'Order Placed', desc: 'Waiting for shop approval' },
    { id: 'ACCEPTED', label: 'Order Accepted', desc: 'The shop started your order' },
    { id: 'PREPARING', label: 'Preparing', desc: 'Your food is being cooked' },
    { id: 'READY', label: 'Ready for Pickup', desc: 'Agent is arriving at the shop' },
    { id: 'PICKED', label: 'Agent Picked Up', desc: 'Order secured by agent' },
    { id: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Agent is on the way to you' },
    { id: 'DELIVERED', label: 'Delivered', desc: 'Enjoy your meal!' },
]

export default function StatusTimeline({ currentStatus, orderDate }) {
    if (currentStatus === 'CANCELLED') {
        return (
            <div className="bg-danger/10 border border-danger/30 rounded-xl p-5 flex items-start gap-4 text-danger-light">
                <XCircle className="w-8 h-8 shrink-0" />
                <div>
                    <h4 className="font-bold text-lg mb-1">Order Cancelled</h4>
                    <p className="text-sm opacity-90">This order was cancelled and won't be fulfilled.</p>
                </div>
            </div>
        )
    }

    // Find index of current status
    let currentIndex = TIMELINE_STAGES.findIndex(s => s.id === currentStatus)
    if (currentIndex === -1) currentIndex = 0 // default to pending if unknown

    return (
        <div className="relative pl-6 space-y-8 py-4">
            {/* Track Line Container */}
            <div className="absolute left-[31px] top-[26px] bottom-[35px] w-0.5 z-0">
                {/* Background line */}
                <div className="absolute inset-0 bg-border" />
                {/* Progress line */}
                <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: currentIndex / (TIMELINE_STAGES.length - 1) }}
                    transition={{ duration: 1, ease: 'easeInOut' }}
                    className="absolute inset-0 bg-primary origin-top"
                />
            </div>

            {TIMELINE_STAGES.map((stage, idx) => {
                const isCompleted = idx < currentIndex
                const isCurrent = idx === currentIndex
                const isPending = idx > currentIndex

                return (
                    <div key={stage.id} className={`relative z-10 flex gap-5 ${isPending ? 'opacity-50' : ''}`}>
                        <div className="shrink-0 flex items-center justify-center mt-0.5">
                            <div className={`w-4 h-4 rounded-full border-2 transition-colors ${isCompleted
                                ? 'bg-primary border-primary shadow-[0_0_10px_#6366F1]'
                                : isCurrent
                                    ? 'bg-bg-base border-primary shadow-[0_0_15px_#6366F1]'
                                    : 'bg-bg-elevated border-text-muted'
                                }`}>
                                {isCompleted && <div className="w-1.5 h-1.5 bg-white rounded-full mx-auto mt-[3px]" />}
                                {isCurrent && <div className="w-1.5 h-1.5 bg-primary rounded-full mx-auto mt-[3px] animate-pulse" />}
                            </div>
                        </div>

                        <div className="-mt-1.5 flex-1">
                            <div className="flex justify-between items-start mb-0.5">
                                <h4 className={`font-semibold text-[15px] ${isCurrent ? 'text-primary-light' : 'text-text-primary'}`}>
                                    {stage.label}
                                </h4>
                                {idx === 0 && orderDate && (
                                    <span className="text-xs text-text-muted">
                                        {format(new Date(orderDate), 'hh:mm a')}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-text-secondary">{stage.desc}</p>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
