import crypto from "crypto"
import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore, writeStore } from "@/lib/store"
import type { StandaloneProduct } from "@/lib/types"

export async function POST(req: Request) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  try {
    const body = (await req.json()) as Partial<StandaloneProduct>
    const name = (body.name || "").trim()
    if (!name) {
      return NextResponse.json({ error: "El nombre del producto es obligatorio." }, { status: 400 })
    }

    const slug = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")

    const product: StandaloneProduct = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      slug: slug || `producto-${Date.now()}`,
      name,
      description: (body.description || "").trim(),
      oneTimePriceUsd: Math.max(0, Number(body.oneTimePriceUsd) || 0),
      monthlyMaintenanceUsd: Math.max(0, Number(body.monthlyMaintenanceUsd) || 0),
      combinableWithPos: body.combinableWithPos !== false,
      badge: body.badge?.trim() || undefined,
      active: body.active !== false,
      createdAt: new Date().toISOString(),
    }

    const store = await readStore()
    await writeStore({
      ...store,
      standaloneProducts: [product, ...store.standaloneProducts],
    })

    return NextResponse.json({ product }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "No se pudo crear el producto." }, { status: 400 })
  }
}
