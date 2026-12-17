import Link from "next/link"
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  MessageCircle,
  Package,
  Store,
  X,
} from "lucide-react"
import { AddBundleButton } from "@/components/AddBundleButton"
import { AddToCartButton } from "@/components/AddToCartButton"
import { PosMockup } from "@/components/PosMockup"
import { formatUsd, getBestPosOffer } from "@/lib/pricing"
import { whatsappUrl } from "@/lib/site-config"
import { readStore } from "@/lib/store"

export const dynamic = "force-dynamic"

const RUBROS = [
  "Kioscos",
  "Almacenes",
  "Minimarkets",
  "Despensas",
  "Dietéticas",
  "Ferreterías",
  "Tiendas minoristas",
]

const PAIN_VS_SOLUTION = [
  {
    before: "Se corta internet en hora pico y se frena toda la fila.",
    after: "Seguís cobrando e imprimiendo tickets 100% offline; sincroniza solo al volver.",
  },
  {
    before: "Al cierre de caja sobra o falta plata y nadie sabe en qué medio de pago fue.",
    after: "Arqueo exacto separado por Efectivo, Transferencia, Débito, Crédito y QR.",
  },
  {
    before: "Perdés horas actualizando precios a mano o esperando que cierre el turno.",
    after: "Cambiás precios desde tu celular o con F2 en el mostrador, sin cerrar caja.",
  },
  {
    before: "Llevás el stock en un Excel y tenés que volver a cargar todo para vender online.",
    after: "Gestor de Stock y Ecommerce nacen sincronizados entre sí, sin doble carga.",
  },
]

