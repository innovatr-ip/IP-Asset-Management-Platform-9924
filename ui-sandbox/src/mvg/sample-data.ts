// Sample figures for judging the design only.
// Every value is copied from what the current MV&G Console displays for its
// demo data. None has been recalculated or checked yet, and nothing here is
// derived from anything else.

export type Tier = 'Alpha' | 'Beta' | 'Gamma'

export const portfolio = {
  revenue: 125000,
  marginPercent: 22.9,
  yieldPerHour: 146.89
}

export const overhead = {
  perYear: 219600,
  perEmployee: 73200,
  perHour: 52.29
}

export const team = [
  { name: 'Alice', loadedHourlyCost: 113.0 },
  { name: 'Bob', loadedHourlyCost: 98.71 },
  { name: 'Charlie', loadedHourlyCost: 123.71 }
]

export const projects: { name: string; laborCost: number; marginPercent: number; tier: Tier }[] = [
  { name: 'Portal Rebuild', laborCost: 29321, marginPercent: 52.6, tier: 'Alpha' },
  { name: 'E-Commerce App', laborCost: 41629, marginPercent: 5.3, tier: 'Gamma' },
  { name: 'Legacy Migration', laborCost: 22367, marginPercent: -52.4, tier: 'Gamma' }
]
