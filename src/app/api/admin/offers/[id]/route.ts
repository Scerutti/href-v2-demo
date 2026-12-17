import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore, writeStore } from "@/lib/store"
import type { Offer } from "@/lib/types"

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await context.params
  const body = (await req.json()) as Partial<Offer>
  const store = await readStore()
  const existing = store.offers.find((o) => o.id === id)
  if (!existing) {
    return NextResponse.json({ error: "Oferta no encontrada" }, { status: 404 })
  }

  const updatedOffer: Offer = {
    ...existing,
    title: body.title !== undefined ? body.title.trim() || existing.title : existing.title,
    subtitle: body.subtitle !== undefined ? body.subtitle.trim() : existing.subtitle,
    badge: body.badge !== undefined ? body.badge.trim().toUpperCase() : existing.badge,
    discountType:
      body.discountType === "fixed" || body.discountType === "percent"
        ? body.discountType
        : existing.discountType,
    discountValue:
      typeof body.discountValue === "number" && body.discountValue > 0
        ? body.discountValue
        : existing.discountValue,
    appliesTo:
      body.appliesTo === "all" || body.appliesTo === "pos" || body.appliesTo === "standalone"
        ? body.appliesTo
        : existing.appliesTo,
    showBanner: typeof body.showBanner === "boolean" ? body.showBanner : existing.showBanner,
    active: typeof body.active === "boolean" ? body.active : existing.active,
    startsAt: body.startsAt !== undefined ? body.startsAt : existing.startsAt,
    endsAt: body.endsAt !== undefined ? body.endsAt : existing.endsAt,
  }

  await writeStore({
    ...store,
    offers: store.offers.map((o) => (o.id === id ? updatedOffer : o)),
  })

  return NextResponse.json({ offer: updatedOffer })
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await context.params
  const store = await readStore()
  await writeStore({
    ...store,
    offers: store.offers.filter((o) => o.id !== id),
  })
  return NextResponse.json({ ok: true })
}
