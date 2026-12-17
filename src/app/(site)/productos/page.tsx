import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowLeftRight,
  ArrowRight,
  Blocks,
  Box,
  Check,
  Code2,
  Globe,
  Layers,
  Mail,
  MessageCircle,
  Package,
} from "lucide-react"
import { AddBundleButton } from "@/components/AddBundleButton"
import { AddToCartButton } from "@/components/AddToCartButton"
import { FaqAccordion, type FaqItem } from "@/components/FaqAccordion"
import { formatUsd } from "@/lib/pricing"
import { whatsappUrl } from "@/lib/site-config"
import { readStore } from "@/lib/store"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Productos Independientes",
  description:
    "Gestor de Stock y Ecommerce de HREF Digital Solutions: productos independientes e interconectables entre sí sin reconfiguración.",
}

const PRODUCTS_FAQ: FaqItem[] = [
  {
    question: "Si hoy contrato solo Gestor de Stock y en 2 años sumo Ecommerce, ¿tengo que volver a cargar todo?",
    answer:
      "No. Ambos productos comparten la misma arquitectura de datos. Cuando decidas sumar el Ecommerce (en 2 meses o en 2 años), tu catálogo y stock ya quedan sincronizados automáticamente sin migraciones ni doble carga.",
  },
  {
    question: "¿Qué ventaja tiene llevar el Pack Gestor de Stock + Ecommerce hoy?",
    answer:
      "Si contratás ambos juntos en el mismo carrito, obtenés precio bonificado tanto en el setup unificado como en el mantenimiento mensual compartido (en vez de pagar dos mantenimientos completos por separado).",
  },
  {
    question: "¿Estos productos están conectados con HREF POS?",
    answer:
      "No. Gestor de Stock y Ecommerce conforman un ecosistema sincronizado entre sí, independiente de HREF POS.",
  },
  {
    question: "¿El Ecommerce incluye mi propio dominio y sin comisiones por venta?",
    answer:
      "Sí. La tienda corre bajo tu marca y dominio, y no cobramos comisiones por venta: solo el pago inicial de setup y el mantenimiento mensual fijo.",
  },
]

