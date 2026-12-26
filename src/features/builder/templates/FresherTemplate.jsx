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

const FresherTemplate = forwardRef(function FresherTemplate({ cv, accentColor, showWatermark }, ref) {
  const p = cv?.personal || {}
  const accent = accentColor || cv?.accentColor || '#1a47ea'
  const type = fontSizeScale(cv?.fontSize)

  const contactParts = [p.phone, p.email, p.address].filter(hasValue)

  return (
    <div
      ref={ref}
      id="cv-template-fresher"
      style={{
        width: A4_WIDTH,
        minHeight: A4_HEIGHT,
        backgroundColor: '#ffffff',
        color: '#1a1f2e',
        fontFamily: "'Inter', Arial, sans-serif",
        fontSize: type.base,
        lineHeight: type.line,
        boxSizing: 'border-box',
      }}
    >
      {/* Top accent bar */}
      <div style={{ height: 10, backgroundColor: accent, WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }} />

      <div style={{ padding: '36px 48px 44px 48px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24, alignItems: 'flex-start', marginBottom: 8 }}>
          <div style={{ flex: 1 }}>
            <h1
              style={{
                margin: 0,
                fontSize: type.name + 2,
                lineHeight: 1.1,
                fontWeight: 800,
                color: '#111827',
              }}
            >
              {p.fullName || 'Your Name'}
            </h1>
            <p style={{ margin: '8px 0 0 0', fontSize: type.base, color: accent, fontWeight: 600 }}>
              {hasValue(cv?.experience?.[0]?.role)
                ? cv.experience[0].role
                : 'Motivated fresher ready to learn and grow'}
            </p>
            {contactParts.length > 0 && (
              <div style={{ marginTop: 10, fontSize: type.base - 1, color: '#4b5563', lineHeight: 1.8 }}>
                {contactParts.map((part, i) => (
                  <span key={i}>
                    {i > 0 && <span style={{ margin: '0 8px', color: '#9ca3af' }}>|</span>}
                    {part}
                  </span>
                ))}
              </div>
            )}
            {(hasValue(p.nationality) || hasValue(p.dob)) && (
              <div style={{ marginTop: 4, fontSize: type.base - 1.5, color: '#6b7280' }}>
                {joinNonEmpty([
                  hasValue(p.nationality) ? `Nationality: ${p.nationality}` : '',
                  hasValue(p.dob) ? `DOB: ${p.dob}` : '',
                ], '  |  ')}
              </div>
            )}
          </div>
          {p.photo && (
            <div style={{ flexShrink: 0 }}>
              <Photo src={p.photo} name={p.fullName} size={110} accent={accent} />
            </div>
          )}
        </div>

        {/* Objective / Summary */}
        {hasValue(cv?.summary) && (
          <section>
            <SectionTitle accent={accent}>Career Objective</SectionTitle>
            <p style={{ margin: 0, color: '#374151' }}>{cv.summary}</p>
          </section>
        )}

        {/* Education FIRST */}
        {hasValue(cv?.education) && (
          <section>
            <SectionTitle accent={accent}>Education</SectionTitle>
            {(cv.education || []).map((edu, i) => {
              if (!hasValue(edu?.degree) && !hasValue(edu?.school)) return null
              return (
                <div
                  key={i}
                  style={{
                    marginBottom: 12,
                    paddingLeft: 12,
                    borderLeft: `3px solid ${accent}33`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'baseline' }}>
                    <div style={{ fontWeight: 700, color: '#111827', fontSize: type.base + 0.5 }}>
                      {edu.degree || 'Degree'}
                    </div>
                    {hasValue(edu.year) && (
                      <div style={{ fontSize: type.base - 1.5, color: '#6b7280', whiteSpace: 'nowrap' }}>{edu.year}</div>
                    )}
                  </div>
                  <div style={{ color: '#4b5563', marginTop: 3 }}>
                    {joinNonEmpty([edu.school, edu.grade ? `Grade: ${edu.grade}` : ''])}
                  </div>
                </div>
              )
            })}
          </section>
        )}

        {/* Skills */}
        {hasValue(cv?.skills) && (
          <section>
            <SectionTitle accent={accent}>Skills</SectionTitle>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {(cv.skills || []).filter(hasValue).map((skill, i) => (
                <span
                  key={i}
                  style={{
                    padding: '5px 12px',
                    backgroundColor: `${accent}12`,
                    color: '#1f2937',
                    border: `1px solid ${accent}30`,
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 500,
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Experience / Projects / Training */}
        {hasValue(cv?.experience) && (
          <section>
            <SectionTitle accent={accent}>Experience / Training</SectionTitle>
            {(cv.experience || []).map((exp, i) => {
              if (!hasValue(exp?.role) && !hasValue(exp?.company) && !hasValue(exp?.bullets)) return null
              return (
                <div key={i} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'baseline' }}>
                    <div>
                      <span style={{ fontWeight: 700, color: '#111827' }}>{exp.role || 'Role'}</span>
                      {hasValue(exp.company) && <span style={{ color: '#4b5563' }}> — {exp.company}</span>}
                    </div>
                    <div style={{ fontSize: type.base - 1.5, color: '#6b7280', whiteSpace: 'nowrap' }}>
                      {formatDateRange(exp.from, exp.to)}
                    </div>
                  </div>
                  <BulletList items={exp.bullets} />
                </div>
              )
            })}
          </section>
        )}

        {/* Certifications */}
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

        {/* Languages */}
        {hasValue(cv?.languages) && (
          <section>
            <SectionTitle accent={accent}>Languages</SectionTitle>
            <p style={{ margin: 0, color: '#374151' }}>{(cv.languages || []).filter(hasValue).join('  •  ')}</p>
          </section>
        )}

        {/* References */}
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

        <Watermark show={showWatermark} />
      </div>
    </div>
  )
})

export default FresherTemplate
