import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    Facebook, Twitter, Instagram, Linkedin,
    MapPin, Phone, Mail, ArrowRight, Utensils,
    Apple, Play, Zap, Shield, Clock
} from 'lucide-react'

const NAV_LINKS = {
    explore: [
        { label: 'Home', to: '/' },
        { label: 'Food Courts', to: '/food-courts' },
        { label: 'My Orders', to: '/orders' },
        { label: 'Help & Support', to: '#' },
    ],
    partners: [
        { label: 'Add Your Restaurant', to: '#' },
        { label: 'Become a Delivery Agent', to: '/agent' },
        { label: 'Corporate Orders', to: '#' },
        { label: 'Agent Login', to: '/agent' },
    ],
}

const SOCIALS = [
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Instagram, href: '#', label: 'Instagram' },
    { icon: Linkedin, href: '#', label: 'LinkedIn' },
]

const STATS = [
    { icon: Zap, value: '< 3 min', label: 'Order Processing' },
    { icon: Clock, value: '30 min', label: 'Avg Delivery' },
    { icon: Shield, value: '100%', label: 'FSSAI Certified' },
]

export default function Footer() {
    const currentYear = new Date().getFullYear()

    return (
        <footer className="relative mt-auto overflow-hidden border-t border-border">
            {/* ── Background: always dark for the footer (premium look) ── */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F0F] via-[#0A0A0A] to-[#060606]" />

            {/* Decorative glows */}
            <div className="absolute top-0 right-0 w-[600px] h-[400px] bg-primary/8 rounded-full blur-[140px] pointer-events-none -translate-y-1/3 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[400px] bg-blue-600/5 rounded-full blur-[140px] pointer-events-none translate-y-1/3 -translate-x-1/4" />

            <div className="relative z-10 max-w-[1200px] mx-auto px-4 md:px-6">

                {/* ── Newsletter / CTA Banner ── */}
                <div className="py-16 border-b border-white/6">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/15 via-primary/8 to-transparent border border-primary/20 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 group hover:border-primary/35 transition-all duration-500"
                    >
                        {/* Inner glow */}
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/12 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-3xl" />

                        <div className="relative z-10">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-bold uppercase tracking-widest mb-4">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                Stay Updated
                            </span>
                            <h3 className="text-2xl md:text-3xl font-display font-bold text-white mb-2 leading-tight">
                                Craving something?<br className="hidden md:block" /> <span className="text-primary">We're on it.</span>
                            </h3>
                            <p className="text-white/60 text-sm max-w-sm">
                                Get the latest deals, new menu drops, and campus food updates straight to your inbox.
                            </p>
                        </div>

                        <div className="relative z-10 w-full md:w-auto flex flex-col sm:flex-row gap-3 shrink-0">
                            <input
                                type="email"
                                placeholder="Your student email..."
                                className="bg-white/5 border border-white/12 px-5 py-3.5 rounded-xl min-w-[260px] focus:outline-none focus:border-primary/70 focus:bg-white/8 transition-all focus:ring-1 focus:ring-primary/30 text-white placeholder-white/30 text-sm"
                            />
                            <button className="btn-primary py-3.5 px-6 shadow-glow whitespace-nowrap group/btn shrink-0">
                                Subscribe <ArrowRight className="w-4 h-4 inline transition-transform group-hover/btn:translate-x-1" />
                            </button>
                        </div>
                    </motion.div>
                </div>

                {/* ── Stats Bar ── */}
                <div className="py-8 border-b border-white/6 grid grid-cols-3 gap-4 md:gap-8">
                    {STATS.map(({ icon: Icon, value, label }) => (
                        <div key={label} className="flex flex-col sm:flex-row items-center sm:items-start gap-3 text-center sm:text-left">
                            <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
                                <Icon className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                                <div className="text-lg font-display font-bold text-white leading-tight">{value}</div>
                                <div className="text-white/45 text-xs">{label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Main Footer Grid ── */}
                <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

                    {/* Brand Column */}
                    <div className="space-y-6 lg:col-span-1">
                        <Link to="/" className="flex items-center gap-3 group w-fit">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-white shadow-glow-sm group-hover:shadow-glow transition-all duration-300">
                                <Utensils className="w-5 h-5" />
                            </div>
                            <span className="font-display font-bold text-xl tracking-tight text-white">
                                Food<span className="text-primary">Campus</span>
                            </span>
                        </Link>

                        <p className="text-white/50 text-sm leading-relaxed max-w-[230px]">
                            Revolutionizing campus dining by connecting hungry students with food courts in real-time. Fast, hot, and right to your door.
                        </p>

                        {/* Social Icons */}
                        <div className="flex gap-3">
                            {SOCIALS.map(({ icon: Icon, href, label }) => (
                                <a
                                    key={label}
                                    href={href}
                                    aria-label={label}
                                    className="w-9 h-9 rounded-full bg-white/5 border border-white/8 flex items-center justify-center text-white/40 hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_4px_16px_rgba(255,87,34,0.4)]"
                                >
                                    <Icon className="w-4 h-4" />
                                </a>
                            ))}
                        </div>

                        {/* App Badges */}
                        <div className="flex flex-col gap-2.5">
                            <button className="flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2.5 transition-all duration-200 w-fit group/app">
                                <Apple className="w-5 h-5 text-white shrink-0" />
                                <div className="text-left">
                                    <div className="text-[9px] uppercase tracking-widest text-white/35 leading-none">Download on the</div>
                                    <div className="text-sm font-semibold text-white leading-tight">App Store</div>
                                </div>
                            </button>
                            <button className="flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2.5 transition-all duration-200 w-fit group/play">
                                <Play className="w-5 h-5 text-white shrink-0" />
                                <div className="text-left">
                                    <div className="text-[9px] uppercase tracking-widest text-white/35 leading-none">Get it on</div>
                                    <div className="text-sm font-semibold text-white leading-tight">Google Play</div>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Explore Column */}
                    <div>
                        <h4 className="font-display font-bold text-base text-white mb-6 uppercase tracking-widest text-xs opacity-50">Explore</h4>
                        <ul className="space-y-3.5">
                            {NAV_LINKS.explore.map(({ label, to }) => (
                                <li key={label}>
                                    <Link
                                        to={to}
                                        className="text-white/50 hover:text-primary transition-colors text-sm flex items-center gap-2 group/link"
                                    >
                                        <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-2 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all duration-200 text-primary" />
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Partners Column */}
                    <div>
                        <h4 className="font-display font-bold text-base text-white mb-6 uppercase tracking-widest text-xs opacity-50">Partnerships</h4>
                        <ul className="space-y-3.5">
                            {NAV_LINKS.partners.map(({ label, to }) => (
                                <li key={label}>
                                    <Link
                                        to={to}
                                        className="text-white/50 hover:text-primary transition-colors text-sm flex items-center gap-2 group/link"
                                    >
                                        <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-2 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all duration-200 text-primary" />
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Column */}
                    <div>
                        <h4 className="font-display font-bold text-base text-white mb-6 uppercase tracking-widest text-xs opacity-50">Get in Touch</h4>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                                    <MapPin className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-white/50 text-sm leading-relaxed">
                                    Student Activity Centre (SAC),<br />IIT (ISM) Dhanbad
                                </span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
                                    <Phone className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <a href="tel:+919876543210" className="text-white/50 hover:text-white text-sm transition-colors">
                                    +91 98765 43210
                                </a>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
                                    <Mail className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <a href="mailto:support@foodcampus.edu" className="text-white/50 hover:text-white text-sm transition-colors">
                                    support@foodcampus.edu
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* ── Bottom Bar ── */}
                <div className="py-6 border-t border-white/6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-white/30 text-sm">
                        © {currentYear} <span className="text-white/60 font-semibold">Food Campus, IIT (ISM) Dhanbad</span>. All rights reserved.
                    </p>
                    <div className="flex gap-6 text-xs text-white/30">
                        {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((item) => (
                            <a key={item} href="#" className="hover:text-white/70 transition-colors">
                                {item}
                            </a>
                        ))}
                    </div>
                </div>

            </div>
        </footer>
    )
}
