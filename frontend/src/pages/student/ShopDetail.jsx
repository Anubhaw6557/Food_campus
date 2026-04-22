import { useState, useMemo, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Share2, Heart, Star, Clock, Store, MapPin,
  ChevronRight, Utensils, Info, Plus, Minus, MessageSquare,
  X, Check, AlertCircle, Edit3
} from 'lucide-react'
import { toast } from 'sonner'
import { useShop } from '../../hooks/useShop'
import { useShopMenu } from '../../hooks/useMenu'
import { useReviews, useCreateReview } from '../../hooks/useReviews'
import useAuthStore from '../../stores/useAuthStore'
import useCartStore from '../../stores/useCartStore'
import { getFullImageUrl } from '../../utils/image'
import { useFavourites, useToggleFavourite } from '../../hooks/useFavourites'

// ─── Utility Skeletons & Errors ──────────────────────────────────────────────

function PageSkeleton() {
  return (
    <div className="min-h-screen bg-bg-base">
      <div className="h-[40vh] w-full skeleton rounded-none" />
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 relative -mt-16 z-10 pb-20">
        <div className="bg-bg-surface p-6 rounded-2xl border border-border flex gap-6 items-end">
          <div className="w-24 h-24 rounded-full skeleton border-4 border-bg-surface shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="w-1/3 h-8 skeleton" />
            <div className="w-1/4 h-4 skeleton" />
          </div>
        </div>
        <div className="flex gap-4 mt-8 pb-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="w-24 h-10 skeleton rounded-full" />)}
        </div>
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-[140px] skeleton rounded-2xl" />)}
        </div>
      </div>
    </div>
  )
}

// ─── Sub-Components ─────────────────────────────────────────────────────────

