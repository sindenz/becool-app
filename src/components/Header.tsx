import styles from './Header.module.css'

interface HeaderProps {
  cartCount?: number
  onCartClick?: () => void
}

export default function Header({ cartCount = 1, onCartClick }: HeaderProps) {
  return (
    <header className={styles.header}>
      <span className={styles.logo}>BeCool</span>
      <button type="button" className={styles.cart} onClick={onCartClick}>
        Keranjang ({cartCount})
      </button>
    </header>
  )
}
