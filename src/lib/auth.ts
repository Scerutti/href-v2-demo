import crypto from "crypto"
import { cookies } from "next/headers"

export const SESSION_COOKIE_NAME = "href_admin_session"
const SESSION_TTL_MS = 1000 * 60 * 60 * 12 // 12 horas

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "href-v2-dev-secret-cambiar-en-produccion-9f3a7c2e1b8d4f6a"
  )
}

export function getAdminCredentials(): { email: string; password: string } {
  return {
    email: (process.env.ADMIN_EMAIL || "admin@href.com.ar").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "href-admin-2026",
  }
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const expected = getAdminCredentials()
  const inputEmail = email.trim().toLowerCase()

  const emailBufA = Buffer.from(inputEmail)
  const emailBufB = Buffer.from(expected.email)
  const passBufA = Buffer.from(password)
  const passBufB = Buffer.from(expected.password)

  const emailMatch =
    emailBufA.length === emailBufB.length && crypto.timingSafeEqual(emailBufA, emailBufB)
  const passMatch =
    passBufA.length === passBufB.length && crypto.timingSafeEqual(passBufA, passBufB)

  return emailMatch && passMatch
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url")
}

export function createSessionToken(email: string): string {
  const payload = {
    email,
    exp: Date.now() + SESSION_TTL_MS,
  }
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url")
  const sig = signPayload(payloadB64)
  return `${payloadB64}.${sig}`
}

export function verifySessionToken(token: string | undefined | null): { email: string } | null {
  if (!token || !token.includes(".")) return null
  const [payloadB64, sig] = token.split(".")
  if (!payloadB64 || !sig) return null

  const expectedSig = signPayload(payloadB64)
  const sigBufA = Buffer.from(sig)
  const sigBufB = Buffer.from(expectedSig)
  if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
    return null
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf-8")) as {
      email?: string
      exp?: number
    }
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) {
      return null
    }
    return { email: parsed.email }
  } catch {
    return null
  }
}

export async function getCurrentAdminSession(): Promise<{ email: string } | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  return verifySessionToken(token)
}
