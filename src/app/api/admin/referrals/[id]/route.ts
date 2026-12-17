import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore, writeStore } from "@/lib/store"
import type { ReferralCode } from "@/lib/types"

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { id } = await context.params
  const body = (await req.json()) as Partial<ReferralCode>
  const store = await readStore()
  const existing = store.referralCodes.find((r) => r.id === id)
  if (!existing) {
    return NextResponse.json({ error: "Código no encontrado" }, { status: 404 })
  }

  const updated: ReferralCode = {
    ...existing,
    ownerName:
      body.ownerName !== undefined ? body.ownerName.trim() || existing.ownerName : existing.ownerName,
    discountType:
      body.discountType === "fixed" || body.discountType === "percent"
        ? body.discountType
        : existing.discountType,
    discountValue:
      typeof body.discountValue === "number" && body.discountValue > 0
        ? body.discountValue
        : existing.discountValue,
    maxUses:
      body.maxUses === null
        ? null
        : typeof body.maxUses === "number" && body.maxUses > 0
          ? Math.floor(body.maxUses)
          : existing.maxUses,
    active: typeof body.active === "boolean" ? body.active : existing.active,
  }

  await writeStore({
    ...store,
    referralCodes: store.referralCodes.map((r) => (r.id === id ? updated : r)),
  })

  return NextResponse.json({ referral: updated })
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
    referralCodes: store.referralCodes.filter((r) => r.id !== id),
  })
  return NextResponse.json({ ok: true })
}
