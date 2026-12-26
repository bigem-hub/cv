/**
 * Simple surface card.
 */
export default function Card({ as: Tag = 'div', className = '', children, padded = true, ...props }) {
  return (
    <Tag
      className={[
        'bg-white rounded-2xl border border-gray-100 shadow-card',
        padded ? 'p-5 sm:p-6' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </Tag>
  )
}
