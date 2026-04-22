import { History as HistoryIcon, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAgentDeliveries } from '../../hooks/useAgent'

export default function AgentHistory() {
    const { data: deliveries, isLoading } = useAgentDeliveries({ status: 'DELIVERED' })

    if (isLoading) return <div className="min-h-screen bg-bg-base flex items-center justify-center p-6"><div className="w-10 h-10 border-4 border-primary rounded-full animate-spin border-t-transparent" /></div>

    return (
        <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
            <div className="max-w-[800px] mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-display font-bold mb-2">Delivery History</h1>
                    <p className="text-text-secondary">Your successfully completed missions.</p>
                </div>

                {deliveries?.length === 0 ? (
                    <div className="glass-card p-8 border border-border text-center flex flex-col items-center justify-center min-h-[300px] bg-bg-surface/50">
                        <HistoryIcon className="w-16 h-16 text-text-muted mb-4 opacity-50" />
                        <h3 className="text-lg font-bold">No history found</h3>
                        <p className="text-text-secondary mt-2">You haven't completed any deliveries yet.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {deliveries?.map(d => (
                            <div key={d.id} className="glass-card p-5 border border-border flex flex-col sm:flex-row gap-4 justify-between sm:items-center bg-bg-surface/50">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono text-sm uppercase text-text-secondary bg-bg-elevated px-2 py-0.5 rounded border border-border">#{d.order?.id}</span>
                                        <span className="text-sm font-bold text-success flex items-center gap-1"><Target className="w-3.5 h-3.5" /> Delivered</span>
                                    </div>
                                    <h4 className="font-bold text-lg mt-2">{d.shop?.name} → {d.order?.delivery_address}</h4>
                                    <p className="text-xs text-text-muted mt-1">{new Date(d.updated_at || Date.now()).toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-primary">₹{(d.order?.total_amount * 0.1 || d.payout || 30).toFixed(2)}</p>
                                    <p className="text-xs text-text-secondary">Earned</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
