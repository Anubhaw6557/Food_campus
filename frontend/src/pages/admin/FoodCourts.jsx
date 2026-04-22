import { useState } from 'react'
import { motion } from 'framer-motion'
import { Store, Plus, Trash2, Edit3, MapPin, Search, X, Check } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../services/apiClient'
import { toast } from 'sonner'

function useAdminFoodCourts() {
  return useQuery({
    queryKey: ['admin', 'foodcourts', 'all'],
    queryFn: async () => {
      // Admin fetches ALL food courts - no is_active filter
      const { data } = await api.get('/foodcourts/')
      return data.results !== undefined ? data.results : data
    }
  })
}

function useDeleteFoodCourt() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.delete(`/foodcourts/${id}/`),
    onSuccess: () => { qc.invalidateQueries(['admin', 'foodcourts']); toast.success('Deleted') },
    onError: () => toast.error('Delete failed')
  })
}

function useCreateFoodCourt() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => api.post('/foodcourts/', data),
    onSuccess: () => { qc.invalidateQueries(['admin', 'foodcourts']); toast.success('Created!') },
    onError: () => toast.error('Create failed')
  })
}

function useUpdateFoodCourt() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.patch(`/foodcourts/${id}/`, data),
    onSuccess: () => { qc.invalidateQueries(['admin', 'foodcourts']); toast.success('Updated!') },
    onError: () => toast.error('Update failed')
  })
}

const EMPTY_FORM = { name: '', location: '', description: '', is_active: true }

export default function AdminFoodCourts() {
  const { data: courts, isLoading } = useAdminFoodCourts()
  const deleteMutation = useDeleteFoodCourt()
  const createMutation = useCreateFoodCourt()
  const updateMutation = useUpdateFoodCourt()

  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null) // null | { mode: 'create'|'edit', item?: {} }
  const [form, setForm] = useState(EMPTY_FORM)

  const filtered = (courts || []).filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.location?.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => { setForm(EMPTY_FORM); setModal({ mode: 'create' }) }
  const openEdit = (item) => { setForm({ name: item.name, location: item.location || '', description: item.description || '', is_active: item.is_active !== false }); setModal({ mode: 'edit', item }) }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (modal.mode === 'create') {
      createMutation.mutate(form, { onSuccess: () => setModal(null) })
    } else {
      updateMutation.mutate({ id: modal.item.id, data: form }, { onSuccess: () => setModal(null) })
    }
  }

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Food Courts</h1>
            <p className="text-text-secondary mt-1">Manage all food court locations.</p>
          </div>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 shadow-glow shrink-0">
            <Plus className="w-4 h-4" /> Add Food Court
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search food courts…"
            className="input-field pl-10 w-full sm:w-80"
          />
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card h-16 skeleton border border-border" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="glass-card p-12 text-center border border-border">
            <Store className="w-14 h-14 text-text-muted mx-auto mb-3 opacity-40" />
            <p className="text-text-secondary">{search ? 'No results' : 'No food courts yet. Add one!'}</p>
          </div>
        ) : (
          <div className="glass-card border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-surface/60">
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Name</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest hidden md:table-cell">Location</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Status</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(court => (
                  <tr key={court.id} className="hover:bg-bg-elevated/40 transition-colors">
                    <td className="px-5 py-4 font-semibold">{court.name}</td>
                    <td className="px-5 py-4 text-text-secondary hidden md:table-cell">
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-primary" />{court.location || '—'}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${court.is_active !== false ? 'bg-success/20 text-success-light border-success/30' : 'bg-danger/20 text-danger-light border-danger/30'}`}>
                        {court.is_active !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => openEdit(court)} className="p-2 rounded-lg hover:bg-bg-surface border border-transparent hover:border-border transition-colors text-text-muted hover:text-text-primary">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button onClick={() => { if (window.confirm('Delete this food court?')) deleteMutation.mutate(court.id) }}
                          className="p-2 rounded-lg hover:bg-danger/10 border border-transparent hover:border-danger/30 transition-colors text-text-muted hover:text-danger">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="glass-card w-full max-w-md p-6 border border-border shadow-glass relative">
            <button onClick={() => setModal(null)} className="absolute top-4 right-4 text-text-muted hover:text-white"><X className="w-5 h-5" /></button>
            <h2 className="text-xl font-display font-bold mb-5">{modal.mode === 'create' ? 'Add Food Court' : 'Edit Food Court'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Name *</label>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field w-full" placeholder="e.g. North Campus Canteen" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Location</label>
                <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className="input-field w-full" placeholder="e.g. Block A, Ground Floor" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field w-full h-20 resize-none" placeholder="Short description…" />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <span className="text-sm font-medium">Active</span>
                <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="w-4 h-4 accent-primary" />
              </label>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary flex items-center gap-2 shadow-glow">
                  <Check className="w-4 h-4" /> {modal.mode === 'create' ? 'Create' : 'Save'}
                </button>
                <button type="button" onClick={() => setModal(null)} className="btn-ghost">Cancel</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
