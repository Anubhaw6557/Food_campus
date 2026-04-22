import { TrendingUp, DollarSign, Target } from 'lucide-react'
import { useAgentStatus, useAgentDeliveries } from '../../hooks/useAgent'

export default function AgentEarnings() {
    const { data: statusData, isLoading } = useAgentStatus()
    const { data: deliveries } = useAgentDeliveries({ status: 'DELIVERED' })

    if (isLoading) return <div className="min-h-screen bg-bg-base flex items-center justify-center p-6"><div className="w-10 h-10 border-4 border-primary rounded-full animate-spin border-t-transparent" /></div>

    const totalEarnings = (statusData?.today_earnings || 0) * 5 + 450 // generic extrapolation

    return (
        <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
            <div className="max-w-[800px] mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-display font-bold mb-2">Earnings Report</h1>
                    <p className="text-text-secondary">Summary of your payouts and performance.</p>
                </div>

                {/* Global Summary */}
                <div className="glass-card p-8 border border-border bg-gradient-to-br from-bg-surface to-primary/10">
                    <h3 className="text-sm text-text-secondary font-bold uppercase tracking-wider mb-2">Total Balance Available</h3>
                    <div className="flex items-end justify-between">
                        <div className="text-5xl font-display font-bold text-primary">₹ {totalEarnings.toFixed(2)}</div>
                        <button onClick={() => alert("Withdraw logic mocked")} className="btn-primary flex items-center gap-2 shadow-glow">
                            <DollarSign className="w-4 h-4" /> Withdraw
                        </button>
                    </div>

                    <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-bg-elevated p-4 rounded-xl border border-border">
                            <p className="text-xs text-text-secondary font-bold uppercase mb-1">Today</p>
                            <p className="text-xl font-bold">₹ {statusData?.today_earnings?.toFixed(2) || '0.00'}</p>
                        </div>
                        <div className="bg-bg-elevated p-4 rounded-xl border border-border">
                            <p className="text-xs text-text-secondary font-bold uppercase mb-1">This Week</p>
                            <p className="text-xl font-bold text-success flex items-center gap-1">
                                <TrendingUp className="w-4 h-4" /> ₹ {totalEarnings - 100 > 0 ? (totalEarnings - 100).toFixed(2) : totalEarnings.toFixed(2)}
                            </p>
                        </div>
                        <div className="bg-bg-elevated p-4 rounded-xl border border-border">
                            <p className="text-xs text-text-secondary font-bold uppercase mb-1">Tips</p>
                            <p className="text-xl font-bold">₹ 50.00</p>
                        </div>
                        <div className="bg-bg-elevated p-4 rounded-xl border border-border">
                            <p className="text-xs text-text-secondary font-bold uppercase mb-1">Incentives</p>
                            <p className="text-xl font-bold">₹ 100.00</p>
                        </div>
                    </div>
                </div>

                <h3 className="text-xl font-bold font-display mt-8 flex items-center gap-2">
                    <Target className="w-5 h-5 text-warning" /> Weekly Goal Progress
                </h3>

                <div className="glass-card p-6 border border-border">
                    <div className="flex justify-between items-end mb-4 text-sm font-bold">
                        <span>Goal: ₹ 5,000.00</span>
                        <span className="text-text-secondary">{(totalEarnings / 5000 * 100).toFixed(1)}% Completed</span>
                    </div>
                    <div className="h-4 bg-bg-base/50 rounded-full overflow-hidden border border-border">
                        <div className="h-full bg-warning transition-all" style={{ width: `${Math.min(100, (totalEarnings / 5000) * 100)}%` }} />
                    </div>
                    <p className="text-xs text-text-muted mt-3 leading-relaxed">Reach ₹ 5,000 to unlock next week's Platinum multiplier (+15% per delivery).</p>
                </div>

            </div>
        </div>
    )
}
