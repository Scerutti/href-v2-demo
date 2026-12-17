import crypto from "crypto"
import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore, writeStore } from "@/lib/store"
import type { ReferralCode } from "@/lib/types"

function generateRandomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let out = "HREF-"
  for (let i = 0; i < 6; i++) {
    out += chars[crypto.randomInt(0, chars.length)]
  }
  return out
}

export async function POST(req: Request) {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  try {
    const body = (await req.json()) as Partial<ReferralCode>
    const code = (body.code?.trim() || generateRandomCode())
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "")

    if (code.length < 3) {
      return NextResponse.json(
        { error: "El código debe tener al menos 3 caracteres." },
        { status: 400 }
      )
    }

    const discountValue = Number(body.discountValue)
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      return NextResponse.json(
        { error: "El descuento debe ser mayor a 0." },
        { status: 400 }
      )
    }

    const store = await readStore()
    if (store.referralCodes.some((r) => r.code.toUpperCase() === code)) {
      return NextResponse.json(
        { error: `El código ${code} ya existe.` },
        { status: 409 }
      )
    }

    const maxUsesRaw = body.maxUses
    const maxUses =
      maxUsesRaw === null || maxUsesRaw === undefined || String(maxUsesRaw) === ""
        ? null
        : Math.max(1, Math.floor(Number(maxUsesRaw)))

    const referral: ReferralCode = {
      id: `ref-${crypto.randomUUID().slice(0, 8)}`,
      code,
      ownerName: (body.ownerName || "Referido HREF").trim(),
      discountType: body.discountType === "fixed" ? "fixed" : "percent",
      discountValue,
      maxUses: Number.isFinite(maxUses) ? maxUses : null,
      usedCount: 0,
      active: body.active !== false,
      createdAt: new Date().toISOString(),
    }

    await writeStore({
      ...store,
      referralCodes: [referral, ...store.referralCodes],
    })

    return NextResponse.json({ referral }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "No se pudo crear el código de referido." },
      { status: 400 }
    )
  }
}
