import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Package, Plus, Trash2, Edit3, Search, X, Check, ToggleLeft, ToggleRight } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../services/apiClient'
import { toast } from 'sonner'

// Fetches only the vendor's own shops (backend already filters by owner)
function useVendorShops() {
  return useQuery({
    queryKey: ['vendor', 'shops'],
    queryFn: async () => {
      const { data } = await api.get('/shops/')
      return data.results !== undefined ? data.results : data
    }
  })
}

// Fetches menu items for a specific shop
function useVendorMenu(shopId) {
  return useQuery({
    queryKey: ['vendor', 'menu', shopId],
    queryFn: async () => {
      if (!shopId) return []
      const { data } = await api.get('/menu/', { params: { shop_id: shopId } })
      return data.results !== undefined ? data.results : data
    },
    enabled: !!shopId
  })
}

function useDeleteMenuItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.delete(`/menu/${id}/`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['vendor', 'menu'] }); toast.success('Deleted') },
    onError: (e) => toast.error(e?.response?.data?.error || 'Delete failed')
  })
}

function useCreateMenuItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => api.post('/menu/', data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['vendor', 'menu'] }); toast.success('Item created!') },
    onError: (e) => toast.error(e?.response?.data?.error || 'Create failed')
  })
}

function useUpdateMenuItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.patch(`/menu/${id}/`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['vendor', 'menu'] }); toast.success('Updated!') },
    onError: (e) => toast.error(e?.response?.data?.error || 'Update failed')
  })
}

function useToggleAvailability() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, is_available }) => api.patch(`/menu/${id}/`, { is_available }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['vendor', 'menu'] }) },
    onError: () => toast.error('Failed to toggle availability')
  })
}

const CATEGORY_CHOICES = [
  { value: 'VEG', label: 'Vegetarian' },
  { value: 'NON_VEG', label: 'Non-Vegetarian' },
  { value: 'VEGAN', label: 'Vegan' },
  { value: 'BEVERAGE', label: 'Beverage' },
  { value: 'DESSERT', label: 'Dessert' },
]

const EMPTY_FORM = { name: '', description: '', price: '', category: 'VEG', is_available: true }

