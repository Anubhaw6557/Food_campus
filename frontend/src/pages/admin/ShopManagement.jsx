import { useState } from 'react'
import { motion } from 'framer-motion'
import { ShoppingBag, Plus, Trash2, Edit3, Search, X, Check, Store } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../services/apiClient'
import { toast } from 'sonner'
import { useFoodCourts } from '../../hooks/useFoodCourts'

function useAdminShops(foodCourtId) {
  return useQuery({
    queryKey: ['admin', 'shops', foodCourtId],
    queryFn: async () => {
      const params = foodCourtId ? { foodcourt: foodCourtId } : {}
      const { data } = await api.get('/shops/', { params })
      return data.results !== undefined ? data.results : data
    }
  })
}

function useDeleteShop() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.delete(`/shops/${id}/`),
    onSuccess: () => { qc.invalidateQueries(['admin', 'shops']); toast.success('Deleted') },
    onError: () => toast.error('Delete failed')
  })
}

function useCreateShop() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => api.post('/shops/', data),
    onSuccess: () => { qc.invalidateQueries(['admin', 'shops']); toast.success('Shop created!') },
    onError: () => toast.error('Create failed')
  })
}

function useUpdateShop() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.patch(`/shops/${id}/`, data),
    onSuccess: () => { qc.invalidateQueries(['admin', 'shops']); toast.success('Updated!') },
    onError: () => toast.error('Update failed')
  })
}

const EMPTY_FORM = { name: '', cuisine: '', foodcourt: '', delivery_time: '20-30 min', is_open: true }

export default function AdminShopManagement() {
  const { data: courts } = useFoodCourts({})
  const [selectedCourt, setSelectedCourt] = useState('')
  const { data: shops, isLoading } = useAdminShops(selectedCourt)
  const deleteShop = useDeleteShop()
  const createShop = useCreateShop()
  const updateShop = useUpdateShop()

  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const filtered = (shops || []).filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.cuisine?.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => { setForm({ ...EMPTY_FORM, foodcourt: selectedCourt }); setModal({ mode: 'create' }) }
  const openEdit = (item) => {
    setForm({
      name: item.name,
      cuisine: item.cuisine || '',
      foodcourt: item.foodcourt || '',
      delivery_time: item.delivery_time || '20-30 min',
      is_open: !item.is_manually_closed
    })
    setModal({ mode: 'edit', item })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      cuisine: form.cuisine || '',
      foodcourt: form.foodcourt || undefined,
      delivery_time: form.delivery_time || '20-30 min',
      is_manually_closed: !form.is_open
    }
    if (modal.mode === 'create') {
      createShop.mutate(payload, { onSuccess: () => setModal(null) })
    } else {
      updateShop.mutate({ id: modal.item.id, data: payload }, { onSuccess: () => setModal(null) })
    }
  }

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Shop Management</h1>
            <p className="text-text-secondary mt-1">Add and manage vendor shops.</p>
          </div>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 shadow-glow shrink-0">
            <Plus className="w-4 h-4" /> Add Shop
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search shops…" className="input-field pl-10 w-full sm:w-60" />
          </div>
          <select value={selectedCourt} onChange={e => setSelectedCourt(e.target.value)}
            className="input-field w-full sm:w-auto bg-bg-surface border border-border rounded-xl px-4 py-2.5 text-sm">
            <option value="">All Food Courts</option>
            {(courts || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card h-16 skeleton border border-border" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="glass-card p-12 text-center border border-border">
            <Store className="w-14 h-14 text-text-muted mx-auto mb-3 opacity-40" />
            <p className="text-text-secondary">{search ? 'No results' : 'No shops found. Add one!'}</p>
          </div>
        ) : (
          <div className="glass-card border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-surface/60">
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Shop</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest hidden sm:table-cell">Cuisine</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Status</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(shop => (
                  <tr key={shop.id} className="hover:bg-bg-elevated/40 transition-colors">
                    <td className="px-5 py-4 font-semibold">{shop.name}</td>
                    <td className="px-5 py-4 text-text-secondary hidden sm:table-cell">{shop.cuisine || '—'}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${shop.is_open !== false ? 'bg-success/20 text-success-light border-success/30' : 'bg-danger/20 text-danger-light border-danger/30'}`}>
                        {shop.is_open !== false ? 'Open' : 'Closed'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => openEdit(shop)} className="p-2 rounded-lg hover:bg-bg-surface border border-transparent hover:border-border transition-colors text-text-muted hover:text-text-primary"><Edit3 className="w-4 h-4" /></button>
                        <button onClick={() => { if (window.confirm('Delete this shop?')) deleteShop.mutate(shop.id) }} className="p-2 rounded-lg hover:bg-danger/10 border border-transparent hover:border-danger/30 transition-colors text-text-muted hover:text-danger"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card w-full max-w-md p-6 border border-border shadow-glass relative">
            <button onClick={() => setModal(null)} className="absolute top-4 right-4 text-text-muted hover:text-white"><X className="w-5 h-5" /></button>
            <h2 className="text-xl font-display font-bold mb-5">{modal.mode === 'create' ? 'Add Shop' : 'Edit Shop'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Shop Name *</label>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field w-full" placeholder="e.g. Campus Dosa" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Cuisine</label>
                <input value={form.cuisine} onChange={e => setForm(f => ({ ...f, cuisine: e.target.value }))} className="input-field w-full" placeholder="e.g. South Indian, Fast Food" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Food Court</label>
                <select value={form.foodcourt} onChange={e => setForm(f => ({ ...f, foodcourt: e.target.value }))} className="input-field w-full bg-bg-surface border border-border rounded-xl px-4 py-2.5 text-sm">
                  <option value="">— Select —</option>
                  {(courts || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Delivery Time</label>
                <input value={form.delivery_time} onChange={e => setForm(f => ({ ...f, delivery_time: e.target.value }))} className="input-field w-full" placeholder="25-30 min" />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <span className="text-sm font-medium">Currently Open</span>
                <input type="checkbox" checked={form.is_open} onChange={e => setForm(f => ({ ...f, is_open: e.target.checked }))} className="w-4 h-4 accent-primary" />
              </label>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={createShop.isPending || updateShop.isPending} className="btn-primary flex items-center gap-2 shadow-glow">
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
