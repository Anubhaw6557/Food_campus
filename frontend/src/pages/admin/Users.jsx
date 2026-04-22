import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Users, Search, ShieldCheck, ShieldOff, User } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../services/apiClient'
import { toast } from 'sonner'
import { format } from 'date-fns'

function useAdminUsers() {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const { data } = await api.get('/users/list/')
      return data.results !== undefined ? data.results : data
    }
  })
}

function useToggleUserActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, is_active }) => api.patch(`/users/${id}/`, { is_active }),
    onSuccess: () => { qc.invalidateQueries(['admin', 'users']); toast.success('Updated') },
    onError: () => toast.error('Action failed')
  })
}

const ROLE_CONFIG = {
  'ADMIN': { color: 'text-primary-light bg-primary/20 border-primary/30', label: 'Admin' },
  'STUDENT': { color: 'text-info-light   bg-info/20   border-info/30', label: 'Student' },
  'DELIVERY_AGENT': { color: 'text-warning-light bg-warning/20 border-warning/30', label: 'Agent' },
}

export default function AdminUsers() {
  const { data: users, isLoading, isError, refetch } = useAdminUsers()
  const toggleActive = useToggleUserActive()
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('ALL')

  const displayed = useMemo(() => {
    let res = users || []
    if (filterRole !== 'ALL') res = res.filter(u => u.role === filterRole)
    if (search.trim()) {
      const q = search.toLowerCase()
      res = res.filter(u =>
        u.email?.toLowerCase().includes(q) ||
        u.first_name?.toLowerCase().includes(q) ||
        u.last_name?.toLowerCase().includes(q)
      )
    }
    return res
  }, [users, filterRole, search])

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold">User Management</h1>
          <p className="text-text-secondary mt-1">View and manage user accounts.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…" className="input-field pl-10 w-full sm:w-64" />
          </div>
          <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
            className="input-field w-full sm:w-auto bg-bg-surface border border-border rounded-xl px-4 py-2.5 text-sm">
            <option value="ALL">All Roles</option>
            <option value="STUDENT">Students</option>
            <option value="DELIVERY_AGENT">Delivery Agents</option>
            <option value="ADMIN">Admins</option>
          </select>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="glass-card h-16 skeleton border border-border" />)}</div>
        ) : isError ? (
          <div className="text-center py-12">
            <p className="text-text-secondary mb-4">Failed to load users.</p>
            <button onClick={() => refetch()} className="btn-primary">Retry</button>
          </div>
        ) : displayed.length === 0 ? (
          <div className="glass-card p-12 text-center border border-border">
            <Users className="w-14 h-14 text-text-muted mx-auto mb-3 opacity-40" />
            <p className="text-text-secondary">No users found.</p>
          </div>
        ) : (
          <div className="glass-card border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-surface/60">
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">User</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest hidden md:table-cell">Joined</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Role</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Active</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {displayed.map(user => {
                  const role = ROLE_CONFIG[user.role] || { color: 'text-text-muted bg-bg-elevated border-border', label: user.role }
                  return (
                    <tr key={user.id} className="hover:bg-bg-elevated/40 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {(user.first_name?.[0] || user.email?.[0] || '?').toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold">{user.first_name} {user.last_name}</p>
                            <p className="text-xs text-text-secondary">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-text-secondary hidden md:table-cell">
                        {user.date_joined ? format(new Date(user.date_joined), 'MMM dd, yyyy') : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${role.color}`}>{role.label}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${user.is_active !== false ? 'bg-success/20 text-success-light border-success/30' : 'bg-danger/20 text-danger-light border-danger/30'}`}>
                          {user.is_active !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => toggleActive.mutate({ id: user.id, is_active: !user.is_active })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${user.is_active !== false ? 'border-danger/30 text-danger hover:bg-danger/10' : 'border-success/30 text-success hover:bg-success/10'}`}
                        >
                          {user.is_active !== false ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
