"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Check, ShoppingBag } from "lucide-react"
import { useCart } from "./CartContext"

export function AddToCartButton({
  productId,
  label = "Agregar al carrito",
  goToCart = false,
  variant = "primary",
  className = "",
}: {
  productId: string
  label?: string
  goToCart?: boolean
  variant?: "primary" | "secondary"
  className?: string
}) {
  const router = useRouter()
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  function handleClick() {
    addItem(productId, 1)
    if (goToCart) {
      router.push("/carrito")
      return
    }
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  const baseStyles =
    variant === "primary"
      ? "bg-slate-900 text-white hover:bg-slate-800"
      : "border border-slate-300 bg-white text-slate-900 hover:border-slate-400 hover:bg-slate-50"

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition ${baseStyles} ${className}`}
    >
      {added ? (
        <>
          <Check className="h-4 w-4 text-emerald-400" />
          Agregado al carrito
        </>
      ) : (
        <>
          <ShoppingBag className="h-4 w-4" />
          {label}
        </>
      )}
    </button>
  )
}
