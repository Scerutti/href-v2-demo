import { redirect } from "next/navigation"
import { AdminLoginClient } from "@/components/AdminLoginClient"
import { getCurrentAdminSession } from "@/lib/auth"

export const dynamic = "force-dynamic"

export default async function HiddenAdminLoginPage() {
  const session = await getCurrentAdminSession()
  if (session) {
    redirect("/acceso-interno/panel")
  }
  return <AdminLoginClient />
}
