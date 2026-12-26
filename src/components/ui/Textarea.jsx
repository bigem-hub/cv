import { forwardRef } from 'react'

/**
 * Textarea with label, hint, and error message.
 */
const Textarea = forwardRef(function Textarea(
  { label, hint, error, className = '', id, required = false, rows = 4, ...props },
  ref,
) {
  const inputId = id || props.name
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        required={required}
        rows={rows}
        className={[
          'w-full rounded-xl border bg-white px-3.5 py-3 text-base text-ink placeholder:text-gray-400',
          'transition-colors duration-150 resize-y min-h-[96px]',
          'focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500',
          error ? 'border-red-400' : 'border-gray-200 hover:border-gray-300',
        ].join(' ')}
        {...props}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  )
})

export default Textarea
