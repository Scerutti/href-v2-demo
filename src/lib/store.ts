import { promises as fs } from "fs"
import os from "os"
import path from "path"
import type { StoreData } from "./types"

const IS_VERCEL = Boolean(process.env.VERCEL)
const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), "href-v2-data")
  : path.join(process.cwd(), "data")
const STORE_PATH = path.join(DATA_DIR, "store.json")

let memoryCache: StoreData | null = null

function createInitialStore(): StoreData {
  const now = new Date().toISOString()
  return {
    posConfig: {
      id: "href-pos",
      name: "HREF POS — Sistema de Punto de Venta",
      tagline:
        "Terminal de mostrador ultra-rápida con operación 100% offline, panel móvil del dueño y facturación electrónica ARCA.",
      oneTimePriceUsd: 200,
      monthlyMaintenanceUsd: 40,
      active: true,
    },
    standaloneProducts: [
      {
        id: "prod-gestor-stock",
        slug: "gestor-de-stock",
        name: "Gestor de Stock",
        description:
          "Control de inventario, ingresos de mercadería, alertas de stock mínimo e historial de movimientos. Funciona solo y está preparado para sincronizarse automáticamente con nuestro Ecommerce cuando lo sumes.",
        oneTimePriceUsd: 300,
        monthlyMaintenanceUsd: 25,
        combinableWithPos: false,
        badge: "Sincronizable con Ecommerce",
        active: true,
        createdAt: now,
      },
      {
        id: "prod-ecommerce",
        slug: "ecommerce",
        name: "Ecommerce",
        description:
          "Tienda online propia con catálogo autogestionable, carrito y gestión de pedidos. Podés contratarlo solo o sumarlo más adelante al Gestor de Stock sin migrar ni reconfigurar nada: queda todo sincronizado.",
        oneTimePriceUsd: 450,
        monthlyMaintenanceUsd: 25,
        combinableWithPos: false,
        badge: "Sincronizable con Gestor de Stock",
        active: true,
        createdAt: now,
      },
    ],
    bundles: [
      {
        id: "bundle-stock-ecommerce",
        name: "Pack Gestor de Stock + Ecommerce",
        description:
          "Contratando ambos juntos en el mismo carrito, obtenés precio bonificado en el setup unificado y en el mantenimiento mensual compartido.",
        productIds: ["prod-gestor-stock", "prod-ecommerce"],
        bundleOneTimePriceUsd: 500,
        bundleMonthlyPriceUsd: 40,
        active: true,
      },
    ],
    offers: [
      {
        id: "offer-launch-draft",
        title: "Oferta Lanzamiento POS",
        subtitle: "Activá esta oferta desde el panel para mostrar descuento en la web sin tocar código.",
        badge: "LANZAMIENTO",
        discountType: "percent",
        discountValue: 15,
        appliesTo: "pos",
        showBanner: true,
        active: false,
        startsAt: null,
        endsAt: null,
        createdAt: now,
      },
    ],
    referralCodes: [
      {
        id: "ref-href10",
        code: "HREF10",
        ownerName: "Equipo HREF",
        discountType: "percent",
        discountValue: 10,
        maxUses: null,
        usedCount: 0,
        active: true,
        createdAt: now,
      },
    ],
    orders: [],
    updatedAt: now,
  }
}

export async function readStore(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8")
    const parsed = JSON.parse(raw) as Partial<StoreData>
    const fallback = createInitialStore()
    const hydrated: StoreData = {
      posConfig: parsed.posConfig ?? fallback.posConfig,
      standaloneProducts: Array.isArray(parsed.standaloneProducts)
        ? parsed.standaloneProducts
        : fallback.standaloneProducts,
      bundles: Array.isArray(parsed.bundles) ? parsed.bundles : fallback.bundles,
      offers: Array.isArray(parsed.offers) ? parsed.offers : fallback.offers,
      referralCodes: Array.isArray(parsed.referralCodes)
        ? parsed.referralCodes
        : fallback.referralCodes,
      orders: Array.isArray(parsed.orders) ? parsed.orders : fallback.orders,
      updatedAt: parsed.updatedAt ?? fallback.updatedAt,
    }
    memoryCache = hydrated
    return hydrated
  } catch {
    if (memoryCache) return memoryCache
    const initial = createInitialStore()
    return writeStore(initial)
  }
}

export async function writeStore(data: StoreData): Promise<StoreData> {
  const nextData: StoreData = {
    ...data,
    updatedAt: new Date().toISOString(),
  }
  memoryCache = nextData

  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
    const tmpPath = `${STORE_PATH}.tmp`
    await fs.writeFile(tmpPath, JSON.stringify(nextData, null, 2), "utf-8")
    await fs.rename(tmpPath, STORE_PATH)
  } catch {
    // En entornos serverless con FS restringido, el estado sigue vivo en memoryCache.
  }

  return nextData
}
