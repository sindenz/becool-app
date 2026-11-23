// Data grosir (pesanan usaha) — Figma node 7:35180.
// Terpisah dari katalog eceran karena satuan & harga berbeda (per box/kg).
import { formatRupiah } from './products'

export interface WholesaleItem {
  id: string
  name: string
  boxes: number // jumlah box (bisa diubah user)
  kgPerBox: number // kg per box
  pricePerBox: number // harga per box
}

export const wholesaleAccount = {
  name: 'CV Kuliner Sejahtera',
  status: 'Akun usaha aktif',
}

// Katalog produk grosir yang bisa dipesan. `defaultBoxes` dipakai saat
// produk ditambahkan ke pesanan.
export interface WholesaleCatalogEntry {
  id: string
  name: string
  kgPerBox: number
  pricePerBox: number
  defaultBoxes: number
}

export const wholesaleCatalog: WholesaleCatalogEntry[] = [
  { id: 'tetelan-import', name: 'Daging Sapi Tetelan Import', kgPerBox: 20, pricePerBox: 280000, defaultBoxes: 5 },
  { id: 'kentang-straight', name: 'Kentang Straight Cut', kgPerBox: 10, pricePerBox: 290000, defaultBoxes: 2 },
  { id: 'ayam-parting', name: 'Ayam Broiler Parting Beku', kgPerBox: 10, pricePerBox: 320000, defaultBoxes: 10 },
  { id: 'salmon-fillet-grosir', name: 'Salmon Fillet Beku', kgPerBox: 5, pricePerBox: 1250000, defaultBoxes: 1 },
  { id: 'udang-vaname-grosir', name: 'Udang Vaname Kupas Beku', kgPerBox: 5, pricePerBox: 620000, defaultBoxes: 2 },
  { id: 'dimsum-grosir', name: 'Dimsum Mix Beku', kgPerBox: 8, pricePerBox: 480000, defaultBoxes: 3 },
  { id: 'kentang-wedges', name: 'Kentang Wedges Beku', kgPerBox: 10, pricePerBox: 270000, defaultBoxes: 2 },
  { id: 'nugget-ayam', name: 'Nugget Ayam Beku', kgPerBox: 6, pricePerBox: 330000, defaultBoxes: 4 },
]

// Buat item pesanan dari entri katalog.
export function catalogToItem(entry: WholesaleCatalogEntry): WholesaleItem {
  return {
    id: entry.id,
    name: entry.name,
    boxes: entry.defaultBoxes,
    kgPerBox: entry.kgPerBox,
    pricePerBox: entry.pricePerBox,
  }
}

// Nilai awal sesuai Figma: 5×20kg@280rb=1.4jt, 2×10kg@290rb=580rb,
// 10×10kg@320rb=3.2jt → total 220 kg, Rp5.180.000.
export const initialWholesaleItems: WholesaleItem[] = [
  catalogToItem(wholesaleCatalog[0]),
  catalogToItem(wholesaleCatalog[1]),
  catalogToItem(wholesaleCatalog[2]),
]

export const deliveryTimeWindows = [
  '06.00–09.00 WIB',
  '09.00–12.00 WIB',
  '13.00–16.00 WIB',
  '16.00–19.00 WIB',
] as const

// Turunan per item.
export function itemWeightKg(item: WholesaleItem): number {
  return item.boxes * item.kgPerBox
}
export function itemPrice(item: WholesaleItem): number {
  return item.boxes * item.pricePerBox
}

// Spec tampilan, mis. "5 box × 20 kg • 100 kg".
export function itemSpec(item: WholesaleItem): string {
  return `${item.boxes} box × ${item.kgPerBox} kg • ${itemWeightKg(item)} kg`
}

// Ringkasan dihitung dari item (bukan hardcode) agar konsisten.
export function wholesaleSummary(items: WholesaleItem[]) {
  const totalWeight = items.reduce((s, i) => s + itemWeightKg(i), 0)
  const totalPrice = items.reduce((s, i) => s + itemPrice(i), 0)
  return {
    totalWeight,
    productCount: items.length,
    totalPrice,
    totalWeightLabel: `${totalWeight} kg`,
    totalPriceLabel: formatRupiah(totalPrice),
  }
}
