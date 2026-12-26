import { forwardRef } from 'react'

/**
 * Text input with label, hint, and error message.
 */
const Input = forwardRef(function Input(
  { label, hint, error, className = '', id, required = false, ...props },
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
      <input
        ref={ref}
        id={inputId}
        required={required}
        className={[
          'w-full rounded-xl border bg-white px-3.5 py-3 text-base text-ink placeholder:text-gray-400',
          'transition-colors duration-150',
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

export default Input