function MenuItemCard({ item, onClickAdd }) {
  // Safe defaults if API missing fields
  const image = item.image_url || item.image

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className="glass-card p-4 sm:p-5 flex gap-4 h-full relative overflow-hidden group"
    >
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Tags */}
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${item.is_veg ? 'border-success' : 'border-danger'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${item.is_veg ? 'bg-success' : 'bg-danger'}`} />
            </div>
            {item.is_bestseller && (
              <span className="bg-warning/20 text-warning-light text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded flex items-center gap-1">
                <Star className="w-3 h-3 fill-warning-light" /> Bestseller
              </span>
            )}
          </div>
          <h3 className="font-display font-semibold text-lg leading-tight mb-1 group-hover:text-primary transition-colors">{item.name}</h3>
          <p className="font-semibold text-sm mb-2">₹{item.price}</p>
          <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">{item.description}</p>
        </div>

        <div className="mt-4">
          <button
            onClick={() => onClickAdd(item)}
            className="bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/20 hover:border-primary transition-all px-4 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-1 shrink-0 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </div>

      <div className="w-28 sm:w-36 h-28 sm:h-36 shrink-0 rounded-xl overflow-hidden bg-bg-surface border border-border shadow-inner relative">
        <img
          src={image ? getFullImageUrl(image) : `/images/shops/shop${(item.id % 3) || 3}.png`}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
    </motion.div>
  )
}

export default function ShopDetail() {
  const { foodCourtId, shopId } = useParams()
  const navigate = useNavigate()

  const { isAuthenticated } = useAuthStore()
  const addItemToCart = useCartStore((s) => s.addItem)

  // API Hooks
  const { data: shop, isLoading: isShopLoading, isError: isShopError } = useShop(shopId)
  const { data: menuItems, isLoading: isMenuLoading } = useShopMenu(shopId)
  const { data: reviews } = useReviews(shopId)
  const { data: userFavourites = [] } = useFavourites()
  const toggleFav = useToggleFavourite()

  // State
  const [activeCategory, setActiveCategory] = useState('')
  const [selectedItem, setSelectedItem] = useState(null) // For modal
  const [showReviewModal, setShowReviewModal] = useState(false)
  const isFavorite = userFavourites.some(f => f.shop === parseInt(shopId))

  const categoryRefs = useRef({})
  const headerRef = useRef(null)

  // Derived state: categories
  const categories = useMemo(() => {
    if (!menuItems?.length) return []
    const cats = [...new Set(menuItems.map(item => item.category || 'Other'))]
    return cats.sort()
  }, [menuItems])

  const menuByCategory = useMemo(() => {
    if (!menuItems?.length) return {}
    return menuItems.reduce((acc, item) => {
      const cat = item.category || 'Other'
      if (!acc[cat]) acc[cat] = []
      acc[cat].push(item)
      return acc
    }, {})
  }, [menuItems])

  // Set initial active category
  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0])
    }
  }, [categories, activeCategory])

  // Scroll spy for categories
  useEffect(() => {
    const handleScroll = () => {
      // Offset by navbar (70) + sticky tabs (~60) + some padding
      const scrollPosition = window.scrollY + 150

      let currentCategory = categories[0]
      for (const category of categories) {
        const element = categoryRefs.current[category]
        if (element && element.offsetTop <= scrollPosition) {
          currentCategory = category
        }
      }
      if (currentCategory && currentCategory !== activeCategory) {
        setActiveCategory(currentCategory)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [categories, activeCategory])

  const scrollToCategory = (category) => {
    const element = categoryRefs.current[category]
    if (element) {
      // Adjust scroll position to account for sticky header
      const yOffset = -140
      const y = element.getBoundingClientRect().top + window.scrollY + yOffset
      window.scrollTo({ top: y, behavior: 'smooth' })
      setActiveCategory(category)
    }
  }

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: shop?.name || 'Food Campus',
          text: `Check out ${shop?.name} on Food Campus!`,
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        toast.success("Link copied to clipboard!")
      }
    } catch (err) {
      console.log('Share failed', err)
    }
  }

  // Early returns
  if (isShopLoading || isMenuLoading) return <PageSkeleton />
  if (isShopError || !shop) return (
    <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center">
      <AlertCircle className="w-16 h-16 text-danger mb-4" />
      <h2 className="text-xl font-display font-semibold">Shop Not Found</h2>
      <button onClick={() => navigate(`/food-courts/${foodCourtId}`)} className="btn-primary mt-6">Go Back</button>
    </div>
  )

  const isOpen = shop.is_open !== false

  return (
    <div className="min-h-screen bg-bg-base relative pb-24">

      {/* ─── Shop Cover Parallax Header ──────────────────────────────────────── */}
      <div className="relative h-[30vh] sm:h-[40vh] md:h-[45vh] w-full bg-bg-surface" ref={headerRef}>
        <div className="absolute top-0 left-0 right-0 z-20 pt-20 px-4 md:px-6">
          <Link
            to={`/food-courts/${foodCourtId}`}
            className="w-10 h-10 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors border border-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
        </div>

        <img
          src={shop.image || shop.image_url ? getFullImageUrl(shop.image || shop.image_url) : `/images/shops/shop${(shop.id % 3) || 3}.png`}
          alt={shop.name}
          className={`w-full h-full object-cover ${!isOpen ? 'grayscale' : ''}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-base via-bg-base/60 to-transparent" />

        {!isOpen && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
            <span className="bg-danger px-6 py-2 rounded-xl text-white font-bold tracking-widest uppercase shadow-glow">Currently Closed</span>
          </div>
        )}
      </div>

      {/* ─── Shop Info Block ─────────────────────────────────────────────────── */}
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 relative z-10 -mt-16 sm:-mt-20">
        <div className="glass-card p-6 border border-border shadow-card backdrop-blur-2xl bg-bg-surface/90">
          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">

            {/* Logo */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl overflow-hidden bg-bg-elevated border-4 border-bg-surface shadow-lg relative">
              {shop.logo_url || shop.logo ? (
                <img src={getFullImageUrl(shop.logo_url || shop.logo)} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <Store className="w-10 h-10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-text-muted" />
              )}
            </div>

            {/* Details */}
            <div className="flex-1 w-full">
              <div className="flex justify-between items-start w-full">
                <div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-text-primary mb-1">{shop.name}</h1>
                  <p className="text-text-secondary text-sm sm:text-base flex items-center gap-1.5 mb-3">
                    <Utensils className="w-4 h-4 text-primary" /> {shop.cuisine || 'Multi-Cuisine'}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button onClick={handleShare} className="w-10 h-10 rounded-full glass border border-border flex items-center justify-center text-text-secondary hover:text-white transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setIsFavorite(!isFavorite)} className="w-10 h-10 rounded-full glass border border-border flex items-center justify-center group transition-colors">
                    <Heart className={`w-4 h-4 transition-colors ${isFavorite ? 'fill-danger-light text-danger-light' : 'text-text-secondary group-hover:text-danger-light'}`} />
                  </button>
                </div>
              </div>

              {/* Stats row */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm font-medium pt-2">
                <span className="flex items-center gap-1 bg-warning/20 text-warning-light px-2 py-1 rounded-md border border-warning/20">
                  <Star className="w-4 h-4 fill-warning-light" /> {shop.rating || '4.0'} ({reviews?.length || 0} reviews)
                </span>
                <span className="flex items-center gap-1 bg-bg-elevated text-text-primary px-2 py-1 rounded-md border border-border">
                  <Clock className="w-4 h-4 text-primary" /> {shop.delivery_time || '30 mins'}
                </span>
                <span className="flex items-center gap-1 bg-bg-elevated text-text-primary px-2 py-1 rounded-md border border-border">
                  Min ₹{shop.min_order_amount || 99}
                </span>
                {shop.promo && (
                  <span className="bg-primary/10 text-primary-light px-2 py-1 rounded-md border border-primary/20 flex items-center gap-1 font-bold text-xs uppercase tracking-wider">
                    Offer Applied
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Two Column Layout (Menu + Sidebar) ──────────────────────────────── */}
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 mt-8 flex flex-col lg:flex-row gap-8">

        {/* Left: Menu & Categories */}
        <div className="flex-1 w-full relative">

          {/* Sticky Tabs */}
          <div className="sticky top-[73px] z-30 pt-4 pb-2 bg-bg-base/90 backdrop-blur-xl -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="flex gap-1 overflow-x-auto scroll-hidden border-b border-border">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => scrollToCategory(cat)}
                  className={`px-4 py-3 font-semibold text-sm whitespace-nowrap transition-all border-b-2 ${activeCategory === cat
                    ? 'border-primary text-primary'
                    : 'border-transparent text-text-secondary hover:text-white'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Sections Component-mapped */}
          <div className="mt-8 space-y-12 min-h-screen">
            {!categories.length && (
              <div className="text-center p-12 glass-card">
                <Utensils className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <h3 className="text-xl font-display font-semibold mb-2">No menu available</h3>
                <p className="text-text-secondary">This shop hasn't added any items yet.</p>
              </div>
            )}

            {categories.map((cat) => (
              <div key={cat} ref={el => categoryRefs.current[cat] = el} className="scroll-mt-36">
                <h2 className="text-2xl font-display font-bold text-text-primary mb-6 flex items-center gap-3">
                  {cat}
                  <span className="text-xs font-medium bg-bg-surface border border-border px-2 py-1 rounded-full text-text-muted">
                    {menuByCategory[cat].length}
                  </span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 sm:gap-6">
                  {menuByCategory[cat].map((item) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      onClickAdd={(item) => {
                        if (isOpen) setSelectedItem({ ...item, quantity: 1, special_instructions: '' })
                        else toast.error("Shop is closed!")
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Reviews Sidebar (Desktop) */}
        <div className="lg:w-[350px] shrink-0 mt-8 lg:mt-0 space-y-6">
          <div className="sticky top-[93px]">
            <div className="glass-card p-6 border border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-lg flex items-center gap-2">
                  <Star className="w-5 h-5 text-warning-light fill-warning-light" />
                  Reviews
                </h3>
                <button
                  onClick={() => isAuthenticated ? setShowReviewModal(true) : navigate('/login')}
                  className="text-primary text-sm font-semibold hover:text-primary-light transition-colors"
                >
                  Write Review
                </button>
              </div>

              {reviews?.length > 0 ? (
                <div className="space-y-4 max-h-[600px] overflow-y-auto scroll-hidden pr-2">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="pb-4 border-b border-border/50 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold text-sm text-text-primary">{rev.user_name || 'Campus Student'}</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${i < rev.rating ? 'fill-warning-light text-warning-light' : 'text-text-muted/50'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-text-secondary leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MessageSquare className="w-8 h-8 text-border mx-auto mb-2" />
                  <p className="text-sm text-text-secondary">Be the first to review!</p>
                </div>
              )}
            </div>

            <div className="glass-card mt-6 p-6 border border-border flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Info className="w-6 h-6" />
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                If you have food allergies, please specify them in the special instructions before checking out.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Customize Modal ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedItem && (
          <CustomizeModal
            item={selectedItem}
            shop={shop}
            onClose={() => setSelectedItem(null)}
            onAdd={(finalItem) => {
              const res = addItemToCart({
                menuItemId: finalItem.id,
                name: finalItem.name,
                price: finalItem.finalPrice,
                shopId: shop.id,
                shopName: shop.name,
                image: finalItem.image_url || finalItem.image,
                quantity: finalItem.quantity,
                special_instructions: finalItem.special_instructions
              })
              if (res?.requiresClear) {
                toast.error('You have items from another shop. Clear your cart first in the Cart menu.')
              }
              setSelectedItem(null)
            }}
          />
        )}

        {showReviewModal && (
          <ReviewModal
            shopId={shop.id}
            onClose={() => setShowReviewModal(false)}
          />
        )}
      </AnimatePresence>

    </div>
  )
}

// ─── Modals Logic ─────────────────────────────────────────────────────────────

function CustomizeModal({ item, shop, onClose, onAdd }) {
  // State for customization (mock logic based on schema in prompt)
  const hasOptions = item.customizations?.options?.length > 0
  const hasAddons = item.customizations?.addons?.length > 0

  const [quantity, setQuantity] = useState(1)
  const [selectedOption, setSelectedOption] = useState(hasOptions ? item.customizations.options[0] : null)
  const [selectedAddons, setSelectedAddons] = useState([])
  const [instructions, setInstructions] = useState('')

  // Compute live price
  const addonsTotal = selectedAddons.reduce((sum, adn) => sum + adn.price, 0)
  const finalPrice = parseFloat(item.price) + addonsTotal
  const displayTotal = finalPrice * quantity

  const handleAddonToggle = (addon) => {
    setSelectedAddons(prev =>
      prev.find(a => a.name === addon.name)
        ? prev.filter(a => a.name !== addon.name)
        : [...prev, addon]
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 sm:p-6" onClick={onClose}>
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        onClick={e => e.stopPropagation()}
        className="bg-bg-card w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-border shadow-card overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="relative h-48 sm:h-56 shrink-0 bg-bg-surface">
          <img
            src={item.image_url || item.image
              ? getFullImageUrl(item.image_url || item.image)
              : `/images/shops/shop${(item.id % 3) || 3}.png`}
            alt={item.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = `/images/shops/shop${(item.id % 3) || 3}.png`
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-card to-transparent" />
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white/80 hover:text-white border border-white/10 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto scroll-hidden flex-1">
          <div className="flex justify-between items-start mb-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${item.is_veg ? 'border-success' : 'border-danger'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${item.is_veg ? 'bg-success' : 'bg-danger'}`} />
                </div>
                <h3 className="text-2xl font-display font-bold text-text-primary leading-tight">{item.name}</h3>
              </div>
              <p className="text-sm text-text-secondary line-clamp-2">{item.description}</p>
            </div>
            <span className="text-xl font-bold text-primary shrink-0">₹{item.price}</span>
          </div>

          <div className="w-full h-px bg-border my-6" />

          {/* Render Options (e.g. Spice Level) */}
          {hasOptions && (
            <div className="mb-6">
              <h4 className="font-semibold text-white mb-3 flex items-center justify-between">
                Variations
                <span className="bg-bg-elevated text-xs px-2 py-0.5 rounded text-text-muted">Required</span>
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {item.customizations.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSelectedOption(opt)}
                    className={`p-3 rounded-xl border text-sm font-medium transition-all text-left ${selectedOption === opt
                      ? 'border-primary bg-primary/10 text-primary shadow-[inset_0_0_0_1px_rgba(255,87,34,1)]'
                      : 'border-border bg-bg-surface text-text-secondary hover:border-border-hover'
                      }`}
                  >
                    <div className="flex justify-between items-center">
                      {opt}
                      {selectedOption === opt && <Check className="w-4 h-4" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Render Addons */}
          {hasAddons && (
            <div className="mb-6">
              <h4 className="font-semibold text-white mb-3">Add-ons</h4>
              <div className="space-y-2">
                {item.customizations.addons.map((addon) => {
                  const isSelected = selectedAddons.some(a => a.name === addon.name)
                  return (
                    <button
                      key={addon.name}
                      onClick={() => handleAddonToggle(addon)}
                      className="w-full flex justify-between items-center p-3 rounded-xl border border-border bg-bg-surface hover:bg-bg-elevated transition-colors text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${isSelected ? 'bg-primary border-primary' : 'border-text-muted bg-transparent'}`}>
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <span className="text-text-primary">{addon.name}</span>
                      </div>
                      <span className="text-text-secondary">+₹{addon.price}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="mb-4">
            <h4 className="font-semibold text-white mb-3">Special Instructions</h4>
            <textarea
              value={instructions}
              onChange={e => setInstructions(e.target.value)}
              placeholder="E.g., no onions, extra spicy..."
              className="w-full bg-bg-surface border border-border rounded-xl p-3 text-sm text-white placeholder:text-text-muted outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 resize-none h-20 transition-all"
            />
          </div>
        </div>

        {/* Footer / Actions */}
        <div className="border-t border-border bg-bg-elevated p-4 sm:p-6 shrink-0 flex items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-center gap-4 bg-bg-base rounded-xl border border-border h-12 px-2 shrink-0">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-8 h-8 flex items-center justify-center text-text-secondary hover:text-white transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-semibold text-lg w-4 text-center">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-8 h-8 flex items-center justify-center text-text-secondary hover:text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => onAdd({ ...item, finalPrice, quantity, special_instructions: instructions })}
            className="btn-primary w-full h-12 shadow-glow flex justify-between"
          >
            <span>Add item</span>
            <span className="opacity-90 font-mono">₹{displayTotal}</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}

function ReviewModal({ shopId, onClose }) {
  const { mutate: createReview, isPending } = useCreateReview()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!comment.trim()) return toast.error("Please enter a review.")
    createReview({ shop_id: shopId, rating, comment }, {
      onSuccess: () => onClose()
    })
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-bg-card w-full max-w-md rounded-2xl border border-border shadow-card overflow-hidden p-6 relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-text-muted hover:text-white transition">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-xl font-display font-semibold mb-6 flex items-center gap-2">
          <Edit3 className="w-5 h-5 text-primary" /> Write a Review
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-3">Overall Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="hover:scale-110 transition-transform"
                >
                  <Star className={`w-8 h-8 ${star <= rating ? 'fill-warning-light text-warning-light drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]' : 'text-text-muted/50'}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Your Feedback</label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="What did you like or dislike?"
              className="w-full bg-bg-surface border border-border rounded-xl p-3 text-sm text-white placeholder:text-text-muted outline-none focus:border-primary/50 resize-none h-32"
            />
          </div>

          <button disabled={isPending} type="submit" className="btn-primary w-full shadow-glow">
            {isPending ? 'Submitting...' : 'Post Review'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
