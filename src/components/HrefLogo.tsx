import Image from "next/image"
import { siteConfig } from "@/lib/site-config"

/**
 * Logo oficial original de HREF Digital Solutions.
 * - variant="light": usa `logo-href2.png` (isotipo oscuro + celeste para fondos claros).
 * - variant="dark": usa `logo-href.png` (wordmark claro + celeste para fondos oscuros).
 */
export function HrefLogo({
  variant = "light",
  size = "md",
  className = "",
}: {
  variant?: "light" | "dark"
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  if (variant === "dark") {
    const heightClass =
      size === "sm" ? "h-10" : size === "lg" ? "h-16" : "h-12"
    return (
      <div className={`inline-flex items-center overflow-hidden ${heightClass} ${className}`}>
        <Image
          src="/images/logo-href.png"
          alt={siteConfig.name}
          width={500}
          height={500}
          priority
          className="h-[190%] w-auto max-w-none object-contain"
        />
      </div>
    )
  }

  const iconSize =
    size === "sm" ? "h-9 w-9" : size === "lg" ? "h-14 w-14" : "h-11 w-11"

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className={`relative shrink-0 overflow-hidden ${iconSize}`}>
        <Image
          src="/images/logo-href2.png"
          alt={siteConfig.name}
          width={500}
          height={500}
          priority
          className="h-full w-full scale-[1.18] object-contain"
        />
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-[17px] font-bold tracking-tight text-slate-900">
          <span className="text-[#0284c7]">H</span>REF
        </span>
        <span className="mt-0.5 text-[10px] font-medium tracking-[0.14em] text-slate-500 uppercase">
          Digital Solutions
        </span>
      </div>
    </div>
  )
}
