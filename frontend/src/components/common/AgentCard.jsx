import { ShieldCheck, Star, Phone } from 'lucide-react'
import { motion } from 'framer-motion'

export default function AgentCard({ agent }) {
    if (!agent) return null

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-card p-6 border border-border shrink-0 bg-gradient-to-tr from-bg-surface to-primary/5 shadow-glass w-full"
        >
            <div className="flex items-center gap-4 mb-5">
                {agent.photo ? (
                    <img src={agent.photo} alt={agent.name} className="w-16 h-16 rounded-full object-cover border-2 border-primary/20 bg-bg-elevated" />
                ) : (
                    <div className="w-16 h-16 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xl border-2 border-primary/40 shadow-glow-sm">
                        {agent.name?.charAt(0) || 'D'}
                    </div>
                )}

                <div className="flex-1">
                    <h4 className="font-display font-bold text-lg mb-1">{agent.name || 'Delivery Agent'}</h4>
                    <div className="flex items-center gap-3 text-sm">
                        <span className="flex items-center gap-1 font-medium bg-warning/20 text-warning-light px-2 py-0.5 rounded border border-warning/30">
                            <Star className="w-3.5 h-3.5 fill-warning-light" /> {agent.rating || '4.0'}
                        </span>
                        <span className="flex items-center gap-1 text-text-secondary opacity-80">
                            <ShieldCheck className="w-3.5 h-3.5 text-success" /> Verified Partner
                        </span>
                    </div>
                </div>
            </div>

            <div className="bg-black/20 p-4 border border-white/5 rounded-xl flex items-center justify-between mb-5">
                <div>
                    <p className="text-xs text-text-muted font-bold uppercase tracking-wider mb-1">Vehicle</p>
                    <p className="font-medium font-mono text-text-primary text-sm">{agent.vehicle_details || 'Bike'}</p>
                </div>
            </div>

            <div className="flex gap-3">
                <button
                    className="btn-primary flex-1 shadow-glow flex items-center justify-center gap-2 py-3"
                    onClick={() => window.location.href = `tel:${agent.phone || '1234567890'}`}
                >
                    <Phone className="w-4 h-4" /> Call {agent.name?.split(' ')[0] || 'Agent'}
                </button>
            </div>
        </motion.div>
    )
}
