import type { Product } from '../data/products'
import styles from './ProductCard.module.css'

interface ProductCardProps {
  product: Product
  onView?: (product: Product) => void
}

export default function ProductCard({ product, onView }: ProductCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>
      <h3 className={styles.name}>{product.name}</h3>
      <p className={styles.unit}>{product.unit}</p>
      <p className={styles.price}>{product.price}</p>
      <button
        type="button"
        className={styles.button}
        onClick={() => onView?.(product)}
      >
        Lihat produk
      </button>
    </article>
  )
}
