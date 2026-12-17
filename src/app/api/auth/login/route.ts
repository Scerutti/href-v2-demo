import { NextResponse } from "next/server"
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyAdminCredentials,
} from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string }
    const email = body.email || ""
    const password = body.password || ""

    if (!verifyAdminCredentials(email, password)) {
      return NextResponse.json(
        { error: "Credenciales inválidas." },
        { status: 401 }
      )
    }

    const token = createSessionToken(email.trim().toLowerCase())
    const response = NextResponse.json({ ok: true, email: email.trim().toLowerCase() })
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    })
    return response
  } catch {
    return NextResponse.json({ error: "Error en el inicio de sesión." }, { status: 400 })
  }
}
