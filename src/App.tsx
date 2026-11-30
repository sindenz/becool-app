import { useState } from 'react'
import ShopHome from './pages/ShopHome'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Wholesale from './pages/Wholesale'
import { tierForQty, type CartItem, type Product } from './data/products'
import type { PickedAddress } from './components/AddressMapPicker'

type Route =
  | { name: 'home' }
  | { name: 'detail'; product: Product }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'wholesale' }

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' })
  // Keranjang menampung banyak produk berbeda. Dipisah dari rute agar tombol
  // "Keranjang" di header/nav bisa membuka halaman keranjang kapan saja.
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  // Alamat pengiriman — SATU sumber dipakai bersama Beranda & Checkout.
  const [address, setAddress] = useState('Jakarta Timur')
  const [coords, setCoords] = useState<PickedAddress | null>(null)

  function handlePickAddress(addr: PickedAddress) {
    setAddress(addr.label)
    setCoords(addr)
  }

  // Tambah/gabung item. Produk sama → qty diganti (bukan ditumpuk) karena
  // jumlah dipilih di halaman Detail; produk baru → ditambahkan sebagai baris.
  function addToCart(product: Product, qty: number) {
    const unitPrice = tierForQty(product, qty)?.price ?? 0
    const subtotal = unitPrice * qty
    setCartItems((prev) => {
      const idx = prev.findIndex((it) => it.product.id === product.id)
      const next: CartItem = { product, qty, unitPrice, subtotal }
      if (idx === -1) return [...prev, next]
      const copy = [...prev]
      copy[idx] = next
      return copy
    })
  }

  function removeFromCart(productId: string) {
    setCartItems((prev) => prev.filter((it) => it.product.id !== productId))
  }

  if (route.name === 'detail') {
    return (
      <ProductDetail
        product={route.product}
        onBack={() => setRoute({ name: 'home' })}
        onAddToCart={(product, qty) => {
          addToCart(product, qty)
          setRoute({ name: 'cart' })
        }}
      />
    )
  }

  if (route.name === 'cart') {
    return (
      <Cart
        items={cartItems}
        onBack={() => setRoute({ name: 'home' })}
        onEditItem={(product) => setRoute({ name: 'detail', product })}
        onRemoveItem={removeFromCart}
        onCheckout={() =>
          cartItems.length > 0 && setRoute({ name: 'checkout' })
        }
      />
    )
  }

  if (route.name === 'checkout' && cartItems.length > 0) {
    return (
      <Checkout
        items={cartItems}
        address={address}
        coords={coords}
        onPickAddress={handlePickAddress}
        onBack={() => setRoute({ name: 'cart' })}
        onEditCart={() => setRoute({ name: 'cart' })}
        onPlaceOrder={() => {
          setCartItems([])
          setRoute({ name: 'home' })
        }}
      />
    )
  }

  if (route.name === 'wholesale') {
    return (
      <Wholesale
        onBack={() => setRoute({ name: 'home' })}
        onSubmit={() => setRoute({ name: 'home' })}
      />
    )
  }

  return (
    <ShopHome
      cartCount={cartItems.length}
      address={address}
      coords={coords}
      onPickAddress={handlePickAddress}
      onViewProduct={(product) => setRoute({ name: 'detail', product })}
      onOpenWholesale={() => setRoute({ name: 'wholesale' })}
      onOpenCart={() => setRoute({ name: 'cart' })}
    />
  )
}
