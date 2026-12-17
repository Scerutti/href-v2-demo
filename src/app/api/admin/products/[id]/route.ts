import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore, writeStore } from "@/lib/store"
import type { StandaloneProduct } from "@/lib/types"

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await context.params
  const body = (await req.json()) as Partial<StandaloneProduct>
  const store = await readStore()
  const existing = store.standaloneProducts.find((p) => p.id === id)
  if (!existing) {
    return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
  }

  const updated: StandaloneProduct = {
    ...existing,
    name: body.name !== undefined ? body.name.trim() || existing.name : existing.name,
    description: body.description !== undefined ? body.description.trim() : existing.description,
    oneTimePriceUsd:
      typeof body.oneTimePriceUsd === "number" && body.oneTimePriceUsd >= 0
        ? body.oneTimePriceUsd
        : existing.oneTimePriceUsd,
    monthlyMaintenanceUsd:
      typeof body.monthlyMaintenanceUsd === "number" && body.monthlyMaintenanceUsd >= 0
        ? body.monthlyMaintenanceUsd
        : existing.monthlyMaintenanceUsd,
    combinableWithPos:
      typeof body.combinableWithPos === "boolean"
        ? body.combinableWithPos
        : existing.combinableWithPos,
    badge: body.badge !== undefined ? body.badge.trim() || undefined : existing.badge,
    active: typeof body.active === "boolean" ? body.active : existing.active,
  }

  await writeStore({
    ...store,
    standaloneProducts: store.standaloneProducts.map((p) => (p.id === id ? updated : p)),
  })

  return NextResponse.json({ product: updated })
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
    standaloneProducts: store.standaloneProducts.filter((p) => p.id !== id),
  })
  return NextResponse.json({ ok: true })
}
