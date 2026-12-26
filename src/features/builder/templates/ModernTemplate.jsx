import { forwardRef } from 'react'
import {
  A4_WIDTH,
  A4_HEIGHT,
  SectionTitle,
  BulletList,
  Watermark,
  Photo,
  formatDateRange,
  hasValue,
  fontSizeScale,
  joinNonEmpty,
} from './shared'

function SidebarBlock({ title, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div
        style={{
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.95)',
          borderBottom: '1px solid rgba(255,255,255,0.35)',
          paddingBottom: 5,
          marginBottom: 10,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  )
}

const ModernTemplate = forwardRef(function ModernTemplate({ cv, accentColor, showWatermark }, ref) {
  const p = cv?.personal || {}
  const accent = accentColor || cv?.accentColor || '#1a47ea'
  const type = fontSizeScale(cv?.fontSize)

  const contactItems = [
    { label: 'Phone', value: p.phone },
    { label: 'Email', value: p.email },
    { label: 'Address', value: p.address },
    { label: 'Nationality', value: p.nationality },
    { label: 'Passport', value: p.passportNo },
  ].filter((x) => hasValue(x.value))

  return (
    <div
      ref={ref}
      id="cv-template-modern"
      style={{
        width: A4_WIDTH,
        minHeight: A4_HEIGHT,
        backgroundColor: '#ffffff',
        color: '#1a1f2e',
        fontFamily: "'Inter', Arial, sans-serif",
        fontSize: type.base,
        lineHeight: type.line,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'stretch',
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: 270,
          flexShrink: 0,
          backgroundColor: accent,
          color: '#ffffff',
          padding: '36px 26px',
          boxSizing: 'border-box',
          WebkitPrintColorAdjust: 'exact',
          printColorAdjust: 'exact',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
          {p.photo ? (
            <Photo src={p.photo} name={p.fullName} size={120} accent="#ffffff" />
          ) : (
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.18)',
                border: '3px solid rgba(255,255,255,0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 34,
                fontWeight: 800,
                letterSpacing: '0.04em',
                color: '#ffffff',
              }}
            >
              {(p.fullName || 'YN')
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((x) => x[0])
                .join('')
                .toUpperCase()}
            </div>
          )}
        </div>

        {contactItems.length > 0 && (
          <SidebarBlock title="Contact">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {contactItems.map((item) => (
                <div key={item.label}>
                  <div style={{ fontSize: 9.5, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', marginBottom: 2 }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#ffffff', wordBreak: 'break-word' }}>{item.value}</div>
                </div>
              ))}
            </div>
          </SidebarBlock>
        )}

        {hasValue(cv?.skills) && (
          <SidebarBlock title="Skills">
            <ul style={{ margin: 0, paddingLeft: 16 }}>
              {(cv.skills || []).filter(hasValue).map((s, i) => (
                <li key={i} style={{ marginBottom: 6, fontSize: 11.5, color: '#ffffff' }}>{s}</li>
              ))}
            </ul>
          </SidebarBlock>
        )}

        {hasValue(cv?.languages) && (
          <SidebarBlock title="Languages">
            <ul style={{ margin: 0, paddingLeft: 16 }}>
              {(cv.languages || []).filter(hasValue).map((s, i) => (
                <li key={i} style={{ marginBottom: 6, fontSize: 11.5, color: '#ffffff' }}>{s}</li>
              ))}
            </ul>
          </SidebarBlock>
        )}

        {hasValue(p.maritalStatus) || hasValue(p.dob) ? (
          <SidebarBlock title="Personal">
            {hasValue(p.dob) && (
              <div style={{ marginBottom: 8, fontSize: 11.5 }}>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>DOB: </span>
                <span>{p.dob}</span>
              </div>
            )}
            {hasValue(p.maritalStatus) && (
              <div style={{ fontSize: 11.5 }}>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>Marital status: </span>
                <span>{p.maritalStatus}</span>
              </div>
            )}
          </SidebarBlock>
        ) : null}
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: '40px 38px', boxSizing: 'border-box' }}>
        <header style={{ paddingBottom: 18, borderBottom: `2px solid ${accent}`, marginBottom: 6 }}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: accent }}>
            Curriculum Vitae
          </p>
          <h1
            style={{
              margin: '8px 0 0 0',
              fontSize: type.name + 2,
              lineHeight: 1.1,
              fontWeight: 800,
              color: '#111827',
            }}
          >
            {p.fullName || 'Your Name'}
          </h1>
          {hasValue(cv?.experience?.[0]?.role) && (
            <p style={{ margin: '8px 0 0 0', fontSize: type.base + 1, color: '#5f6b7c', fontWeight: 500 }}>
              {cv.experience[0].role}
            </p>
          )}
        </header>

        {hasValue(cv?.summary) && (
          <section>
            <SectionTitle accent={accent}>Profile</SectionTitle>
            <p style={{ margin: 0, color: '#374151' }}>{cv.summary}</p>
          </section>
        )}

        {hasValue(cv?.experience) && (
          <section>
            <SectionTitle accent={accent}>Experience</SectionTitle>
            {(cv.experience || []).map((exp, i) => {
              if (!hasValue(exp?.role) && !hasValue(exp?.company) && !hasValue(exp?.bullets)) return null
              return (
                <div key={i} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'baseline' }}>
                    <div style={{ fontWeight: 700, color: '#111827' }}>{exp.role || 'Role'}</div>
                    <div style={{ fontSize: type.base - 1.5, color: '#6b7280', whiteSpace: 'nowrap' }}>
                      {formatDateRange(exp.from, exp.to)}
                    </div>
                  </div>
                  {hasValue(exp.company) && (
                    <div style={{ color: accent, fontWeight: 600, marginTop: 2, fontSize: type.base - 0.5 }}>{exp.company}</div>
                  )}
                  <BulletList items={exp.bullets} />
                </div>
              )
            })}
          </section>
        )}

        {hasValue(cv?.education) && (
          <section>
            <SectionTitle accent={accent}>Education</SectionTitle>
            {(cv.education || []).map((edu, i) => {
              if (!hasValue(edu?.degree) && !hasValue(edu?.school)) return null
              return (
                <div key={i} style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#111827' }}>{edu.degree || 'Degree'}</div>
                    <div style={{ color: '#4b5563', marginTop: 2 }}>{joinNonEmpty([edu.school, edu.grade])}</div>
                  </div>
                  {hasValue(edu.year) && (
                    <div style={{ fontSize: type.base - 1.5, color: '#6b7280', whiteSpace: 'nowrap' }}>{edu.year}</div>
                  )}
                </div>
              )
            })}
          </section>
        )}

        {hasValue(cv?.certifications) && (
          <section>
            <SectionTitle accent={accent}>Certifications</SectionTitle>
            {(cv.certifications || []).map((cert, i) => {
              if (!hasValue(cert?.name)) return null
              return (
                <div key={i} style={{ marginBottom: 6, display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                  <div>
                    <span style={{ fontWeight: 600, color: '#111827' }}>{cert.name}</span>
                    {hasValue(cert.issuer) && <span style={{ color: '#4b5563' }}> — {cert.issuer}</span>}
                  </div>
                  {hasValue(cert.year) && <span style={{ fontSize: type.base - 1.5, color: '#6b7280' }}>{cert.year}</span>}
                </div>
              )
            })}
          </section>
        )}

        {hasValue(cv?.references) && (
          <section>
            <SectionTitle accent={accent}>References</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {(cv.references || []).map((ref, i) => {
                if (!hasValue(ref?.name) && !hasValue(ref?.contact)) return null
                return (
                  <div key={i}>
                    <div style={{ fontWeight: 600, color: '#111827' }}>{ref.name || 'Reference'}</div>
                    {hasValue(ref.contact) && <div style={{ color: '#4b5563', marginTop: 2 }}>{ref.contact}</div>}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        <div style={{ marginTop: 'auto' }}>
          <Watermark show={showWatermark} />
        </div>
      </main>
    </div>
  )
})

export default ModernTemplate
