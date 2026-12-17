import crypto from "crypto"
import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore, writeStore } from "@/lib/store"
import type { Offer } from "@/lib/types"

export async function POST(req: Request) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  try {
    const body = (await req.json()) as Partial<Offer>
    const title = (body.title || "").trim()
    if (!title) {
      return NextResponse.json({ error: "El título de la oferta es obligatorio." }, { status: 400 })
    }

    const discountValue = Number(body.discountValue)
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      return NextResponse.json({ error: "El descuento debe ser mayor a 0." }, { status: 400 })
    }

    const offer: Offer = {
      id: `offer-${crypto.randomUUID().slice(0, 8)}`,
      title,
      subtitle: (body.subtitle || "").trim(),
      badge: (body.badge || "OFERTA").trim().toUpperCase(),
      discountType: body.discountType === "fixed" ? "fixed" : "percent",
      discountValue,
      appliesTo:
        body.appliesTo === "pos" || body.appliesTo === "standalone"
          ? body.appliesTo
          : "all",
      showBanner: Boolean(body.showBanner),
      active: body.active !== false,
      startsAt: body.startsAt || null,
      endsAt: body.endsAt || null,
      createdAt: new Date().toISOString(),
    }

    const store = await readStore()
    await writeStore({
      ...store,
      offers: [offer, ...store.offers],
    })

    return NextResponse.json({ offer }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "No se pudo crear la oferta." }, { status: 400 })
  }
}
