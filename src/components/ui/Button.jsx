import { forwardRef } from 'react'
import { Link } from 'react-router-dom'

const variants = {
  primary:
    'bg-primary-700 text-white hover:bg-primary-800 active:bg-primary-900 shadow-sm',
  secondary:
    'bg-accent-500 text-white hover:bg-accent-600 active:bg-accent-700 shadow-sm',
  outline:
    'border border-primary-200 text-primary-800 bg-white hover:bg-primary-50 active:bg-primary-100',
  ghost: 'text-primary-800 hover:bg-primary-50 active:bg-primary-100',
  white:
    'bg-white text-primary-800 hover:bg-primary-50 active:bg-primary-100 shadow-sm border border-primary-100',
}

const sizes = {
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
}

/**
 * Reusable button. Renders a <Link> when `to` is provided, an <a> when `href` is provided.
 */
const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'lg',
    fullWidth = false,
    to,
    href,
    className = '',
    children,
    type = 'button',
    disabled = false,
    ...props
  },
  ref,
) {
  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:pointer-events-none',
    'select-none',
    variants[variant] || variants.primary,
    sizes[size] || sizes.lg,
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...props}>
        {children}
      </a>
    )
  }

  return (
    <button ref={ref} type={type} disabled={disabled} className={classes} {...props}>
      {children}
    </button>
  )
})

export default Button
