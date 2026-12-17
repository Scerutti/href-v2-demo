import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore, writeStore } from "@/lib/store"
import type { BundleRule } from "@/lib/types"

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await context.params
  const body = (await req.json()) as Partial<BundleRule>
  const store = await readStore()
  const existing = store.bundles.find((b) => b.id === id)
  if (!existing) {
    return NextResponse.json({ error: "Pack no encontrado" }, { status: 404 })
  }

  const updated: BundleRule = {
    ...existing,
    name: body.name !== undefined ? body.name.trim() || existing.name : existing.name,
    description:
      body.description !== undefined ? body.description.trim() : existing.description,
    bundleOneTimePriceUsd:
      typeof body.bundleOneTimePriceUsd === "number" && body.bundleOneTimePriceUsd >= 0
        ? Math.round(body.bundleOneTimePriceUsd * 100) / 100
        : existing.bundleOneTimePriceUsd,
    bundleMonthlyPriceUsd:
      body.bundleMonthlyPriceUsd === null
        ? null
        : typeof body.bundleMonthlyPriceUsd === "number" && body.bundleMonthlyPriceUsd >= 0
          ? Math.round(body.bundleMonthlyPriceUsd * 100) / 100
          : existing.bundleMonthlyPriceUsd,
    active: typeof body.active === "boolean" ? body.active : existing.active,
  }

  await writeStore({
    ...store,
    bundles: store.bundles.map((b) => (b.id === id ? updated : b)),
  })

  return NextResponse.json({ bundle: updated })
}
