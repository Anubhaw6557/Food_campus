import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { toast } from 'sonner'

// ─── Cart Store ───────────────────────────────────────────────────────────────
/**
 * Cart is persisted to localStorage.
 * IMPORTANT: The cart is SHOP-scoped — you cannot mix items from different shops.
 * Attempting to add from a different shop prompts the user to clear the cart first.
 */
const useCartStore = create(
    persist(
        (set, get) => ({
            // ── State ─────────────────────────────────────────────────────────────
            items: [],   // CartItem[]
            shopId: null, // number — the single shop this cart belongs to
            shopName: '',   // string — for display
            couponCode: null, // string | null
            discount: 0,    // percentage

            // ── Derived computations ──────────────────────────────────────────────
            itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

            subtotal: () =>
                get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

            total: () => {
                const sub = get().subtotal()
                const disc = get().discount
                return sub - (sub * disc) / 100
            },

            /** True if any item from this id is in the cart */
            hasItem: (menuItemId) =>
                get().items.some((i) => i.menuItemId === menuItemId),

            /** Returns the cart quantity for a given menu item */
            getQuantity: (menuItemId) =>
                get().items.find((i) => i.menuItemId === menuItemId)?.quantity ?? 0,

            isEmpty: () => get().items.length === 0,

            // ── Actions ───────────────────────────────────────────────────────────

            /**
             * addItem — add or increment a menu item in the cart.
             *
             * @param {object} item
             * @param {number} item.menuItemId
             * @param {string} item.name
             * @param {number} item.price
             * @param {string} [item.image]
             * @param {number} item.shopId
             * @param {string} item.shopName
             * @param {number} [item.quantity]  defaults to 1
             *
             * Returns { success: boolean, requiresClear?: boolean }
             */
            addItem: (item) => {
                const state = get()
                const qty = item.quantity ?? 1

                // Shop-scope guard
                if (state.shopId && state.shopId !== item.shopId && state.items.length > 0) {
                    // Return a signal — the UI should ask the user to confirm clearing
                    return { success: false, requiresClear: true, newShop: item }
                }

                const existing = state.items.find((i) => i.menuItemId === item.menuItemId)
                if (existing) {
                    set({
                        items: state.items.map((i) =>
                            i.menuItemId === item.menuItemId
                                ? { ...i, quantity: i.quantity + qty }
                                : i
                        ),
                    })
                } else {
                    set({
                        shopId: item.shopId,
                        shopName: item.shopName,
                        items: [...state.items, { ...item, quantity: qty }],
                    })
                }

                toast.success(`${item.name} added to cart`, { duration: 1800 })
                return { success: true }
            },

            /**
             * removeItem — remove a menu item entirely.
             */
            removeItem: (menuItemId) => {
                const items = get().items.filter((i) => i.menuItemId !== menuItemId)
                set({
                    items,
                    ...(items.length === 0 ? { shopId: null, shopName: '' } : {}),
                })
            },

            /**
             * updateQuantity — set quantity directly (use 0 to remove).
             */
            updateQuantity: (menuItemId, quantity) => {
                if (quantity <= 0) {
                    get().removeItem(menuItemId)
                    return
                }
                set({
                    items: get().items.map((i) =>
                        i.menuItemId === menuItemId ? { ...i, quantity } : i
                    ),
                })
            },

            /**
             * increment / decrement helpers
             */
            increment: (menuItemId) => {
                const item = get().items.find((i) => i.menuItemId === menuItemId)
                if (item) get().updateQuantity(menuItemId, item.quantity + 1)
            },

            decrement: (menuItemId) => {
                const item = get().items.find((i) => i.menuItemId === menuItemId)
                if (item) get().updateQuantity(menuItemId, item.quantity - 1)
            },

            /**
             * clearCart — empty everything (called after order placed or shop switch).
             */
            clearCart: () => {
                set({ items: [], shopId: null, shopName: '', couponCode: null, discount: 0 })
                toast.info('Cart cleared.')
            },

            /**
             * clearAndAdd — clear the cart, then add the new item.
             * Used when the user confirms switching shops.
             */
            clearAndAdd: (item) => {
                set({ items: [], shopId: null, shopName: '', couponCode: null, discount: 0 })
                get().addItem(item)
            },

            /**
             * applyCoupon — simple client-side coupon placeholder.
             * In production you'd validate this on the backend.
             */
            applyCoupon: (code, discountPercent) => {
                set({ couponCode: code, discount: discountPercent })
                toast.success(`Coupon "${code}" applied — ${discountPercent}% off!`)
            },

            removeCoupon: () => {
                set({ couponCode: null, discount: 0 })
                toast.info('Coupon removed.')
            },

            /**
             * Build the payload shape expected by POST /api/orders/
             */
            buildOrderPayload: (additionalData = {}) => {
                const { shopId, items, couponCode } = get()
                return {
                    shop: shopId,
                    items: items.map((i) => ({
                        menu_item: i.menuItemId,
                        quantity: i.quantity,
                    })),
                    coupon_code: couponCode,
                    ...additionalData,
                }
            },
        }),

        {
            name: 'fc-cart',
            storage: createJSONStorage(() => localStorage),
        }
    )
)

export default useCartStore
