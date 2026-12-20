import { Minus, Plus } from 'lucide-react'

export default function QuantitySelector({ value, onChange, max = 99, label = 'Quantity' }) {
  const safeMax = Math.max(1, max)

  return (
    <div className="quantity-selector" aria-label={label}>
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        <Minus size={15} aria-hidden="true" />
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= safeMax}
        onClick={() => onChange(Math.min(safeMax, value + 1))}
      >
        <Plus size={15} aria-hidden="true" />
      </button>
    </div>
  )
}
