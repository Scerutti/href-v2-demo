"use client"

import { useState } from "react"
import {
  Barcode,
  CheckCircle2,
  CloudOff,
  FileCheck2,
  Monitor,
  Printer,
  QrCode,
  RefreshCw,
  Smartphone,
} from "lucide-react"

type TabId = "terminal" | "owner" | "arca"

export function PosMockup() {
  const [tab, setTab] = useState<TabId>("terminal")

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Barra superior limpia */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="ml-2 font-mono text-xs text-slate-500">
            HREF POS · Vista previa
          </span>
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab("terminal")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
              tab === "terminal"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            Mostrador
          </button>
          <button
            type="button"
            onClick={() => setTab("owner")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
              tab === "owner"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Panel Dueño
          </button>
          <button
            type="button"
            onClick={() => setTab("arca")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
              tab === "arca"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            ARCA
          </button>
        </div>
      </div>

      {/* Contenido */}
      <div className="p-5">
        {tab === "terminal" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700">
                <Barcode className="h-4 w-4 text-[#0284c7]" />
                <span className="font-mono">7790895000997</span>
                <span className="rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0369a1]">
                  &lt; 50ms
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-700">
                  <CloudOff className="h-3 w-3" />
                  Offline OK
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-slate-600">
                  <Printer className="h-3 w-3 text-[#0284c7]" />
                  ESC/POS 80mm
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-slate-200">
              <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] font-semibold text-slate-500">
                <span className="col-span-6">PRODUCTO</span>
                <span className="col-span-2 text-right">CANT</span>
                <span className="col-span-4 text-right">SUBTOTAL</span>
              </div>
              {[
                { name: "Coca-Cola 2.25L", qty: "2 u", sub: "$ 6.400,00" },
                { name: "Yerba Playadito 1kg", qty: "1 u", sub: "$ 4.850,00" },
                { name: "Pan Flauta (kg)", qty: "0.750 kg", sub: "$ 2.100,00" },
              ].map((row) => (
                <div
                  key={row.name}
                  className="grid grid-cols-12 items-center border-b border-slate-100 px-3 py-2.5 text-xs last:border-none"
                >
                  <span className="col-span-6 font-medium text-slate-800">{row.name}</span>
                  <span className="col-span-2 text-right font-mono text-slate-500">{row.qty}</span>
                  <span className="col-span-4 text-right font-mono font-semibold text-slate-900">
                    {row.sub}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-900 px-4 py-3 text-white">
              <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-slate-300">
                <span className="rounded bg-slate-800 px-2 py-1">
                  <strong className="text-[#38b6ff]">F2</strong> Precio
                </span>
                <span className="rounded bg-slate-800 px-2 py-1">
                  <strong className="text-[#38b6ff]">F5</strong> Mixto
                </span>
                <span className="rounded bg-slate-800 px-2 py-1">
                  <strong className="text-emerald-400">ENTER</strong> Cobrar
                </span>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Total a cobrar
                </div>
                <div className="font-mono text-lg font-bold">$ 13.350,00</div>
              </div>
            </div>
          </div>
        )}

        {tab === "owner" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-[#0284c7]">
                  Monitor en tiempo real · Sucursal Centro
                </div>
                <div className="text-sm font-bold text-slate-900">
                  Caja Turno Tarde — Abierta
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <RefreshCw className="h-3 w-3" />
                Sincronizado
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: "Efectivo", value: "$ 184.500" },
                { label: "Transferencia", value: "$ 96.200" },
                { label: "Débito / Crédito", value: "$ 142.800" },
                { label: "QR", value: "$ 78.400" },
                { label: "Ventas Hoy", value: "128" },
                { label: "Diferencia Arqueo", value: "$ 0,00" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="text-[11px] text-slate-500">{kpi.label}</div>
                  <div className="mt-1 font-mono text-sm font-bold text-slate-900">
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
              Modificá precios desde el celular y el cambio se refleja en el mostrador sin cerrar la caja ni alterar ventas anteriores.
            </p>
          </div>
        )}

        {tab === "arca" && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  CAE Autorizado · ARCA (WSFEv1)
                </div>
                <div className="text-sm font-bold text-slate-900">
                  Factura B · PV 0004 - 00012847
                </div>
                <div className="font-mono text-xs text-slate-600">
                  CAE: 76491204839102 · Vto: 25/12/2026
                </div>
                <div className="text-xs text-slate-500">
                  Flujo híbrido online/offline: ante cortes de conexión, el comprobante queda en cola y se autoriza automáticamente al reconectar.
                </div>
              </div>
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-900">
                <QrCode className="h-11 w-11" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center font-mono text-[11px] text-slate-700">
              <div className="rounded-lg border border-slate-200 bg-white py-2">
                Factura A / B / C
              </div>
              <div className="rounded-lg border border-slate-200 bg-white py-2">
                Notas de Crédito
              </div>
              <div className="rounded-lg border border-slate-200 bg-white py-2">
                QR RG 4892
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
