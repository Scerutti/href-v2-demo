"use client"

import { usePathname } from "next/navigation"
import { MessageCircle } from "lucide-react"
import { whatsappUrl } from "@/lib/site-config"

function getContextualMessage(pathname: string): string {
  if (pathname.startsWith("/pos")) {
    return "Hola! Estaba viendo HREF POS en la web y quiero coordinar una demo en vivo de 15 minutos."
  }
  if (pathname.startsWith("/productos")) {
    return "Hola! Quiero consultar por Gestor de Stock / Ecommerce (y el Pack combinado)."
  }
  if (pathname.startsWith("/carrito")) {
    return "Hola! Tengo una consulta antes de generar mi solicitud en el carrito."
  }
  return "Hola! Quiero consultar por los sistemas de HREF Digital Solutions."
}

export function WhatsAppFloat() {
  const pathname = usePathname()
  const href = whatsappUrl(getContextualMessage(pathname))

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp"
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-emerald-700/20 bg-emerald-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-slate-900/15 transition hover:bg-emerald-700 sm:text-sm"
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span className="hidden sm:inline">Consultar por WhatsApp</span>
    </a>
  )
}
