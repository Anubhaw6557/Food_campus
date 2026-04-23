import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
    ArrowLeft, Check, CreditCard, Banknote, MapPin,
    Smartphone, Building, DoorOpen, Phone, Info,
    Loader2, BadgeCheck, Star, Home, Navigation, BookOpen,
    LocateFixed, Crosshair
} from 'lucide-react'
import { toast } from 'sonner'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import useCartStore from '../../stores/useCartStore'
import useAuthStore from '../../stores/useAuthStore'
import { useCreateOrder, useCreateRazorpayOrder, useVerifyPayment } from '../../hooks/useOrders'
import { useAddresses } from '../../hooks/useAddresses'
import { getFullImageUrl } from '../../utils/image'

// ── Custom marker icon for pin drop ──
const pinIcon = L.divIcon({
    html: `<div class="w-8 h-8 flex items-center justify-center">
             <div class="w-5 h-5 bg-primary rounded-full border-2 border-white shadow-[0_0_12px_rgba(255,87,34,0.5)]"></div>
           </div>`,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
})

// ── Map click handler ──
function CheckoutMapClick({ onLocationSelect }) {
    useMapEvents({
        click(e) {
            onLocationSelect(e.latlng.lat, e.latlng.lng)
        },
    })
    return null
}

const addressSchema = z.object({
    fullName: z.string().min(2, "Full name is required"),
    phone: z.string().regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
    hostel: z.string().min(1, "Hostel Name (e.g., Jasper, Amber) is required"),
    room: z.string().min(1, "Room number is required"),
    instructions: z.string().optional()
})

const PAYMENT_METHODS = [
    { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm)', icon: Smartphone },
    { id: 'CARD', label: 'Credit / Debit Card', icon: CreditCard },
    { id: 'NETBANKING', label: 'Net Banking', icon: Building },
    { id: 'COD', label: 'Cash on Delivery', icon: Banknote },
]

