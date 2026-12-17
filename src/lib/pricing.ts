import type {
  AppliedBundle,
  CartItemInput,
  Offer,
  PricingBreakdown,
  ReferralCode,
  ResolvedCartItem,
  StoreData,
} from "./types"

function toCents(amount: number): number {
  return Math.round(amount * 100)
}

function fromCents(cents: number): number {
  return Math.round(cents) / 100
}

export function isOfferCurrentlyActive(offer: Offer, now = new Date()): boolean {
  if (!offer.active) return false
  if (offer.startsAt) {
    const start = new Date(offer.startsAt)
    if (!Number.isNaN(start.getTime()) && now < start) return false
  }
  if (offer.endsAt) {
    const end = new Date(offer.endsAt)
    if (!Number.isNaN(end.getTime()) && now > end) return false
  }
  return true
}

export function isReferralValid(referral: ReferralCode): { valid: boolean; reason?: string } {
  if (!referral.active) {
    return { valid: false, reason: "Este código de referido no está activo." }
  }
  if (referral.maxUses !== null && referral.usedCount >= referral.maxUses) {
    return { valid: false, reason: "Este código de referido alcanzó su límite de usos." }
  }
  return { valid: true }
}

function calculateDiscountCents(
  baseCents: number,
  type: "percent" | "fixed",
  value: number
): number {
  if (baseCents <= 0 || value <= 0) return 0
  if (type === "percent") {
    const clamped = Math.min(100, Math.max(0, value))
    return Math.round((baseCents * clamped) / 100)
  }
  return Math.min(baseCents, toCents(value))
}

export function getActiveOffers(store: StoreData): Offer[] {
  const now = new Date()
  return store.offers.filter((offer) => isOfferCurrentlyActive(offer, now))
}

export function getBestPosOffer(store: StoreData): {
  offer: Offer | null
  originalPriceUsd: number
  finalPriceUsd: number
  savingsUsd: number
} {
  const baseCents = toCents(store.posConfig.oneTimePriceUsd)
  const applicable = getActiveOffers(store).filter(
    (o) => o.appliesTo === "all" || o.appliesTo === "pos"
  )

  let bestOffer: Offer | null = null
  let bestSavingsCents = 0

  for (const offer of applicable) {
    const savings = calculateDiscountCents(baseCents, offer.discountType, offer.discountValue)
    if (savings > bestSavingsCents) {
      bestSavingsCents = savings
      bestOffer = offer
    }
  }

  return {
    offer: bestOffer,
    originalPriceUsd: fromCents(baseCents),
    finalPriceUsd: fromCents(Math.max(0, baseCents - bestSavingsCents)),
    savingsUsd: fromCents(bestSavingsCents),
  }
}

