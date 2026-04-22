import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Trash2, Plus, Minus, ShoppingBag, Store,
  ArrowRight, Tag, Info
} from 'lucide-react'
import { toast } from 'sonner'
import useCartStore from '../../stores/useCartStore'

export default function Cart() {
  const navigate = useNavigate()

  // Zustand store properties
  const {
    items, shopId: currentShopId, shopName: currentShopName,
    removeItem, updateQuantity, clearCart,
    subtotal: getSubtotal, itemCount: getCartCount
  } = useCartStore()

  const subtotal = getSubtotal()
  const shipping = subtotal > 200 ? 0 : 40
  const tax = subtotal * 0.05
  const total = subtotal + shipping + tax
  const itemCount = getCartCount()

  const handleClearCart = () => {
    if (window.confirm("Are you sure you want to empty your cart?")) {
      clearCart()
      toast.success("Cart cleared")
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring' }}
          className="w-48 h-48 bg-primary/10 rounded-full flex items-center justify-center mb-8 shadow-[0_0_60px_rgba(255,87,34,0.15)] relative"
        >
          <ShoppingBag className="w-24 h-24 text-primary" />
          <motion.div
            animate={{ y: [-5, 5, -5] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-4 -right-4 bg-bg-surface p-3 rounded-2xl border border-border shadow-glass"
          >
            <Store className="w-8 h-8 text-text-secondary" />
          </motion.div>
        </motion.div>

        <h2 className="text-3xl font-display font-bold text-text-primary mb-3">Your cart is feeling light</h2>
        <p className="text-text-secondary mb-8 leading-relaxed">
          Looks like you haven't added anything to your cart yet. Discover delicious food around campus!
        </p>

        <Link to="/food-courts" className="btn-primary w-full shadow-glow py-4 text-base">
          Browse Food Courts
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-base pt-24 pb-20 px-4 md:px-6">
      <div className="max-w-[1200px] mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-full bg-bg-surface border border-border flex items-center justify-center hover:bg-bg-elevated transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-text-primary" />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-text-primary">Cart</h1>
              <p className="text-sm text-text-secondary">
                {itemCount} {itemCount === 1 ? 'item' : 'items'} from {currentShopName}
              </p>
            </div>
          </div>

          <button
            onClick={handleClearCart}
            className="flex items-center gap-2 text-danger hover:text-danger-light text-sm font-semibold transition-colors px-3 py-1.5 rounded-lg hover:bg-danger/10"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Empty Cart</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">

          {/* Left: Cart Items */}
          <div className="flex-1 w-full space-y-4">
            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <motion.div
                  key={item.cartItemId}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95, x: -50 }}
                  transition={{ duration: 0.2 }}
                  className="glass-card p-4 flex flex-col sm:flex-row gap-4 sm:items-center relative overflow-hidden"
                >
                  {/* Item Image */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden bg-bg-elevated">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-text-muted">
                        <Store className="w-8 h-8 opacity-30" />
                      </div>
                    )}
                  </div>

                  {/* Item Details */}
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-display font-semibold text-lg">{item.name}</h3>
                      <button
                        onClick={() => removeItem(item.cartItemId)}
                        className="text-text-muted hover:text-danger transition-colors p-1 -mr-1"
                      >
                        <XIcon />
                      </button>
                    </div>

                    <p className="font-mono text-primary font-semibold mb-2">₹{item.price}</p>

                    {item.special_instructions && (
                      <p className="text-xs text-text-secondary mb-3 flex items-start gap-1 bg-bg-surface p-2 rounded border border-border">
                        <Info className="w-3 h-3 mt-0.5 shrink-0" />
                        "{item.special_instructions}"
                      </p>
                    )}

                    {/* Controls */}
                    <div className="flex items-center gap-4 mt-auto">
                      <div className="flex items-center gap-3 bg-bg-surface rounded-lg border border-border p-1">
                        <button
                          onClick={() => updateQuantity(item.cartItemId, Math.max(1, item.quantity - 1))}
                          className="w-7 h-7 flex items-center justify-center bg-bg-elevated rounded hover:text-white transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-semibold text-sm w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center bg-bg-elevated rounded hover:text-white transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold ml-auto sm:ml-0 hidden sm:block">
                        Total: ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <Link
              to={`/food-courts/${currentShopId ? `?selected=${currentShopId}` : ''}`}
              className="inline-flex items-center gap-2 text-primary hover:text-primary-light transition-colors text-sm font-semibold py-4"
            >
              <ArrowLeft className="w-4 h-4" /> Add more items
            </Link>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:w-[400px] shrink-0">
            <div className="glass-card p-6 border border-border sticky top-[100px]">
              <h3 className="text-xl font-display font-bold mb-6">Order Summary</h3>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal ({itemCount} items)</span>
                  <span className="text-text-primary font-mono font-medium">₹{subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-text-secondary">
                  <span className="flex items-center gap-1">
                    Delivery Fee
                    <Info className="w-3 h-3" title="Free delivery on orders over ₹200" />
                  </span>
                  {shipping === 0 ? (
                    <span className="text-success font-semibold">Free</span>
                  ) : (
                    <span className="text-text-primary font-mono font-medium">₹{shipping.toFixed(2)}</span>
                  )}
                </div>

                <div className="flex justify-between text-text-secondary">
                  <span>Taxes (5%)</span>
                  <span className="text-text-primary font-mono font-medium">₹{tax.toFixed(2)}</span>
                </div>
              </div>

              <div className="h-px w-full bg-border border-dashed mb-6" />

              <div className="flex justify-between items-end mb-8">
                <span className="text-lg font-semibold">Total</span>
                <div className="text-right">
                  <span className="text-2xl font-display font-bold text-primary block">₹{total.toFixed(2)}</span>
                  {shipping === 0 && <span className="text-xs text-success font-medium">Includes Free Delivery</span>}
                </div>
              </div>

              <Link to="/checkout" className="btn-primary w-full shadow-glow flex justify-between">
                <span>Checkout</span>
                <ArrowRight className="w-5 h-5" />
              </Link>

              <div className="mt-6 bg-warning/10 border border-warning/20 p-4 rounded-xl flex items-start gap-3">
                <Tag className="w-5 h-5 text-warning shrink-0 mt-0.5" />
                <p className="text-xs text-warning-light leading-relaxed">
                  Have a coupon code? You can apply it in the next step during checkout.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function XIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  )
}
