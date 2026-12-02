export const money = (v: number) => '$' + Math.round(v).toLocaleString('es-CO')
export const points = (v: number) => Math.round(v).toLocaleString('es-CO')

export function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'hace un momento'
  if (m < 60) return `hace ${m} min`
  const h = Math.floor(m / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.floor(h / 24)
  return d === 1 ? 'hace 1 día' : `hace ${d} días`
}

export const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })

export const dollarSymbol = (avg: number) => '$'.repeat(avg >= 1 && avg <= 3 ? avg : 1)
export const priceTier = (avg: number) => (avg === 1 ? 'Económico' : avg === 3 ? 'Premium' : 'Precio medio')
export const categoryNames = (cats: { name: string }[]) => cats.map(c => c.name).join(', ')
