import {
  type CartItem,
  type Product,
  formatRupiah,
  tierForQty,
  packWeightKg,
} from '../data/products'
import styles from './Cart.module.css'

interface CartProps {
  items: CartItem[]
  onBack?: () => void
  onEditItem?: (product: Product) => void
  onRemoveItem?: (productId: string) => void
  onCheckout?: () => void
}

export default function Cart({
  items,
  onBack,
  onEditItem,
  onRemoveItem,
  onCheckout,
}: CartProps) {
  const header = (
    <header className={styles.header}>
      <span className={styles.logo}>BeCool</span>
      <button type="button" className={styles.breadcrumb} onClick={onBack}>
        ← Belanja / Keranjang
      </button>
    </header>
  )

  // Keranjang kosong: tampilkan empty state.
  if (items.length === 0) {
    return (
      <div className={styles.phone}>
        {header}
        <main className={styles.content}>
          <h1 className={styles.title}>Keranjang Anda</h1>
          <p className={styles.subtitle}>
            Cek belanjaan sebelum melanjutkan ke pembayaran.
          </p>
          <section className={styles.empty}>
            <p className={styles.emptyTitle}>Keranjang masih kosong</p>
            <p className={styles.emptyText}>
              Pilih produk dari halaman Belanja, atur jumlah, lalu tambahkan ke
              keranjang.
            </p>
            <button type="button" className={styles.primaryBtn} onClick={onBack}>
              Mulai belanja
            </button>
          </section>
        </main>
      </div>
    )
  }

  const totalQty = items.reduce((s, it) => s + it.qty, 0)
  const subtotal = items.reduce((s, it) => s + it.subtotal, 0)
  const totalWeight = items.reduce(
    (s, it) => s + it.qty * packWeightKg(it.product.packWeight),
    0,
  )
  // Bulatkan 1 desimal agar rapi (mis. 24 kg, 2,4 kg).
  const totalWeightLabel = Number.isInteger(totalWeight)
    ? String(totalWeight)
    : totalWeight.toFixed(1).replace('.', ',')

  return (
    <div className={styles.phone}>
      {header}

      <main className={styles.content}>
        <h1 className={styles.title}>Keranjang Anda</h1>
        <p className={styles.subtitle}>
          Cek belanjaan sebelum melanjutkan ke pembayaran.
        </p>

        <section className={styles.steps}>
          <p className={styles.stepsTitle}>1 Keranjang → 2 Checkout</p>
          <p className={styles.stepsSub}>
            Alamat dan pembayaran di langkah berikutnya.
          </p>
        </section>

        <section className={styles.card}>
          <p className={styles.cartMeta}>
            {items.length} produk • {totalQty} kemasan
          </p>

          {items.map((item) => {
            const activeTier = tierForQty(item.product, item.qty)
            return (
              <div key={item.product.id} className={styles.cartLine}>
                <div className={styles.productRow}>
                  <div className={styles.thumb}>
                    <img
                      src={item.product.image}
                      alt={item.product.detailName ?? item.product.name}
                    />
                  </div>
                  <div className={styles.productInfo}>
                    <p className={styles.productName}>
                      {item.product.detailName ?? item.product.name}
                    </p>
                    <p className={styles.productPrice}>
                      {formatRupiah(item.unitPrice)} / kemasan
                    </p>
                    <p className={styles.productWeight}>
                      {item.qty} kemasan × {item.product.packWeight ?? '1 kg'}
                    </p>
                  </div>
                </div>

                <div className={styles.lineBottom}>
                  <div className={styles.lineActions}>
                    <button
                      type="button"
                      className={styles.lineLink}
                      onClick={() => onEditItem?.(item.product)}
                    >
                      Ubah jumlah
                    </button>
                    <button
                      type="button"
                      className={styles.lineLinkDanger}
                      onClick={() => onRemoveItem?.(item.product.id)}
                    >
                      Hapus
                    </button>
                  </div>
                  <span className={styles.lineSubtotal}>
                    {formatRupiah(item.subtotal)}
                  </span>
                </div>
                {activeTier && (
                  <p className={styles.tierNote}>
                    Harga grosir otomatis untuk {activeTier.label.toLowerCase()}.
                  </p>
                )}
              </div>
            )
          })}
        </section>

        <section className={styles.guarantee}>
          <h3 className={styles.cardTitle}>Tetap beku sampai tujuan</h3>
          <p className={styles.guaranteeText}>
            Total berat {totalWeightLabel} kg. Produk dikirim dengan kemasan
            dingin.
          </p>
          <p className={styles.guaranteeBadge}>Garansi beku tiba</p>
        </section>
      </main>

      <footer className={styles.summary}>
        <div className={styles.summaryCard}>
          <h2 className={styles.summaryTitle}>Ringkasan belanja</h2>
          <div className={styles.summaryRow}>
            <span>Subtotal ({totalQty} kemasan)</span>
            <span className={styles.summaryValue}>{formatRupiah(subtotal)}</span>
          </div>
          <p className={styles.summaryNote}>
            Ongkir dan kemasan dingin dihitung setelah alamat dipilih di
            Checkout.
          </p>
        </div>

        <button type="button" className={styles.primaryBtn} onClick={onCheckout}>
          Lanjut ke Checkout
        </button>
        <p className={styles.nextNote}>
          Berikutnya: isi alamat, pilih pengiriman, lalu pembayaran.
        </p>
        <button type="button" className={styles.ghostBtn} onClick={onBack}>
          Lanjut belanja
        </button>
      </footer>
    </div>
  )
}
