import styles from './BottomNav.module.css'

const items = ['Belanja', 'Keranjang', 'Grosir'] as const
type NavItem = (typeof items)[number]

interface BottomNavProps {
  active?: NavItem
  onNavigate?: (item: NavItem) => void
}

export default function BottomNav({
  active = 'Belanja',
  onNavigate,
}: BottomNavProps) {
  return (
    <nav className={styles.nav}>
      {items.map((item) => (
        <button
          key={item}
          type="button"
          className={`${styles.item} ${active === item ? styles.active : ''}`}
          onClick={() => onNavigate?.(item)}
        >
          {item}
        </button>
      ))}
    </nav>
  )
}
