import usShortplate from '../assets/products/us-shortplate.png'
import kentang from '../assets/products/kentang-shoestring.png'
import salmon from '../assets/products/salmon-fillet.png'
import dimsum from '../assets/products/dimsum-mix.png'
import udang from '../assets/products/udang-vaname.png'
import jagung from '../assets/products/jagung-manis.png'

export type Category = 'Daging' | 'Seafood' | 'Lainnya'

// Tingkatan harga grosir: makin banyak kemasan, makin murah per kemasan.
export interface PriceTier {
  label: string // mis. "1–4 kemasan"
  minQty: number // jumlah minimum agar tier ini berlaku
  price: number // harga per kemasan (angka, untuk hitung subtotal)
}

export interface Product {
  id: string
  name: string
  unit: string
  price: string
  image: string
  category: Category
  // Field detail (dipakai halaman Detail Produk — node Figma 7:34700)
  detailName?: string // nama lengkap di halaman detail
  description?: string
  rating?: number
  reviews?: number
  packWeight?: string // berat per kemasan, mis. "1 kg"
  basePrice?: number // harga eceran per kemasan (angka); dasar hitung tier
  tiers?: PriceTier[]
}

// Diskon grosir default (dipakai bila produk tidak punya tier eksplisit).
// Proporsi mengikuti US Shortplate: 5–19 ≈ -8,4%, 20+ ≈ -15,7%.
const WHOLESALE_DISCOUNT = [
  { label: '1–4 kemasan', minQty: 1, factor: 1 },
  { label: '5–19 kemasan', minQty: 5, factor: 0.9157 },
  { label: '20 kemasan atau lebih', minQty: 20, factor: 0.8427 },
] as const

// Bulatkan ke ratusan rupiah terdekat agar harga terlihat wajar.
function roundPrice(value: number): number {
  return Math.round(value / 500) * 500
}

// Turunkan tier harga dari basePrice bila produk tidak mendefinisikan tiers.
function tiersFromBase(basePrice: number): PriceTier[] {
  return WHOLESALE_DISCOUNT.map((t) => ({
    label: t.label,
    minQty: t.minQty,
    price: t.factor === 1 ? basePrice : roundPrice(basePrice * t.factor),
  }))
}

export const products: Product[] = [
  {
    id: 'us-shortplate',
    name: 'US Shortplate Slice',
    unit: '1 kg • Harga eceran',
    price: 'Rp89.000',
    image: usShortplate,
    category: 'Daging',
    detailName: 'Daging Sapi US Shortplate Slice 1kg',
    description: 'Irisan tipis untuk tumisan, suki, atau panggang.',
    rating: 4.9,
    reviews: 420,
    packWeight: '1 kg',
    basePrice: 89000,
    tiers: [
      { label: '1–4 kemasan', minQty: 1, price: 89000 },
      { label: '5–19 kemasan', minQty: 5, price: 81500 },
      { label: '20 kemasan atau lebih', minQty: 20, price: 75000 },
    ],
  },
  {
    id: 'kentang-shoestring',
    name: 'Kentang Shoestring',
    unit: '2,5 kg / kemasan',
    price: 'Rp74.500',
    image: kentang,
    category: 'Lainnya',
    detailName: 'Kentang Shoestring Beku 2,5kg',
    description: 'Potongan tipis siap goreng untuk camilan atau pelengkap.',
    rating: 4.7,
    reviews: 180,
    packWeight: '2,5 kg',
    basePrice: 74500,
  },
  {
    id: 'salmon-fillet',
    name: 'Salmon Fillet',
    unit: '200 g / kemasan',
    price: 'Rp56.000',
    image: salmon,
    category: 'Seafood',
    detailName: 'Salmon Fillet Beku 200g',
    description: 'Fillet salmon tanpa tulang, cocok untuk panggang atau kukus.',
    rating: 4.8,
    reviews: 256,
    packWeight: '200 g',
    basePrice: 56000,
  },
  {
    id: 'dimsum-mix',
    name: 'Dimsum Mix Beku',
    unit: '50 pcs / kemasan',
    price: 'Rp88.000',
    image: dimsum,
    category: 'Lainnya',
    detailName: 'Dimsum Mix Beku 50 pcs',
    description: 'Aneka dimsum siap kukus untuk stok camilan di rumah.',
    rating: 4.9,
    reviews: 312,
    packWeight: '50 pcs',
    basePrice: 88000,
  },
  {
    id: 'udang-vaname',
    name: 'Udang Vaname Kupas',
    unit: '500 g / kemasan',
    price: 'Rp64.000',
    image: udang,
    category: 'Seafood',
    detailName: 'Udang Vaname Kupas Beku 500g',
    description: 'Udang kupas bersih, praktis untuk tumis, sup, atau goreng.',
    rating: 4.8,
    reviews: 198,
    packWeight: '500 g',
    basePrice: 64000,
  },
  {
    id: 'jagung-manis',
    name: 'Jagung Manis Pipil',
    unit: '1 kg / kemasan',
    price: 'Rp26.500',
    image: jagung,
    category: 'Lainnya',
    detailName: 'Jagung Manis Pipil Beku 1kg',
    description: 'Jagung manis pipil beku, manis dan praktis untuk masakan apa pun.',
    rating: 4.6,
    reviews: 140,
    packWeight: '1 kg',
    basePrice: 26500,
  },
]

export const categories = ['Semua', 'Daging', 'Seafood', 'Lainnya'] as const
export type CategoryFilter = (typeof categories)[number]

// Format angka rupiah → "Rp89.000" (pemisah ribuan titik, sesuai Figma).
export function formatRupiah(value: number): string {
  return 'Rp' + value.toLocaleString('id-ID')
}

// Item yang dibawa ke halaman Checkout.
export interface CartItem {
  product: Product
  qty: number
  unitPrice: number // harga per kemasan sesuai tier terpilih
  subtotal: number
}

// Biaya tetap Checkout (sesuai Figma node 7:35104).
export const SHIPPING_COST = 25000 // Ongkir dingin
export const COLD_PACK_COST = 10000 // Kemasan dingin

// Konversi label berat kemasan ("1 kg", "200 g", "50 pcs") ke kilogram.
// "pcs" (mis. dimsum) tidak punya berat → 0 kg agar tidak mengacaukan total.
export function packWeightKg(packWeight?: string): number {
  if (!packWeight) return 0
  const num = parseFloat(packWeight.replace(',', '.')) || 0
  const lower = packWeight.toLowerCase()
  if (lower.includes('kg')) return num
  if (lower.includes('g')) return num / 1000
  return 0 // pcs atau satuan non-berat
}

// Daftar tier efektif suatu produk: tiers eksplisit bila ada, kalau tidak
// diturunkan dari basePrice. Mengembalikan [] bila tak ada info harga.
export function tiersForProduct(product: Product): PriceTier[] {
  if (product.tiers && product.tiers.length > 0) return product.tiers
  if (product.basePrice) return tiersFromBase(product.basePrice)
  return []
}

// Tier harga yang berlaku untuk jumlah tertentu (tier dengan minQty tertinggi
// yang <= qty). Mengembalikan null bila produk tidak punya info harga.
export function tierForQty(product: Product, qty: number): PriceTier | null {
  const tiers = tiersForProduct(product)
  if (tiers.length === 0) return null
  let match = tiers[0]
  for (const t of tiers) {
    if (qty >= t.minQty) match = t
  }
  return match
}
