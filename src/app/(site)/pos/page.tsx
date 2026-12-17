import type { Metadata } from "next"
import Link from "next/link"
import {
  Check,
  CloudOff,
  CreditCard,
  FileCheck2,
  Keyboard,
  MessageCircle,
  Printer,
  RefreshCw,
  Smartphone,
  Tag,
  Zap,
} from "lucide-react"
import { AddToCartButton } from "@/components/AddToCartButton"
import { FaqAccordion, type FaqItem } from "@/components/FaqAccordion"
import { PosMockup } from "@/components/PosMockup"
import { formatUsd, getBestPosOffer } from "@/lib/pricing"
import { whatsappUrl } from "@/lib/site-config"
import { readStore } from "@/lib/store"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "HREF POS — Sistema de Punto de Venta",
  description:
    "Sistema POS para comercios minoristas de Argentina: mostrador Windows <50ms, operación 100% offline, panel móvil del dueño y facturación ARCA.",
}

const FEATURES = [
  {
    icon: Keyboard,
    title: "Atendé filas rápido (< 50 ms)",
    desc: "Escaneás con lector USB, apretás Enter y ya cobraste. Sin ventanas lentas ni depender del navegador.",
  },
  {
    icon: CloudOff,
    title: "Nunca frenás si se corta internet",
    desc: "La terminal trabaja con base local SQLite. Si se cae la conexión seguís cobrando e imprimiendo; sincroniza solo al volver.",
  },
  {
    icon: Printer,
    title: "Tickets térmicos al instante",
    desc: "Impresión directa en ticketeras de 58mm y 80mm sin que aparezca el cuadro de Windows, con apertura de cajón de dinero.",
  },
  {
    icon: Smartphone,
    title: "Controlá tu local desde el celular",
    desc: "Mirá cuánto entró en efectivo, tarjeta, transferencia y QR en tiempo real aunque no estés en el comercio.",
  },
  {
    icon: FileCheck2,
    title: "Facturación Electrónica ARCA",
    desc: "Emití Factura A, B y C con CAE y código QR obligatorio RG 4892, más Notas de Crédito, con cola offline segura.",
  },
  {
    icon: CreditCard,
    title: "Cierres de caja sin sorpresas",
    desc: "Arqueo exacto separado por los 5 medios de pago (Efectivo, Transferencia, Débito, Crédito, QR) y soporte para pagos mixtos.",
  },
  {
    icon: Zap,
    title: "Cambiá precios sin cerrar caja",
    desc: "Editá precios desde el celular o con F2 en mostrador. Las ventas ya hechas conservan su precio histórico inmutable.",
  },
  {
    icon: RefreshCw,
    title: "Siempre actualizado sin molestar",
    desc: "El sistema recibe mejoras y actualizaciones silenciosas sin interrumpir tus ventas ni tocar tus datos locales.",
  },
]

const SPECS = [
  ["Terminal de mostrador", "Aplicación nativa Windows (.NET 10 WinForms) · DPI-aware · Teclado + Escáner USB"],
  ["Base local offline", "SQLite en modo WAL con almacenamiento exacto en centavos enteros"],
  ["Impresión", "RAW ESC/POS directo (58mm y 80mm) · Compatible con cajón de dinero"],
  ["Panel remoto", "Aplicación web mobile-first para dueño (Next.js) con actualización en vivo"],
  ["Facturación fiscal", "ARCA (ex-AFIP) WSAA + WSFEv1 · Factura A/B/C, Notas de Crédito y QR RG 4892"],
  ["Medios de pago", "Efectivo, Transferencia, Débito, Crédito, QR y pagos mixtos combinados"],
]

const POS_FAQ: FaqItem[] = [
  {
    question: "¿Qué pasa si se corta internet en el local?",
    answer:
      "Absolutamente nada: seguís escaneando productos, cobrando e imprimiendo tickets normalmente gracias a la base local SQLite. Apenas vuelve internet, las ventas se sincronizan solas con la nube y el panel del dueño.",
  },
  {
    question: "¿Necesito una computadora nueva o cara?",
    answer:
      "No. Como la app de mostrador es nativa de Windows y ultra-liviana, corre rápido en cualquier PC Windows de mostrador estándar, sin consumir la memoria que exige una pestaña pesada del navegador.",
  },
  {
    question: "¿Sirve mi lector de código de barras y mi ticketera?",
    answer:
      "Sí. Funciona con cualquier lector USB estándar (HID) y con ticketeras térmicas ESC/POS de 58mm y 80mm. Si tenés dudas sobre tu modelo actual, escribinos por WhatsApp y te confirmamos en el acto.",
  },
  {
    question: "¿Cobran alguna comisión por venta o límite de tickets?",
    answer:
      "No. Cobramos 0% de comisión por venta y no limitamos la cantidad de tickets mensuales. Pagás la licencia única una vez y el abono mensual fijo de mantenimiento.",
  },
  {
    question: "¿Puedo emitir Factura A, B y C con ARCA (ex-AFIP)?",
    answer:
      "Sí. HREF POS incluye integración directa con ARCA (WSAA + WSFEv1) para emitir comprobantes con CAE, código QR fiscal obligatorio RG 4892 y Notas de Crédito.",
  },
  {
    question: "¿Qué incluye exactamente el mantenimiento mensual?",
    answer:
      "Incluye el servidor en la nube para sincronización y panel móvil del dueño, backups automáticos diarios, actualizaciones del sistema de mostrador y soporte técnico directo con nuestro equipo.",
  },
]

