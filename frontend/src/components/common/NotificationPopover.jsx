import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Check, CheckCircle2, Circle, X } from 'lucide-react'
import {
    useNotifications,
    useMarkNotificationRead,
    useMarkAllNotificationsRead
} from '../../hooks/useNotifications'

export default function NotificationPopover({ onClose, isMobile = false }) {
    const [activeTab, setActiveTab] = useState('unread') // 'unread' or 'read'
    const { data: notifications = [], isLoading } = useNotifications()
    const markAsRead = useMarkNotificationRead()
    const markAllAsRead = useMarkAllNotificationsRead()

    const unreadCount = notifications.filter(n => !n.is_read).length
    const displayedNotifs = notifications.filter(n => activeTab === 'unread' ? !n.is_read : n.is_read)

    // Click outside handler for desktop popover
    const popoverRef = useRef(null)
    useEffect(() => {
        if (isMobile) return
        const handleClickOutside = (e) => {
            if (popoverRef.current && !popoverRef.current.contains(e.target)) {
                onClose()
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [onClose, isMobile])

    // Format date nice
    const formatTime = (isoString) => {
        const d = new Date(isoString)
        const now = new Date()
        const diffInMins = Math.floor((now - d) / 1000 / 60)
        if (diffInMins < 1) return 'Just now'
        if (diffInMins < 60) return `${diffInMins}m ago`
        let hours = d.getHours()
        const ampm = hours >= 12 ? 'PM' : 'AM'
        hours = hours % 12 || 12
        return `${hours}:${d.getMinutes().toString().padStart(2, '0')} ${ampm}`
    }

    const content = (
        <div className="flex flex-col h-full w-full">
            {/* Header */}
            <div className={`flex items-center justify-between border-b border-border p-4 ${isMobile ? 'pt-6' : ''}`}>
                <h3 className="text-xl font-display font-bold text-text-primary flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" /> Notifications
                </h3>
                {isMobile && (
                    <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-bg-elevated hover:bg-bg-surface transition border border-border">
                        <X className="w-4 h-4 text-text-muted" />
                    </button>
                )}
            </div>

            {/* Tabs & Actions */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-bg-surface/50">
                <div className="flex gap-4">
                    <button
                        onClick={() => setActiveTab('unread')}
                        className={`text-sm font-semibold transition-colors relative ${activeTab === 'unread' ? 'text-primary' : 'text-text-muted hover:text-white'}`}
                    >
                        Unread ({unreadCount})
                        {activeTab === 'unread' && <motion.div layoutId="notifTab" className="absolute -bottom-3 left-0 right-0 h-0.5 bg-primary" />}
                    </button>
                    <button
                        onClick={() => setActiveTab('read')}
                        className={`text-sm font-semibold transition-colors relative ${activeTab === 'read' ? 'text-primary' : 'text-text-muted hover:text-white'}`}
                    >
                        Past
                        {activeTab === 'read' && <motion.div layoutId="notifTab" className="absolute -bottom-3 left-0 right-0 h-0.5 bg-primary" />}
                    </button>
                </div>

                {activeTab === 'unread' && unreadCount > 0 && (
                    <button
                        disabled={markAllAsRead.isPending}
                        onClick={() => markAllAsRead.mutate()}
                        className="text-xs font-semibold text-text-secondary hover:text-primary transition-colors flex items-center gap-1"
                    >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark all read
                    </button>
                )}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto scroll-hidden bg-bg-base">
                {isLoading ? (
                    <div className="p-8 flex justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
                ) : displayedNotifs.length === 0 ? (
                    <div className="p-10 text-center flex flex-col items-center justify-center h-full">
                        <div className="w-16 h-16 rounded-full bg-bg-elevated flex items-center justify-center mb-4">
                            <Bell className="w-8 h-8 text-text-muted/50" />
                        </div>
                        <p className="text-text-primary font-medium">All caught up!</p>
                        <p className="text-sm text-text-secondary mt-1">No {activeTab} notifications right now.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-border/50">
                        {displayedNotifs.map((n) => (
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                key={n.id}
                                className={`p-4 flex gap-4 transition-colors ${!n.is_read ? 'bg-primary/5 hover:bg-primary/10' : 'bg-transparent hover:bg-bg-surface'}`}
                            >
                                <div className="mt-1 shrink-0">
                                    {!n.is_read ? (
                                        <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_8px_rgba(255,87,34,0.6)]" />
                                    ) : (
                                        <Circle className="w-2.5 h-2.5 text-text-muted/50" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <h4 className={`text-sm ${!n.is_read ? 'font-bold text-white' : 'font-medium text-text-primary'}`}>{n.title}</h4>
                                    <p className="text-xs text-text-secondary mt-1 leading-relaxed">{n.message}</p>
                                    <span className="text-[10px] text-text-muted font-mono mt-2 block">{formatTime(n.created_at)}</span>
                                </div>
                                {!n.is_read && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            markAsRead.mutate(n.id)
                                        }}
                                        className="h-8 w-8 rounded-full border border-border flex items-center justify-center text-text-muted hover:text-white hover:border-primary hover:bg-primary/10 transition-colors shrink-0 tooltip-trigger"
                                        title="Mark as read"
                                    >
                                        <Check className="w-4 h-4" />
                                    </button>
                                )}
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )

    if (isMobile) {
        return (
            <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex justify-center items-end" onClick={onClose}>
                <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    onClick={e => e.stopPropagation()}
                    className="w-full h-[85vh] bg-bg-card border-t border-border rounded-t-3xl shadow-2xl flex flex-col overflow-hidden"
                >
                    <div className="w-12 h-1.5 bg-border rounded-full mx-auto my-3 absolute top-0 left-1/2 -translate-x-1/2" />
                    {content}
                </motion.div>
            </div>
        )
    }

    // Desktop
    return (
        <AnimatePresence>
            <motion.div
                ref={popoverRef}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute top-14 right-0 w-[380px] max-h-[500px] flex flex-col bg-bg-card/95 backdrop-blur-3xl border border-border shadow-2xl shadow-black/50 rounded-2xl overflow-hidden z-[999]"
            >
                {content}
            </motion.div>
        </AnimatePresence>
    )
}
