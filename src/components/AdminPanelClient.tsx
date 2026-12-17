"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Blocks,
  Check,
  Copy,
  ExternalLink,
  LogOut,
  Mail,
  MessageCircle,
  Pencil,
  Percent,
  Plus,
  RefreshCw,
  Save,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react"
import { HrefLogo } from "./HrefLogo"
import { formatUsd } from "@/lib/pricing"
import type { DiscountType, OrderStatus, StandaloneProduct, StoreData } from "@/lib/types"

type TabId = "offers" | "referrals" | "catalog" | "orders"

const STATUS_BADGE: Record<OrderStatus, string> = {
  pendiente: "border-amber-200 bg-amber-50 text-amber-800",
  contactado: "border-sky-200 bg-sky-50 text-[#0369a1]",
  pagado: "border-emerald-200 bg-emerald-50 text-emerald-800",
  cancelado: "border-slate-200 bg-slate-100 text-slate-600",
}

function cleanPhoneForWa(phone: string): string {
  const digits = phone.replace(/\D/g, "")
  if (!digits) return ""
  return digits.startsWith("54") ? digits : `549${digits}`
}

export function AdminPanelClient({
  initialStore,
  adminEmail,
}: {
  initialStore: StoreData
  adminEmail: string
}) {
  const router = useRouter()
  const [store, setStore] = useState<StoreData>(initialStore)
  const [tab, setTab] = useState<TabId>("offers")
  const [toast, setToast] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Form Oferta
  const [offerTitle, setOfferTitle] = useState("")
  const [offerSubtitle, setOfferSubtitle] = useState("")
  const [offerBadge, setOfferBadge] = useState("OFERTA")
  const [offerType, setOfferType] = useState<DiscountType>("percent")
  const [offerValue, setOfferValue] = useState("15")
  const [offerApplies, setOfferApplies] = useState<"all" | "pos" | "standalone">("pos")
  const [offerBanner, setOfferBanner] = useState(true)

  // Form Referido
  const [refCode, setRefCode] = useState("")
  const [refOwner, setRefOwner] = useState("")
  const [refType, setRefType] = useState<DiscountType>("percent")
  const [refValue, setRefValue] = useState("10")
  const [refMaxUses, setRefMaxUses] = useState("")

  // Form POS
  const [posOneTime, setPosOneTime] = useState(String(initialStore.posConfig.oneTimePriceUsd))
  const [posMonthly, setPosMonthly] = useState(
    String(initialStore.posConfig.monthlyMaintenanceUsd)
  )
  const [posName, setPosName] = useState(initialStore.posConfig.name)
  const [posTagline, setPosTagline] = useState(initialStore.posConfig.tagline)

  // Form Nuevo Producto
  const [prodName, setProdName] = useState("")
  const [prodDesc, setProdDesc] = useState("")
  const [prodOneTime, setProdOneTime] = useState("300")
  const [prodMonthly, setProdMonthly] = useState("25")
  const [prodBadge, setProdBadge] = useState("")

  // Edicion inline de producto existente
  const [editingProdId, setEditingProdId] = useState<string | null>(null)
  const [editProdDraft, setEditProdDraft] = useState<{
    name: string
    description: string
    oneTimePriceUsd: string
    monthlyMaintenanceUsd: string
    badge: string
  }>({
    name: "",
    description: "",
    oneTimePriceUsd: "0",
    monthlyMaintenanceUsd: "0",
    badge: "",
  })

  // Packs
  const [bundlePrices, setBundlePrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (initialStore.bundles || []).map((b) => [b.id, String(b.bundleOneTimePriceUsd)])
    )
  )
  const [bundleMonthlyPrices, setBundleMonthlyPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (initialStore.bundles || []).map((b) => [
        b.id,
        b.bundleMonthlyPriceUsd !== null && b.bundleMonthlyPriceUsd !== undefined
          ? String(b.bundleMonthlyPriceUsd)
          : "",
      ])
    )
  )

  // Filtros de pedidos
  const [orderStatusFilter, setOrderStatusFilter] = useState<"todos" | OrderStatus>("todos")
  const [orderSearch, setOrderSearch] = useState("")
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(
    initialStore.orders[0]?.id ?? null
  )

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 2600)
  }

  async function refreshStore() {
    const res = await fetch("/api/admin/store", { cache: "no-store" })
    if (res.ok) {
      const data = (await res.json()) as StoreData
      setStore(data)
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/acceso-interno")
    router.refresh()
  }

  // --- OFERTAS ---
  async function handleCreateOffer(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: offerTitle,
        subtitle: offerSubtitle,
        badge: offerBadge,
        discountType: offerType,
        discountValue: Number(offerValue),
        appliesTo: offerApplies,
        showBanner: offerBanner,
        active: true,
      }),
    })
    if (res.ok) {
      setOfferTitle("")
      setOfferSubtitle("")
      await refreshStore()
      showToast("Oferta creada y publicada en el sitio.")
    }
  }

  async function handleToggleOffer(id: string, active: boolean) {
    const res = await fetch(`/api/admin/offers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    })
    if (res.ok) {
      await refreshStore()
      showToast(!active ? "Oferta activada." : "Oferta pausada.")
    }
  }

  async function handleDeleteOffer(id: string) {
    const res = await fetch(`/api/admin/offers/${id}`, { method: "DELETE" })
    if (res.ok) {
      await refreshStore()
      showToast("Oferta eliminada.")
    }
  }

  // --- REFERIDOS ---
  async function handleCreateReferral(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch("/api/admin/referrals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: refCode.trim() || undefined,
        ownerName: refOwner.trim() || "Referido HREF",
        discountType: refType,
        discountValue: Number(refValue),
        maxUses: refMaxUses.trim() ? Number(refMaxUses) : null,
        active: true,
      }),
    })
    const data = await res.json()
    if (res.ok) {
      setRefCode("")
      setRefOwner("")
      setRefMaxUses("")
      await refreshStore()
      showToast(`Código ${data.referral.code} generado.`)
    } else {
      showToast(data.error || "Error al crear código.")
    }
  }

  async function handleToggleReferral(id: string, active: boolean) {
    const res = await fetch(`/api/admin/referrals/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    })
    if (res.ok) {
      await refreshStore()
      showToast(!active ? "Código reactivado." : "Código desactivado.")
    }
  }

  async function handleDeleteReferral(id: string) {
    const res = await fetch(`/api/admin/referrals/${id}`, { method: "DELETE" })
    if (res.ok) {
      await refreshStore()
      showToast("Código eliminado.")
    }
  }

  // --- POS & PRODUCTOS ---
  async function handleSavePos(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch("/api/admin/pos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: posName,
        tagline: posTagline,
        oneTimePriceUsd: Number(posOneTime),
        monthlyMaintenanceUsd: Number(posMonthly),
      }),
    })
    if (res.ok) {
      await refreshStore()
      showToast("Precios de HREF POS actualizados.")
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: prodName,
        description: prodDesc,
        oneTimePriceUsd: Number(prodOneTime),
        monthlyMaintenanceUsd: Number(prodMonthly),
        combinableWithPos: false,
        badge: prodBadge.trim() || undefined,
        active: true,
      }),
    })
    if (res.ok) {
      setProdName("")
      setProdDesc("")
      setProdOneTime("300")
      setProdMonthly("25")
      setProdBadge("")
      await refreshStore()
      showToast("Producto publicado en /productos.")
    }
  }

  function startEditProduct(p: StandaloneProduct) {
    setEditingProdId(p.id)
    setEditProdDraft({
      name: p.name,
      description: p.description,
      oneTimePriceUsd: String(p.oneTimePriceUsd),
      monthlyMaintenanceUsd: String(p.monthlyMaintenanceUsd),
      badge: p.badge ?? "",
    })
  }

  async function handleSaveEditProduct(id: string) {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editProdDraft.name,
        description: editProdDraft.description,
        oneTimePriceUsd: Number(editProdDraft.oneTimePriceUsd),
        monthlyMaintenanceUsd: Number(editProdDraft.monthlyMaintenanceUsd),
        badge: editProdDraft.badge,
      }),
    })
    if (res.ok) {
      setEditingProdId(null)
      await refreshStore()
      showToast("Producto actualizado.")
    }
  }

  async function handleToggleProduct(id: string, active: boolean) {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    })
    if (res.ok) {
      await refreshStore()
      showToast(!active ? "Producto activado en la web." : "Producto ocultado de la web.")
    }
  }

  async function handleDeleteProduct(id: string) {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" })
    if (res.ok) {
      await refreshStore()
      showToast("Producto eliminado.")
    }
  }

  async function handleSaveBundle(id: string, active?: boolean) {
    const price = Number(bundlePrices[id])
    const monthlyRaw = (bundleMonthlyPrices[id] ?? "").trim()
    const payload: Record<string, unknown> = {}
    if (Number.isFinite(price) && price >= 0) payload.bundleOneTimePriceUsd = price
    if (monthlyRaw === "") {
      payload.bundleMonthlyPriceUsd = null
    } else if (Number.isFinite(Number(monthlyRaw)) && Number(monthlyRaw) >= 0) {
      payload.bundleMonthlyPriceUsd = Number(monthlyRaw)
    }
    if (typeof active === "boolean") payload.active = active

    const res = await fetch(`/api/admin/bundles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      await refreshStore()
      showToast("Pack combinado actualizado.")
    }
  }

  async function handleUpdateOrderStatus(id: string, status: OrderStatus) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      await refreshStore()
      showToast(`Estado actualizado a "${status}".`)
    }
  }

  function copyText(id: string, text: string) {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  // KPIs calculados
  const activeOffers = store.offers.filter((o) => o.active)
  const activeRefsCount = store.referralCodes.filter((r) => r.active).length
  const totalRefUses = store.referralCodes.reduce((a, r) => a + r.usedCount, 0)
  const pendingOrdersCount = store.orders.filter((o) => o.status === "pendiente").length

  // Preview en vivo de precio POS con oferta activa
  const posBase = store.posConfig.oneTimePriceUsd
  const bestPosSavings = activeOffers
    .filter((o) => o.appliesTo === "all" || o.appliesTo === "pos")
    .reduce((best, o) => {
      const s =
        o.discountType === "percent"
          ? Math.round(posBase * Math.min(100, o.discountValue)) / 100
          : Math.min(posBase, o.discountValue)
      return Math.max(best, s)
    }, 0)
  const effectivePosPrice = Math.max(0, Math.round((posBase - bestPosSavings) * 100) / 100)

  // Filtrado de solicitudes
  const filteredOrders = store.orders.filter((o) => {
    if (orderStatusFilter !== "todos" && o.status !== orderStatusFilter) return false
    if (orderSearch.trim()) {
      const q = orderSearch.trim().toLowerCase()
      const hay = `${o.referenceCode} ${o.customer.name} ${o.customer.businessName} ${o.customer.email}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <HrefLogo variant="light" size="sm" />
            <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
              ADMIN
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-xs text-slate-500 sm:inline">
              {adminEmail}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Ver sitio
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {toast && (
          <div className="fixed right-5 bottom-5 z-50 rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
            {toast}
          </div>
        )}

        {/* KPIs con vista previa en vivo */}
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">HREF POS en la web hoy</div>
            <div className="mt-1.5 flex items-baseline gap-2 font-mono text-lg font-bold text-slate-950">
              <span>{formatUsd(effectivePosPrice)}</span>
              {bestPosSavings > 0 && (
                <span className="text-xs font-normal text-slate-400 line-through">
                  {formatUsd(posBase)}
                </span>
              )}
              <span className="text-xs text-[#0284c7]">
                + {formatUsd(store.posConfig.monthlyMaintenanceUsd)}/m
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Ofertas activas</div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-[#0284c7]">
              {activeOffers.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Códigos de referidos</div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-700">
              {activeRefsCount}{" "}
              <span className="text-xs font-normal text-slate-500">({totalRefUses} usos)</span>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Solicitudes / Pendientes</div>
            <div className="mt-1.5 flex items-baseline gap-2 font-mono text-2xl font-bold text-slate-950">
              <span>{store.orders.length}</span>
              {pendingOrdersCount > 0 && (
                <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                  {pendingOrdersCount} pend.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "offers", label: "Ofertas", icon: Percent },
                { id: "referrals", label: "Códigos de Referidos", icon: Tag },
                { id: "catalog", label: "Precios y Productos", icon: Blocks },
                {
                  id: "orders",
                  label: `Solicitudes (${store.orders.length})`,
                  icon: Mail,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    tab === item.id
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={refreshStore}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refrescar
          </button>
        </div>

        {/* TAB: OFERTAS */}
        {tab === "offers" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateOffer}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
            >
              <h2 className="text-base font-bold text-slate-950">Nueva oferta</h2>
              <input
                required
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                placeholder="Título (ej: Promo Lanzamiento)"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284c7] focus:outline-none"
              />
              <input
                value={offerSubtitle}
                onChange={(e) => setOfferSubtitle(e.target.value)}
                placeholder="Subtítulo para el banner superior"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284c7] focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={offerBadge}
                  onChange={(e) => setOfferBadge(e.target.value.toUpperCase())}
                  placeholder="Etiqueta (OFERTA)"
                  className="rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-xs focus:border-[#0284c7] focus:outline-none"
                />
                <select
                  value={offerApplies}
                  onChange={(e) =>
                    setOfferApplies(e.target.value as "all" | "pos" | "standalone")
                  }
                  className="rounded-lg border border-slate-300 px-3 py-2.5 text-xs focus:border-[#0284c7] focus:outline-none"
                >
                  <option value="pos">Aplica a HREF POS</option>
                  <option value="all">Todo el carrito</option>
                  <option value="standalone">Solo Stock / Ecommerce</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={offerType}
                  onChange={(e) => setOfferType(e.target.value as DiscountType)}
                  className="rounded-lg border border-slate-300 px-3 py-2.5 text-xs focus:border-[#0284c7] focus:outline-none"
                >
                  <option value="percent">Porcentaje (%)</option>
                  <option value="fixed">Monto fijo (USD)</option>
                </select>
                <input
                  required
                  type="number"
                  min="1"
                  step="any"
                  value={offerValue}
                  onChange={(e) => setOfferValue(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0284c7] focus:outline-none"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={offerBanner}
                  onChange={(e) => setOfferBanner(e.target.checked)}
                  className="h-4 w-4 accent-[#0284c7]"
                />
                Mostrar barra superior de anuncio en todo el sitio
              </label>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Crear y activar oferta
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {store.offers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  No hay ofertas cargadas todavía.
                </div>
              ) : (
                store.offers.map((offer) => (
                  <div
                    key={offer.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                            offer.active
                              ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {offer.active ? "ACTIVA" : "PAUSADA"}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#0284c7]">
                          {offer.discountType === "percent"
                            ? `${offer.discountValue}% OFF`
                            : `${formatUsd(offer.discountValue)} OFF`}
                        </span>
                        <span className="text-xs text-slate-400">· {offer.appliesTo}</span>
                      </div>
                      <div className="text-sm font-bold text-slate-950">{offer.title}</div>
                      {offer.subtitle && (
                        <div className="text-xs text-slate-500">{offer.subtitle}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleOffer(offer.id, offer.active)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          offer.active
                            ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                            : "bg-emerald-600 text-white hover:bg-emerald-700"
                        }`}
                      >
                        {offer.active ? "Pausar" : "Activar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOffer(offer.id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: REFERIDOS */}
        {tab === "referrals" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateReferral}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
            >
              <h2 className="text-base font-bold text-slate-950">Generar código de referido</h2>
              <p className="text-xs text-slate-500">
                Dejá el código vacío si querés que se genere uno aleatorio automáticamente.
              </p>
              <input
                value={refCode}
                onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                placeholder="Código (opcional, ej: AMIGO15)"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase focus:border-[#0284c7] focus:outline-none"
              />
              <input
                value={refOwner}
                onChange={(e) => setRefOwner(e.target.value)}
                placeholder="Nombre del referente / socio"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284c7] focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={refType}
                  onChange={(e) => setRefType(e.target.value as DiscountType)}
                  className="rounded-lg border border-slate-300 px-3 py-2.5 text-xs focus:border-[#0284c7] focus:outline-none"
                >
                  <option value="percent">Porcentaje (%)</option>
                  <option value="fixed">Monto fijo (USD)</option>
                </select>
                <input
                  required
                  type="number"
                  min="1"
                  step="any"
                  value={refValue}
                  onChange={(e) => setRefValue(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0284c7] focus:outline-none"
                />
              </div>
              <input
                type="number"
                min="1"
                value={refMaxUses}
                onChange={(e) => setRefMaxUses(e.target.value)}
                placeholder="Límite de usos (vacío = ilimitado)"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284c7] focus:outline-none"
              />
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Generar código
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {store.referralCodes.map((ref) => (
                <div
                  key={ref.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-extrabold text-slate-950">
                        {ref.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(ref.id, ref.code)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                        title="Copiar código"
                      >
                        {copiedId === ref.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                          ref.active
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {ref.active ? "ACTIVO" : "INACTIVO"}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      Referente: <strong className="text-slate-800">{ref.ownerName}</strong> ·{" "}
                      <span className="font-mono font-semibold text-[#0284c7]">
                        {ref.discountType === "percent"
                          ? `${ref.discountValue}% OFF`
                          : `${formatUsd(ref.discountValue)} OFF`}
                      </span>{" "}
                      · Usos:{" "}
                      <span className="font-mono font-semibold text-slate-900">
                        {ref.usedCount}
                        {ref.maxUses !== null ? ` / ${ref.maxUses}` : " / ∞"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleReferral(ref.id, ref.active)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {ref.active ? "Desactivar" : "Activar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReferral(ref.id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: PRECIOS Y PRODUCTOS */}
        {tab === "catalog" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Columna izquierda: POS + Packs */}
            <div className="space-y-6 lg:col-span-6">
              <form
                onSubmit={handleSavePos}
                className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
              >
                <h2 className="text-base font-bold text-slate-950">
                  Configuración y precios de HREF POS
                </h2>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Nombre visible</label>
                  <input
                    value={posName}
                    onChange={(e) => setPosName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284c7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Descripción corta</label>
                  <textarea
                    rows={2}
                    value={posTagline}
                    onChange={(e) => setPosTagline(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284c7] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Pago único (USD)</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={posOneTime}
                      onChange={(e) => setPosOneTime(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0284c7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Mantenimiento / mes (USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={posMonthly}
                      onChange={(e) => setPosMonthly(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0284c7] focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  <Save className="h-4 w-4" />
                  Guardar precios POS
                </button>
              </form>

              {(store.bundles || []).length > 0 && (
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="text-base font-bold text-slate-950">
                    Packs combinados (precio bonificado)
                  </h2>
                  {store.bundles.map((bundle) => (
                    <div
                      key={bundle.id}
                      className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm font-bold text-slate-950">{bundle.name}</div>
                        <button
                          type="button"
                          onClick={() => handleSaveBundle(bundle.id, !bundle.active)}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                            bundle.active
                              ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {bundle.active ? "Activo" : "Pausado"}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-slate-600">
                            Setup del pack (USD)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={bundlePrices[bundle.id] ?? String(bundle.bundleOneTimePriceUsd)}
                            onChange={(e) =>
                              setBundlePrices((prev) => ({
                                ...prev,
                                [bundle.id]: e.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm focus:border-[#0284c7] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-600">
                            Mantenimiento / mes (USD)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={bundleMonthlyPrices[bundle.id] ?? ""}
                            onChange={(e) =>
                              setBundleMonthlyPrices((prev) => ({
                                ...prev,
                                [bundle.id]: e.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm focus:border-[#0284c7] focus:outline-none"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSaveBundle(bundle.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Guardar pack
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Columna derecha: Productos independientes (con edicion inline) */}
            <div className="space-y-5 lg:col-span-6">
              <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-slate-950">
                  Productos publicados ({store.standaloneProducts.length})
                </h2>

                {store.standaloneProducts.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No hay productos independientes cargados todavía.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {store.standaloneProducts.map((p) => {
                      const isEditing = editingProdId === p.id
                      return (
                        <div
                          key={p.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                        >
                          {isEditing ? (
                            <div className="space-y-2.5">
                              <input
                                value={editProdDraft.name}
                                onChange={(e) =>
                                  setEditProdDraft((d) => ({ ...d, name: e.target.value }))
                                }
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold focus:border-[#0284c7] focus:outline-none"
                              />
                              <textarea
                                rows={2}
                                value={editProdDraft.description}
                                onChange={(e) =>
                                  setEditProdDraft((d) => ({
                                    ...d,
                                    description: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0284c7] focus:outline-none"
                              />
                              <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                  <label className="text-[11px] text-slate-500">Setup USD</label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={editProdDraft.oneTimePriceUsd}
                                    onChange={(e) =>
                                      setEditProdDraft((d) => ({
                                        ...d,
                                        oneTimePriceUsd: e.target.value,
                                      }))
                                    }
                                    className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] text-slate-500">
                                    Mensual USD
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={editProdDraft.monthlyMaintenanceUsd}
                                    onChange={(e) =>
                                      setEditProdDraft((d) => ({
                                        ...d,
                                        monthlyMaintenanceUsd: e.target.value,
                                      }))
                                    }
                                    className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm"
                                  />
                                </div>
                              </div>
                              <input
                                value={editProdDraft.badge}
                                onChange={(e) =>
                                  setEditProdDraft((d) => ({ ...d, badge: e.target.value }))
                                }
                                placeholder="Etiqueta (ej: Sincronizable con Ecommerce)"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                              />
                              <div className="flex gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditProduct(p.id)}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                                >
                                  <Save className="h-3.5 w-3.5" />
                                  Guardar cambios
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingProdId(null)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-bold text-slate-950">
                                    {p.name}
                                  </span>
                                  <span
                                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                      p.active
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : "bg-slate-200 text-slate-600"
                                    }`}
                                  >
                                    {p.active ? "VISIBLE" : "OCULTO"}
                                  </span>
                                </div>
                                <div className="mt-0.5 font-mono text-xs text-slate-600">
                                  Setup {formatUsd(p.oneTimePriceUsd)}
                                  {p.monthlyMaintenanceUsd > 0 &&
                                    ` + ${formatUsd(p.monthlyMaintenanceUsd)}/mes`}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => startEditProduct(p)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                  <Pencil className="h-3 w-3" />
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleProduct(p.id, p.active)}
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                  {p.active ? "Ocultar" : "Mostrar"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(p.id)}
                                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-rose-600"
                                  aria-label="Eliminar producto"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleCreateProduct}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-6"
              >
                <h2 className="text-base font-bold text-slate-950">
                  Agregar nuevo producto independiente
                </h2>
                <input
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Nombre del producto"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284c7] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Descripción clara orientada al cliente"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284c7] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={prodOneTime}
                    onChange={(e) => setProdOneTime(e.target.value)}
                    placeholder="Setup USD"
                    className="rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0284c7] focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={prodMonthly}
                    onChange={(e) => setProdMonthly(e.target.value)}
                    placeholder="Mensual USD"
                    className="rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0284c7] focus:outline-none"
                  />
                </div>
                <input
                  value={prodBadge}
                  onChange={(e) => setProdBadge(e.target.value)}
                  placeholder="Etiqueta opcional (ej: Interconectable)"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs focus:border-[#0284c7] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50"
                >
                  <Plus className="h-4 w-4" />
                  Publicar producto
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: SOLICITUDES Y MAILS */}
        {tab === "orders" && (
          <div className="mt-6 space-y-4">
            {/* Filtros y busqueda */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap gap-1.5">
                {(["todos", "pendiente", "contactado", "pagado", "cancelado"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderStatusFilter(st)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                        orderStatusFilter === st
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>

              <div className="relative min-w-60 flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Buscar por nombre, comercio o #HREF..."
                  className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs focus:border-[#0284c7] focus:outline-none"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                No hay solicitudes que coincidan con el filtro actual.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id
                const waDigits = cleanPhoneForWa(order.customer.phone)
                const waReplyUrl = waDigits
                  ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
                      `Hola ${order.customer.name}! Recibimos tu solicitud ${order.referenceCode} en HREF (${formatUsd(order.pricing.oneTimeTotalUsd)} pago único${
                        order.pricing.monthlyTotalUsd > 0
                          ? ` + ${formatUsd(order.pricing.monthlyTotalUsd)}/mes`
                          : ""
                      }). Te comparto los datos de pago para coordinar el alta:`
                    )}`
                  : null
                const mailReplyUrl = `mailto:${order.customer.email}?subject=${encodeURIComponent(
                  `Datos de pago — Solicitud ${order.referenceCode} · HREF Digital Solutions`
                )}&body=${encodeURIComponent(
                  `Hola ${order.customer.name},\n\nRecibimos tu solicitud ${order.referenceCode} por ${formatUsd(
                    order.pricing.oneTimeTotalUsd
                  )} pago único${
                    order.pricing.monthlyTotalUsd > 0
                      ? ` + ${formatUsd(order.pricing.monthlyTotalUsd)}/mes de mantenimiento`
                      : ""
                  }.\n\nTe compartimos los datos de pago:\n- Alias / CBU:\n- Titular:\n\nApenas nos confirmes, coordinamos la puesta en marcha.\n\nSaludos,\nHREF Digital Solutions`
                )}`

                return (
                  <div
                    key={order.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#0284c7]">
                            {order.referenceCode}
                          </span>
                          <span
                            className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              STATUS_BADGE[order.status]
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="text-sm font-bold text-slate-950">
                            {order.customer.name}
                            {order.customer.businessName
                              ? ` · ${order.customer.businessName}`
                              : ""}
                          </span>
                          {order.pricing.appliedReferral && (
                            <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
                              Ref: {order.pricing.appliedReferral.code}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {order.customer.email}
                          {order.customer.phone ? ` · ${order.customer.phone}` : ""} ·{" "}
                          <strong className="font-mono text-slate-900">
                            {formatUsd(order.pricing.oneTimeTotalUsd)}
                          </strong>
                          {order.pricing.monthlyTotalUsd > 0 && (
                            <span className="font-mono text-[#0284c7]">
                              {" "}
                              + {formatUsd(order.pricing.monthlyTotalUsd)}/mes
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {waReplyUrl && (
                          <a
                            href={waReplyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </a>
                        )}
                        <a
                          href={mailReplyUrl}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#0369a1] hover:bg-sky-100"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Responder mail
                        </a>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#0284c7] focus:outline-none"
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="contactado">Contactado</option>
                          <option value="pagado">Pagado</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOrderId(isExpanded ? null : order.id)
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {isExpanded ? "Ocultar mail" : "Ver borrador"}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-slate-200 bg-slate-50 p-5">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <div className="font-mono text-xs text-slate-600">
                            <span className="font-semibold text-amber-700">
                              Borrador (sin enviar)
                            </span>{" "}
                            · {order.email.subject}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                `mail-${order.id}`,
                                `Asunto: ${order.email.subject}\n\n${order.email.textBody}`
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            {copiedId === `mail-${order.id}` ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copiar mail
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-slate-700">
                          {order.email.textBody}
                        </pre>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        )}
      </main>
    </div>
  )
}
