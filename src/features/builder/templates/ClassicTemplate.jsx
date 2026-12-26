import { forwardRef } from 'react'
import {
  A4_WIDTH,
  A4_HEIGHT,
  SectionTitle,
  BulletList,
  Watermark,
  formatDateRange,
  hasValue,
  fontSizeScale,
  joinNonEmpty,
} from './shared'

const ClassicTemplate = forwardRef(function ClassicTemplate({ cv, accentColor, showWatermark }, ref) {
  const p = cv?.personal || {}
  const accent = accentColor || cv?.accentColor || '#1a47ea'
  const type = fontSizeScale(cv?.fontSize)

  const contactParts = [p.address, p.phone, p.email].filter(hasValue)
  const personalExtra = [
    hasValue(p.nationality) ? `Nationality: ${p.nationality}` : '',
    hasValue(p.dob) ? `DOB: ${p.dob}` : '',
    hasValue(p.maritalStatus) ? `Marital Status: ${p.maritalStatus}` : '',
    hasValue(p.passportNo) ? `Passport: ${p.passportNo}` : '',
  ].filter(hasValue)

  return (
    <div
      ref={ref}
      id="cv-template-classic"
      style={{
        width: A4_WIDTH,
        minHeight: A4_HEIGHT,
        backgroundColor: '#ffffff',
        color: '#1a1f2e',
        fontFamily: "'Inter', Arial, sans-serif",
        fontSize: type.base,
        lineHeight: type.line,
        padding: '48px 52px',
        boxSizing: 'border-box',
        position: 'relative',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', paddingBottom: 14, borderBottom: `2px solid ${accent}` }}>
        <h1
          style={{
            margin: 0,
            fontSize: type.name,
            lineHeight: 1.15,
            fontWeight: 800,
            letterSpacing: '0.01em',
            color: '#111827',
            textTransform: 'uppercase',
          }}
        >
          {p.fullName || 'Your Name'}
        </h1>
        {contactParts.length > 0 && (
          <div style={{ marginTop: 8, fontSize: type.base - 1.5, color: '#4b5563' }}>
            {contactParts.join('  |  ')}
          </div>
        )}
        {personalExtra.length > 0 && (
          <div style={{ marginTop: 4, fontSize: type.base - 2, color: '#6b7280' }}>
            {personalExtra.join('  |  ')}
          </div>
        )}
      </div>

      {/* Summary */}
      {hasValue(cv?.summary) && (
        <section>
          <SectionTitle accent={accent}>Professional Summary</SectionTitle>
          <p style={{ margin: 0, color: '#374151' }}>{cv.summary}</p>
        </section>
      )}

      {/* Experience */}
      {hasValue(cv?.experience) && (
        <section>
          <SectionTitle accent={accent}>Work Experience</SectionTitle>
          {(cv.experience || []).map((exp, i) => {
            if (!hasValue(exp?.role) && !hasValue(exp?.company) && !hasValue(exp?.bullets)) return null
            return (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'baseline' }}>
                  <div>
                    <span style={{ fontWeight: 700, color: '#111827' }}>{exp.role || 'Role'}</span>
                    {hasValue(exp.company) && (
                      <span style={{ color: '#4b5563' }}> — {exp.company}</span>
                    )}
                  </div>
                  <div style={{ fontSize: type.base - 1.5, color: '#6b7280', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {formatDateRange(exp.from, exp.to)}
                  </div>
                </div>
                <BulletList items={exp.bullets} />
              </div>
            )
          })}
        </section>
      )}

      {/* Education */}
      {hasValue(cv?.education) && (
        <section>
          <SectionTitle accent={accent}>Education</SectionTitle>
          {(cv.education || []).map((edu, i) => {
            if (!hasValue(edu?.degree) && !hasValue(edu?.school)) return null
            return (
              <div key={i} style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#111827' }}>{edu.degree || 'Degree'}</div>
                  <div style={{ color: '#4b5563', marginTop: 2 }}>
                    {joinNonEmpty([edu.school, edu.grade])}
                  </div>
                </div>
                {hasValue(edu.year) && (
                  <div style={{ fontSize: type.base - 1.5, color: '#6b7280', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {edu.year}
                  </div>
                )}
              </div>
            )
          })}
        </section>
      )}

      {/* Skills */}
      {hasValue(cv?.skills) && (
        <section>
          <SectionTitle accent={accent}>Skills</SectionTitle>
          <p style={{ margin: 0, color: '#374151' }}>{(cv.skills || []).filter(hasValue).join('  •  ')}</p>
        </section>
      )}

      {/* Languages */}
      {hasValue(cv?.languages) && (
        <section>
          <SectionTitle accent={accent}>Languages</SectionTitle>
          <p style={{ margin: 0, color: '#374151' }}>{(cv.languages || []).filter(hasValue).join('  •  ')}</p>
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
                {hasValue(cert.year) && (
                  <div style={{ fontSize: type.base - 1.5, color: '#6b7280', whiteSpace: 'nowrap' }}>{cert.year}</div>
                )}
              </div>
            )
          })}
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
  )
})

export default ClassicTemplate
