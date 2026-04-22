import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Store, ShoppingBag, Users, Truck, TrendingUp,
  Package, ChevronRight, Clock, CheckCircle2
} from 'lucide-react'
import { useFoodCourts } from '../../hooks/useFoodCourts'
import { useOrders } from '../../hooks/useOrders'

function StatCard({ icon: Icon, label, value, color, link }) {
  const card = (
    <motion.div
      whileHover={{ y: -3 }}
      className={`glass-card p-6 border border-border relative overflow-hidden group hover:border-${color}/40 transition-all cursor-pointer`}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 bg-${color} mix-blend-screen pointer-events-none`} />
      <div className={`w-12 h-12 rounded-xl bg-${color}/10 flex items-center justify-center mb-4 border border-${color}/20`}>
        <Icon className={`w-6 h-6 text-${color}`} />
      </div>
      <p className="text-text-secondary text-sm mb-1 font-medium">{label}</p>
      <p className="text-3xl font-display font-bold text-text-primary">{value}</p>
      <ChevronRight className="absolute bottom-5 right-5 w-5 h-5 text-text-muted group-hover:text-text-primary transition-colors" />
    </motion.div>
  )
  return link ? <Link to={link}>{card}</Link> : card
}

export default function AdminDashboard() {
  const { data: courts } = useFoodCourts({})
  const { data: orders } = useOrders()

  const activeOrders = (orders || []).filter(o =>
    ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY'].includes(o.status)
  )

  const stats = [
    { icon: Store, label: 'Food Courts', value: courts?.length ?? '—', color: 'primary', link: '/admin/food-courts' },
    { icon: ShoppingBag, label: 'Total Orders', value: orders?.length ?? '—', color: 'success', link: '/admin/orders' },
    { icon: Package, label: 'Active Orders', value: activeOrders.length, color: 'warning', link: '/admin/orders' },
    { icon: Truck, label: 'Delivery Agents', value: '—', color: 'info', link: '/admin/delivery' },
  ]

  const navLinks = [
    { to: '/admin/food-courts', icon: Store, label: 'Manage Food Courts', desc: 'Add, edit, or remove food court locations' },
    { to: '/admin/shops', icon: ShoppingBag, label: 'Shop Management', desc: 'Manage vendor shops and settings' },
    { to: '/admin/menu', icon: Package, label: 'Menu Management', desc: 'Control item listings and prices' },
    { to: '/admin/orders', icon: TrendingUp, label: 'Orders Overview', desc: 'Monitor and update order statuses' },
    { to: '/admin/users', icon: Users, label: 'User Management', desc: 'View and manage student accounts' },
    { to: '/admin/delivery', icon: Truck, label: 'Delivery Agents', desc: 'Track agent availability and assignments' },
  ]

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[1200px] mx-auto">

        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary-light text-xs font-bold uppercase tracking-wider mb-3 border border-primary/30">
            Admin Panel
          </div>
          <h1 className="text-4xl font-display font-bold text-text-primary mb-2">Dashboard</h1>
          <p className="text-text-secondary">Welcome back. Here's what's happening today.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <StatCard {...s} />
            </motion.div>
          ))}
        </div>

        {/* Navigation Grid */}
        <h2 className="text-xl font-display font-bold mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {navLinks.map((n, i) => (
            <motion.div
              key={n.to}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.05 }}
            >
              <Link to={n.to}>
                <motion.div
                  whileHover={{ y: -3 }}
                  className="glass-card p-5 border border-border hover:border-primary/40 transition-all group flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <n.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold group-hover:text-primary transition-colors">{n.label}</p>
                    <p className="text-xs text-text-secondary line-clamp-1 mt-0.5">{n.desc}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-primary transition-colors shrink-0" />
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Recent Orders Snippet */}
        {activeOrders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-10"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-warning" /> Active Orders
              </h2>
              <Link to="/admin/orders" className="text-primary text-sm font-semibold hover:text-primary-light transition-colors">
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {activeOrders.slice(0, 5).map(order => (
                <div key={order.id} className="glass-card p-4 border border-border flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-mono text-sm font-bold text-primary">
                    #{order.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{order.shop?.name || 'Unknown Shop'}</p>
                    <p className="text-xs text-text-secondary">{order.items?.length || 0} items · ₹{order.total_amount}</p>
                  </div>
                  <span className="text-xs font-bold text-warning-light bg-warning/20 border border-warning/30 px-2.5 py-1 rounded-full uppercase">
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

      </div>
    </div>
  )
}
