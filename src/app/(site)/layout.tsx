import { CartProvider } from "@/components/CartContext"
import { SiteShell } from "@/components/SiteShell"
import { getActiveOffers } from "@/lib/pricing"
import { readStore } from "@/lib/store"

export const dynamic = "force-dynamic"

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const store = await readStore()
  const activeOffers = getActiveOffers(store)
  const bannerOffer = activeOffers.find((o) => o.showBanner) ?? null

  return (
    <CartProvider>
      <SiteShell bannerOffer={bannerOffer}>{children}</SiteShell>
    </CartProvider>
  )
}
