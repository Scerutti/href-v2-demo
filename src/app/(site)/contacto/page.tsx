import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Github, Mail, MessageCircle } from "lucide-react"
import { siteConfig, whatsappUrl } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contactá al equipo de HREF Digital Solutions por WhatsApp o email para consultar por HREF POS o solicitar una demostración.",
}

export default function ContactoPage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-slate-900">
              Inicio
            </Link>{" "}
            / <span className="text-slate-900">Contacto</span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Contacto directo
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            Escribinos para coordinar una demostración de HREF POS, consultar por implementación en tu comercio o resolver dudas técnicas.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <a
            href={whatsappUrl("Hola! Quiero consultar por HREF POS para mi comercio.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition hover:border-slate-300 hover:bg-slate-50/60"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-950">WhatsApp</h2>
              <p className="mt-1 text-sm text-slate-600">
                Respuesta directa para consultas rápidas y coordinación de demos.
              </p>
            </div>
            <div className="mt-5 font-mono text-sm font-semibold text-slate-900">
              {siteConfig.whatsapp.display}
            </div>
          </a>

          <a
            href={`mailto:${siteConfig.email}?subject=${encodeURIComponent("Consulta HREF POS")}`}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition hover:border-slate-300 hover:bg-slate-50/60"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-[#0284c7]">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-950">Correo electrónico</h2>
              <p className="mt-1 text-sm text-slate-600">
                Ideal para consultas detalladas, presupuestos o requerimientos específicos.
              </p>
            </div>
            <div className="mt-5 truncate font-mono text-sm font-semibold text-slate-900">
              {siteConfig.email}
            </div>
          </a>

          <a
            href={siteConfig.social.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition hover:border-slate-300 hover:bg-slate-50/60"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
                <Github className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-950">GitHub</h2>
              <p className="mt-1 text-sm text-slate-600">
                Organización oficial de HREF Digital Solutions.
              </p>
            </div>
            <div className="mt-5 font-mono text-sm font-semibold text-slate-900">
              github.com/hrefsolutions
            </div>
          </a>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-6">
          <div>
            <div className="text-sm font-bold text-slate-950">
              ¿Ya querés iniciar la contratación de HREF POS?
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Agregalo al carrito, aplicá tu código de referido si tenés uno y generá la solicitud de datos de pago.
            </p>
          </div>
          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Ir a HREF POS
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
