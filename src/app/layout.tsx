import type { Metadata } from "next"
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
})

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://www.href.com.ar"),
  title: {
    default: "HREF Digital Solutions — Sistema POS, Stock y Tienda Online",
    template: "%s | HREF Digital Solutions",
  },
  description:
    "Software propio para comercios en Argentina. HREF POS para cobrar rápido sin internet con facturación ARCA, y Gestor de Stock + Tienda Online sincronizados entre sí.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-light-32x32.png", type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", type: "image/png", media: "(prefers-color-scheme: dark)" },
    ],
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "HREF Digital Solutions — Sistema POS, Stock y Tienda Online",
    description:
      "Cobrá rápido aunque se corte internet con HREF POS, o manejá tu inventario y tienda online sincronizados sin doble carga.",
    url: "https://www.href.com.ar",
    siteName: "HREF Digital Solutions",
    locale: "es_AR",
    type: "website",
    images: [{ url: "/images/logo-href2.png", width: 500, height: 500, alt: "HREF Digital Solutions" }],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="font-sans antialiased bg-white text-slate-900 selection:bg-sky-100 selection:text-sky-950">
        {children}
      </body>
    </html>
  )
}
