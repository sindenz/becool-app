import { useMemo, useState } from 'react'
import {
  type Product,
  formatRupiah,
  tierForQty,
  tiersForProduct,
} from '../data/products'
import QuantityStepper from '../components/QuantityStepper'
import styles from './ProductDetail.module.css'

interface ProductDetailProps {
  product: Product
  onBack?: () => void
  onAddToCart?: (product: Product, qty: number, subtotal: number) => void
}

export default function ProductDetail({
  product,
  onBack,
  onAddToCart,
}: ProductDetailProps) {
  // Jumlah awal 12 kemasan (sesuai Figma node 23:117).
  const [qty, setQty] = useState(12)

  const tiers = tiersForProduct(product)
  const activeTier = useMemo(() => tierForQty(product, qty), [product, qty])
  const unitPrice = activeTier?.price ?? 0
  const subtotal = unitPrice * qty
  const packWeight = product.packWeight ?? '1 kg'
  // Angka dari label berat, mis. "1 kg" → 1, untuk total berat.
  const weightNum = parseFloat(packWeight) || 1
  const weightUnit = packWeight.replace(/[\d.,\s]/g, '') || 'kg'

  return (
    <div className={styles.phone}>
      <header className={styles.header}>
        <span className={styles.logo}>BeCool</span>
        <button type="button" className={styles.breadcrumb} onClick={onBack}>
          ← Belanja / Detail produk
        </button>
      </header>

      <main className={styles.content}>
        <h1 className={styles.title}>Pilih jumlah belanja</h1>
        <p className={styles.subtitle}>
          Cek produk, lalu tentukan jumlah yang Anda butuhkan.
        </p>

        <div className={styles.photo}>
          <img src={product.image} alt={product.detailName ?? product.name} />
        </div>

        <section className={styles.nameBlock}>
          <h2 className={styles.productName}>
            {product.detailName ?? product.name}
          </h2>
          {product.description && (
            <p className={styles.description}>{product.description}</p>
          )}
          <p className={styles.rating}>
            ★ {product.rating?.toLocaleString('id-ID') ?? '—'} (
            {product.reviews ?? 0} ulasan) • Stok tersedia
          </p>
        </section>

        {tiers.length > 0 && (
          <section className={styles.card}>
            <h3 className={styles.cardTitle}>Harga per kemasan {packWeight}</h3>
            {tiers.map((tier) => {
              const isActive = activeTier?.label === tier.label
              return isActive ? (
                <div key={tier.label} className={styles.tierActive}>
                  <div className={styles.tierRow}>
                    <span>{tier.label}</span>
                    <span className={styles.tierPriceActive}>
                      {formatRupiah(tier.price)}
                    </span>
                  </div>
                  <p className={styles.tierNote}>
                    Harga untuk jumlah yang Anda pilih
                  </p>
                </div>
              ) : (
                <div key={tier.label} className={styles.tierRow}>
                  <span>{tier.label}</span>
                  <span className={styles.tierPrice}>
                    {formatRupiah(tier.price)}
                  </span>
                </div>
              )
            })}
            <p className={styles.hint}>
              Harga menyesuaikan jumlah secara otomatis.
            </p>
          </section>
        )}

        <section className={styles.card}>
          <h3 className={styles.cardTitle}>Berapa banyak?</h3>
          <QuantityStepper
            value={qty}
            unitLabel="kemasan"
            min={1}
            onChange={setQty}
          />
          <p className={styles.calc}>
            {qty} × {packWeight} = {qty * weightNum} {weightUnit}
          </p>
          <div className={styles.tierRow}>
            <span>
              {qty} × {formatRupiah(unitPrice)}
            </span>
            <span className={styles.tierPriceActive}>
              {formatRupiah(subtotal)}
            </span>
          </div>
        </section>

        <section className={styles.storage}>
          <h3 className={styles.cardTitle}>Tetap beku sampai tujuan</h3>
          <p className={styles.storageText}>
            Disimpan pada suhu -18°C. Segera masukkan ke freezer setelah
            diterima.
          </p>
          <p className={styles.storageBadge}>Garansi beku tiba</p>
        </section>

        <section className={styles.checkout}>
          <p className={styles.subtotal}>
            Subtotal • {formatRupiah(subtotal)}
          </p>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => onAddToCart?.(product, qty, subtotal)}
          >
            Tambah ke keranjang
          </button>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={onBack}
          >
            Kembali belanja
          </button>
          <p className={styles.shippingNote}>
            Ongkir dihitung pada halaman Checkout.
          </p>
        </section>
      </main>
    </div>
  )
}
