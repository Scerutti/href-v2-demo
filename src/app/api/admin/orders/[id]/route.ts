import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore, writeStore } from "@/lib/store"
import type { OrderStatus } from "@/lib/types"

const VALID_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "pendiente",
  "contactado",
  "pagado",
  "cancelado",
])

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await context.params
  const body = (await req.json()) as { status?: OrderStatus }
  if (!body.status || !VALID_STATUSES.has(body.status)) {
    return NextResponse.json({ error: "Estado inválido" }, { status: 400 })
  }

  const store = await readStore()
  const existing = store.orders.find((o) => o.id === id)
  if (!existing) {
    return NextResponse.json({ error: "Solicitud no encontrada" }, { status: 404 })
  }

  const updatedOrders = store.orders.map((o) =>
    o.id === id ? { ...o, status: body.status! } : o
  )

  await writeStore({
    ...store,
    orders: updatedOrders,
  })

  return NextResponse.json({ ok: true, status: body.status })
}
