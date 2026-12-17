import { redirect } from "next/navigation"
import { AdminPanelClient } from "@/components/AdminPanelClient"
import { getCurrentAdminSession } from "@/lib/auth"
import { readStore } from "@/lib/store"

export const dynamic = "force-dynamic"

export default async function HiddenAdminPanelPage() {
  const session = await getCurrentAdminSession()
  if (!session) {
    redirect("/acceso-interno")
  }
  const store = await readStore()
  return <AdminPanelClient initialStore={store} adminEmail={session.email} />
}
