import { useMemo, useState } from 'react'
import Header from '../components/Header'
import CategoryChips from '../components/CategoryChips'
import ProductCard from '../components/ProductCard'
import BottomNav from '../components/BottomNav'
import { products, type CategoryFilter, type Product } from '../data/products'
import styles from './ShopHome.module.css'

interface ShopHomeProps {
  cartCount?: number
  onViewProduct?: (product: Product) => void
  onOpenWholesale?: () => void
  onOpenCart?: () => void
}

const steps = [
  '1\u00a0\u00a0\u00a0Pilih produk yang Anda butuhkan',
  '2\u00a0\u00a0\u00a0Atur jumlah dan cek pesanan',
  '3\u00a0\u00a0\u00a0Isi alamat, lalu pilih pembayaran',
]

// Kelompokkan produk menjadi baris berisi 2 kartu (sesuai grid Figma)
function chunkPairs<T>(items: T[]): T[][] {
  const rows: T[][] = []
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2))
  }
  return rows
}

export default function ShopHome({
  cartCount = 0,
  onViewProduct,
  onOpenWholesale,
  onOpenCart,
}: ShopHomeProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Semua')
  const [query, setQuery] = useState('')
  // Alamat tujuan pengiriman — bisa diubah customer.
  const [address, setAddress] = useState('Jakarta Timur')
  const [editingAddress, setEditingAddress] = useState(false)
  const [addressDraft, setAddressDraft] = useState(address)

  function saveAddress() {
    const trimmed = addressDraft.trim()
    if (trimmed) setAddress(trimmed)
    setEditingAddress(false)
  }

  const visibleProducts = useMemo(() => {
    return products.filter((p) => {
      const byCategory =
        activeCategory === 'Semua' || p.category === activeCategory
      const byQuery = p.name.toLowerCase().includes(query.trim().toLowerCase())
      return byCategory && byQuery
    })
  }, [activeCategory, query])

  const rows = chunkPairs(visibleProducts)

  return (
    <div className={styles.phone}>
      <Header cartCount={cartCount} onCartClick={onOpenCart} />

      <main className={styles.content}>
        {editingAddress ? (
          <div className={styles.addressEdit}>
            <input
              className={styles.addressInput}
              type="text"
              value={addressDraft}
              onChange={(e) => setAddressDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveAddress()
                if (e.key === 'Escape') {
                  setAddressDraft(address)
                  setEditingAddress(false)
                }
              }}
              placeholder="Masukkan alamat tujuan"
              aria-label="Alamat tujuan pengiriman"
              autoFocus
            />
            <button
              type="button"
              className={styles.addressSave}
              onClick={saveAddress}
            >
              Simpan
            </button>
          </div>
        ) : (
          <p className={styles.deliverTo}>
            Dikirim ke {address}
            {'\u00a0\u00a0·\u00a0\u00a0'}
            <button
              type="button"
              className={styles.deliverChange}
              onClick={() => {
                setAddressDraft(address)
                setEditingAddress(true)
              }}
            >
              Ubah
            </button>
          </p>
        )}

        <section className={styles.hero}>
          <h1 className={styles.heroTitle}>
            Belanja beku,
            <br />
            tanpa ribet.
          </h1>
          <p className={styles.heroSub}>
            Untuk dapur rumah maupun usaha. Pilih produk, atur jumlah, lalu
            bayar.
          </p>
          <p className={styles.heroBadge}>Garansi beku tiba • Suhu ≤ -18°C</p>
        </section>

        <div className={styles.search}>
          <input
            className={styles.searchInput}
            type="search"
            placeholder="Cari daging, seafood, atau camilan…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Cari produk"
          />
        </div>

        <h2 className={styles.sectionTitle}>Cara belanja</h2>
        <div className={styles.steps}>
          {steps.map((s) => (
            <p key={s} className={styles.step}>
              {s}
            </p>
          ))}
        </div>

        <div className={styles.catalogHead}>
          <h2 className={styles.catalogTitle}>Pilihan untuk dapur Anda</h2>
          <p className={styles.catalogSub}>
            Ketuk “Lihat produk” untuk memilih jumlah.
          </p>
        </div>

        <CategoryChips active={activeCategory} onChange={setActiveCategory} />

        {rows.length > 0 ? (
          rows.map((row, i) => (
            <div key={i} className={styles.productRow}>
              {row.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onView={onViewProduct}
                />
              ))}
            </div>
          ))
        ) : (
          <p className={styles.emptyState}>
            Tidak ada produk yang cocok. Coba kategori atau kata kunci lain.
          </p>
        )}

        <section className={styles.business}>
          <h2 className={styles.businessTitle}>Belanja untuk usaha?</h2>
          <p className={styles.businessText}>
            Pesan dalam jumlah besar lewat halaman Grosir.
          </p>
          <button
            type="button"
            className={styles.businessButton}
            onClick={onOpenWholesale}
          >
            Buka halaman Grosir
          </button>
        </section>
      </main>

      <BottomNav
        active="Belanja"
        onNavigate={(item) => {
          if (item === 'Grosir') onOpenWholesale?.()
          else if (item === 'Keranjang') onOpenCart?.()
        }}
      />
    </div>
  )
}
