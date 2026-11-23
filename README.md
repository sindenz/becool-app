# BeCool — Aplikasi Belanja Beku

Aplikasi frontend prototipe toko makanan beku **BeCool**, diimplementasikan dari desain Figma menggunakan **React + TypeScript + Vite**. Tampilan dibuat semirip mungkin dengan desain referensi (warna, tipografi, spacing, dan layout).

## Fitur / Halaman

- **Belanja (Beranda)** — katalog produk, filter kategori, pencarian, alamat pengiriman yang bisa diubah.
- **Detail Produk** — foto, deskripsi, rating, harga grosir bertingkat (otomatis sesuai jumlah), stepper jumlah, subtotal.
- **Keranjang** — menampung banyak produk, ubah jumlah & hapus per item, subtotal dan total berat gabungan.
- **Checkout** — ringkasan belanjaan, alamat, pengiriman, pembayaran, dan total bayar.
- **Grosir (Pesanan Usaha)** — tambah/hapus produk, atur jumlah box, pilih tanggal (kalender) & waktu pengiriman, ringkasan otomatis.

## Teknologi

- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- CSS Modules (tanpa library UI eksternal)

## Menjalankan di komputer

Butuh [Node.js](https://nodejs.org/) (LTS) yang sudah menyertakan `npm`.

```bash
# 1. Masuk ke folder proyek
cd becool-app

# 2. Pasang dependency (sekali saja)
npm install

# 3. Jalankan mode pengembangan
npm run dev
```

Lalu buka alamat yang ditampilkan di terminal (biasanya `http://localhost:5173`).

### Perintah lain

```bash
npm run build     # build untuk produksi (hasil di folder dist/)
npm run preview   # pratinjau hasil build
```

## Struktur folder

```
becool-app/
├── src/
│   ├── components/   # komponen UI yang dipakai ulang (Header, ProductCard, dll.)
│   ├── pages/        # halaman: ShopHome, ProductDetail, Cart, Checkout, Wholesale
│   ├── data/         # data produk & grosir
│   ├── assets/       # gambar produk
│   ├── styles/       # style global & design token
│   ├── App.tsx       # navigasi antar halaman
│   └── main.tsx      # titik masuk aplikasi
└── index.html
```

## Catatan

Desain token (warna, font) mengikuti Figma: warna aksen `#0088ff`, font **Inter**, kanvas mobile 390px.
