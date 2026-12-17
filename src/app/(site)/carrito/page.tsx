import type { Metadata } from "next"
import Link from "next/link"
import { CartPageClient } from "@/components/CartPageClient"
import { getActiveOffers } from "@/lib/pricing"
import { readStore } from "@/lib/store"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Carrito",
  description:
    "Revisá tu selección de productos HREF, aplicá un código de referido y generá la solicitud de datos de pago.",
}

export default async function CarritoPage() {
  const store = await readStore()
  const activeOffers = getActiveOffers(store)

  return (
    <div>
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-slate-900">
              Inicio
            </Link>{" "}
            / <span className="text-slate-900">Carrito</span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Carrito y solicitud de pago
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Revisá los productos seleccionados, aplicá tu código de referido y generá el correo de solicitud.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <CartPageClient
          posConfig={store.posConfig}
          standaloneProducts={store.standaloneProducts.filter((p) => p.active)}
          bundles={(store.bundles || []).filter((b) => b.active)}
          activeOffers={activeOffers}
        />
      </section>
    </div>
  )
}
