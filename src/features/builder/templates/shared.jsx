import { WATERMARK_TEXT } from '../../../shared/config'

export const A4_WIDTH = 794
export const A4_HEIGHT = 1123

export function formatMonthYear(value) {
  if (!value) return ''
  // Accept already-formatted strings like "Jan 2021" or "2021" or "Present"
  if (!/^\d{4}-\d{2}/.test(value)) return value
  const [y, m] = value.split('-')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const idx = Math.max(0, Math.min(11, parseInt(m, 10) - 1))
  return `${months[idx]} ${y}`
}

export function formatDateRange(from, to) {
  const f = formatMonthYear(from)
  const t = formatMonthYear(to)
  if (!f && !t) return ''
  if (!f) return t
  if (!t) return f
  if (t.toLowerCase() === 'present') return `${f} - Present`
  return `${f} - ${t}`
}

export function hasValue(v) {
  if (Array.isArray(v)) return v.some((x) => hasValue(x))
  return typeof v === 'string' ? v.trim().length > 0 : !!v
}

export function joinNonEmpty(parts, sep = ' • ') {
  return parts.filter((p) => hasValue(p)).join(sep)
}

export function getInitials(name) {
  if (!name) return ''
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
}

export function fontSizeScale(size) {
  switch (size) {
    case 'sm':
      return { base: 11, name: 26, heading: 11.5, line: 1.45 }
    case 'lg':
      return { base: 13.5, name: 32, heading: 13.5, line: 1.55 }
    case 'md':
    default:
      return { base: 12.5, name: 29, heading: 12.5, line: 1.5 }
  }
}

export function Watermark({ show, tone = 'light' }) {
  if (!show) return null
  const color = tone === 'dark' ? 'rgba(255,255,255,0.55)' : 'rgba(26,31,46,0.28)'
  return (
    <div
      data-pdf-watermark="1"
      style={{
        marginTop: 18,
        paddingTop: 10,
        borderTop: `1px solid ${tone === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(26,31,46,0.12)'}`,
        fontSize: 9,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color,
        textAlign: 'center',
      }}
    >
      {WATERMARK_TEXT}
    </div>
  )
}

export function SectionTitle({ children, accent, tone = 'light' }) {
  const dark = tone === 'dark'
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: dark ? '#ffffff' : accent || '#1a47ea',
        borderBottom: `1.5px solid ${dark ? 'rgba(255,255,255,0.35)' : accent || '#1a47ea'}`,
        paddingBottom: 4,
        marginBottom: 10,
        marginTop: 18,
      }}
    >
      {children}
    </div>
  )
}

export function BulletList({ items }) {
  const list = (items || []).filter((b) => hasValue(b))
  if (list.length === 0) return null
  return (
    <ul style={{ margin: '6px 0 0 0', paddingLeft: 16 }}>
      {list.map((b, i) => (
        <li key={i} style={{ marginBottom: 3, paddingLeft: 2 }}>
          {b}
        </li>
      ))}
    </ul>
  )
}

export function ContactLine({ personal, tone = 'light' }) {
  const dark = tone === 'dark'
  const p = personal || {}
  const parts = [p.address, p.phone, p.email].filter((x) => hasValue(x))
  if (parts.length === 0) return null
  return (
    <div
      style={{
        fontSize: 10.5,
        color: dark ? 'rgba(255,255,255,0.9)' : '#4b5563',
        marginTop: 6,
        lineHeight: 1.6,
      }}
    >
      {parts.join('  ·  ')}
    </div>
  )
}

export function Photo({ src, name, size = 96, accent = '#1a47ea' }) {
  const initials = getInitials(name)
  if (src) {
    return (
      <img
        src={src}
        alt={name ? `${name} photo` : 'Profile photo'}
        style={{
          width: size,
          height: size,
          objectFit: 'cover',
          borderRadius: 6,
          border: `2px solid ${accent}`,
          display: 'block',
          backgroundColor: '#f3f4f6',
        }}
      />
    )
  }
  if (!initials) return null
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 6,
        border: `2px solid ${accent}`,
        backgroundColor: '#eef2ff',
        color: accent,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: size * 0.32,
        letterSpacing: '0.04em',
      }}
    >
      {initials}
    </div>
  )
}
