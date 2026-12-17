import { NextResponse } from "next/server"
import { calculateCartPricing, isReferralValid } from "@/lib/pricing"
import { readStore } from "@/lib/store"
import type { CartItemInput } from "@/lib/types"

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      code?: string
      items?: CartItemInput[]
    }

    const rawCode = (body.code || "").trim().toUpperCase()
    if (!rawCode) {
      return NextResponse.json(
        { valid: false, message: "Ingresá un código de referido." },
        { status: 400 }
      )
    }

    const store = await readStore()
    const referral = store.referralCodes.find((r) => r.code.toUpperCase() === rawCode)

    if (!referral) {
      return NextResponse.json(
        { valid: false, message: "Código de referido inválido o inexistente." },
        { status: 404 }
      )
    }

    const validity = isReferralValid(referral)
    if (!validity.valid) {
      return NextResponse.json(
        { valid: false, message: validity.reason || "Código no disponible." },
        { status: 400 }
      )
    }

    const items = Array.isArray(body.items) && body.items.length > 0
      ? body.items
      : [{ productId: store.posConfig.id, quantity: 1 }]

    const pricing = calculateCartPricing(store, items, referral.code)

    return NextResponse.json({
      valid: true,
      referral: {
        id: referral.id,
        code: referral.code,
        ownerName: referral.ownerName,
        discountType: referral.discountType,
        discountValue: referral.discountValue,
      },
      pricing,
    })
  } catch {
    return NextResponse.json(
      { valid: false, message: "No se pudo validar el código." },
      { status: 400 }
    )
  }
}
