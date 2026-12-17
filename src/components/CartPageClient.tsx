"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react"
import { useCart } from "./CartContext"
import { formatUsd } from "@/lib/pricing"
import type {
  BundleRule,
  Offer,
  OrderRequest,
  PosProductConfig,
  StandaloneProduct,
} from "@/lib/types"

type AppliedReferralState = {
  code: string
  ownerName: string
  discountType: "percent" | "fixed"
  discountValue: number
}

function toCents(n: number) {
  return Math.round(n * 100)
}
function fromCents(c: number) {
  return Math.round(c) / 100
}
function calcDiscountCents(base: number, type: "percent" | "fixed", val: number) {
  if (base <= 0 || val <= 0) return 0
  if (type === "percent") return Math.round((base * Math.min(100, val)) / 100)
  return Math.min(base, toCents(val))
}

export function CartPageClient({
  posConfig,
  standaloneProducts,
  bundles,
  activeOffers,
}: {
  posConfig: PosProductConfig
  standaloneProducts: StandaloneProduct[]
  bundles: BundleRule[]
  activeOffers: Offer[]
}) {
  const { items, addItem, updateQty, removeItem, clearCart } = useCart()

  const [referralInput, setReferralInput] = useState("")
  const [appliedReferral, setAppliedReferral] = useState<AppliedReferralState | null>(null)
  const [referralError, setReferralError] = useState<string | null>(null)
  const [validatingRef, setValidatingRef] = useState(false)

  const [name, setName] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [completedOrder, setCompletedOrder] = useState<OrderRequest | null>(null)
  const [copiedMail, setCopiedMail] = useState(false)

  const resolvedItems = items
    .map((entry) => {
      if (entry.productId === posConfig.id) {
        return {
          productId: posConfig.id,
          name: posConfig.name,
          kind: "pos" as const,
          quantity: entry.quantity,
          unitOneTimeUsd: posConfig.oneTimePriceUsd,
          unitMonthlyUsd: posConfig.monthlyMaintenanceUsd,
          lineOneTimeCents: toCents(posConfig.oneTimePriceUsd) * entry.quantity,
          lineMonthlyCents: toCents(posConfig.monthlyMaintenanceUsd) * entry.quantity,
        }
      }
      const sp = standaloneProducts.find((p) => p.id === entry.productId)
      if (!sp) return null
      return {
        productId: sp.id,
        name: sp.name,
        kind: "standalone" as const,
        quantity: entry.quantity,
        unitOneTimeUsd: sp.oneTimePriceUsd,
        unitMonthlyUsd: sp.monthlyMaintenanceUsd,
        lineOneTimeCents: toCents(sp.oneTimePriceUsd) * entry.quantity,
        lineMonthlyCents: toCents(sp.monthlyMaintenanceUsd) * entry.quantity,
      }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)

  const subtotalOneTimeCents = resolvedItems.reduce((a, b) => a + b.lineOneTimeCents, 0)
  const monthlySubtotalCents = resolvedItems.reduce((a, b) => a + b.lineMonthlyCents, 0)

  // Evaluar packs activos (ej: Gestor de Stock + Ecommerce -> USD 500 + USD 40/mes)
  const appliedBundles: Array<{
    id: string
    name: string
    savingsCents: number
    monthlySavingsCents: number
  }> = []
  let totalBundleSavingsCents = 0
  let totalBundleMonthlySavingsCents = 0

  for (const bundle of bundles) {
    if (!bundle.active || bundle.productIds.length < 2) continue
    const matched = bundle.productIds
      .map((pid) => resolvedItems.find((i) => i.productId === pid))
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
    if (matched.length !== bundle.productIds.length) continue
    const sets = Math.min(...matched.map((m) => m.quantity))
    if (sets <= 0) continue
    const regularSetCents = matched.reduce((acc, m) => acc + toCents(m.unitOneTimeUsd), 0)
    const savingsCents =
      Math.max(0, regularSetCents - toCents(bundle.bundleOneTimePriceUsd)) * sets
    const regularMonthlySetCents = matched.reduce(
      (acc, m) => acc + toCents(m.unitMonthlyUsd),
      0
    )
    const monthlySavingsCents =
      bundle.bundleMonthlyPriceUsd !== null && bundle.bundleMonthlyPriceUsd !== undefined
        ? Math.max(0, regularMonthlySetCents - toCents(bundle.bundleMonthlyPriceUsd)) * sets
        : 0

    if (savingsCents > 0 || monthlySavingsCents > 0) {
      totalBundleSavingsCents += savingsCents
      totalBundleMonthlySavingsCents += monthlySavingsCents
      appliedBundles.push({
        id: bundle.id,
        name: bundle.name,
        savingsCents,
        monthlySavingsCents,
      })
    }
  }

  const monthlyTotalCents = Math.max(0, monthlySubtotalCents - totalBundleMonthlySavingsCents)

  // Sugerencia inteligente si falta 1 producto para completar un pack
  const upsellBundle = bundles
    .map((bundle) => {
      if (!bundle.active || bundle.productIds.length < 2) return null
      const inCartIds = new Set(resolvedItems.map((i) => i.productId))
      const missingIds = bundle.productIds.filter((pid) => !inCartIds.has(pid))
      if (missingIds.length !== 1) return null
      const missingProd = standaloneProducts.find((p) => p.id === missingIds[0])
      if (!missingProd) return null
      const allBundleProds = bundle.productIds
        .map((pid) => standaloneProducts.find((p) => p.id === pid))
        .filter((p): p is StandaloneProduct => Boolean(p))
      if (allBundleProds.length !== bundle.productIds.length) return null
      const regularSum = allBundleProds.reduce((a, p) => a + p.oneTimePriceUsd, 0)
      if (bundle.bundleOneTimePriceUsd >= regularSum) return null
      return { bundle, missingProd, regularSum }
    })
    .find((x): x is NonNullable<typeof x> => Boolean(x))

  const afterBundlesCents = Math.max(0, subtotalOneTimeCents - totalBundleSavingsCents)

  let bestOffer: Offer | null = null
  let offerSavingsCents = 0
  for (const offer of activeOffers) {
    const eligible = resolvedItems
      .filter((i) => offer.appliesTo === "all" || i.kind === offer.appliesTo)
      .reduce((a, b) => a + b.lineOneTimeCents, 0)
    const cappedEligible = Math.min(eligible, afterBundlesCents)
    const savings = calcDiscountCents(cappedEligible, offer.discountType, offer.discountValue)
    if (savings > offerSavingsCents) {
      offerSavingsCents = savings
      bestOffer = offer
    }
  }

  const afterOfferCents = Math.max(0, afterBundlesCents - offerSavingsCents)
  const referralSavingsCents = appliedReferral
    ? calcDiscountCents(
        afterOfferCents,
        appliedReferral.discountType,
        appliedReferral.discountValue
      )
    : 0
  const finalOneTimeCents = Math.max(0, afterOfferCents - referralSavingsCents)

  async function handleValidateReferral(e: React.FormEvent) {
    e.preventDefault()
    setReferralError(null)
    const code = referralInput.trim().toUpperCase()
    if (!code) return

    setValidatingRef(true)
    try {
      const res = await fetch("/api/referrals/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, items }),
      })
      const data = await res.json()
      if (!res.ok || !data.valid) {
        setAppliedReferral(null)
        setReferralError(data.message || "Código inválido.")
      } else {
        setAppliedReferral(data.referral)
        setReferralInput(data.referral.code)
      }
    } catch {
      setReferralError("No se pudo verificar el código.")
    } finally {
      setValidatingRef(false)
    }
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError(null)
    setSubmitting(true)
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          referralCode: appliedReferral?.code ?? null,
          customer: { name, businessName, email, phone, notes },
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setSubmitError(data.error || "No se pudo generar la solicitud.")
      } else {
        setCompletedOrder(data.order)
        clearCart()
      }
    } catch {
      setSubmitError("Error de conexión al generar la solicitud.")
    } finally {
      setSubmitting(false)
    }
  }

  function handleCopyEmail() {
    if (!completedOrder) return
    navigator.clipboard.writeText(
      `Asunto: ${completedOrder.email.subject}\n\n${completedOrder.email.textBody}`
    )
    setCopiedMail(true)
    setTimeout(() => setCopiedMail(false), 2000)
  }

  if (completedOrder) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
          <div className="flex items-center gap-2 text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="text-base font-bold">Solicitud registrada correctamente</h2>
          </div>
          <p className="mt-2 text-sm text-emerald-900/90">
            Se generó el borrador de mail solicitando el envío de los datos de pago con referencia{" "}
            <strong className="font-mono">{completedOrder.referenceCode}</strong>. Por el momento no se envía a ninguna casilla externa y queda registrado en nuestro sistema interno.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Mail className="h-4 w-4 text-[#0284c7]" />
              Borrador de mail generado (sin enviar)
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copiedMail ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copiar texto
                </>
              )}
            </button>
          </div>

          <div className="space-y-1.5 border-b border-slate-200 px-5 py-3 font-mono text-xs text-slate-600">
            <div>
              <span className="text-slate-400">Para:</span>{" "}
              <span className="font-semibold text-amber-700">{completedOrder.email.to}</span>
            </div>
            <div>
              <span className="text-slate-400">Responder a:</span> {completedOrder.email.replyTo}
            </div>
            <div>
              <span className="text-slate-400">Asunto:</span>{" "}
              <span className="font-semibold text-slate-900">{completedOrder.email.subject}</span>
            </div>
          </div>

          <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap p-5 font-mono text-xs leading-relaxed text-slate-700">
            {completedOrder.email.textBody}
          </pre>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Volver al inicio
          </Link>
          <button
            type="button"
            onClick={() => setCompletedOrder(null)}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Hacer otra solicitud
          </button>
        </div>
      </div>
    )
  }

  if (resolvedItems.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-950">Tu carrito está vacío</h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          Podés agregar HREF POS o combinar productos independientes para solicitar los datos de pago.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => addItem(posConfig.id, 1)}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Agregar HREF POS ({formatUsd(posConfig.oneTimePriceUsd)})
          </button>
          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Ver detalle de HREF POS
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Columna izquierda: items + referido */}
      <div className="space-y-6 lg:col-span-7">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Productos seleccionados
          </div>
          <div className="divide-y divide-slate-200">
            {resolvedItems.map((item) => (
              <div
                key={item.productId}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div>
                  <div className="text-sm font-bold text-slate-950">{item.name}</div>
                  <div className="mt-1 font-mono text-xs text-slate-500">
                    {formatUsd(item.unitOneTimeUsd)} pago único
                    {item.unitMonthlyUsd > 0 && (
                      <span className="text-[#0284c7]">
                        {" "}
                        + {formatUsd(item.unitMonthlyUsd)}/mes mantenimiento
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, -1)}
                      className="px-2.5 py-1.5 text-slate-600 hover:text-slate-950"
                      aria-label="Restar"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-8 text-center font-mono text-xs font-bold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, 1)}
                      className="px-2.5 py-1.5 text-slate-600 hover:text-slate-950"
                      aria-label="Sumar"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="min-w-24 text-right font-mono text-sm font-bold text-slate-950">
                    {formatUsd(fromCents(item.lineOneTimeCents))}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-rose-600"
                    aria-label="Quitar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sugerencia de pack si falta 1 producto */}
        {upsellBundle && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sky-200 bg-sky-50/70 p-4">
            <div className="text-xs text-slate-700">
              <strong className="font-semibold text-slate-950">
                {upsellBundle.bundle.name}:
              </strong>{" "}
              si sumás <strong>{upsellBundle.missingProd.name}</strong> ahora, el setup de ambos queda en{" "}
              <strong className="font-mono text-[#0369a1]">
                {formatUsd(upsellBundle.bundle.bundleOneTimePriceUsd)}
              </strong>{" "}
              en vez de{" "}
              <span className="font-mono line-through">
                {formatUsd(upsellBundle.regularSum)}
              </span>
              {upsellBundle.bundle.bundleMonthlyPriceUsd !== null && (
                <>
                  {" "}
                  y el mantenimiento compartido en{" "}
                  <strong className="font-mono text-[#0369a1]">
                    {formatUsd(upsellBundle.bundle.bundleMonthlyPriceUsd)}/mes
                  </strong>
                </>
              )}
              .
            </div>
            <button
              type="button"
              onClick={() => addItem(upsellBundle.missingProd.id, 1)}
              className="shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Sumar {upsellBundle.missingProd.name}
            </button>
          </div>
        )}

        {/* Codigo de referido */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <label className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Tag className="h-4 w-4 text-[#0284c7]" />
            Código de referido
          </label>
          <p className="mt-1 text-xs text-slate-500">
            Si recibiste un código generado por HREF, ingresalo para aplicar el descuento sobre el pago único.
          </p>

          <form onSubmit={handleValidateReferral} className="mt-3 flex gap-2">
            <input
              type="text"
              value={referralInput}
              onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
              placeholder="Ej: HREF10"
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-xs uppercase text-slate-900 placeholder:text-slate-400 focus:border-[#0284c7] focus:outline-none"
            />
            <button
              type="submit"
              disabled={validatingRef || !referralInput.trim()}
              className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {validatingRef ? "Verificando..." : "Aplicar código"}
            </button>
          </form>

          {referralError && (
            <p className="mt-2 text-xs font-medium text-rose-600">{referralError}</p>
          )}

          {appliedReferral && (
            <div className="mt-3 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800">
              <span>
                Código <strong className="font-mono">{appliedReferral.code}</strong> aplicado (
                {appliedReferral.discountType === "percent"
                  ? `${appliedReferral.discountValue}% OFF`
                  : `${formatUsd(appliedReferral.discountValue)} OFF`}
                )
              </span>
              <button
                type="button"
                onClick={() => {
                  setAppliedReferral(null)
                  setReferralInput("")
                }}
                className="text-emerald-700 hover:text-emerald-950"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Columna derecha: resumen y formulario */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm">
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Resumen
          </div>
          <div className="mt-4 space-y-2.5">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal pago único</span>
              <span className="font-mono">{formatUsd(fromCents(subtotalOneTimeCents))}</span>
            </div>

            {appliedBundles.map((b) => (
              <div key={b.id} className="flex justify-between text-emerald-700">
                <span>{b.name}</span>
                <span className="font-mono font-semibold">
                  -{formatUsd(fromCents(b.savingsCents))}
                </span>
              </div>
            ))}

            {bestOffer && offerSavingsCents > 0 && (
              <div className="flex justify-between text-[#0369a1]">
                <span>Oferta ({bestOffer.title})</span>
                <span className="font-mono font-semibold">
                  -{formatUsd(fromCents(offerSavingsCents))}
                </span>
              </div>
            )}

            {appliedReferral && referralSavingsCents > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Referido ({appliedReferral.code})</span>
                <span className="font-mono font-semibold">
                  -{formatUsd(fromCents(referralSavingsCents))}
                </span>
              </div>
            )}

            <div className="flex items-baseline justify-between border-t border-slate-200 pt-3">
              <span className="font-bold text-slate-950">Total pago único</span>
              <span className="font-mono text-2xl font-extrabold text-slate-950">
                {formatUsd(fromCents(finalOneTimeCents))}
              </span>
            </div>

            {monthlyTotalCents > 0 && (
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Mantenimiento mensual</span>
                <span className="flex items-baseline gap-2 font-mono">
                  {totalBundleMonthlySavingsCents > 0 && (
                    <span className="text-slate-400 line-through">
                      {formatUsd(fromCents(monthlySubtotalCents))}/mes
                    </span>
                  )}
                  <span className="font-bold text-[#0284c7]">
                    {formatUsd(fromCents(monthlyTotalCents))}/mes
                  </span>
                </span>
              </div>
            )}

            <p className="border-t border-slate-200 pt-2.5 text-[11px] leading-relaxed text-slate-500">
              Precios expresados en USD como referencia. Podés abonar en pesos argentinos al cambio del día o en USD al recibir los datos de pago.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmitOrder}
          className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-5"
        >
          <div>
            <h2 className="text-sm font-bold text-slate-950">
              Solicitar datos de pago
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              No utilizamos pasarela de pagos en línea. Al enviar, se genera un mail solicitando que te enviemos los datos de pago y pasos de instalación.
            </p>
          </div>

          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre y apellido *"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284c7] focus:outline-none"
          />
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Nombre del comercio / empresa"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284c7] focus:outline-none"
          />
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo electrónico *"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284c7] focus:outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="WhatsApp / Teléfono"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284c7] focus:outline-none"
          />
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Comentarios adicionales (opcional)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284c7] focus:outline-none"
          />

          {submitError && (
            <p className="text-xs font-medium text-rose-600">{submitError}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            <Mail className="h-4 w-4" />
            {submitting ? "Generando solicitud..." : "Generar mail de solicitud de pago"}
          </button>
        </form>
      </div>
    </div>
  )
}
