import styles from './QuantityStepper.module.css'

interface QuantityStepperProps {
  value: number
  unitLabel: string // mis. "kemasan"
  min?: number
  max?: number
  onChange: (value: number) => void
}

export default function QuantityStepper({
  value,
  unitLabel,
  min = 1,
  max = 999,
  onChange,
}: QuantityStepperProps) {
  const dec = () => onChange(Math.max(min, value - 1))
  const inc = () => onChange(Math.min(max, value + 1))

  return (
    <div className={styles.stepper}>
      <button
        type="button"
        className={styles.btn}
        onClick={dec}
        disabled={value <= min}
        aria-label="Kurangi jumlah"
      >
        −
      </button>
      <div className={styles.value} aria-live="polite">
        {value} {unitLabel}
      </div>
      <button
        type="button"
        className={styles.btn}
        onClick={inc}
        disabled={value >= max}
        aria-label="Tambah jumlah"
      >
        +
      </button>
    </div>
  )
}
