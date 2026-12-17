import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Github, Linkedin } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "Conocé al equipo de HREF Digital Solutions y nuestra forma de desarrollar software para comercios y empresas.",
}

const PRINCIPLES = [
  {
    title: "Software que responde a la operación real",
    desc: "Priorizamos tiempos de respuesta, estabilidad ante cortes de internet y flujos claros pensados para quienes usan el sistema todos los días.",
  },
  {
    title: "Cuentas claras y trazabilidad",
    desc: "Cada cálculo monetario, cambio de precio y cierre de caja queda registrado con precisión exacta y sin ambigüedades.",
  },
  {
    title: "Relación directa con los creadores",
    desc: "Acompañamos la puesta en marcha, la capacitación inicial y el mantenimiento mensual sin intermediarios comerciales.",
  },
]

export default function NosotrosPage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-slate-900">
              Inicio
            </Link>{" "}
            / <span className="text-slate-900">Nosotros</span>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Ingeniería directa, sin intermediarios
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            En <strong className="font-semibold text-slate-900">{siteConfig.name}</strong> diseñamos, construimos y mantenemos productos de software propio para comercios y empresas de Argentina.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <h2 className="text-xl font-extrabold text-slate-950">
              Cómo trabajamos
            </h2>
            <div className="space-y-4">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h3 className="text-sm font-bold text-slate-950">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <h2 className="text-xl font-extrabold text-slate-950">Equipo</h2>
            <div className="space-y-3">
              {siteConfig.team.map((member) => (
                <div
                  key={member.name}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm font-bold text-[#0284c7]">
                      {member.initials}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-950">
                        {member.name}
                      </div>
                      <div className="text-xs text-slate-500">{member.role}</div>
                    </div>
                  </div>
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-[#0284c7]"
                    aria-label={`LinkedIn de ${member.name}`}
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="text-sm font-bold text-slate-950">
                Código y presencia pública
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Podés conocer nuestra organización en GitHub o escribirnos directamente para coordinar una demo de HREF POS.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={siteConfig.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Github className="h-3.5 w-3.5" />
                  GitHub
                </a>
                <Link
                  href="/contacto"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Contactarnos
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