export default async function ProductosPage() {
  const store = await readStore()
  const products = store.standaloneProducts.filter((p) => p.active)
  const activeBundles = (store.bundles || []).filter((b) => b.active)

  return (
    <div>
      {/* Header */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-slate-900">
              Inicio
            </Link>{" "}
            / <span className="text-slate-900">Productos</span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Gestor de Stock &amp; Ecommerce: crecé sin empezar de cero
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            Cada producto funciona por separado, pero están construidos para conectarse entre sí. Podés contratar uno hoy, sumar el otro en uno o dos años y{" "}
            <strong className="font-semibold text-slate-900">
              no tenés que configurar ni migrar nada
            </strong>
            : todo queda sincronizado automáticamente.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {/* Diagrama visual de sincronizacion Stock <-> Ecommerce */}
        <div className="mb-12 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-xs font-semibold tracking-[0.14em] text-[#0284c7] uppercase">
            Cómo se conectan entre sí
          </div>
          <div className="mt-5 grid items-center gap-4 md:grid-cols-11">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0284c7]">
                  <Box className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-950">Gestor de Stock</div>
                  <div className="text-xs text-slate-500">Inventario, ingresos y alertas</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center py-1 text-center md:col-span-3">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 font-mono text-[11px] font-bold text-[#0369a1]">
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Sincronización nativa
              </div>
              <span className="mt-1.5 text-[11px] text-slate-500">
                Sin migraciones ni doble carga
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0284c7]">
                  <Globe className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-950">Ecommerce</div>
                  <div className="text-xs text-slate-500">Tu tienda online con catálogo vivo</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Productos individuales */}
        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0284c7]">
              <Blocks className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-950">
              Sección en preparación
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
              Todavía no publicamos productos independientes en esta sección. A medida que se incorporen al catálogo, aparecerán aquí listos para contratarse por separado o combinados entre sí.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/pos"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Ver HREF POS
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contacto"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Consultar por un desarrollo
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {product.badge && (
                      <span className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0369a1]">
                        <Layers className="h-3 w-3" />
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-4 text-xl font-extrabold text-slate-950">
                    {product.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {product.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        Setup · Pago único
                      </div>
                      <div className="font-mono text-2xl font-extrabold text-slate-950">
                        {formatUsd(product.oneTimePriceUsd)}
                      </div>
                      {product.monthlyMaintenanceUsd > 0 && (
                        <div className="font-mono text-xs font-semibold text-[#0284c7]">
                          + {formatUsd(product.monthlyMaintenanceUsd)}/mes mantenimiento
                        </div>
                      )}
                    </div>
                    <AddToCartButton
                      productId={product.id}
                      label="Agregar al carrito"
                      variant="primary"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PACK COMBINADO con contraste oscuro editorial */}
        {activeBundles.length > 0 && (
          <div className="mt-10 space-y-4">
            {activeBundles.map((bundle) => {
              const bundleProducts = bundle.productIds
                .map((id) => products.find((p) => p.id === id))
                .filter((p): p is NonNullable<typeof p> => Boolean(p))
              if (bundleProducts.length !== bundle.productIds.length) return null

              const regularOneTime = bundleProducts.reduce(
                (acc, p) => acc + p.oneTimePriceUsd,
                0
              )
              const regularMonthly = bundleProducts.reduce(
                (acc, p) => acc + p.monthlyMaintenanceUsd,
                0
              )
              const bundleMonthly =
                bundle.bundleMonthlyPriceUsd !== null &&
                bundle.bundleMonthlyPriceUsd !== undefined
                  ? bundle.bundleMonthlyPriceUsd
                  : regularMonthly
              const savings = Math.max(0, regularOneTime - bundle.bundleOneTimePriceUsd)
              const monthlySavings = Math.max(0, regularMonthly - bundleMonthly)

              return (
                <div
                  key={bundle.id}
                  className="flex flex-col justify-between gap-8 rounded-xl bg-slate-900 p-7 text-white sm:flex-row sm:items-center sm:p-9"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-[#38b6ff] px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-950">
                        <Package className="h-3 w-3" />
                        PACK RECOMENDADO
                      </span>
                      {savings > 0 && (
                        <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                          Ahorrás {formatUsd(savings)} en setup
                          {monthlySavings > 0 ? ` + ${formatUsd(monthlySavings)}/mes` : ""}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-extrabold text-white sm:text-2xl">
                      {bundle.name}
                    </h3>
                    <p className="max-w-xl text-sm leading-relaxed text-slate-300">
                      {bundle.description}
                    </p>
                    <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-[#38b6ff]" />
                        Sincronización automática desde el día 1
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-[#38b6ff]" />
                        0% comisión por ventas online
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                    <div className="sm:text-right">
                      <div className="text-[11px] font-medium text-slate-400">
                        Setup unificado · Pago único
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-2.5">
                        <span className="font-mono text-3xl font-extrabold text-white">
                          {formatUsd(bundle.bundleOneTimePriceUsd)}
                        </span>
                        {savings > 0 && (
                          <span className="font-mono text-sm text-slate-400 line-through">
                            {formatUsd(regularOneTime)}
                          </span>
                        )}
                      </div>
                      {bundleMonthly > 0 && (
                        <div className="mt-1 flex items-baseline gap-2 font-mono text-xs sm:justify-end">
                          <span className="font-semibold text-[#38b6ff]">
                            + {formatUsd(bundleMonthly)}/mes mantenimiento
                          </span>
                          {monthlySavings > 0 && (
                            <span className="text-slate-400 line-through">
                              {formatUsd(regularMonthly)}/mes
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <AddBundleButton
                        productIds={bundle.productIds}
                        label="Agregar pack al carrito"
                        className="bg-[#38b6ff] text-slate-950 hover:bg-[#5cc5ff]"
                      />
                      <a
                        href={whatsappUrl(
                          "Hola! Quiero consultar por el Pack Gestor de Stock + Ecommerce."
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700"
                      >
                        <MessageCircle className="h-4 w-4 text-emerald-400" />
                        Consultar
                      </a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* DESARROLLO DE SOFTWARE A MEDIDA */}
        <div
          id="a-medida"
          className="mt-10 rounded-xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9"
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <div className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700 uppercase">
                <Code2 className="h-3.5 w-3.5 text-[#0284c7]" />
                Desarrollo a medida
              </div>
              <h3 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                ¿Lo que necesitás no está acá? Armamos tu software a medida
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Si tu negocio tiene un proceso particular que ningún sistema estándar resuelve bien, contanos tu idea. Diseñamos y construimos sistemas internos, paneles de gestión, portales de clientes, automatizaciones o integraciones desde cero, pensados exactamente para tu operación.
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs font-medium text-slate-700">
                {[
                  "Relevamiento inicial sin cargo",
                  "Presupuesto claro por etapas",
                  "Trato directo con quienes programan",
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#0284c7]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 lg:col-span-4 lg:items-end">
              <a
                href={whatsappUrl(
                  "Hola! Tengo una idea para un software a medida y quiero contarles de qué se trata."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 lg:w-auto"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                Contanos tu idea por WhatsApp
              </a>
              <Link
                href="/contacto"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 lg:w-auto"
              >
                <Mail className="h-4 w-4 text-[#0284c7]" />
                Enviar consulta por mail
              </Link>
              <span className="text-center text-[11px] text-slate-500 lg:text-right">
                Precio a presupuestar según alcance · Sin compromiso
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ especifico */}
      <section className="border-t border-slate-200 bg-slate-50/70 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <div className="text-xs font-semibold tracking-[0.16em] text-[#0284c7] uppercase">
              Preguntas frecuentes
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
              Dudas sobre Gestor de Stock y Ecommerce
            </h2>
          </div>
          <div className="mt-8">
            <FaqAccordion items={PRODUCTS_FAQ} />
          </div>
        </div>
      </section>
    </div>
  )
}
