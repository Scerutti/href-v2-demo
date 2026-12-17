import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore, writeStore } from "@/lib/store"

export async function PATCH(req: Request) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  try {
    const body = (await req.json()) as {
      name?: string
      tagline?: string
      oneTimePriceUsd?: number
      monthlyMaintenanceUsd?: number
      active?: boolean
    }

    const store = await readStore()
    const oneTime =
      typeof body.oneTimePriceUsd === "number" && body.oneTimePriceUsd >= 0
        ? Math.round(body.oneTimePriceUsd * 100) / 100
        : store.posConfig.oneTimePriceUsd
    const monthly =
      typeof body.monthlyMaintenanceUsd === "number" && body.monthlyMaintenanceUsd >= 0
        ? Math.round(body.monthlyMaintenanceUsd * 100) / 100
        : store.posConfig.monthlyMaintenanceUsd

    const updated = await writeStore({
      ...store,
      posConfig: {
        ...store.posConfig,
        name: body.name?.trim() || store.posConfig.name,
        tagline: body.tagline?.trim() || store.posConfig.tagline,
        oneTimePriceUsd: oneTime,
        monthlyMaintenanceUsd: monthly,
        active: typeof body.active === "boolean" ? body.active : store.posConfig.active,
      },
    })

    return NextResponse.json({ posConfig: updated.posConfig })
  } catch {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }
}
