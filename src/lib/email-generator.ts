import { formatUsd } from "./pricing"
import { siteConfig } from "./site-config"
import type { GeneratedEmail, PricingBreakdown } from "./types"

function escapeHtml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

export function generatePaymentRequestEmail(params: {
  referenceCode: string
  customer: {
    name: string
    businessName: string
    email: string
    phone: string
    notes: string
  }
  pricing: PricingBreakdown
}): GeneratedEmail {
  const { referenceCode, customer, pricing } = params
  const generatedAt = new Date().toISOString()

  const itemsText = pricing.items
    .map(
      (item) =>
        `  - ${item.name} (x${item.quantity}): ${formatUsd(item.lineOneTimeUsd)} pago único` +
        (item.lineMonthlyUsd > 0
          ? ` + ${formatUsd(item.lineMonthlyUsd)}/mes mantenimiento`
          : "")
    )
    .join("\n")

  const discountsLines: string[] = []
  for (const bundle of pricing.appliedBundles || []) {
    const parts: string[] = []
    if (bundle.savingsUsd > 0) parts.push(`-${formatUsd(bundle.savingsUsd)} en setup`)
    if (bundle.monthlySavingsUsd > 0) parts.push(`-${formatUsd(bundle.monthlySavingsUsd)}/mes`)
    discountsLines.push(`  • ${bundle.name}: ${parts.join(" · ")}`)
  }
  if (pricing.appliedOffer) {
    discountsLines.push(
      `  • Oferta aplicada (${pricing.appliedOffer.title}): -${formatUsd(pricing.appliedOffer.savingsUsd)}`
    )
  }
  if (pricing.appliedReferral) {
    discountsLines.push(
      `  • Código de referido (${pricing.appliedReferral.code} — ${pricing.appliedReferral.ownerName}): -${formatUsd(pricing.appliedReferral.savingsUsd)}`
    )
  }

  const subject = `[HREF] Solicitud de datos de pago — Pedido ${referenceCode} (${customer.businessName || customer.name})`

  const textBody = [
    `Hola equipo de ${siteConfig.name},`,
    "",
    `Se generó una nueva solicitud de contratación desde el sitio web solicitando el envío de los datos de pago y pasos de alta.`,
    "",
    `REFERENCIA: ${referenceCode}`,
    `FECHA: ${new Date(generatedAt).toLocaleString("es-AR")}`,
    "",
    `DATOS DEL CLIENTE`,
    `  Nombre: ${customer.name}`,
    `  Comercio / Empresa: ${customer.businessName || "No especificado"}`,
    `  Email: ${customer.email}`,
    `  WhatsApp / Teléfono: ${customer.phone || "No especificado"}`,
    customer.notes ? `  Notas: ${customer.notes}` : null,
    "",
    `DETALLE DEL CARRITO`,
    itemsText,
    "",
    `RESUMEN ECONÓMICO`,
    `  Subtotal pago único: ${formatUsd(pricing.oneTimeSubtotalUsd)}`,
    ...discountsLines,
    `  TOTAL PAGO ÚNICO: ${formatUsd(pricing.oneTimeTotalUsd)}`,
    pricing.monthlyTotalUsd > 0
      ? `  MANTENIMIENTO MENSUAL: ${formatUsd(pricing.monthlyTotalUsd)} / mes`
      : null,
    "",
    `ACCIÓN SOLICITADA`,
    `  Por favor enviar a ${customer.email} los datos de pago (transferencia / alias / link de cobro) e instrucciones para coordinar la instalación y puesta en marcha.`,
    "",
    `---`,
    `Mail generado automáticamente en modo borrador (sin destinatario configurado aún).`,
  ]
    .filter((line) => line !== null)
    .join("\n")

  const itemsHtml = pricing.items
    .map(
      (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">
            ${escapeHtml(item.name)} <span style="color:#64748b;font-weight:400;">x${item.quantity}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;text-align:right;color:#0f172a;">
            ${escapeHtml(formatUsd(item.lineOneTimeUsd))}
            ${
              item.lineMonthlyUsd > 0
                ? `<div style="font-size:12px;color:#0284c7;">+ ${escapeHtml(formatUsd(item.lineMonthlyUsd))}/mes</div>`
                : ""
            }
          </td>
        </tr>`
    )
    .join("")

  const htmlBody = `
<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
  <div style="background:#070d19;padding:24px 28px;color:#f8fafc;">
    <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#38b6ff;font-weight:700;">HREF Digital Solutions</div>
    <h2 style="margin:6px 0 0;font-size:20px;">Solicitud de datos de pago · ${escapeHtml(referenceCode)}</h2>
  </div>
  <div style="padding:24px 28px;color:#334155;font-size:14px;line-height:1.6;">
    <p style="margin-top:0;">Un cliente solicitó los datos de pago para iniciar la contratación:</p>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px 16px;margin-bottom:20px;">
      <div><strong>Nombre:</strong> ${escapeHtml(customer.name)}</div>
      <div><strong>Comercio:</strong> ${escapeHtml(customer.businessName || "No especificado")}</div>
      <div><strong>Email:</strong> ${escapeHtml(customer.email)}</div>
      <div><strong>Teléfono:</strong> ${escapeHtml(customer.phone || "No especificado")}</div>
      ${customer.notes ? `<div><strong>Notas:</strong> ${escapeHtml(customer.notes)}</div>` : ""}
    </div>
    <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
      <tbody>${itemsHtml}</tbody>
    </table>
    <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:14px 16px;">
      <div style="display:flex;justify-content:space-between;"><span>Subtotal pago único:</span><strong>${escapeHtml(formatUsd(pricing.oneTimeSubtotalUsd))}</strong></div>
      ${
        pricing.appliedOffer
          ? `<div style="color:#0369a1;">Oferta (${escapeHtml(pricing.appliedOffer.title)}): -${escapeHtml(formatUsd(pricing.appliedOffer.savingsUsd))}</div>`
          : ""
      }
      ${
        pricing.appliedReferral
          ? `<div style="color:#059669;">Referido (${escapeHtml(pricing.appliedReferral.code)}): -${escapeHtml(formatUsd(pricing.appliedReferral.savingsUsd))}</div>`
          : ""
      }
      <div style="margin-top:8px;padding-top:8px;border-top:1px solid #bae6fd;font-size:16px;color:#0f172a;">
        <strong>Total pago único: ${escapeHtml(formatUsd(pricing.oneTimeTotalUsd))}</strong>
      </div>
      ${
        pricing.monthlyTotalUsd > 0
          ? `<div style="font-size:13px;color:#0369a1;margin-top:4px;">Mantenimiento mensual: <strong>${escapeHtml(formatUsd(pricing.monthlyTotalUsd))}/mes</strong></div>`
          : ""
      }
    </div>
    <p style="font-size:12px;color:#64748b;margin-top:20px;margin-bottom:0;">
      Borrador generado automáticamente — sin destinatario configurado por el momento.
    </p>
  </div>
</div>`.trim()

  return {
    from: `no-reply@${siteConfig.domain}`,
    to: "(sin destinatario — modo borrador)",
    replyTo: customer.email,
    subject,
    textBody,
    htmlBody,
    deliveryStatus: "draft_not_sent",
    generatedAt,
  }
}
