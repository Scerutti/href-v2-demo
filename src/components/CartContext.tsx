"use client"

import { createContext, useContext, useEffect, useState } from "react"

export type CartItem = {
  productId: string
  quantity: number
}

type CartContextValue = {
  items: CartItem[]
  totalItems: number
  lastAddedNotice: string | null
  dismissNotice: () => void
  addItem: (productId: string, quantity?: number) => void
  updateQty: (productId: string, delta: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
}

const STORAGE_KEY = "href_v2_cart"

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [lastAddedNotice, setLastAddedNotice] = useState<string | null>(null)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          setItems(parsed)
        }
      }
    } catch {
      // ignorar errores de storage
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignorar
    }
  }, [items, hydrated])

  function addItem(productId: string, quantity = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId)
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
        )
      }
      return [...prev, { productId, quantity }]
    })
    setLastAddedNotice("Producto agregado al carrito.")
  }

  useEffect(() => {
    if (!lastAddedNotice) return
    const t = setTimeout(() => setLastAddedNotice(null), 4000)
    return () => clearTimeout(t)
  }, [lastAddedNotice])

  function updateQty(productId: string, delta: number) {
    setItems((prev) =>
      prev
        .map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    )
  }

  function removeItem(productId: string) {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }

  function clearCart() {
    setItems([])
  }

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        lastAddedNotice,
        dismissNotice: () => setLastAddedNotice(null),
        addItem,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error("useCart debe utilizarse dentro de CartProvider")
  }
  return ctx
}
