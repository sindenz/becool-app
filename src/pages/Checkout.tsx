import { useState } from 'react'
import {
  type CartItem,
  formatRupiah,
  SHIPPING_COST,
  COLD_PACK_COST,
} from '../data/products'
import AddressMapPicker, {
  type PickedAddress,
} from '../components/AddressMapPicker'
import styles from './Checkout.module.css'

interface CheckoutProps {
  items: CartItem[]
  initialAddress?: string
  onBack?: () => void
  onEditCart?: () => void
  onPlaceOrder?: (total: number) => void
}

// Pilihan metode pembayaran.
interface PayMethod {
  id: string
  name: string
  desc: string
}
const PAYMENT_METHODS: PayMethod[] = [
  { id: 'bca-va', name: 'BCA Virtual Account', desc: 'Transfer melalui aplikasi atau ATM BCA.' },
  { id: 'qris', name: 'QRIS', desc: 'Scan kode QR dari aplikasi bank atau e-wallet apa pun.' },
  { id: 'gopay', name: 'GoPay', desc: 'Bayar dari saldo GoPay di aplikasi Gojek.' },
  { id: 'ovo', name: 'OVO', desc: 'Bayar dari saldo OVO.' },
  { id: 'dana', name: 'DANA', desc: 'Bayar dari saldo DANA.' },
]

export default function Checkout({
  items,
  initialAddress,
  onBack,
  onEditCart,
  onPlaceOrder,
}: CheckoutProps) {
  const totalQty = items.reduce((s, it) => s + it.qty, 0)
  const subtotal = items.reduce((s, it) => s + it.subtotal, 0)
  const total = subtotal + SHIPPING_COST + COLD_PACK_COST

  const [address, setAddress] = useState<string>(
    initialAddress ||
      'Jl. Kayu Putih Raya No. 18, Pulo Gadung, Jakarta Timur 13260',
  )
  const [coords, setCoords] = useState<PickedAddress | null>(null)
  const [mapOpen, setMapOpen] = useState(false)
  const [payment, setPayment] = useState<string>(PAYMENT_METHODS[0].id)

  return (
    <div className={styles.phone}>
      <header className={styles.header}>
        <span className={styles.logo}>BeCool</span>
        <button type="button" className={styles.breadcrumb} onClick={onBack}>
          ← Belanja / Checkout
        </button>
      </header>

      <main className={styles.content}>
        <h1 className={styles.title}>Selesaikan pesanan</h1>
        <p className={styles.subtitle}>
          Cek belanjaan, alamat, dan pembayaran dalam satu halaman.
        </p>

        {/* 1. Cek belanjaan */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>1. Cek belanjaan</h2>
          <p className={styles.orderMetaTop}>
            {items.length} produk • {totalQty} kemasan
          </p>
          {items.map((item) => (
            <div key={item.product.id} className={styles.orderRow}>
              <div className={styles.thumb}>
                <img
                  src={item.product.image}
                  alt={item.product.detailName ?? item.product.name}
                />
              </div>
              <div className={styles.orderInfo}>
                <p className={styles.orderName}>
                  {item.product.detailName ?? item.product.name}
                </p>
                <p className={styles.orderMeta}>
                  {item.qty} kemasan × {formatRupiah(item.unitPrice)}
                </p>
                <p className={styles.orderPrice}>
                  {formatRupiah(item.subtotal)}
                </p>
              </div>
            </div>
          ))}
          <button type="button" className={styles.link} onClick={onEditCart}>
            Ubah produk atau jumlah
          </button>
        </section>

        {/* 2. Alamat penerima */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>2. Alamat penerima</h2>
          <p className={styles.addrName}>Nadia Putri • 0812 3456 7890</p>
          <p className={styles.addrText}>{address}</p>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => setMapOpen(true)}
          >
            Pilih alamat di peta
          </button>
        </section>

        {/* 3. Pilih pengiriman */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>3. Pilih pengiriman</h2>
          <div className={styles.option}>
            <p className={styles.optionTitle}>● Pengiriman dingin instan</p>
            <p className={styles.optionMeta}>Hari ini • Estimasi tiba 2 jam</p>
            <p className={styles.optionPrice}>{formatRupiah(SHIPPING_COST)}</p>
          </div>
          <p className={styles.note}>Produk dikirim dengan kemasan dingin.</p>
        </section>

        {/* 4. Pilih pembayaran */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>4. Pilih pembayaran</h2>
          <div className={styles.payList}>
            {PAYMENT_METHODS.map((m) => {
              const active = payment === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`${styles.payOption} ${active ? styles.payActive : ''}`}
                  onClick={() => setPayment(m.id)}
                  aria-pressed={active}
                >
                  <span className={styles.payRadio} aria-hidden="true">
                    {active ? '●' : '○'}
                  </span>
                  <span className={styles.payInfo}>
                    <span className={styles.payName}>{m.name}</span>
                    <span className={styles.payDesc}>{m.desc}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <p className={styles.note}>
            Petunjuk pembayaran muncul setelah pesanan dibuat.
          </p>
        </section>

        {/* Ringkasan pembayaran */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Ringkasan pembayaran</h2>
          <div className={styles.summaryRow}>
            <span>Subtotal produk</span>
            <span>{formatRupiah(subtotal)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Ongkir dingin</span>
            <span>{formatRupiah(SHIPPING_COST)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Kemasan dingin</span>
            <span>{formatRupiah(COLD_PACK_COST)}</span>
          </div>
          <div className={styles.divider} />
          <div className={styles.totalRow}>
            <span>Total bayar</span>
            <span className={styles.totalValue}>{formatRupiah(total)}</span>
          </div>
        </section>

        {/* Buat pesanan */}
        <section className={styles.orderBlock}>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => onPlaceOrder?.(total)}
          >
            Buat pesanan • {formatRupiah(total)}
          </button>
          <p className={styles.disclaimer}>
            Dengan melanjutkan, Anda menyetujui syarat belanja BeCool.
          </p>
        </section>

        {/* Langkah berikutnya */}
        <section className={styles.nextSteps}>
          <h3 className={styles.nextTitle}>Setelah pesan, apa selanjutnya?</h3>
          <p className={styles.nextText}>
            Ikuti petunjuk pembayaran yang ditampilkan. Pesanan diproses setelah
            pembayaran terkonfirmasi.
          </p>
        </section>
      </main>

      {mapOpen && (
        <AddressMapPicker
          initial={coords}
          onCancel={() => setMapOpen(false)}
          onConfirm={(addr) => {
            setAddress(addr.label)
            setCoords(addr)
            setMapOpen(false)
          }}
        />
      )}
    </div>
  )
}
