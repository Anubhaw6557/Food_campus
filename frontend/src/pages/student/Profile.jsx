import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, Mail, Phone, Save, LogOut, Edit3, ShoppingBag,
  X, Check, MapPin, Plus, Trash2, Star, Home, Building2,
  BookOpen, Navigation, Pencil, ChevronRight, Shield,
  Heart, Package, Bell, Crosshair, LocateFixed
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import useAuthStore from '../../stores/useAuthStore'
import {
  useAddresses, useCreateAddress, useUpdateAddress,
  useDeleteAddress, useSetDefaultAddress
} from '../../hooks/useAddresses'
import NotificationPopover from '../../components/common/NotificationPopover'
import { useNotifications } from '../../hooks/useNotifications'

// ── Custom marker icon for pin drop ──────────────────────────────────────────
const pinIcon = L.divIcon({
  html: `<div class="w-8 h-8 flex items-center justify-center">
           <div class="w-5 h-5 bg-primary rounded-full border-2 border-white shadow-[0_0_12px_rgba(255,87,34,0.5)]"></div>
         </div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

// ── Map click handler component ──────────────────────────────────────────────
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

// ── Animation helper ─────────────────────────────────────────────────────────
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
})

// ── Label icons ───────────────────────────────────────────────────────────────
const LABEL_ICONS = {
  Home: Home,
  Hostel: Building2,
  Library: BookOpen,
  Other: Navigation,
}
const LABELS = ['Home', 'Hostel', 'Library', 'Other']

// ── Address Form Modal ────────────────────────────────────────────────────────
function AddressModal({ existing, onClose }) {
  const createAddr = useCreateAddress()
  const updateAddr = useUpdateAddress()
  const [form, setForm] = useState({
    label: existing?.label || 'Home',
    full_name: existing?.full_name || '',
    phone: existing?.phone || '',
    hostel_block: existing?.hostel_block || '',
    room_number: existing?.room_number || '',
    landmark: existing?.landmark || '',
    instructions: existing?.instructions || '',
    latitude: existing?.latitude || null,
    longitude: existing?.longitude || null,
    is_default: existing?.is_default ?? false,
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.full_name.trim() || !form.phone.trim() || !form.hostel_block.trim() || !form.room_number.trim()) {
      toast.error('Please fill all required fields.')
      return
    }
    // Round coordinates to 6 decimal places to fit Django's DecimalField(max_digits=9, decimal_places=6)
    const payload = {
      ...form,
      latitude: form.latitude ? parseFloat(Number(form.latitude).toFixed(6)) : null,
      longitude: form.longitude ? parseFloat(Number(form.longitude).toFixed(6)) : null,
    }
    const action = existing
      ? updateAddr.mutateAsync({ id: existing.id, ...payload })
      : createAddr.mutateAsync(payload)
    await action
    onClose()
  }

  const isPending = createAddr.isPending || updateAddr.isPending

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-white/8 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg,rgba(22,22,30,0.98) 0%,rgba(18,18,24,0.99) 100%)',
          boxShadow: '0 -16px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/12 flex items-center justify-center">
              <MapPin className="w-4.5 h-4.5 text-primary" />
            </div>
            <h2 className="text-lg font-display font-bold text-text-primary">
              {existing ? 'Edit Address' : 'New Address'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-text-muted" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Label Chips */}
          <div>
            <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-2">
              Address Label
            </label>
            <div className="flex flex-wrap gap-2">
              {LABELS.map(l => {
                const LIcon = LABEL_ICONS[l]
                const active = form.label === l
                return (
                  <button
                    key={l} type="button"
                    onClick={() => set('label', l)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${active
                      ? 'bg-primary/15 border-primary/40 text-primary'
                      : 'bg-white/4 border-white/8 text-text-muted hover:border-white/20'
                      }`}
                  >
                    <LIcon className="w-3.5 h-3.5" />{l}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Name + Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Full Name *</label>
              <input
                value={form.full_name}
                onChange={e => set('full_name', e.target.value)}
                placeholder="Your full name"
                className="input-field w-full text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Phone *</label>
              <input
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
                placeholder="10-digit number"
                maxLength={10}
                className="input-field w-full text-sm"
                required
              />
            </div>
          </div>

          {/* Hostel + Room */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">IIT ISM Hostel *</label>
              <input
                value={form.hostel_block}
                onChange={e => set('hostel_block', e.target.value)}
                placeholder="e.g. Jasper, Amber, Ruby"
                className="input-field w-full text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Room Number *</label>
              <input
                value={form.room_number}
                onChange={e => set('room_number', e.target.value)}
                placeholder="e.g. 204"
                className="input-field w-full text-sm"
                required
              />
            </div>
          </div>

          {/* Landmark */}
          <div>
            <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Landmark (Optional)</label>
            <input
              value={form.landmark}
              onChange={e => set('landmark', e.target.value)}
              placeholder="Near library, ground floor..."
              className="input-field w-full text-sm"
            />
          </div>

          {/* Instructions */}
          <div>
            <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Delivery Instructions (Optional)</label>
            <textarea
              value={form.instructions}
              onChange={e => set('instructions', e.target.value)}
              placeholder="Ring the bell, call before arriving..."
              className="input-field w-full text-sm min-h-[72px] resize-none"
            />
          </div>

          {/* ── Location Picker ── */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest">
                📍 Pin Your Location
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!navigator.geolocation) {
                    toast.error('Geolocation is not supported by your browser')
                    return
                  }
                  toast.loading('Getting your location...', { id: 'geo' })
                  navigator.geolocation.getCurrentPosition(
                    (pos) => {
                      set('latitude', pos.coords.latitude)
                      set('longitude', pos.coords.longitude)
                      toast.success('Location captured!', { id: 'geo' })
                    },
                    (err) => {
                      toast.error('Could not get location. Please allow GPS access.', { id: 'geo' })
                    },
                    { enableHighAccuracy: true, timeout: 10000 }
                  )
                }}
                className="flex items-center gap-1.5 text-[11px] font-bold text-primary bg-primary/10 hover:bg-primary/15 border border-primary/25 px-2.5 py-1 rounded-lg transition-all"
              >
                <LocateFixed className="w-3 h-3" /> Use My Location
              </button>
            </div>

            <div className="h-[200px] rounded-xl overflow-hidden border border-white/10 relative z-0">
              <MapContainer
                center={
                  form.latitude && form.longitude
                    ? [form.latitude, form.longitude]
                    : [23.8143, 86.4412]
                }
                zoom={16}
                className="w-full h-full z-0"
                zoomControl={false}
              >
                <TileLayer
                  url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
                  attribution="&copy; Google Maps"
                />
                <MapClickHandler
                  onLocationSelect={(lat, lng) => {
                    set('latitude', lat)
                    set('longitude', lng)
                  }}
                />
                {form.latitude && form.longitude && (
                  <Marker
                    position={[form.latitude, form.longitude]}
                    icon={pinIcon}
                  />
                )}
              </MapContainer>
            </div>

            {form.latitude && form.longitude ? (
              <p className="text-[11px] text-success mt-1.5 flex items-center gap-1 font-semibold">
                <Crosshair className="w-3 h-3" />
                Location set: {Number(form.latitude).toFixed(5)}, {Number(form.longitude).toFixed(5)}
              </p>
            ) : (
              <p className="text-[11px] text-text-muted mt-1.5">
                Tap on the map or use the button above to set your delivery location
              </p>
            )}
          </div>

          {/* Default toggle */}
          <label className="flex items-center gap-3 cursor-pointer group">
            <div
              onClick={() => set('is_default', !form.is_default)}
              className={`relative w-11 h-6 rounded-full transition-all duration-300 ${form.is_default ? 'bg-primary' : 'bg-white/10'}`}
            >
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${form.is_default ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
            <span className="text-sm font-semibold text-text-primary">Set as default address</span>
          </label>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="btn-primary w-full shadow-glow mt-2"
          >
            {isPending ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            {isPending ? 'Saving…' : existing ? 'Update Address' : 'Save Address'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}

// ── Single Address Card ───────────────────────────────────────────────────────
function AddressCard({ addr, onEdit, onDelete, onSetDefault }) {
  const LIcon = LABEL_ICONS[addr.label] || Navigation
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      className={`relative p-4 rounded-2xl border transition-all duration-300 ${addr.is_default
        ? 'border-primary/35 bg-primary/5 shadow-[0_0_20px_rgba(255,87,34,0.08)]'
        : 'border-border bg-bg-card hover:border-border-hover'
        }`}
    >
      {/* Default badge */}
      {addr.is_default && (
        <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/12 border border-primary/25 px-2 py-0.5 rounded-full">
          <Star className="w-2.5 h-2.5 fill-primary" /> Default
        </span>
      )}

      <div className="flex items-start gap-3 mb-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${addr.is_default ? 'bg-primary/15' : 'bg-bg-surface'}`}>
          <LIcon className={`w-4.5 h-4.5 ${addr.is_default ? 'text-primary' : 'text-text-muted'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-text-primary text-sm">{addr.label}</p>
          <p className="text-xs text-text-secondary mt-0.5">{addr.full_name} · {addr.phone}</p>
        </div>
      </div>

      <div className="text-sm text-text-secondary space-y-0.5 mb-4 ml-12">
        <p className="font-medium text-text-primary">{addr.hostel_block}, Room {addr.room_number}</p>
        {addr.landmark && <p className="text-xs text-text-muted">{addr.landmark}</p>}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 ml-12">
        {!addr.is_default && (
          <button
            onClick={() => onSetDefault(addr.id)}
            className="flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-primary border border-border hover:border-primary/30 px-3 py-1.5 rounded-xl transition-all"
          >
            <Star className="w-3 h-3" /> Set Default
          </button>
        )}
        <button
          onClick={() => onEdit(addr)}
          className="flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary border border-border hover:border-border-hover px-3 py-1.5 rounded-xl transition-all"
        >
          <Pencil className="w-3 h-3" /> Edit
        </button>
        <button
          onClick={() => onDelete(addr.id)}
          className="flex items-center gap-1.5 text-xs font-semibold text-danger/70 hover:text-danger border border-danger/15 hover:border-danger/30 px-3 py-1.5 rounded-xl transition-all ml-auto"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  )
}

// ── Main Profile Page ─────────────────────────────────────────────────────────
export default function Profile() {
  const { user, updateProfile, logout, isLoading } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const [addrModal, setAddrModal] = useState(null) // null | 'new' | existing address object
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone_number: user?.phone_number || user?.phone || '',
  })

  const { data: addresses = [], isLoading: addrLoading } = useAddresses()
  const { data: notifications = [] } = useNotifications()
  const unreadCount = notifications.filter(n => !n.is_read).length
  const [isNotifOpen, setIsNotifOpen] = useState(false)

  const deleteAddr = useDeleteAddress()
  const setDefault = useSetDefaultAddress()

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSave = async () => {
    const res = await updateProfile(form)
    if (res.success) setEditing(false)
  }

  const handleCancel = () => {
    setForm({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone_number: user?.phone_number || '' })
    setEditing(false)
  }

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out?')) await logout()
  }

  const avatarLetters =
    `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase() ||
    user?.email?.[0]?.toUpperCase() || '?'

  return (
    <div className="min-h-screen bg-bg-base pb-28 md:pb-12 px-4 md:px-6">
      <div className="max-w-[700px] mx-auto pt-6 space-y-5">

        {/* ── Hero Avatar Card ──────────────────────────────────────────── */}
        <motion.div
          {...fadeUp(0)}
          className="relative overflow-hidden rounded-3xl border border-white/6 p-6"
          style={{
            background: 'linear-gradient(135deg,rgba(22,22,30,0.95),rgba(18,18,26,0.97))',
            boxShadow: '0 4px 40px rgba(0,0,0,0.3)',
          }}
        >
          {/* BG glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[60px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-36 h-36 bg-indigo-400/6 rounded-full blur-[50px] pointer-events-none" />

          <div className="relative z-10 flex items-center gap-5">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-white font-display font-black text-2xl shadow-glow">
                {avatarLetters}
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-success border-2 border-bg-base" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-display font-black text-text-primary truncate">
                {user?.first_name} {user?.last_name}
              </h1>
              <p className="text-sm text-text-muted truncate">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-primary/15 text-primary border border-primary/25">
                  <Shield className="w-2.5 h-2.5" />
                  {user?.role || 'Student'}
                </span>
              </div>
            </div>

            {/* Edit toggle */}
            <button
              onClick={() => setEditing(e => !e)}
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${editing ? 'bg-danger/10 border-danger/30 text-danger' : 'bg-white/5 border-white/8 text-text-muted hover:border-white/20'}`}
            >
              {editing ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
            </button>
          </div>
        </motion.div>

        {/* ── Personal Info ─────────────────────────────────────────────── */}
        <motion.div
          {...fadeUp(0.04)}
          className="rounded-2xl border border-border bg-bg-card overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-primary" />
              </div>
              <h2 className="font-display font-bold text-text-primary">Personal Info</h2>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* First name */}
              <div>
                <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">First Name</label>
                {editing ? (
                  <input name="first_name" value={form.first_name} onChange={handleChange} className="input-field w-full" placeholder="First name" />
                ) : (
                  <div className="flex items-center gap-3 bg-bg-surface border border-border rounded-xl px-4 py-2.5">
                    <User className="w-4 h-4 text-text-muted shrink-0" />
                    <span className="text-text-primary text-sm">{user?.first_name || '—'}</span>
                  </div>
                )}
              </div>
              {/* Last name */}
              <div>
                <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Last Name</label>
                {editing ? (
                  <input name="last_name" value={form.last_name} onChange={handleChange} className="input-field w-full" placeholder="Last name" />
                ) : (
                  <div className="flex items-center gap-3 bg-bg-surface border border-border rounded-xl px-4 py-2.5">
                    <User className="w-4 h-4 text-text-muted shrink-0" />
                    <span className="text-text-primary text-sm">{user?.last_name || '—'}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Email (readonly) */}
            <div>
              <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Email</label>
              <div className="flex items-center gap-3 bg-bg-surface/50 border border-border rounded-xl px-4 py-2.5 opacity-60">
                <Mail className="w-4 h-4 text-text-muted shrink-0" />
                <span className="text-text-primary text-sm flex-1 truncate">{user?.email}</span>
                <span className="text-[10px] font-bold text-text-muted bg-bg-elevated px-2 py-0.5 rounded border border-border shrink-0">Locked</span>
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">Phone</label>
              {editing ? (
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input name="phone_number" value={form.phone_number} onChange={handleChange} className="input-field w-full pl-10" placeholder="+91 9876543210" />
                </div>
              ) : (
                <div className="flex items-center gap-3 bg-bg-surface border border-border rounded-xl px-4 py-2.5">
                  <Phone className="w-4 h-4 text-text-muted shrink-0" />
                  <span className="text-text-primary text-sm">{user?.phone_number || user?.phone || '—'}</span>
                </div>
              )}
            </div>

            {/* Save / Cancel */}
            <AnimatePresence>
              {editing && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex gap-3 pt-1"
                >
                  <button onClick={handleSave} disabled={isLoading} className="btn-primary flex items-center gap-2 shadow-glow">
                    {isLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                    {isLoading ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button onClick={handleCancel} className="btn-ghost">Cancel</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* ── Delivery Addresses ────────────────────────────────────────── */}
        <motion.div {...fadeUp(0.08)} className="rounded-2xl border border-border bg-bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <MapPin className="w-3.5 h-3.5 text-primary" />
              </div>
              <h2 className="font-display font-bold text-text-primary">Delivery Addresses</h2>
              {addresses.length > 0 && (
                <span className="text-xs font-bold text-text-muted bg-bg-surface border border-border px-2 py-0.5 rounded-full">
                  {addresses.length}
                </span>
              )}
            </div>
            <button
              onClick={() => setAddrModal('new')}
              className="flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/15 border border-primary/25 px-3 py-1.5 rounded-xl transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Add New
            </button>
          </div>

          <div className="p-4 space-y-3">
            {addrLoading ? (
              [1, 2].map(i => <div key={i} className="h-28 skeleton rounded-2xl" />)
            ) : addresses.length === 0 ? (
              <div className="text-center py-10">
                <motion.div
                  animate={{ y: [-4, 4, -4] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="w-14 h-14 rounded-2xl bg-primary/8 border border-primary/15 flex items-center justify-center mx-auto mb-3"
                >
                  <MapPin className="w-6 h-6 text-primary/50" />
                </motion.div>
                <p className="text-sm font-semibold text-text-primary mb-1">No addresses saved</p>
                <p className="text-xs text-text-muted mb-4">Add your IIT Dhanbad hostel for fast checkout</p>
                <button
                  onClick={() => setAddrModal('new')}
                  className="btn-primary text-sm py-2.5 px-6 shadow-glow"
                >
                  <Plus className="w-4 h-4" /> Add First Address
                </button>
              </div>
            ) : (
              <AnimatePresence>
                {addresses.map(addr => (
                  <AddressCard
                    key={addr.id}
                    addr={addr}
                    onEdit={setAddrModal}
                    onDelete={(id) => {
                      if (window.confirm('Remove this address?')) deleteAddr.mutate(id)
                    }}
                    onSetDefault={(id) => setDefault.mutate(id)}
                  />
                ))}
              </AnimatePresence>
            )}
          </div>
        </motion.div>

        {/* ── Quick Links ───────────────────────────────────────────────── */}
        <motion.div {...fadeUp(0.12)} className="rounded-2xl border border-border bg-bg-card overflow-hidden">
          <button
            onClick={() => setIsNotifOpen(true)}
            className="w-full flex items-center gap-4 px-5 py-4 hover:bg-bg-elevated transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-amber-500 bg-amber-500/10 relative">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center border-2 border-bg-card">
                  {unreadCount}
                </span>
              )}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-text-primary text-sm">Notifications</p>
              <p className="text-xs text-text-muted">Stay updated with your orders</p>
            </div>
            <ChevronRight className="w-4 h-4 text-text-muted" />
          </button>
          {[
            { to: '/orders', Icon: Package, label: 'My Orders', sub: 'View history & track active orders', color: 'text-primary bg-primary/10' },
            { to: '/favourites', Icon: Heart, label: 'Favourites', sub: 'Saved food courts & shops', color: 'text-rose-400 bg-rose-400/10' },
          ].map(({ to, Icon, label, sub, color }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-4 px-5 py-4 hover:bg-bg-elevated transition-colors border-t border-border"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-text-primary text-sm">{label}</p>
                <p className="text-xs text-text-muted">{sub}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-text-muted" />
            </Link>
          ))}
        </motion.div>

        {/* ── Logout ───────────────────────────────────────────────────── */}
        <motion.div {...fadeUp(0.16)}>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-danger/25 text-danger hover:bg-danger/8 transition-all font-semibold text-sm"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </motion.div>

      </div>

      {/* Address Modal */}
      <AnimatePresence>
        {addrModal !== null && (
          <AddressModal
            existing={addrModal === 'new' ? null : addrModal}
            onClose={() => setAddrModal(null)}
          />
        )}
      </AnimatePresence>

      {/* Notifications Drawer */}
      <AnimatePresence>
        {isNotifOpen && (
          <NotificationPopover onClose={() => setIsNotifOpen(false)} isMobile={true} />
        )}
      </AnimatePresence>
    </div>
  )
}