export default async function HomePage() {
  const store = await readStore()
  const posOffer = getBestPosOffer(store)
  const activeProducts = store.standaloneProducts.filter((p) => p.active)
  const mainBundle = (store.bundles || []).find((b) => b.active) ?? null

  const bundleProducts = mainBundle
    ? mainBundle.productIds
        .map((id) => activeProducts.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
    : []
  const regularBundleOneTime = bundleProducts.reduce((a, p) => a + p.oneTimePriceUsd, 0)
  const regularBundleMonthly = bundleProducts.reduce(
    (a, p) => a + p.monthlyMaintenanceUsd,
    0
  )
  const bundleMonthly =
    mainBundle?.bundleMonthlyPriceUsd !== null &&
    mainBundle?.bundleMonthlyPriceUsd !== undefined
      ? mainBundle.bundleMonthlyPriceUsd
      : regularBundleMonthly
  const bundleSetupSavings = mainBundle
    ? Math.max(0, regularBundleOneTime - mainBundle.bundleOneTimePriceUsd)
    : 0

  return (
    <div>
      {/* HERO: Beneficio directo + Doble CTA */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-22">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-md border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-[#0369a1]">
                <Store className="h-3.5 w-3.5" />
                Software propio para comercios en Argentina
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-[2.85rem] lg:leading-[1.1]">
                Cobrá en 2 segundos, aunque se corte internet. Controlá tu negocio desde el celular.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600">
                Desarrollamos <strong className="font-semibold text-slate-900">HREF POS</strong> para mostradores rápidos con facturación ARCA, y nuestro ecosistema sincronizado de{" "}
                <strong className="font-semibold text-slate-900">Gestor de Stock + Ecommerce</strong> para ordenar tu inventario y vender online sin doble carga.
              </p>

              {/* Doble CTA: baja friccion (WhatsApp Demo) + exploracion directa */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={whatsappUrl(
                    "Hola! Quiero coordinar una demo en vivo de 15 minutos para conocer los sistemas de HREF."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  Pedir demo en vivo (15 min)
                </a>
                <Link
                  href="/pos"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
                >
                  Ver HREF POS y precios
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Trust strip concreto */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-5 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#0284c7]" />
                  0% comisión por venta
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#0284c7]" />
                  Funciona 100% sin internet
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#0284c7]" />
                  Trato directo con ingeniería
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <PosMockup />
            </div>
          </div>
        </div>
      </section>

      {/* RUBROS IDEALES */}
      <section className="border-b border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Pensado para
          </span>
          <div className="flex flex-wrap gap-2">
            {RUBROS.map((rubro) => (
              <span
                key={rubro}
                className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
              >
                {rubro}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* GUIA RAPIDA PARA QUIEN LLEGA SIN SABER QUE NECESITA */}
      <section className="border-b border-slate-200 bg-slate-50/60 py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="text-xs font-semibold tracking-[0.14em] text-[#0284c7] uppercase">
                Guía en 10 segundos
              </div>
              <h2 className="mt-1 text-lg font-extrabold text-slate-950">
                ¿No sabés cuál te conviene? Elegí según tu situación
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Valores en USD como referencia · Podés abonar en pesos argentinos al cambio del día.
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/pos"
              className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-400"
            >
              <div className="text-xs font-semibold text-slate-500">
                &ldquo;Tengo mostrador y caja&rdquo;
              </div>
              <div className="mt-1 flex items-center justify-between text-sm font-bold text-slate-950">
                <span>HREF POS</span>
                <ArrowRight className="h-4 w-4 text-[#0284c7] transition group-hover:translate-x-0.5" />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Cobrá rápido, imprimí tickets y facturá con ARCA (ex-AFIP).
              </p>
            </Link>

            <Link
              href="/productos"
              className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-400"
            >
              <div className="text-xs font-semibold text-slate-500">
                &ldquo;Quiero ordenar mi mercadería&rdquo;
              </div>
              <div className="mt-1 flex items-center justify-between text-sm font-bold text-slate-950">
                <span>Gestor de Stock</span>
                <ArrowRight className="h-4 w-4 text-[#0284c7] transition group-hover:translate-x-0.5" />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Controlá entradas, salidas y alertas de faltantes sin Excel.
              </p>
            </Link>

            <Link
              href="/productos"
              className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-400"
            >
              <div className="text-xs font-semibold text-slate-500">
                &ldquo;Quiero vender por internet&rdquo;
              </div>
              <div className="mt-1 flex items-center justify-between text-sm font-bold text-slate-950">
                <span>Tienda Online (Ecommerce)</span>
                <ArrowRight className="h-4 w-4 text-[#0284c7] transition group-hover:translate-x-0.5" />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Tu catálogo online propio, sincronizable con Gestor de Stock.
              </p>
            </Link>

            <a
              href={whatsappUrl(
                "Hola! Entré a la web de HREF y quiero que me asesoren sobre qué sistema me conviene."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 transition hover:border-emerald-300"
            >
              <div className="text-xs font-semibold text-emerald-800">
                &ldquo;Prefiero hablar con alguien&rdquo;
              </div>
              <div className="mt-1 flex items-center justify-between text-sm font-bold text-slate-950">
                <span>Te asesoramos gratis</span>
                <MessageCircle className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-1 font-mono text-xs text-emerald-900">
                +54 9 11 2659 5851
              </p>
            </a>
          </div>
        </div>
      </section>

      {/* DOS SOLUCIONES CLARAS: HREF POS + PACK STOCK/ECOMMERCE */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold tracking-[0.16em] text-[#0284c7] uppercase">
            Soluciones con precios transparentes
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Elegí la herramienta que necesita tu negocio hoy
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Sin costos ocultos ni comisiones por operación. Un pago inicial de licencia o setup y un mantenimiento mensual fijo.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Card 1: HREF POS */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-700 uppercase">
                  Mostrador + ARCA
                </span>
                {posOffer.offer && (
                  <span className="rounded border border-sky-200 bg-sky-50 px-2.5 py-1 font-mono text-[11px] font-bold text-[#0369a1]">
                    {posOffer.offer.badge || "OFERTA"} ·{" "}
                    {posOffer.offer.discountType === "percent"
                      ? `${posOffer.offer.discountValue}% OFF`
                      : `${formatUsd(posOffer.offer.discountValue)} OFF`}
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-xl font-extrabold text-slate-950">
                {store.posConfig.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Sistema de punto de venta para el mostrador: cobro ultra-rápido por teclado y escáner, tickets térmicos, control desde tu celular y facturación ARCA.
              </p>

              <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-xs text-slate-500">Licencia · Pago único</span>
                    <div className="flex items-baseline gap-2">
                      {posOffer.offer ? (
                        <>
                          <span className="font-mono text-2xl font-extrabold text-slate-950">
                            {formatUsd(posOffer.finalPriceUsd)}
                          </span>
                          <span className="font-mono text-sm text-slate-400 line-through">
                            {formatUsd(posOffer.originalPriceUsd)}
                          </span>
                        </>
                      ) : (
                        <span className="font-mono text-2xl font-extrabold text-slate-950">
                          {formatUsd(store.posConfig.oneTimePriceUsd)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500">Mantenimiento</span>
                    <div className="font-mono text-base font-bold text-[#0284c7]">
                      {formatUsd(store.posConfig.monthlyMaintenanceUsd)}/mes
                    </div>
                  </div>
                </div>
              </div>

              <ul className="mt-5 space-y-2 text-sm text-slate-700">
                {[
                  "Funciona 100% sin internet y sincroniza al reconectar",
                  "Panel móvil en vivo para controlar cajas y precios",
                  "Impresión térmica directa 58mm / 80mm + Factura ARCA",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              <AddToCartButton
                productId={store.posConfig.id}
                label="Agregar al carrito"
                goToCart
                className="flex-1"
              />
              <Link
                href="/pos"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Ver detalle
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Card 2: Ecosistema Gestor de Stock <-> Ecommerce */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded bg-sky-50 px-2.5 py-1 font-mono text-[11px] font-bold text-[#0369a1] border border-sky-200 uppercase">
                  <ArrowLeftRight className="h-3 w-3" />
                  Stock ⇄ Ecommerce
                </span>
                {bundleSetupSavings > 0 && (
                  <span className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-700">
                    Pack: ahorrás {formatUsd(bundleSetupSavings)}
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-xl font-extrabold text-slate-950">
                Gestor de Stock &amp; Ecommerce
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Contratá uno hoy o los dos juntos. Si arrancás con Gestor de Stock y sumás Ecommerce más adelante, ya quedan sincronizados entre sí sin migrar ni reconfigurar nada.
              </p>

              {mainBundle && bundleProducts.length === mainBundle.productIds.length && (
                <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="text-xs text-slate-500">Pack ambos · Setup único</span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-2xl font-extrabold text-slate-950">
                          {formatUsd(mainBundle.bundleOneTimePriceUsd)}
                        </span>
                        <span className="font-mono text-sm text-slate-400 line-through">
                          {formatUsd(regularBundleOneTime)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-500">Mantenimiento pack</span>
                      <div className="flex items-baseline justify-end gap-1.5 font-mono">
                        <span className="text-base font-bold text-[#0284c7]">
                          {formatUsd(bundleMonthly)}/mes
                        </span>
                        {regularBundleMonthly > bundleMonthly && (
                          <span className="text-xs text-slate-400 line-through">
                            {formatUsd(regularBundleMonthly)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <ul className="mt-5 space-y-2 text-sm text-slate-700">
                {[
                  "Contratables por separado (USD 25/mes cada uno) o en pack",
                  "Stock y tienda online sincronizados automáticamente entre sí",
                  "Sin reconfiguraciones si sumás el segundo módulo en el futuro",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              {mainBundle ? (
                <AddBundleButton
                  productIds={mainBundle.productIds}
                  label="Agregar pack al carrito"
                />
              ) : null}
              <Link
                href="/productos"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Ver por separado
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
        {/* Nota de software a medida */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-6 py-4">
          <p className="text-sm text-slate-700">
            <strong className="font-semibold text-slate-950">
              ¿Lo que necesitás no está acá?
            </strong>{" "}
            También diseñamos y desarrollamos software a medida para procesos específicos de tu empresa.
          </p>
          <Link
            href="/productos#a-medida"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284c7] hover:text-[#0369a1]"
          >
            Contanos tu idea
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* BANDA DE CONTRASTE OSCURO: SIN HREF VS CON HREF */}
      <section className="bg-slate-900 py-16 text-white lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold tracking-[0.16em] text-[#38b6ff] uppercase">
              El cambio en la práctica
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Qué cambia en tu día a día cuando dejás de improvisar
            </h2>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {PAIN_VS_SOLUTION.map((row) => (
              <div
                key={row.before}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-5"
              >
                <div className="flex items-start gap-2.5 text-sm text-slate-400">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{row.before}</span>
                </div>
                <div className="mt-3 flex items-start gap-2.5 border-t border-slate-800/80 pt-3 text-sm font-medium text-white">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#38b6ff]" />
                  <span>{row.after}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMO EMPEZAS EN 3 PASOS */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold tracking-[0.16em] text-[#0284c7] uppercase">
            Sin vueltas
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Cómo arrancás en 3 pasos
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Ves la demo o armás tu pedido",
              desc: "Te mostramos el sistema en vivo por videollamada en 15 minutos, o agregás los productos al carrito para recibir los datos de pago por mail.",
            },
            {
              step: "02",
              title: "Dejamos todo instalado y listo",
              desc: "Configuramos tu comercio, ticketera/escáner o catálogo inicial y capacitamos al equipo para que arranquen sin trabas.",
            },
            {
              step: "03",
              title: "Operás con soporte directo",
              desc: "Tu mantenimiento mensual cubre nube, backups, actualizaciones y contacto directo con nosotros ante cualquier consulta.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="font-mono text-xs font-bold text-[#0284c7]">
                PASO {item.step}
              </div>
              <h3 className="mt-2 text-base font-bold text-slate-950">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="border-t border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-950 sm:text-2xl">
              ¿Querés ver cómo quedaría en tu comercio?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Escribinos por WhatsApp y coordinamos una demostración corta sin compromiso.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappUrl("Hola! Quiero coordinar una demo en vivo de los sistemas HREF.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              Hablar por WhatsApp
            </a>
            <Link
              href="/carrito"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              <Package className="h-4 w-4 text-[#0284c7]" />
              Ir al carrito
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