export default async function PosPage() {
  const store = await readStore()
  const posOffer = getBestPosOffer(store)

  return (
    <div>
      {/* Header de producto */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-slate-900">
              Inicio
            </Link>{" "}
            / <span className="text-slate-900">HREF POS</span>
          </div>

          <div className="mt-6 grid items-start gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <div className="text-xs font-semibold tracking-[0.16em] text-[#0284c7] uppercase">
                Sistema de Punto de Venta · Argentina
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {store.posConfig.name}
              </h1>
              <p className="text-base leading-relaxed text-slate-600">
                {store.posConfig.tagline}
              </p>

              {/* Caja comercial */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    0% comisión por venta · Sin permanencia
                  </span>
                  {posOffer.offer && (
                    <span className="rounded border border-sky-200 bg-sky-50 px-2.5 py-0.5 font-mono text-xs font-bold text-[#0369a1]">
                      {posOffer.offer.badge || "OFERTA"} ·{" "}
                      {posOffer.offer.discountType === "percent"
                        ? `${posOffer.offer.discountValue}% OFF`
                        : `${formatUsd(posOffer.offer.discountValue)} OFF`}
                    </span>
                  )}
                </div>

                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="text-xs text-slate-500">Licencia · Pago único</div>
                    <div className="mt-1 flex items-baseline gap-2.5">
                      {posOffer.offer ? (
                        <>
                          <span className="font-mono text-3xl font-extrabold text-slate-950">
                            {formatUsd(posOffer.finalPriceUsd)}
                          </span>
                          <span className="font-mono text-sm text-slate-400 line-through">
                            {formatUsd(posOffer.originalPriceUsd)}
                          </span>
                        </>
                      ) : (
                        <span className="font-mono text-3xl font-extrabold text-slate-950">
                          {formatUsd(store.posConfig.oneTimePriceUsd)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="border-t border-slate-100 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                    <div className="text-xs text-slate-500">Mantenimiento mensual</div>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="font-mono text-2xl font-extrabold text-[#0284c7]">
                        {formatUsd(store.posConfig.monthlyMaintenanceUsd)}
                      </span>
                      <span className="text-xs text-slate-500">/ mes</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <AddToCartButton
                    productId={store.posConfig.id}
                    label="Agregar al carrito"
                    goToCart
                  />
                  <a
                    href={whatsappUrl(
                      "Hola! Quiero coordinar una demo en vivo de HREF POS para mi comercio."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    Ver demo en vivo
                  </a>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                  <Tag className="h-3.5 w-3.5 text-[#0284c7]" />
                  <span>
                    ¿Tenés código de referido? Aplicá tu descuento directo en el{" "}
                    <Link href="/carrito" className="font-medium text-slate-800 underline">
                      carrito
                    </Link>
                    .
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <PosMockup />
            </div>
          </div>
        </div>
      </section>

      {/* Beneficios reales desde el dia 1 */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold tracking-[0.16em] text-[#0284c7] uppercase">
            Pensado para mostradores reales
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
            Qué resolvés desde el primer día
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Cada detalle de HREF POS está pensado para cobrar más rápido, evitar errores de caja y darte control total sin estar pegado al local.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon
            return (
              <div
                key={feat.title}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#0284c7]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-slate-950">{feat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Preguntas frecuentes (mata objeciones) */}
      <section className="border-t border-slate-200 bg-slate-50/70 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <div className="text-xs font-semibold tracking-[0.16em] text-[#0284c7] uppercase">
              Dudas frecuentes
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
              Todo lo que necesitás saber antes de instalarlo
            </h2>
          </div>
          <div className="mt-8">
            <FaqAccordion items={POS_FAQ} />
          </div>
        </div>
      </section>

      {/* Ficha tecnica (para compradores exigentes) */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-xl font-extrabold tracking-tight text-slate-950">
            Especificaciones técnicas
          </h2>
          <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <dl className="divide-y divide-slate-200">
              {SPECS.map(([label, value]) => (
                <div
                  key={label}
                  className="grid gap-1 px-5 py-3.5 sm:grid-cols-12 sm:gap-4"
                >
                  <dt className="text-sm font-semibold text-slate-900 sm:col-span-4">
                    {label}
                  </dt>
                  <dd className="text-sm text-slate-600 sm:col-span-8">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* CTA de cierre */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-900 p-6 text-white sm:p-7">
            <div>
              <div className="text-base font-bold text-white">
                ¿Lo probamos con un ejemplo real de tu local?
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-300">
                {[
                  "Nube y backups incluidos",
                  "Actualizaciones automáticas",
                  "Soporte técnico directo",
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#38b6ff]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappUrl("Hola! Quiero coordinar una demo de HREF POS.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                Pedir demo
              </a>
              <AddToCartButton
                productId={store.posConfig.id}
                label="Solicitar HREF POS"
                goToCart
                className="bg-[#38b6ff] text-slate-950 hover:bg-[#5cc5ff]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
