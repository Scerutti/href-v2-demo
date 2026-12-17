export const siteConfig = {
  name: "HREF Digital Solutions",
  shortName: "HREF",
  domain: "href.com.ar",
  url: "https://www.href.com.ar",
  email: "href.solutions@gmail.com",
  whatsapp: {
    number: "5491126595851",
    display: "+54 9 11 2659 5851",
  },
  social: {
    github: "https://github.com/hrefsolutions",
  },
  team: [
    {
      name: "Sebastián Cerutti",
      role: "Co-founder & CTO · Software Engineer",
      initials: "SC",
      linkedin: "https://www.linkedin.com/in/cerutti-sebasti%C3%A1ng/",
    },
    {
      name: "Santiago Bonetto",
      role: "Co-founder · Frontend Developer & UX/UI",
      initials: "SB",
      linkedin: "https://www.linkedin.com/in/santiago-bonetto/",
    },
  ],
} as const

export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${siteConfig.whatsapp.number}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
