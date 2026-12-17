"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Menu, ShoppingBag, X } from "lucide-react"
import { useCart } from "./CartContext"
import { HrefLogo } from "./HrefLogo"
import { WhatsAppFloat } from "./WhatsAppFloat"
import { formatUsd } from "@/lib/pricing"
import { siteConfig, whatsappUrl } from "@/lib/site-config"
import type { Offer } from "@/lib/types"

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/pos", label: "HREF POS" },
  { href: "/productos", label: "Productos" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
]

export function SiteShell({
  bannerOffer,
  children,
}: {
  bannerOffer: Offer | null
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { totalItems, lastAddedNotice, dismissNotice } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Acceso oculto al panel admin: 5 clicks en el logo del footer o Ctrl+Shift+A
  const secretClicks = useRef(0)
  const secretTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault()
        router.push("/acceso-interno")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [router])

  function handleSecretLogoClick() {
    secretClicks.current += 1
    if (secretTimer.current) clearTimeout(secretTimer.current)
    if (secretClicks.current >= 5) {
      secretClicks.current = 0
      router.push("/acceso-interno")
      return
    }
    secretTimer.current = setTimeout(() => {
      secretClicks.current = 0
    }, 2500)
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Barra superior de oferta activa (gestionada desde Admin sin tocar codigo) */}
      {bannerOffer && (
        <div className="bg-slate-900 px-4 py-2.5 text-center text-xs text-slate-100 sm:text-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            <span className="rounded bg-[#38b6ff] px-2 py-0.5 font-mono text-[11px] font-bold text-slate-950 uppercase">
              {bannerOffer.badge || "OFERTA"}
            </span>
            <span className="font-semibold text-white">{bannerOffer.title}</span>
            {bannerOffer.subtitle && (
              <span className="text-slate-300">— {bannerOffer.subtitle}</span>
            )}
            <span className="font-mono font-semibold text-[#38b6ff]">
              {bannerOffer.discountType === "percent"
                ? `${bannerOffer.discountValue}% OFF`
                : `${formatUsd(bannerOffer.discountValue)} OFF`}
            </span>
            <Link
              href="/pos"
              className="underline decoration-slate-500 underline-offset-4 transition hover:text-white"
            >
              Ver detalle
            </Link>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="HREF Digital Solutions Inicio">
            <HrefLogo variant="light" size="md" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-slate-100 text-slate-950"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/carrito"
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
                pathname === "/carrito"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50"
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Carrito</span>
              {totalItems > 0 && (
                <span
                  className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-bold ${
                    pathname === "/carrito"
                      ? "bg-[#38b6ff] text-slate-950"
                      : "bg-[#0284c7] text-white"
                  }`}
                >
                  {totalItems}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 md:hidden"
              aria-label="Abrir menú"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-slate-100 text-slate-950"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Contenido de cada ruta */}
      <main className="flex-1">{children}</main>

      {/* Footer corporativo sobrio */}
      <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="space-y-3 md:col-span-5">
              <div
                onClick={handleSecretLogoClick}
                className="inline-block cursor-default"
                title="HREF Digital Solutions"
              >
                <HrefLogo variant="dark" size="md" />
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-slate-400">
                Ingeniería de software propio para comercios y empresas en Argentina. Soluciones rápidas, confiables y sin intermediarios.
              </p>
            </div>

            <div className="md:col-span-3">
              <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Navegación
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-slate-300 transition hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/carrito"
                    className="text-slate-300 transition hover:text-white"
                  >
                    Carrito
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Contacto directo
              </div>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="transition hover:text-white"
                  >
                    {siteConfig.email}
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappUrl("Hola! Quiero hacer una consulta a HREF.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    WhatsApp: {siteConfig.whatsapp.display}
                  </a>
                </li>
                <li>
                  <a
                    href={siteConfig.social.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    github.com/hrefsolutions
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
            <span>
              © {new Date().getFullYear()} {siteConfig.name}. Todos los derechos reservados.
            </span>
            <span>Argentina · Atención remota a todo el país</span>
          </div>
        </div>
      </footer>
      {/* Aviso claro al agregar al carrito (ideal para usuarios no tecnicos) */}
      {lastAddedNotice && pathname !== "/carrito" && (
        <div className="fixed bottom-5 left-5 z-40 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs text-white shadow-xl sm:text-sm">
          <span>{lastAddedNotice}</span>
          <Link
            href="/carrito"
            onClick={dismissNotice}
            className="rounded-md bg-[#38b6ff] px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-[#5cc5ff]"
          >
            Ir al carrito →
          </Link>
          <button
            type="button"
            onClick={dismissNotice}
            className="text-slate-400 hover:text-white"
            aria-label="Cerrar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Boton flotante contextual de WhatsApp */}
      <WhatsAppFloat />
    </div>
  )
}
