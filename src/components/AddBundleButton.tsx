"use client"

import { useRouter } from "next/navigation"
import { ShoppingBag } from "lucide-react"
import { useCart } from "./CartContext"

export function AddBundleButton({
  productIds,
  label = "Agregar pack al carrito",
  className = "bg-slate-900 text-white hover:bg-slate-800",
}: {
  productIds: string[]
  label?: string
  className?: string
}) {
  const router = useRouter()
  const { items, addItem } = useCart()

  function handleClick() {
    for (const id of productIds) {
      const alreadyInCart = items.some((i) => i.productId === id)
      if (!alreadyInCart) {
        addItem(id, 1)
      }
    }
    router.push("/carrito")
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition ${className}`}
    >
      <ShoppingBag className="h-4 w-4" />
      {label}
    </button>
  )
}