export function calculateCartPricing(
  store: StoreData,
  cartItems: CartItemInput[],
  referralCodeRaw?: string | null
): PricingBreakdown {
  const resolved: ResolvedCartItem[] = []

  for (const entry of cartItems) {
    const qty = Math.max(1, Math.min(20, Math.floor(entry.quantity || 1)))
    if (entry.productId === store.posConfig.id && store.posConfig.active) {
      resolved.push({
        productId: store.posConfig.id,
        name: store.posConfig.name,
        kind: "pos",
        quantity: qty,
        unitOneTimeUsd: store.posConfig.oneTimePriceUsd,
        unitMonthlyUsd: store.posConfig.monthlyMaintenanceUsd,
        lineOneTimeUsd: fromCents(toCents(store.posConfig.oneTimePriceUsd) * qty),
        lineMonthlyUsd: fromCents(toCents(store.posConfig.monthlyMaintenanceUsd) * qty),
      })
      continue
    }

    const standalone = store.standaloneProducts.find(
      (p) => p.id === entry.productId && p.active
    )
    if (standalone) {
      resolved.push({
        productId: standalone.id,
        name: standalone.name,
        kind: "standalone",
        quantity: qty,
        unitOneTimeUsd: standalone.oneTimePriceUsd,
        unitMonthlyUsd: standalone.monthlyMaintenanceUsd,
        lineOneTimeUsd: fromCents(toCents(standalone.oneTimePriceUsd) * qty),
        lineMonthlyUsd: fromCents(toCents(standalone.monthlyMaintenanceUsd) * qty),
      })
    }
  }

  const oneTimeSubtotalCents = resolved.reduce((acc, item) => acc + toCents(item.lineOneTimeUsd), 0)
  const monthlySubtotalCents = resolved.reduce((acc, item) => acc + toCents(item.lineMonthlyUsd), 0)

  // Evaluar packs / combos activos (ej: Gestor de Stock + Ecommerce -> USD 500 + USD 40/mes)
  const appliedBundles: AppliedBundle[] = []
  let totalBundleSavingsCents = 0
  let totalBundleMonthlySavingsCents = 0

  for (const bundle of store.bundles || []) {
    if (!bundle.active || bundle.productIds.length < 2) continue
    const matchedItems = bundle.productIds
      .map((pid) => resolved.find((item) => item.productId === pid))
      .filter((item): item is ResolvedCartItem => Boolean(item))

    if (matchedItems.length !== bundle.productIds.length) continue

    const sets = Math.min(...matchedItems.map((i) => i.quantity))
    if (sets <= 0) continue

    const regularSetCents = matchedItems.reduce((acc, i) => acc + toCents(i.unitOneTimeUsd), 0)
    const bundleSetCents = toCents(bundle.bundleOneTimePriceUsd)
    const savingsCents = Math.max(0, regularSetCents - bundleSetCents) * sets

    const regularMonthlySetCents = matchedItems.reduce(
      (acc, i) => acc + toCents(i.unitMonthlyUsd),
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
        sets,
        regularOneTimeUsd: fromCents(regularSetCents * sets),
        bundleOneTimeUsd: fromCents(bundleSetCents * sets),
        savingsUsd: fromCents(savingsCents),
        monthlySavingsUsd: fromCents(monthlySavingsCents),
      })
    }
  }

  const afterBundlesCents = Math.max(0, oneTimeSubtotalCents - totalBundleSavingsCents)
  const monthlyTotalCents = Math.max(0, monthlySubtotalCents - totalBundleMonthlySavingsCents)

  // Evaluar mejor oferta activa aplicable
  const activeOffers = getActiveOffers(store)
  let bestOffer: Offer | null = null
  let bestOfferSavingsCents = 0

  for (const offer of activeOffers) {
    const eligibleCents = resolved
      .filter((item) => offer.appliesTo === "all" || item.kind === offer.appliesTo)
      .reduce((acc, item) => acc + toCents(item.lineOneTimeUsd), 0)
    const cappedEligible = Math.min(eligibleCents, afterBundlesCents)
    const savings = calculateDiscountCents(cappedEligible, offer.discountType, offer.discountValue)
    if (savings > bestOfferSavingsCents) {
      bestOfferSavingsCents = savings
      bestOffer = offer
    }
  }

  const afterOfferCents = Math.max(0, afterBundlesCents - bestOfferSavingsCents)

  // Evaluar codigo de referido si fue ingresado
  let appliedReferral: PricingBreakdown["appliedReferral"] = null
  let referralSavingsCents = 0

  if (referralCodeRaw && referralCodeRaw.trim().length > 0) {
    const normalized = referralCodeRaw.trim().toUpperCase()
    const found = store.referralCodes.find((r) => r.code.toUpperCase() === normalized)
    if (found && isReferralValid(found).valid) {
      referralSavingsCents = calculateDiscountCents(
        afterOfferCents,
        found.discountType,
        found.discountValue
      )
      appliedReferral = {
        id: found.id,
        code: found.code,
        ownerName: found.ownerName,
        discountType: found.discountType,
        discountValue: found.discountValue,
        savingsUsd: fromCents(referralSavingsCents),
      }
    }
  }

  const oneTimeTotalCents = Math.max(0, afterOfferCents - referralSavingsCents)

  return {
    items: resolved,
    oneTimeSubtotalUsd: fromCents(oneTimeSubtotalCents),
    monthlySubtotalUsd: fromCents(monthlySubtotalCents),
    monthlyTotalUsd: fromCents(monthlyTotalCents),
    appliedBundles,
    appliedOffer: bestOffer
      ? {
          id: bestOffer.id,
          title: bestOffer.title,
          badge: bestOffer.badge,
          discountType: bestOffer.discountType,
          discountValue: bestOffer.discountValue,
          savingsUsd: fromCents(bestOfferSavingsCents),
        }
      : null,
    appliedReferral,
    oneTimeTotalUsd: fromCents(oneTimeTotalCents),
  }
}

export function formatUsd(amount: number): string {
  return `USD ${amount.toLocaleString("es-AR", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}
