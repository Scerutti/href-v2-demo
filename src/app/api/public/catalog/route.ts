import { NextResponse } from "next/server"
import { getActiveOffers } from "@/lib/pricing"
import { readStore } from "@/lib/store"
import type { PublicCatalogResponse } from "@/lib/types"

export const dynamic = "force-dynamic"

export async function GET() {
  const store = await readStore()
  const activeOffers = getActiveOffers(store)
  const bannerOffer = activeOffers.find((o) => o.showBanner) ?? null

  const payload: PublicCatalogResponse = {
    posConfig: store.posConfig,
    standaloneProducts: store.standaloneProducts.filter((p) => p.active),
    bundles: store.bundles.filter((b) => b.active),
    activeOffers,
    bannerOffer,
  }

  return NextResponse.json(payload)
}
