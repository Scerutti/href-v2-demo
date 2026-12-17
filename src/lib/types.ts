export type DiscountType = "percent" | "fixed"

export type PosProductConfig = {
  id: "href-pos"
  name: string
  tagline: string
  oneTimePriceUsd: number
  monthlyMaintenanceUsd: number
  active: boolean
}

export type StandaloneProduct = {
  id: string
  slug: string
  name: string
  description: string
  oneTimePriceUsd: number
  monthlyMaintenanceUsd: number
  combinableWithPos: boolean
  badge?: string
  active: boolean
  createdAt: string
}

export type Offer = {
  id: string
  title: string
  subtitle: string
  badge: string
  discountType: DiscountType
  discountValue: number
  appliesTo: "all" | "pos" | "standalone"
  showBanner: boolean
  active: boolean
  startsAt?: string | null
  endsAt?: string | null
  createdAt: string
}

export type ReferralCode = {
  id: string
  code: string
  ownerName: string
  discountType: DiscountType
  discountValue: number
  maxUses: number | null
  usedCount: number
  active: boolean
  createdAt: string
}

export type CartItemInput = {
  productId: string
  quantity: number
}

export type ResolvedCartItem = {
  productId: string
  name: string
  kind: "pos" | "standalone"
  quantity: number
  unitOneTimeUsd: number
  unitMonthlyUsd: number
  lineOneTimeUsd: number
  lineMonthlyUsd: number
}

export type BundleRule = {
  id: string
  name: string
  description: string
  productIds: string[]
  bundleOneTimePriceUsd: number
  bundleMonthlyPriceUsd: number | null
  active: boolean
}

export type AppliedBundle = {
  id: string
  name: string
  sets: number
  regularOneTimeUsd: number
  bundleOneTimeUsd: number
  savingsUsd: number
  monthlySavingsUsd: number
}

export type PricingBreakdown = {
  items: ResolvedCartItem[]
  oneTimeSubtotalUsd: number
  monthlySubtotalUsd: number
  monthlyTotalUsd: number
  appliedBundles: AppliedBundle[]
  appliedOffer: {
    id: string
    title: string
    badge: string
    discountType: DiscountType
    discountValue: number
    savingsUsd: number
  } | null
  appliedReferral: {
    id: string
    code: string
    ownerName: string
    discountType: DiscountType
    discountValue: number
    savingsUsd: number
  } | null
  oneTimeTotalUsd: number
}

export type GeneratedEmail = {
  from: string
  to: string
  replyTo: string
  subject: string
  textBody: string
  htmlBody: string
  deliveryStatus: "draft_not_sent"
  generatedAt: string
}

export type OrderStatus = "pendiente" | "contactado" | "pagado" | "cancelado"

export type OrderRequest = {
  id: string
  referenceCode: string
  customer: {
    name: string
    businessName: string
    email: string
    phone: string
    notes: string
  }
  pricing: PricingBreakdown
  email: GeneratedEmail
  status: OrderStatus
  createdAt: string
}

export type StoreData = {
  posConfig: PosProductConfig
  standaloneProducts: StandaloneProduct[]
  bundles: BundleRule[]
  offers: Offer[]
  referralCodes: ReferralCode[]
  orders: OrderRequest[]
  updatedAt: string
}

export type PublicCatalogResponse = {
  posConfig: PosProductConfig
  standaloneProducts: StandaloneProduct[]
  bundles: BundleRule[]
  activeOffers: Offer[]
  bannerOffer: Offer | null
}
