import crypto from "crypto"
import { NextResponse } from "next/server"
import { generatePaymentRequestEmail } from "@/lib/email-generator"
import { calculateCartPricing, isReferralValid } from "@/lib/pricing"
import { readStore, writeStore } from "@/lib/store"
import type { CartItemInput, OrderRequest } from "@/lib/types"

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      items?: CartItemInput[]
      referralCode?: string | null
      customer?: {
        name?: string
        businessName?: string
        email?: string
        phone?: string
        notes?: string
      }
    }

    const items = Array.isArray(body.items) ? body.items : []
    if (items.length === 0) {
      return NextResponse.json(
        { error: "El carrito está vacío. Agregá al menos un producto." },
        { status: 400 }
      )
    }

    const name = (body.customer?.name || "").trim()
    const email = (body.customer?.email || "").trim()
    const businessName = (body.customer?.businessName || "").trim()
    const phone = (body.customer?.phone || "").trim()
    const notes = (body.customer?.notes || "").trim()

    if (!name || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Completá tu nombre y un email válido para generar la solicitud." },
        { status: 400 }
      )
    }

    const store = await readStore()

    // Validar referido si fue enviado
    let validatedCode: string | null = null
    if (body.referralCode && body.referralCode.trim()) {
      const normalized = body.referralCode.trim().toUpperCase()
      const ref = store.referralCodes.find((r) => r.code.toUpperCase() === normalized)
      if (!ref || !isReferralValid(ref).valid) {
        return NextResponse.json(
          { error: "El código de referido ingresado ya no es válido." },
          { status: 400 }
        )
      }
      validatedCode = ref.code
    }

    const pricing = calculateCartPricing(store, items, validatedCode)
    if (pricing.items.length === 0) {
      return NextResponse.json(
        { error: "No se encontraron productos válidos en el carrito." },
        { status: 400 }
      )
    }

    const suffix = crypto.randomBytes(2).toString("hex").toUpperCase()
    const referenceCode = `HREF-${new Date().getFullYear().toString().slice(-2)}${suffix}`

    const customer = { name, businessName, email, phone, notes }
    const generatedEmail = generatePaymentRequestEmail({
      referenceCode,
      customer,
      pricing,
    })

    const order: OrderRequest = {
      id: `ord-${crypto.randomUUID()}`,
      referenceCode,
      customer,
      pricing,
      email: generatedEmail,
      status: "pendiente",
      createdAt: new Date().toISOString(),
    }

    // Incrementar contador de uso del codigo de referido si aplico
    const nextReferrals = store.referralCodes.map((r) =>
      pricing.appliedReferral && r.id === pricing.appliedReferral.id
        ? { ...r, usedCount: r.usedCount + 1 }
        : r
    )

    await writeStore({
      ...store,
      referralCodes: nextReferrals,
      orders: [order, ...store.orders],
    })

    return NextResponse.json({ order }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Ocurrió un error al procesar la solicitud." },
      { status: 500 }
    )
  }
}
