/**
 * Simple progress bar.
 * @param {{ value: number, max?: number, label?: string, showPercent?: boolean, className?: string }} props
 */
export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  showPercent = false,
  className = '',
}) {
  const safeMax = max > 0 ? max : 100
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)))

  return (
    <div className={className}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between gap-4 mb-2">
          {label ? <span className="text-sm font-medium text-ink">{label}</span> : <span />}
          {showPercent && <span className="text-sm text-muted tabular-nums">{pct}%</span>}
        </div>
      )}
      <div
        className="h-2.5 w-full rounded-full bg-primary-100 overflow-hidden"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
      >
        <div
          className="h-full rounded-full bg-primary-600 transition-[width] duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
