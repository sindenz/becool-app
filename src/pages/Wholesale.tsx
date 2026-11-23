import { useState } from 'react'
import { formatRupiah } from '../data/products'
import {
  wholesaleAccount,
  initialWholesaleItems,
  wholesaleCatalog,
  catalogToItem,
  deliveryTimeWindows,
  itemSpec,
  itemPrice,
  wholesaleSummary,
  type WholesaleItem,
} from '../data/wholesale'
import styles from './Wholesale.module.css'

interface WholesaleProps {
  onBack?: () => void
  onSubmit?: () => void
}

// Format tanggal ISO (yyyy-mm-dd) ke "25 Oktober 2026" untuk ditampilkan.
const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
function formatTanggal(iso: string): string {
  if (!iso) return 'Belum dipilih'
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return `${d} ${BULAN[m - 1]} ${y}`
}

export default function Wholesale({ onBack, onSubmit }: WholesaleProps) {
  const [items, setItems] = useState<WholesaleItem[]>(initialWholesaleItems)
  const [date, setDate] = useState<string>('') // ISO yyyy-mm-dd dari date picker
  const [timeWindow, setTimeWindow] = useState<string>(deliveryTimeWindows[0])

  const summary = wholesaleSummary(items)

  // Produk katalog yang belum ada di pesanan (untuk dropdown tambah produk).
  const available = wholesaleCatalog.filter(
    (c) => !items.some((it) => it.id === c.id),
  )

  // Tanggal minimal = besok (tidak bisa pilih hari lampau).
  const today = new Date()
  const minDate = new Date(today.getTime() + 86400000)
    .toISOString()
    .slice(0, 10)

  function setBoxes(id: string, boxes: number) {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, boxes: Math.max(1, boxes) } : it,
      ),
    )
  }
  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id))
  }
  function addProduct(catalogId: string) {
    const entry = wholesaleCatalog.find((c) => c.id === catalogId)
    if (!entry) return
    setItems((prev) =>
      prev.some((it) => it.id === entry.id)
        ? prev
        : [...prev, catalogToItem(entry)],
    )
  }

  return (
    <div className={styles.phone}>
      <header className={styles.header}>
        <span className={styles.logo}>BeCool</span>
        <button type="button" className={styles.breadcrumb} onClick={onBack}>
          ← Belanja / Grosir
        </button>
      </header>

      <main className={styles.content}>
        <h1 className={styles.title}>Belanja untuk usaha</h1>
        <p className={styles.subtitle}>
          Pesan jumlah besar untuk resto, kafe, atau katering. Terpisah dari
          belanja biasa.
        </p>

        {/* Akun usaha */}
        <section className={styles.account}>
          <p className={styles.accountName}>{wholesaleAccount.name}</p>
          <p className={styles.accountStatus}>{wholesaleAccount.status}</p>
        </section>

        {/* Panduan grosir */}
        <section className={styles.guide}>
          <h3 className={styles.guideTitle}>Cukup 3 langkah</h3>
          <p className={styles.guideSteps}>
            1 Cek produk dan jumlah
            <br />
            2 Tentukan jadwal pengiriman
            <br />
            3 Kirim pengajuan pesanan
          </p>
        </section>

        {/* 1. Cek produk */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>1. Cek produk</h2>
          {items.length === 0 && (
            <p className={styles.note}>
              Belum ada produk. Semua produk telah dihapus dari pesanan.
            </p>
          )}
          {items.map((item) => (
            <div key={item.id} className={styles.productItem}>
              <div className={styles.productHead}>
                <p className={styles.productName}>{item.name}</p>
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={() => removeItem(item.id)}
                >
                  Hapus
                </button>
              </div>
              <p className={styles.productSpec}>{itemSpec(item)}</p>

              {/* Pengatur jumlah box */}
              <div className={styles.boxStepper}>
                <button
                  type="button"
                  className={styles.stepBtn}
                  onClick={() => setBoxes(item.id, item.boxes - 1)}
                  disabled={item.boxes <= 1}
                  aria-label={`Kurangi box ${item.name}`}
                >
                  −
                </button>
                <span className={styles.boxValue}>{item.boxes} box</span>
                <button
                  type="button"
                  className={styles.stepBtn}
                  onClick={() => setBoxes(item.id, item.boxes + 1)}
                  aria-label={`Tambah box ${item.name}`}
                >
                  +
                </button>
              </div>

              <p className={styles.productPrice}>{formatRupiah(itemPrice(item))}</p>
            </div>
          ))}

          {/* Tambah produk baru dari katalog */}
          <div className={styles.addProduct}>
            <p className={styles.fieldLabel}>Tambah produk</p>
            {available.length > 0 ? (
              <select
                className={styles.addSelect}
                value=""
                onChange={(e) => {
                  if (e.target.value) addProduct(e.target.value)
                }}
                aria-label="Tambah produk ke pesanan"
              >
                <option value="">+ Pilih produk untuk ditambahkan…</option>
                {available.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {formatRupiah(c.pricePerBox)}/box ({c.kgPerBox} kg)
                  </option>
                ))}
              </select>
            ) : (
              <p className={styles.note}>
                Semua produk katalog sudah ada di pesanan.
              </p>
            )}
          </div>

          <div className={styles.docBox}>
            <p className={styles.docTitle}>Punya daftar pesanan sendiri?</p>
            <p className={styles.docSub}>
              Unggah dokumen pesanan (PO). Opsional.
            </p>
            <button type="button" className={styles.uploadBtn}>
              Unggah dokumen
            </button>
            <p className={styles.docHint}>PDF, XLS, CSV • Maks. 10 MB</p>
          </div>
        </section>

        {/* 2. Jadwal pengiriman */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>2. Jadwal pengiriman</h2>

          <p className={styles.fieldLabel}>Tanggal kirim</p>
          <input
            type="date"
            className={styles.dateInput}
            value={date}
            min={minDate}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Pilih tanggal kirim"
          />

          <p className={styles.fieldLabel}>Waktu penerimaan</p>
          <div className={styles.chipRow}>
            {deliveryTimeWindows.map((t) => (
              <button
                key={t}
                type="button"
                className={`${styles.chip} ${t === timeWindow ? styles.chipActive : ''}`}
                onClick={() => setTimeWindow(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <p className={styles.note}>
            Dijadwalkan: {formatTanggal(date)} · {timeWindow}. Dikirim dengan
            armada berpendingin.
          </p>
        </section>

        {/* 3. Ringkasan pengajuan */}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>3. Ringkasan pengajuan</h2>
          <div className={styles.summaryRow}>
            <span>Total pesanan</span>
            <span className={styles.summaryStrong}>
              {summary.totalWeightLabel}
            </span>
          </div>
          <div className={styles.summaryRow}>
            <span>Jumlah jenis produk</span>
            <span className={styles.summaryStrong}>
              {summary.productCount} produk
            </span>
          </div>
          <div className={styles.summaryRow}>
            <span>Estimasi total</span>
            <span className={styles.summaryStrong}>
              {summary.totalPriceLabel}
            </span>
          </div>
          <p className={styles.note}>
            Harga termasuk pajak. Jadwal dan rincian akhir dikonfirmasi setelah
            pengajuan.
          </p>
        </section>

        {/* Ajukan pesanan */}
        <section className={styles.submitBlock}>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={onSubmit}
            disabled={items.length === 0 || !date}
          >
            Ajukan pesanan grosir
          </button>
          {items.length > 0 && !date && (
            <p className={styles.note}>Pilih tanggal kirim terlebih dahulu.</p>
          )}
          <p className={styles.disclaimer}>
            Pengajuan ini bukan pembayaran langsung.
          </p>
          <button type="button" className={styles.ghostBtn} onClick={onBack}>
            Kembali belanja
          </button>
        </section>
      </main>
    </div>
  )
}
