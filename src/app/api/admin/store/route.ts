import { NextResponse } from "next/server"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore } from "@/lib/store"

export const dynamic = "force-dynamic"

export async function GET() {
  const session = await getCurrentAdminSession()
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }
  const store = await readStore()
  return NextResponse.json(store)
}