export default function Checkout() {
    const navigate = useNavigate()
    const { user } = useAuthStore()

    // Cart payload
    const { items, shopId: currentShopId, subtotal: getSubtotal, buildOrderPayload, clearCart } = useCartStore()

    // Local state
    const [step, setStep] = useState(1) // 1: Address, 2: Payment, 3: Review
    const [orderType, setOrderType] = useState('DELIVERY') // 'DELIVERY' or 'PICKUP'
    const [addressData, setAddressData] = useState(null)
    const [paymentMethod, setPaymentMethod] = useState('UPI')
    const [isSuccess, setIsSuccess] = useState(false)
    const isSuccessRef = useRef(false)

    // API Hooks
    const createOrder = useCreateOrder()
    const initRazorpay = useCreateRazorpayOrder()
    const verifyPayment = useVerifyPayment()
    const { data: savedAddresses = [] } = useAddresses()
    const [selectedSavedAddr, setSelectedSavedAddr] = useState(null)
    const [checkoutLocation, setCheckoutLocation] = useState({ latitude: null, longitude: null })

    const LABEL_ICONS = { Home, Hostel: Building, Library: BookOpen, Other: Navigation }

    // React Hook Form
    const { register, handleSubmit, setValue, formState: { errors, isValid } } = useForm({
        resolver: zodResolver(addressSchema),
        mode: 'onChange',
        defaultValues: {
            fullName: user?.full_name || '',
            phone: user?.phone || '',
            hostel: '',
            room: '',
            instructions: ''
        }
    })

    // Prevent accessing checkout if cart is empty, UNLESS order just succeeded
    useEffect(() => {
        if (items.length === 0 && !isSuccessRef.current) {
            toast.error('Your cart is empty.')
            navigate('/cart')
        }
    }, [items, navigate])

    const subtotal = getSubtotal()
    const deliveryFee = orderType === 'PICKUP' ? 0 : (subtotal > 200 ? 0 : 40)
    const tax = subtotal * 0.05
    const total = subtotal + deliveryFee + tax

    // Handlers
    const handleAddressSubmit = (data) => {
        setAddressData({
            ...data,
            latitude: orderType === 'PICKUP' ? null : (checkoutLocation.latitude ? parseFloat(Number(checkoutLocation.latitude).toFixed(6)) : null),
            longitude: orderType === 'PICKUP' ? null : (checkoutLocation.longitude ? parseFloat(Number(checkoutLocation.longitude).toFixed(6)) : null),
        })
        setStep(2)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleUseSavedAddress = (addr) => {
        setSelectedSavedAddr(addr.id)
        setValue('fullName', addr.full_name)
        setValue('phone', addr.phone)
        setValue('hostel', addr.hostel_block)
        setValue('room', addr.room_number)
        setValue('instructions', addr.instructions || '')
        setCheckoutLocation({
            latitude: addr.latitude || null,
            longitude: addr.longitude || null,
        })
    }

    const handlePlaceOrder = async () => {
        try {
            // Build complete order payload
            const deliveryParams = orderType === 'PICKUP' 
                ? { delivery_address: 'Self Pickup', delivery_latitude: null, delivery_longitude: null }
                : { 
                    delivery_address: `${addressData.hostel}, Room ${addressData.room}`,
                    delivery_latitude: checkoutLocation.latitude ? parseFloat(Number(checkoutLocation.latitude).toFixed(6)) : null,
                    delivery_longitude: checkoutLocation.longitude ? parseFloat(Number(checkoutLocation.longitude).toFixed(6)) : null,
                }
                
            const orderPayload = buildOrderPayload({
                ...deliveryParams,
                contact_number: addressData.phone,
                delivery_instructions: addressData.instructions || '',
                payment_method: paymentMethod === 'COD' ? 'COD' : 'ONLINE',
            })

            const orderRes = await createOrder.mutateAsync(orderPayload)

            if (paymentMethod === 'COD') {
                isSuccessRef.current = true
                setIsSuccess(true)
                toast.success("Order Placed Successfully! An agent has been notified.")
                clearCart()
                navigate(`/order-success/${orderRes.id || 'DEMO-123'}`)
                return
            }

            // 2. Online Payment Pipeline (Razorpay)
            const razorpayData = await initRazorpay.mutateAsync(orderRes.id)

            const options = {
                key: razorpayData.razorpay_key_id,
                amount: razorpayData.amount,
                currency: razorpayData.currency,
                name: 'CampusBite',
                description: `Order #${razorpayData.order_number || orderRes.id}`,
                // image: 'your_logo_url_here',
                order_id: razorpayData.razorpay_order_id,
                handler: async (response) => {
                    // 3. Verify Payment
                    try {
                        isSuccessRef.current = true
                        setIsSuccess(true)
                        await verifyPayment.mutateAsync({
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature
                        })
                        toast.success("Payment Successful! Order Confirmed.")
                        clearCart()
                        navigate(`/order-success/${orderRes.id}`)
                    } catch (err) {
                        isSuccessRef.current = false
                        setIsSuccess(false)
                        console.error("Verification failed", err)
                        // Note: the hook's onError handles the toast
                    }
                },
                prefill: {
                    name: addressData.fullName,
                    contact: addressData.phone,
                    email: user?.email || '',
                },
                theme: {
                    color: '#6366F1' // Primary orange
                }
            }

            if (window.Razorpay) {
                const rzp = new window.Razorpay(options)

                rzp.on('payment.failed', function (response) {
                    toast.error(`Payment failed: ${response.error.description}`)
                })

                rzp.open()
            } else {
                toast.error("Razorpay SDK not loaded. Can't process online payment.")
            }

        } catch (err) {
            console.error(err)
            toast.error(err?.message || "Something went wrong during checkout.")
        }
    }

    // Calculate generic active progress width for progress bar
    const progressWidth = step === 1 ? '33%' : step === 2 ? '66%' : '100%'

    if (items.length === 0 && !isSuccess) return null

    return (
        <div className="min-h-screen bg-bg-base pt-20 sm:pt-24 pb-20 px-4 md:px-6">
            <div className="max-w-[1000px] mx-auto">

                {/* Header & Progress */}
                <div className="mb-8">
                    <div className="flex items-center gap-4 mb-6">
                        <button
                            onClick={() => step > 1 ? setStep(step - 1) : navigate('/cart')}
                            className="w-10 h-10 rounded-full glass border border-border flex items-center justify-center hover:bg-bg-elevated transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-display font-bold">Checkout</h1>
                            <p className="text-text-secondary text-sm">Secure checkout</p>
                        </div>
                    </div>

                    <div className="bg-bg-surface h-2 rounded-full overflow-hidden border border-border">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: progressWidth }}
                            transition={{ duration: 0.5, ease: "easeInOut" }}
                            className="h-full bg-gradient-to-r from-primary to-indigo-400"
                        />
                    </div>
                    <div className="flex justify-between mt-2 text-xs font-semibold text-text-muted px-1">
                        <span className={step >= 1 ? 'text-primary' : ''}>Address</span>
                        <span className={step >= 2 ? 'text-primary' : ''}>Payment</span>
                        <span className={step >= 3 ? 'text-primary' : ''}>Review</span>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Main Content Area */}
                    <div className="flex-1 space-y-6">
                        <AnimatePresence mode="wait">

                            {/* Step 1: Address */}
                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="glass-card p-6 sm:p-8"
                                >
                                    <h2 className="text-xl font-display font-bold flex items-center gap-2 mb-6">
                                        <MapPin className="text-primary w-5 h-5" /> Delivery Details
                                    </h2>

                                    {/* Order Type Toggle */}
                                    <div className="flex bg-bg-surface p-1 rounded-xl border border-border mb-6">
                                        <button
                                            type="button"
                                            onClick={() => setOrderType('DELIVERY')}
                                            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${orderType === 'DELIVERY' ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:text-text-primary'}`}
                                        >
                                            Campus Delivery
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOrderType('PICKUP')
                                                setValue('hostel', 'Self Pickup')
                                                setValue('room', 'N/A')
                                            }}
                                            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${orderType === 'PICKUP' ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:text-text-primary'}`}
                                        >
                                            Self Pickup
                                        </button>
                                    </div>

                                    {/* ── Saved Address Quick-Select ── */}
                                    {orderType === 'DELIVERY' && savedAddresses.length > 0 && (
                                        <div className="mb-6">
                                            <p className="text-xs font-bold text-text-muted uppercase tracking-widest mb-3">Saved Addresses</p>
                                            <div className="flex flex-col gap-2">
                                                {savedAddresses.map(addr => {
                                                    const LIcon = LABEL_ICONS[addr.label] || Navigation
                                                    const selected = selectedSavedAddr === addr.id
                                                    return (
                                                        <button
                                                            key={addr.id}
                                                            type="button"
                                                            onClick={() => handleUseSavedAddress(addr)}
                                                            className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${selected
                                                                    ? 'bg-primary/10 border-primary/40 shadow-[inset_0_0_0_1px_rgba(255,87,34,0.5)]'
                                                                    : 'bg-bg-surface border-border hover:border-border-hover'
                                                                }`}
                                                        >
                                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${selected ? 'bg-primary/15' : 'bg-bg-elevated'
                                                                }`}>
                                                                <LIcon className={`w-4 h-4 ${selected ? 'text-primary' : 'text-text-muted'}`} />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-2">
                                                                    <p className={`text-sm font-bold ${selected ? 'text-primary' : 'text-text-primary'}`}>{addr.label}</p>
                                                                    {addr.is_default && <Star className="w-3 h-3 fill-primary text-primary" />}
                                                                </div>
                                                                <p className="text-xs text-text-muted truncate">{addr.hostel_block}, Room {addr.room_number}</p>
                                                            </div>
                                                            {selected && <Check className="w-4 h-4 text-primary shrink-0" />}
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                            <div className="flex items-center gap-3 my-4">
                                                <div className="flex-1 h-px bg-border" />
                                                <span className="text-xs text-text-muted">or fill manually</span>
                                                <div className="flex-1 h-px bg-border" />
                                            </div>
                                        </div>
                                    )}

                                    <form onSubmit={handleSubmit(handleAddressSubmit)} className="space-y-5">
                                        <div className="grid sm:grid-cols-2 gap-5">
                                            {/* Name */}
                                            <div className="relative">
                                                <input
                                                    {...register('fullName')}
                                                    placeholder=" "
                                                    className={`input-field peer pl-10 ${errors.fullName ? '!border-danger focus:ring-danger/20' : ''}`}
                                                />
                                                <label className="input-label">Full Name</label>
                                                <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                                {errors.fullName && <p className="mt-1 text-xs text-danger">{errors.fullName.message}</p>}
                                            </div>

                                            {/* Phone */}
                                            <div className="relative">
                                                <input
                                                    {...register('phone')}
                                                    type="tel"
                                                    maxLength={10}
                                                    placeholder=" "
                                                    className={`input-field peer pl-10 ${errors.phone ? '!border-danger focus:ring-danger/20' : ''}`}
                                                />
                                                <label className="input-label">Phone Number</label>
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                                {errors.phone && <p className="mt-1 text-xs text-danger">{errors.phone.message}</p>}
                                            </div>

                                            {/* Conditionally hide Hostel and Room if Pickup */}
                                            {orderType === 'DELIVERY' && (
                                                <>
                                                    {/* Hostel */}
                                            <div className="relative">
                                                <input
                                                    {...register('hostel')}
                                                    placeholder=" "
                                                    className={`input-field peer pl-10 ${errors.hostel ? '!border-danger focus:ring-danger/20' : ''}`}
                                                />
                                                <label className="input-label">IIT ISM Hostel</label>
                                                <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                                {errors.hostel && <p className="mt-1 text-xs text-danger">{errors.hostel.message}</p>}
                                            </div>

                                                    {/* Room */}
                                                    <div className="relative">
                                                        <input
                                                            {...register('room')}
                                                            placeholder=" "
                                                            className={`input-field peer pl-10 ${errors.room ? '!border-danger focus:ring-danger/20' : ''}`}
                                                        />
                                                        <label className="input-label">Room Number</label>
                                                        <DoorOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                                        {errors.room && <p className="mt-1 text-xs text-danger">{errors.room.message}</p>}
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        <div className="relative mt-2">
                                            <textarea
                                                {...register('instructions')}
                                                placeholder=" "
                                                className="input-field peer min-h-[100px] resize-none pt-4"
                                            />
                                            <label className="input-label">Delivery Instructions (Optional)</label>
                                        </div>

                                        {/* ── Location Picker ── */}
                                        {orderType === 'DELIVERY' && (
                                            <div className="mt-4">
                                                <div className="flex items-center justify-between mb-2">
                                                <label className="text-[11px] font-bold text-text-muted uppercase tracking-widest">
                                                    📍 Pin Your Delivery Location
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (!navigator.geolocation) {
                                                            toast.error('Geolocation not supported')
                                                            return
                                                        }
                                                        toast.loading('Getting location...', { id: 'geo-checkout' })
                                                        navigator.geolocation.getCurrentPosition(
                                                            (pos) => {
                                                                setCheckoutLocation({
                                                                    latitude: pos.coords.latitude,
                                                                    longitude: pos.coords.longitude,
                                                                })
                                                                toast.success('Location captured!', { id: 'geo-checkout' })
                                                            },
                                                            () => toast.error('Could not get location.', { id: 'geo-checkout' }),
                                                            { enableHighAccuracy: true, timeout: 10000 }
                                                        )
                                                    }}
                                                    className="flex items-center gap-1.5 text-[11px] font-bold text-primary bg-primary/10 hover:bg-primary/15 border border-primary/25 px-2.5 py-1 rounded-lg transition-all"
                                                >
                                                    <LocateFixed className="w-3 h-3" /> Use My Location
                                                </button>
                                            </div>

                                            <div className="h-[180px] rounded-xl overflow-hidden border border-white/10 relative z-0">
                                                <MapContainer
                                                    center={
                                                        checkoutLocation.latitude && checkoutLocation.longitude
                                                            ? [checkoutLocation.latitude, checkoutLocation.longitude]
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
                                                    <CheckoutMapClick
                                                        onLocationSelect={(lat, lng) => setCheckoutLocation({ latitude: lat, longitude: lng })}
                                                    />
                                                    {checkoutLocation.latitude && checkoutLocation.longitude && (
                                                        <Marker
                                                            position={[checkoutLocation.latitude, checkoutLocation.longitude]}
                                                            icon={pinIcon}
                                                        />
                                                    )}
                                                </MapContainer>
                                            </div>

                                            {checkoutLocation.latitude && checkoutLocation.longitude ? (
                                                <p className="text-[11px] text-success mt-1.5 flex items-center gap-1 font-semibold">
                                                    <Crosshair className="w-3 h-3" />
                                                    Location set: {Number(checkoutLocation.latitude).toFixed(5)}, {Number(checkoutLocation.longitude).toFixed(5)}
                                                </p>
                                            ) : (
                                                <p className="text-[11px] text-text-muted mt-1.5">
                                                    Tap the map or use the button to pin your delivery spot
                                                </p>
                                                )}
                                            </div>
                                        )}

                                        <div className="pt-6">
                                            <button
                                                type="submit"
                                                disabled={!isValid}
                                                className="btn-primary w-full shadow-glow disabled:opacity-50 disabled:shadow-none"
                                            >
                                                Continue to Payment <Check className="w-5 h-5 ml-2" />
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            )}

                            {/* Step 2: Payment */}
                            {step === 2 && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="space-y-6"
                                >
                                    <div className="glass-card p-6 sm:p-8">
                                        <h2 className="text-xl font-display font-bold flex items-center gap-2 mb-6">
                                            <CreditCard className="text-primary w-5 h-5" /> Select Payment Method
                                        </h2>

                                        <div className="space-y-3">
                                            {PAYMENT_METHODS.map((method) => {
                                                const isSelected = paymentMethod === method.id
                                                return (
                                                    <button
                                                        key={method.id}
                                                        onClick={() => setPaymentMethod(method.id)}
                                                        className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${isSelected
                                                            ? 'bg-primary/10 border-primary shadow-[inset_0_0_0_1px_rgba(255,87,34,1)]'
                                                            : 'bg-bg-surface border-border hover:border-border-hover'
                                                            }`}
                                                    >
                                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-primary' : 'border-text-muted'}`}>
                                                            {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                                                        </div>
                                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-primary text-white' : 'bg-bg-elevated text-text-secondary'}`}>
                                                            <method.icon className="w-5 h-5" />
                                                        </div>
                                                        <span className={`font-semibold ${isSelected ? 'text-primary' : 'text-text-primary'}`}>{method.label}</span>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-4">
                                        <button
                                            onClick={() => setStep(1)}
                                            className="btn-ghost"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={() => setStep(3)}
                                            className="btn-primary flex-1 shadow-glow"
                                        >
                                            Review Order <ArrowLeft className="w-5 h-5 ml-2 rotate-180" />
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 3: Review */}
                            {step === 3 && (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                    className="space-y-6"
                                >
                                    <div className="glass-card p-6 border border-primary/20 bg-gradient-to-br from-bg-surface to-primary/5">
                                        <h2 className="text-xl font-display font-bold flex items-center gap-2 mb-6">
                                            <BadgeCheck className="text-primary w-6 h-6" /> Confirm Details
                                        </h2>

                                        <div className="grid sm:grid-cols-2 gap-6 p-4 bg-bg-base/50 rounded-xl border border-border mb-6">
                                            <div>
                                                <p className="text-xs text-text-muted uppercase tracking-wider font-bold mb-1">Delivering To</p>
                                                <p className="font-semibold">{addressData?.fullName} ({addressData?.phone})</p>
                                                <p className="text-sm text-text-secondary mt-0.5">
                                                    {orderType === 'PICKUP' ? '🏃 Self Pickup' : `${addressData?.hostel}, Room ${addressData?.room}`}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-text-muted uppercase tracking-wider font-bold mb-1">Paying Via</p>
                                                <p className="font-semibold flex items-center gap-2">
                                                    <CreditCard className="w-4 h-4 text-primary" /> {PAYMENT_METHODS.find(m => m.id === paymentMethod)?.label}
                                                </p>
                                                {paymentMethod !== 'COD' && (
                                                    <p className="text-xs text-success mt-1">You will be securely redirected to Razorpay.</p>
                                                )}
                                            </div>
                                        </div>

                                        <p className="text-sm text-text-secondary bg-black/20 p-4 border border-white/5 rounded-xl mb-6">
                                            <Info className="w-4 h-4 inline-block mr-1 -mt-0.5" />
                                            By clicking complete order, you agree to Food Campus terms of service. Food cannot be cancelled once preparation begins.
                                        </p>

                                        <div className="flex flex-col sm:flex-row gap-4">
                                            <button
                                                onClick={() => setStep(2)}
                                                className="btn-ghost"
                                                disabled={createOrder.isPending || initRazorpay.isPending}
                                            >
                                                Edit Details
                                            </button>
                                            <button
                                                onClick={handlePlaceOrder}
                                                className="btn-primary flex-1 shadow-glow group"
                                                disabled={createOrder.isPending || initRazorpay.isPending}
                                            >
                                                {createOrder.isPending || initRazorpay.isPending ? (
                                                    <>Processing <Loader2 className="w-5 h-5 ml-2 animate-spin" /></>
                                                ) : (
                                                    <>Complete Order <Check className="w-5 h-5 ml-2 group-hover:scale-125 transition-transform" /></>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Right: Order Summary Sidebar */}
                    <div className="lg:w-[350px] shrink-0">
                        <div className="glass-card border border-border sticky top-[100px] overflow-hidden">
                            <div className="p-5 border-b border-border bg-bg-surface/50">
                                <h3 className="font-display font-bold">Summary ({items.length} items)</h3>
                            </div>

                            <div className="p-5 space-y-3 max-h-[300px] overflow-y-auto scroll-hidden border-b border-border bg-black/10">
                                {items.map(item => (
                                    <div key={item.cartItemId} className="flex justify-between items-start gap-4">
                                        <div>
                                            <p className="text-sm font-semibold line-clamp-1">{item.name}</p>
                                            <p className="text-xs text-text-secondary">Qty: {item.quantity}</p>
                                        </div>
                                        <span className="text-sm font-mono whitespace-nowrap">₹{(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="p-5 space-y-3">
                                <div className="flex justify-between text-sm text-text-secondary">
                                    <span>Subtotal</span>
                                    <span className="font-mono">₹{subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-text-secondary">
                                    <span>Delivery</span>
                                    <span className="font-mono">{deliveryFee === 0 ? 'Free' : `₹${deliveryFee.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between text-sm text-text-secondary">
                                    <span>Tax (5%)</span>
                                    <span className="font-mono">₹{tax.toFixed(2)}</span>
                                </div>

                                <div className="h-px bg-border my-2 block" />

                                <div className="flex justify-between items-center text-lg font-bold">
                                    <span>Total</span>
                                    <span className="text-primary font-mono text-xl">₹{total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}
