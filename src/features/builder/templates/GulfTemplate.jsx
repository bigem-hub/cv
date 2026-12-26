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

function DetailRow({ label, value }) {
  if (!hasValue(value)) return null
  return (
    <div style={{ display: 'flex', gap: 8, fontSize: 11.5, marginBottom: 5 }}>
      <span style={{ minWidth: 110, color: '#6b7280', fontWeight: 600 }}>{label}</span>
      <span style={{ color: '#111827' }}>{value}</span>
    </div>
  )
}

const GulfTemplate = forwardRef(function GulfTemplate({ cv, accentColor, showWatermark }, ref) {
  const p = cv?.personal || {}
  const accent = accentColor || cv?.accentColor || '#1a47ea'
  const type = fontSizeScale(cv?.fontSize)

  return (
    <div
      ref={ref}
      id="cv-template-gulf"
      style={{
        width: A4_WIDTH,
        minHeight: A4_HEIGHT,
        backgroundColor: '#ffffff',
        color: '#1a1f2e',
        fontFamily: "'Inter', Arial, sans-serif",
        fontSize: type.base,
        lineHeight: type.line,
        padding: '42px 46px',
        boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 24,
          alignItems: 'flex-start',
          paddingBottom: 16,
          borderBottom: `3px solid ${accent}`,
        }}
      >
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: 10.5, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: accent }}>
            Curriculum Vitae
          </p>
          <h1
            style={{
              margin: '6px 0 8px 0',
              fontSize: type.name + 2,
              lineHeight: 1.1,
              fontWeight: 800,
              color: '#111827',
              textTransform: 'uppercase',
            }}
          >
            {p.fullName || 'Your Name'}
          </h1>
          {hasValue(cv?.experience?.[0]?.role) && (
            <p style={{ margin: '0 0 10px 0', fontSize: type.base + 1, color: '#4b5563', fontWeight: 600 }}>
              {cv.experience[0].role}
            </p>
          )}
          <div style={{ fontSize: 11.5, color: '#374151', lineHeight: 1.8 }}>
            {hasValue(p.phone) && <div><span style={{ color: '#6b7280', fontWeight: 600 }}>Mobile: </span>{p.phone}</div>}
            {hasValue(p.email) && <div><span style={{ color: '#6b7280', fontWeight: 600 }}>Email: </span>{p.email}</div>}
            {hasValue(p.address) && <div><span style={{ color: '#6b7280', fontWeight: 600 }}>Address: </span>{p.address}</div>}
          </div>
        </div>

        <div style={{ flexShrink: 0 }}>
          {p.photo ? (
            <Photo src={p.photo} name={p.fullName} size={132} accent={accent} />
          ) : (
            <div
              style={{
                width: 132,
                height: 160,
                border: `2px solid ${accent}`,
                borderRadius: 6,
                backgroundColor: '#f8fafc',
                color: '#9ca3af',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 600,
                textAlign: 'center',
                padding: 10,
                boxSizing: 'border-box',
              }}
            >
              Photo
            </div>
          )}
        </div>
      </div>

      {/* Personal Details */}
      <section>
        <SectionTitle accent={accent}>Personal Details</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 24px' }}>
          <DetailRow label="Nationality" value={p.nationality} />
          <DetailRow label="Date of Birth" value={p.dob} />
          <DetailRow label="Marital Status" value={p.maritalStatus} />
          <DetailRow label="Passport No." value={p.passportNo} />
          <DetailRow
            label="Languages"
            value={(cv?.languages || []).filter(hasValue).join(', ')}
          />
          <DetailRow label="Address" value={p.address} />
        </div>
      </section>

      {/* Summary */}
      {hasValue(cv?.summary) && (
        <section>
          <SectionTitle accent={accent}>Career Objective</SectionTitle>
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

      {/* Skills */}
      {hasValue(cv?.skills) && (
        <section>
          <SectionTitle accent={accent}>Skills</SectionTitle>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 10px' }}>
            {(cv.skills || []).filter(hasValue).map((skill, i) => (
              <span
                key={i}
                style={{
                  padding: '3px 10px',
                  border: `1px solid ${accent}33`,
                  borderRadius: 4,
                  fontSize: 11,
                  color: '#1f2937',
                  backgroundColor: '#f9fafb',
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {hasValue(cv?.certifications) && (
        <section>
          <SectionTitle accent={accent}>Certifications / Training</SectionTitle>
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

      {/* Declaration */}
      <section style={{ marginTop: 22 }}>
        <SectionTitle accent={accent}>Declaration</SectionTitle>
        <p style={{ margin: 0, color: '#4b5563', fontSize: type.base - 1 }}>
          I hereby declare that the information provided above is true and correct to the best of my knowledge.
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, fontSize: type.base - 1, color: '#374151' }}>
          <div>
            <div style={{ borderTop: '1px solid #9ca3af', width: 180, paddingTop: 6 }}>Date</div>
          </div>
          <div>
            <div style={{ borderTop: '1px solid #9ca3af', width: 220, paddingTop: 6, textAlign: 'right' }}>Signature</div>
          </div>
        </div>
      </section>

      <Watermark show={showWatermark} />
    </div>
  )
})

export default GulfTemplate
