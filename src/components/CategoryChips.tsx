import { categories, type CategoryFilter } from '../data/products'
import styles from './CategoryChips.module.css'

interface CategoryChipsProps {
  active: CategoryFilter
  onChange: (category: CategoryFilter) => void
}

export default function CategoryChips({ active, onChange }: CategoryChipsProps) {
  return (
    <div className={styles.row} role="tablist" aria-label="Kategori produk">
      {categories.map((cat) => (
        <button
          key={cat}
          type="button"
          role="tab"
          aria-selected={active === cat}
          className={`${styles.chip} ${active === cat ? styles.active : ''}`}
          onClick={() => onChange(cat)}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}
