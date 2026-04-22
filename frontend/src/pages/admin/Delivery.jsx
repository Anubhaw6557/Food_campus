import { useState } from 'react'
import { motion } from 'framer-motion'
import { Truck, Search, Wifi, WifiOff, Clock, RefreshCw, Package } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../services/apiClient'
import { toast } from 'sonner'

function useDeliveryAgents() {
  return useQuery({
    queryKey: ['admin', 'agents'],
    queryFn: async () => {
      const { data } = await api.get('/delivery/agents/')
      return data.results !== undefined ? data.results : data
    }
  })
}

function useActiveAssignments() {
  return useQuery({
    queryKey: ['admin', 'assignments', 'active'],
    queryFn: async () => {
      const { data } = await api.get('/delivery/assignments/', { params: { status: 'OUT_FOR_DELIVERY' } })
      return data.results !== undefined ? data.results : data
    }
  })
}

const AGENT_STATUS = {
  available: { color: 'text-success-light bg-success/20 border-success/30', icon: Wifi, label: 'Available' },
  busy: { color: 'text-warning-light bg-warning/20 border-warning/30', icon: Clock, label: 'Busy' },
  offline: { color: 'text-text-muted    bg-bg-elevated border-border', icon: WifiOff, label: 'Offline' },
}

export default function AdminDelivery() {
  const { data: agents, isLoading: isAgentsLoading, refetch: refetchAgents } = useDeliveryAgents()
  const { data: assignments, isLoading: isAssignmentsLoading, refetch: refetchAssignments } = useActiveAssignments()
  const [search, setSearch] = useState('')

  const filteredAgents = (agents || []).filter(a =>
    a.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.user?.first_name?.toLowerCase().includes(search.toLowerCase())
  )

  const reload = () => { refetchAgents(); refetchAssignments() }

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Delivery Management</h1>
            <p className="text-text-secondary mt-1">Track agents and active deliveries.</p>
          </div>
          <button onClick={reload} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-bg-surface hover:bg-bg-elevated text-sm font-semibold transition-colors">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Agents', value: agents?.length ?? '—', color: 'primary' },
            { label: 'Available', value: (agents || []).filter(a => a.status === 'available').length, color: 'success' },
            { label: 'Busy', value: (agents || []).filter(a => a.status === 'busy').length, color: 'warning' },
            { label: 'Active Deliveries', value: assignments?.length ?? '—', color: 'info' },
          ].map(stat => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4 border border-border text-center">
              <p className={`text-3xl font-display font-bold text-${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-text-secondary mt-1 font-medium">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Agent List */}
        <h2 className="text-xl font-display font-bold mb-4">Delivery Agents</h2>
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search agents…" className="input-field pl-10 w-full sm:w-72" />
        </div>

        {isAgentsLoading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card h-16 skeleton border border-border" />)}</div>
        ) : filteredAgents.length === 0 ? (
          <div className="glass-card p-10 text-center border border-border">
            <Truck className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-40" />
            <p className="text-text-secondary">No agents found.</p>
          </div>
        ) : (
          <div className="glass-card border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-surface/60">
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Agent</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest hidden sm:table-cell">Vehicle</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Status</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest hidden md:table-cell">Deliveries</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAgents.map(agent => {
                  const statusCfg = AGENT_STATUS[agent.status] || AGENT_STATUS['offline']
                  const StatusIcon = statusCfg.icon
                  return (
                    <tr key={agent.id} className="hover:bg-bg-elevated/40 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {(agent.user?.first_name?.[0] || '?').toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold">{agent.user?.first_name} {agent.user?.last_name}</p>
                            <p className="text-xs text-text-secondary">{agent.user?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-text-secondary hidden sm:table-cell">{agent.vehicle_type || '—'}</td>
                      <td className="px-5 py-4">
                        <span className={`flex items-center gap-1.5 w-fit px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusCfg.color}`}>
                          <StatusIcon className="w-3 h-3" /> {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell font-mono font-bold">{agent.total_deliveries ?? '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Active Assignments */}
        {!isAssignmentsLoading && (assignments || []).length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" /> Active Deliveries
            </h2>
            <div className="space-y-3">
              {(assignments || []).map(a => (
                <div key={a.id} className="glass-card p-4 border border-primary/20 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-mono text-xs font-bold border border-primary/20 shrink-0">
                    #{a.order?.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{a.shop?.name || '—'} → {a.order?.delivery_address || '—'}</p>
                    <p className="text-xs text-text-secondary">Agent: {a.agent?.user?.first_name || 'Unassigned'}</p>
                  </div>
                  <span className="text-xs font-bold text-primary-light bg-primary/20 border border-primary/30 px-2.5 py-1 rounded-full uppercase shrink-0">
                    On the Way
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