export default function VendorMenuManagement() {
  const { data: shops, isLoading: shopsLoading } = useVendorShops()
  const [selectedShop, setSelectedShop] = useState('')

  // Auto-select first shop when loaded
  useEffect(() => {
    if (shops && shops.length > 0 && !selectedShop) {
      setSelectedShop(String(shops[0].id))
    }
  }, [shops])

  const { data: menuItems, isLoading } = useVendorMenu(selectedShop)
  const deleteItem = useDeleteMenuItem()
  const createItem = useCreateMenuItem()
  const updateItem = useUpdateMenuItem()
  const toggleAvail = useToggleAvailability()

  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const filtered = (menuItems || []).filter(m =>
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.category?.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, shop: selectedShop })
    setModal({ mode: 'create' })
  }
  const openEdit = (item) => {
    setForm({
      name: item.name,
      description: item.description || '',
      price: item.price || '',
      category: item.category || 'VEG',
      shop: item.shop || item.shop_id || selectedShop,
      is_available: item.is_available !== false
    })
    setModal({ mode: 'edit', item })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      price: parseFloat(form.price),
      shop: selectedShop   // always attach the currently selected shop
    }
    if (modal.mode === 'create') {
      createItem.mutate(payload, { onSuccess: () => setModal(null) })
    } else {
      updateItem.mutate({ id: modal.item.id, data: payload }, { onSuccess: () => setModal(null) })
    }
  }

  if (shopsLoading) return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 flex items-center justify-center">
      <div className="text-text-secondary">Loading your shop...</div>
    </div>
  )

  if (!shopsLoading && (!shops || shops.length === 0)) return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 flex items-center justify-center">
      <div className="glass-card p-12 text-center border border-border max-w-md">
        <Package className="w-14 h-14 text-text-muted mx-auto mb-3 opacity-40" />
        <p className="font-bold text-lg mb-2">No shop assigned yet</p>
        <p className="text-text-secondary text-sm">Contact the admin to get a shop linked to your account.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Menu Management</h1>
            <p className="text-text-secondary mt-1">Control items, prices, and availability.</p>
          </div>
          <button onClick={openCreate} disabled={!selectedShop} className="btn-primary flex items-center gap-2 shadow-glow shrink-0 disabled:opacity-50">
            <Plus className="w-4 h-4" /> Add Item
          </button>
        </div>

        {/* Shop selector (if vendor owns multiple shops) */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items…" className="input-field pl-10 w-full sm:w-60" />
          </div>
          {shops && shops.length > 1 && (
            <select value={selectedShop} onChange={e => setSelectedShop(e.target.value)}
              className="input-field w-full sm:w-auto bg-bg-surface border border-border rounded-xl px-4 py-2.5 text-sm">
              {shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          )}
          {shops && shops.length === 1 && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bg-surface border border-border text-sm font-semibold text-text-primary">
              🏪 {shops[0].name}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="glass-card h-16 skeleton border border-border" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="glass-card p-12 text-center border border-border">
            <Package className="w-14 h-14 text-text-muted mx-auto mb-3 opacity-40" />
            <p className="text-text-secondary">{search ? 'No results' : 'No menu items yet. Add one!'}</p>
          </div>
        ) : (
          <div className="glass-card border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-surface/60">
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Item</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest hidden sm:table-cell">Category</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Price</th>
                  <th className="text-left px-5 py-3.5 text-text-muted font-bold uppercase text-xs tracking-widest">Available</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(item => (
                  <tr key={item.id} className="hover:bg-bg-elevated/40 transition-colors">
                    <td className="px-5 py-4 font-semibold">{item.name}</td>
                    <td className="px-5 py-4 text-text-secondary hidden sm:table-cell">{item.category || '—'}</td>
                    <td className="px-5 py-4 font-mono font-bold text-primary">₹{item.price}</td>
                    <td className="px-5 py-4">
                      {/* Toggle availability in-line */}
                      <button
                        onClick={() => toggleAvail.mutate({ id: item.id, is_available: !item.is_available })}
                        className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border transition-colors ${
                          item.is_available !== false
                            ? 'bg-success/15 text-success-light border-success/30 hover:bg-success/25'
                            : 'bg-danger/15 text-danger-light border-danger/30 hover:bg-danger/25'
                        }`}
                      >
                        {item.is_available !== false
                          ? <><ToggleRight className="w-3 h-3" /> Available</>
                          : <><ToggleLeft className="w-3 h-3" /> Unavailable</>
                        }
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => openEdit(item)} className="p-2 rounded-lg hover:bg-bg-surface border border-transparent hover:border-border transition-colors text-text-muted hover:text-text-primary"><Edit3 className="w-4 h-4" /></button>
                        <button onClick={() => { if (window.confirm('Delete this item?')) deleteItem.mutate(item.id) }} className="p-2 rounded-lg hover:bg-danger/10 border border-transparent hover:border-danger/30 transition-colors text-text-muted hover:text-danger"><Trash2 className="w-4 h-4" /></button>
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
            <h2 className="text-xl font-display font-bold mb-5">{modal.mode === 'create' ? 'Add Menu Item' : 'Edit Item'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Item Name *</label>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field w-full" placeholder="e.g. Masala Dosa" />
              </div>
              <div>
                <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field w-full h-16 resize-none" placeholder="Short description…" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Price (₹) *</label>
                  <input required type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="input-field w-full" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input-field w-full bg-bg-surface border border-border rounded-xl px-4 py-2.5 text-sm">
                    {CATEGORY_CHOICES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <span className="text-sm font-medium">Currently Available</span>
                <input type="checkbox" checked={form.is_available} onChange={e => setForm(f => ({ ...f, is_available: e.target.checked }))} className="w-4 h-4 accent-primary" />
              </label>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={createItem.isPending || updateItem.isPending} className="btn-primary flex items-center gap-2 shadow-glow">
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
