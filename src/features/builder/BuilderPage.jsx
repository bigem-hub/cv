import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createEmptyCv } from '../../shared/types'
import { loadDraft, saveDraft } from '../../shared/storage'
import { TEMPLATES, getTemplateById } from './templates'
import PhotoCropper from './PhotoCropper'
import {
  STEPS,
  SUMMARY_TEMPLATES,
  ACCENT_COLORS,
  FONT_SIZES,
  makeEmptyEducation,
  makeEmptyExperience,
  makeEmptyCertification,
  makeEmptyReference,
  normalizeCv,
  listToInput,
  parseListInput,
} from './builderHelpers'

function FieldLabel({ htmlFor, children, required = false }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  )
}

function Hint({ children }) {
  return <p className="mt-1.5 text-xs text-muted leading-relaxed">{children}</p>
}

function TextInput({ id, className = '', ...props }) {
  return (
    <input
      id={id}
      {...props}
      className={
        'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-ink placeholder:text-gray-400 shadow-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition ' +
        className
      }
    />
  )
}

function TextArea({ id, className = '', ...props }) {
  return (
    <textarea
      id={id}
      {...props}
      className={
        'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-ink placeholder:text-gray-400 shadow-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition resize-y ' +
        className
      }
    />
  )
}

function Select({ id, className = '', children, ...props }) {
  return (
    <select
      id={id}
      {...props}
      className={
        'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-ink shadow-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition ' +
        className
      }
    >
      {children}
    </select>
  )
}

function GhostButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={
        'inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gray-50 transition ' +
        className
      }
    >
      {children}
    </button>
  )
}

function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={
        'inline-flex items-center justify-center rounded-xl bg-primary-700 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-800 transition disabled:opacity-60 disabled:cursor-not-allowed ' +
        className
      }
    >
      {children}
    </button>
  )
}

function SectionCard({ title, description, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-xl sm:text-2xl font-bold text-ink">{title}</h2>
        {description && <p className="text-sm text-muted mt-1.5 leading-relaxed">{description}</p>}
      </div>
      {children}
    </div>
  )
}

function MiniLabel({ children }) {
  return <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">{children}</p>
}

export default function BuilderPage() {
  const navigate = useNavigate()
  const [cv, setCv] = useState(() => {
    const draft = loadDraft()
    return normalizeCv(draft || createEmptyCv())
  })
  const [stepIndex, setStepIndex] = useState(0)
  const [showPreview, setShowPreview] = useState(false)
  const [cropSrc, setCropSrc] = useState(null)
  const [saveState, setSaveState] = useState('saved') // 'saving' | 'saved'
  const previewViewportRef = useRef(null)
  const [previewScale, setPreviewScale] = useState(0.6)
  const fileInputRef = useRef(null)

  // Autosave on every change
  useEffect(() => {
    setSaveState('saving')
    const id = setTimeout(() => {
      saveDraft(cv)
      setSaveState('saved')
    }, 250)
    return () => clearTimeout(id)
  }, [cv])

  // Scale preview to fit its container
  useEffect(() => {
    const el = previewViewportRef.current
    if (!el) return
    const update = () => {
      const width = el.clientWidth
      const padding = 24
      const available = Math.max(200, width - padding)
      const scale = Math.min(1, available / 794)
      setPreviewScale(scale)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [showPreview])

  const currentStep = STEPS[stepIndex]
  const progress = Math.round(((stepIndex + 1) / STEPS.length) * 100)
  const TemplateComponent = getTemplateById(cv.templateId).Component

  const setPersonal = (field, value) => {
    setCv((prev) => ({ ...prev, personal: { ...prev.personal, [field]: value } }))
  }

  const setField = (field, value) => {
    setCv((prev) => ({ ...prev, [field]: value }))
  }

  const goNext = () => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))
  const goBack = () => setStepIndex((i) => Math.max(0, i - 1))

  const handlePhotoFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setCropSrc(String(reader.result || ''))
    }
    reader.readAsDataURL(file)
    // reset so selecting the same file again works
    e.target.value = ''
  }

  const handleCropSave = (dataUrl) => {
    setPersonal('photo', dataUrl)
    setCropSrc(null)
  }

  const handleFinish = () => {
    saveDraft(cv)
    navigate('/download')
  }

  // ----- list helpers -----
  const updateEducation = (index, field, value) => {
    setCv((prev) => {
      const next = [...prev.education]
      next[index] = { ...next[index], [field]: value }
      return { ...prev, education: next }
    })
  }
  const addEducation = () => setCv((prev) => ({ ...prev, education: [...prev.education, makeEmptyEducation()] }))
  const removeEducation = (index) =>
    setCv((prev) => ({ ...prev, education: prev.education.filter((_, i) => i !== index) }))

  const updateExperience = (index, field, value) => {
    setCv((prev) => {
      const next = [...prev.experience]
      next[index] = { ...next[index], [field]: value }
      return { ...prev, experience: next }
    })
  }
  const addExperience = () => setCv((prev) => ({ ...prev, experience: [...prev.experience, makeEmptyExperience()] }))
  const removeExperience = (index) =>
    setCv((prev) => ({ ...prev, experience: prev.experience.filter((_, i) => i !== index) }))

  const updateBullet = (expIndex, bulletIndex, value) => {
    setCv((prev) => {
      const next = [...prev.experience]
      const bullets = [...(next[expIndex].bullets || [])]
      bullets[bulletIndex] = value
      next[expIndex] = { ...next[expIndex], bullets }
      return { ...prev, experience: next }
    })
  }
  const addBullet = (expIndex) => {
    setCv((prev) => {
      const next = [...prev.experience]
      const bullets = [...(next[expIndex].bullets || []), '']
      next[expIndex] = { ...next[expIndex], bullets }
      return { ...prev, experience: next }
    })
  }
  const removeBullet = (expIndex, bulletIndex) => {
    setCv((prev) => {
      const next = [...prev.experience]
      let bullets = (next[expIndex].bullets || []).filter((_, i) => i !== bulletIndex)
      if (bullets.length === 0) bullets = ['']
      next[expIndex] = { ...next[expIndex], bullets }
      return { ...prev, experience: next }
    })
  }

  const updateCertification = (index, field, value) => {
    setCv((prev) => {
      const next = [...prev.certifications]
      next[index] = { ...next[index], [field]: value }
      return { ...prev, certifications: next }
    })
  }
  const addCertification = () =>
    setCv((prev) => ({ ...prev, certifications: [...prev.certifications, makeEmptyCertification()] }))
  const removeCertification = (index) =>
    setCv((prev) => ({ ...prev, certifications: prev.certifications.filter((_, i) => i !== index) }))

  const updateReference = (index, field, value) => {
    setCv((prev) => {
      const next = [...prev.references]
      next[index] = { ...next[index], [field]: value }
      return { ...prev, references: next }
    })
  }
  const addReference = () => setCv((prev) => ({ ...prev, references: [...prev.references, makeEmptyReference()] }))
  const removeReference = (index) =>
    setCv((prev) => ({ ...prev, references: prev.references.filter((_, i) => i !== index) }))

  const completionHints = useMemo(() => {
    const p = cv.personal || {}
    let score = 0
    let total = 6
    if (p.fullName) score++
    if (p.phone || p.email) score++
    if (cv.summary) score++
    if (cv.education?.length) score++
    if (cv.experience?.length) score++
    if (cv.skills?.length || cv.languages?.length) score++
    return { score, total }
  }, [cv])

  return (
    <div className="min-h-screen bg-surface">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-gray-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link to="/" className="flex items-center gap-2 shrink-0">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-700 text-white font-extrabold text-sm">
                  CV
                </span>
                <span className="font-bold text-ink text-lg tracking-tight hidden sm:inline">CVNepal</span>
              </Link>
              <span className="hidden sm:inline text-gray-300">/</span>
              <span className="text-sm text-muted truncate">Build your CV</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden sm:inline text-xs text-muted">
                {saveState === 'saving' ? 'Saving...' : 'Saved on this device'}
              </span>
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="lg:hidden inline-flex items-center rounded-xl border border-primary-200 bg-primary-50 px-4 py-2.5 text-sm font-semibold text-primary-700"
              >
                Preview
              </button>
              <PrimaryButton onClick={handleFinish} className="px-4 sm:px-5">
                Finish
              </PrimaryButton>
            </div>
          </div>

          {/* Progress */}
          <div className="pb-3">
            <div className="flex items-center justify-between gap-3 mb-2">
              <p className="text-xs font-medium text-muted">
                Step {stepIndex + 1} of {STEPS.length}: <span className="text-ink">{currentStep.label}</span>
              </p>
              <p className="text-xs text-muted">{progress}% complete</p>
            </div>
            <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-primary-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {STEPS.map((s, i) => {
                const active = i === stepIndex
                const done = i < stepIndex
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStepIndex(i)}
                    className={
                      'shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition border ' +
                      (active
                        ? 'bg-primary-700 text-white border-primary-700'
                        : done
                          ? 'bg-primary-50 text-primary-700 border-primary-200'
                          : 'bg-white text-muted border-gray-200 hover:border-gray-300')
                    }
                  >
                    {i + 1}. {s.short}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left: Form */}
          <div className="min-w-0">
            {currentStep.id === 'personal' && (
              <SectionCard
                title="Personal details"
                description="Tell employers how to contact you. Use the same name you use on official documents."
              >
                <div className="space-y-5">
                  {/* Photo */}
                  <div>
                    <MiniLabel>Photo (optional)</MiniLabel>
                    <div className="flex items-center gap-4">
                      <div className="h-24 w-24 rounded-2xl bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                        {cv.personal.photo ? (
                          <img src={cv.personal.photo} alt="Profile" className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-3xl text-gray-300 font-bold">
                            {(cv.personal.fullName || 'Y')
                              .trim()
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((x) => x[0])
                              .join('')
                              .toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap gap-2">
                          <GhostButton onClick={() => fileInputRef.current?.click()}>
                            {cv.personal.photo ? 'Change photo' : 'Upload photo'}
                          </GhostButton>
                          {cv.personal.photo && (
                            <button
                              type="button"
                              onClick={() => setPersonal('photo', '')}
                              className="px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <Hint>Good for abroad and service jobs. Use a clear face photo with a plain background.</Hint>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handlePhotoFile}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor="fullName" required>Full name</FieldLabel>
                    <TextInput
                      id="fullName"
                      placeholder="e.g. Suman Adhikari"
                      value={cv.personal.fullName}
                      onChange={(e) => setPersonal('fullName', e.target.value)}
                      autoComplete="name"
                    />
                    <Hint>Write your full name as it appears on your citizenship or passport.</Hint>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel htmlFor="phone" required>Phone number</FieldLabel>
                      <TextInput
                        id="phone"
                        placeholder="+977 98XXXXXXXX"
                        value={cv.personal.phone}
                        onChange={(e) => setPersonal('phone', e.target.value)}
                        autoComplete="tel"
                        inputMode="tel"
                      />
                      <Hint>Include country code for abroad jobs.</Hint>
                    </div>
                    <div>
                      <FieldLabel htmlFor="email">Email address</FieldLabel>
                      <TextInput
                        id="email"
                        type="email"
                        placeholder="name@example.com"
                        value={cv.personal.email}
                        onChange={(e) => setPersonal('email', e.target.value)}
                        autoComplete="email"
                        inputMode="email"
                      />
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor="address">Address</FieldLabel>
                    <TextInput
                      id="address"
                      placeholder="e.g. Pokhara, Nepal"
                      value={cv.personal.address}
                      onChange={(e) => setPersonal('address', e.target.value)}
                      autoComplete="street-address"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel htmlFor="dob">Date of birth</FieldLabel>
                      <TextInput
                        id="dob"
                        type="date"
                        value={cv.personal.dob}
                        onChange={(e) => setPersonal('dob', e.target.value)}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="nationality">Nationality</FieldLabel>
                      <TextInput
                        id="nationality"
                        placeholder="Nepali"
                        value={cv.personal.nationality}
                        onChange={(e) => setPersonal('nationality', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel htmlFor="maritalStatus">Marital status (optional)</FieldLabel>
                      <Select
                        id="maritalStatus"
                        value={cv.personal.maritalStatus}
                        onChange={(e) => setPersonal('maritalStatus', e.target.value)}
                      >
                        <option value="">Select...</option>
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                        <option value="Other">Other</option>
                      </Select>
                    </div>
                    <div>
                      <FieldLabel htmlFor="passportNo">Passport number (optional)</FieldLabel>
                      <TextInput
                        id="passportNo"
                        placeholder="e.g. PA1234567"
                        value={cv.personal.passportNo}
                        onChange={(e) => setPersonal('passportNo', e.target.value)}
                      />
                      <Hint>Useful for Gulf and abroad applications.</Hint>
                    </div>
                  </div>
                </div>
              </SectionCard>
            )}

            {currentStep.id === 'summary' && (
              <SectionCard
                title="Professional summary"
                description="A short intro at the top of your CV. Keep it honest and easy to read."
              >
                <div className="space-y-5">
                  <div>
                    <MiniLabel>Pick a starting point (you can edit it)</MiniLabel>
                    <div className="flex flex-wrap gap-2">
                      {SUMMARY_TEMPLATES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setField('summary', t.text)}
                          className={
                            'rounded-full px-3.5 py-2 text-xs font-semibold border transition ' +
                            (cv.summary === t.text
                              ? 'bg-primary-700 text-white border-primary-700'
                              : 'bg-white text-ink border-gray-200 hover:border-primary-300 hover:bg-primary-50')
                          }
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor="summary">Your summary</FieldLabel>
                    <TextArea
                      id="summary"
                      rows={6}
                      placeholder="Write 2-4 lines about your experience, strengths, and the kind of job you want."
                      value={cv.summary}
                      onChange={(e) => setField('summary', e.target.value)}
                    />
                    <div className="mt-1.5 flex items-start justify-between gap-4">
                      <Hint>Tip: Keep your summary to 2-3 lines. Mention your experience, your strongest skill, and the job you want.</Hint>
                      <span className="text-xs text-muted shrink-0 mt-1.5">{cv.summary.trim().length} chars</span>
                    </div>
                  </div>
                </div>
              </SectionCard>
            )}

            {currentStep.id === 'education' && (
              <SectionCard
                title="Education"
                description="Add your school, college, or training. Put the most recent one first."
              >
                <div className="space-y-4">
                  {cv.education.length === 0 && (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 text-sm text-muted">
                      No education added yet. Add your highest or most recent education.
                    </div>
                  )}

                  {cv.education.map((edu, index) => (
                    <div key={index} className="rounded-xl border border-gray-200 p-4 sm:p-5 bg-surface/50">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <p className="font-semibold text-ink">Education {index + 1}</p>
                        <button
                          type="button"
                          onClick={() => removeEducation(index)}
                          className="text-sm font-medium text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor={`edu-degree-${index}`}>Degree / qualification</FieldLabel>
                          <TextInput
                            id={`edu-degree-${index}`}
                            placeholder="e.g. +2 Management, SEE, Diploma"
                            value={edu.degree}
                            onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor={`edu-school-${index}`}>School / college</FieldLabel>
                          <TextInput
                            id={`edu-school-${index}`}
                            placeholder="e.g. Tribhuvan University"
                            value={edu.school}
                            onChange={(e) => updateEducation(index, 'school', e.target.value)}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor={`edu-year-${index}`}>Year</FieldLabel>
                          <TextInput
                            id={`edu-year-${index}`}
                            placeholder="e.g. 2018 - 2022"
                            value={edu.year}
                            onChange={(e) => updateEducation(index, 'year', e.target.value)}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor={`edu-grade-${index}`}>Grade / GPA (optional)</FieldLabel>
                          <TextInput
                            id={`edu-grade-${index}`}
                            placeholder="e.g. 3.25 GPA, First Division"
                            value={edu.grade}
                            onChange={(e) => updateEducation(index, 'grade', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <GhostButton onClick={addEducation} className="w-full sm:w-auto">
                    + Add education
                  </GhostButton>
                  <Hint>Tip: If you are a fresher, add your SEE/+2/bachelor details clearly. This is often the first thing employers look at.</Hint>
                </div>
              </SectionCard>
            )}

            {currentStep.id === 'experience' && (
              <SectionCard
                title="Work experience"
                description="Add your jobs, internships, or training. Use short bullet points to show what you did."
              >
                <div className="space-y-4">
                  {cv.experience.length === 0 && (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 text-sm text-muted">
                      No experience added yet. If you are a fresher, you can add training, volunteer work, or skip this section.
                    </div>
                  )}

                  {cv.experience.map((exp, index) => (
                    <div key={index} className="rounded-xl border border-gray-200 p-4 sm:p-5 bg-surface/50">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <p className="font-semibold text-ink">Experience {index + 1}</p>
                        <button
                          type="button"
                          onClick={() => removeExperience(index)}
                          className="text-sm font-medium text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor={`exp-role-${index}`}>Job title / role</FieldLabel>
                          <TextInput
                            id={`exp-role-${index}`}
                            placeholder="e.g. Cook, Sales Assistant, Driver"
                            value={exp.role}
                            onChange={(e) => updateExperience(index, 'role', e.target.value)}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor={`exp-company-${index}`}>Company / employer</FieldLabel>
                          <TextInput
                            id={`exp-company-${index}`}
                            placeholder="e.g. Hotel Lakeside Retreat"
                            value={exp.company}
                            onChange={(e) => updateExperience(index, 'company', e.target.value)}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor={`exp-from-${index}`}>From</FieldLabel>
                          <TextInput
                            id={`exp-from-${index}`}
                            placeholder="e.g. Jan 2021"
                            value={exp.from}
                            onChange={(e) => updateExperience(index, 'from', e.target.value)}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor={`exp-to-${index}`}>To</FieldLabel>
                          <TextInput
                            id={`exp-to-${index}`}
                            placeholder="e.g. Present"
                            value={exp.to}
                            onChange={(e) => updateExperience(index, 'to', e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <FieldLabel>What did you do? (bullet points)</FieldLabel>
                        <div className="space-y-2">
                          {(exp.bullets || ['']).map((bullet, bIndex) => (
                            <div key={bIndex} className="flex items-center gap-2">
                              <span className="text-muted text-sm w-4 shrink-0">•</span>
                              <TextInput
                                placeholder="e.g. Served 30+ customers daily with good feedback"
                                value={bullet}
                                onChange={(e) => updateBullet(index, bIndex, e.target.value)}
                              />
                              <button
                                type="button"
                                onClick={() => removeBullet(index, bIndex)}
                                className="shrink-0 rounded-lg px-2 py-2 text-muted hover:bg-gray-100 hover:text-red-600"
                                aria-label="Remove bullet"
                                title="Remove"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => addBullet(index)}
                          className="mt-2 text-sm font-semibold text-primary-700 hover:text-primary-800"
                        >
                          + Add bullet point
                        </button>
                        <Hint>Tip: Use action words like "Handled", "Managed", "Prepared", "Assisted". Keep each point short.</Hint>
                      </div>
                    </div>
                  ))}

                  <GhostButton onClick={addExperience} className="w-full sm:w-auto">
                    + Add experience
                  </GhostButton>
                </div>
              </SectionCard>
            )}

            {currentStep.id === 'skills' && (
              <SectionCard
                title="Skills & languages"
                description="Add skills that match the job you want. Keep them real and specific."
              >
                <div className="space-y-6">
                  <div>
                    <FieldLabel htmlFor="skills">Skills</FieldLabel>
                    <TextArea
                      id="skills"
                      rows={4}
                      placeholder="e.g. Customer service, MS Word, Driving (License B), Cooking, Cash handling"
                      value={listToInput(cv.skills)}
                      onChange={(e) => setField('skills', parseListInput(e.target.value))}
                    />
                    <Hint>Tip: Separate skills with commas or new lines. Add 5-8 skills that are useful for the job.</Hint>
                    {cv.skills?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {cv.skills.map((s, i) => (
                          <span key={`${s}-${i}`} className="inline-flex items-center rounded-full bg-primary-50 text-primary-800 border border-primary-100 px-3 py-1 text-xs font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <FieldLabel htmlFor="languages">Languages</FieldLabel>
                    <TextArea
                      id="languages"
                      rows={3}
                      placeholder="e.g. Nepali (Native), English (Basic), Hindi (Conversational), Arabic (Basic)"
                      value={listToInput(cv.languages)}
                      onChange={(e) => setField('languages', parseListInput(e.target.value))}
                    />
                    <Hint>Tip: Include level if you can (Native, Fluent, Conversational, Basic). This matters a lot for abroad jobs.</Hint>
                    {cv.languages?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {cv.languages.map((s, i) => (
                          <span key={`${s}-${i}`} className="inline-flex items-center rounded-full bg-amber-50 text-amber-900 border border-amber-100 px-3 py-1 text-xs font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>
            )}

            {currentStep.id === 'certifications' && (
              <SectionCard
                title="Certifications (optional)"
                description="Add training, licenses, or certificates. This can help you stand out."
              >
                <div className="space-y-4">
                  {cv.certifications.length === 0 && (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 text-sm text-muted">
                      No certifications added. You can skip this if you don&apos;t have any.
                    </div>
                  )}

                  {cv.certifications.map((cert, index) => (
                    <div key={index} className="rounded-xl border border-gray-200 p-4 sm:p-5 bg-surface/50">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <p className="font-semibold text-ink">Certification {index + 1}</p>
                        <button
                          type="button"
                          onClick={() => removeCertification(index)}
                          className="text-sm font-medium text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <FieldLabel htmlFor={`cert-name-${index}`}>Certificate name</FieldLabel>
                          <TextInput
                            id={`cert-name-${index}`}
                            placeholder="e.g. Barista Training, Driving License, Security Guard Training"
                            value={cert.name}
                            onChange={(e) => updateCertification(index, 'name', e.target.value)}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor={`cert-issuer-${index}`}>Issued by</FieldLabel>
                          <TextInput
                            id={`cert-issuer-${index}`}
                            placeholder="e.g. CTEVT, Training Center"
                            value={cert.issuer}
                            onChange={(e) => updateCertification(index, 'issuer', e.target.value)}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor={`cert-year-${index}`}>Year</FieldLabel>
                          <TextInput
                            id={`cert-year-${index}`}
                            placeholder="e.g. 2023"
                            value={cert.year}
                            onChange={(e) => updateCertification(index, 'year', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <GhostButton onClick={addCertification} className="w-full sm:w-auto">
                    + Add certification
                  </GhostButton>
                  <Hint>Tip: Include driving license, safety training, language certificates, or trade licenses if you have them.</Hint>
                </div>
              </SectionCard>
            )}

            {currentStep.id === 'references' && (
              <SectionCard
                title="References (optional)"
                description="Someone an employer can contact. Ask their permission first."
              >
                <div className="space-y-4">
                  {cv.references.length === 0 && (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 text-sm text-muted">
                      No references added. This is optional — you can also write &quot;Available on request&quot; on your CV later.
                    </div>
                  )}

                  {cv.references.map((ref, index) => (
                    <div key={index} className="rounded-xl border border-gray-200 p-4 sm:p-5 bg-surface/50">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <p className="font-semibold text-ink">Reference {index + 1}</p>
                        <button
                          type="button"
                          onClick={() => removeReference(index)}
                          className="text-sm font-medium text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor={`ref-name-${index}`}>Name & title</FieldLabel>
                          <TextInput
                            id={`ref-name-${index}`}
                            placeholder="e.g. Ramesh Sharma - Manager, ABC Hotel"
                            value={ref.name}
                            onChange={(e) => updateReference(index, 'name', e.target.value)}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor={`ref-contact-${index}`}>Contact</FieldLabel>
                          <TextInput
                            id={`ref-contact-${index}`}
                            placeholder="e.g. +977 98XXXXXXXX"
                            value={ref.contact}
                            onChange={(e) => updateReference(index, 'contact', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <GhostButton onClick={addReference} className="w-full sm:w-auto">
                    + Add reference
                  </GhostButton>
                  <Hint>Tip: A good reference is a former manager, teacher, or supervisor who knows your work.</Hint>
                </div>
              </SectionCard>
            )}

            {/* Step navigation */}
            <div className="mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <GhostButton onClick={goBack} disabled={stepIndex === 0} className={stepIndex === 0 ? 'opacity-50' : ''}>
                ← Back
              </GhostButton>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs text-muted">
                  {completionHints.score}/{completionHints.total} key sections filled
                </span>
                {stepIndex < STEPS.length - 1 ? (
                  <PrimaryButton onClick={goNext} className="w-full sm:w-auto">
                    Next: {STEPS[stepIndex + 1].label} →
                  </PrimaryButton>
                ) : (
                  <PrimaryButton onClick={handleFinish} className="w-full sm:w-auto">
                    Finish &amp; go to download →
                  </PrimaryButton>
                )}
              </div>
            </div>

            <p className="mt-4 text-xs text-muted text-center sm:text-left">
              Your draft is saved automatically on this device.
            </p>
          </div>

          {/* Right: Preview & style (desktop) */}
          <div className="hidden lg:block min-w-0">
            <div className="sticky top-[136px] space-y-4">
              <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-4">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-ink">Live preview</h3>
                    <p className="text-xs text-muted mt-0.5">Updates as you type</p>
                  </div>
                  <span className="text-[11px] font-medium text-muted bg-gray-100 px-2.5 py-1 rounded-full">A4</span>
                </div>

                {/* Style controls */}
                <div className="space-y-4 mb-4">
                  <div>
                    <MiniLabel>Template</MiniLabel>
                    <div className="grid grid-cols-2 gap-2">
                      {TEMPLATES.map((t) => {
                        const active = cv.templateId === t.id
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setField('templateId', t.id)}
                            className={
                              'text-left rounded-xl border px-3 py-2.5 transition ' +
                              (active
                                ? 'border-primary-600 bg-primary-50 ring-1 ring-primary-600'
                                : 'border-gray-200 bg-white hover:border-gray-300')
                            }
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={'text-sm font-semibold ' + (active ? 'text-primary-800' : 'text-ink')}>
                                {t.name}
                              </span>
                              {active && <span className="h-2 w-2 rounded-full bg-primary-600" />}
                            </div>
                            <p className="text-[11px] text-muted mt-1 leading-snug">{t.description}</p>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end gap-4">
                    <div>
                      <MiniLabel>Accent color</MiniLabel>
                      <div className="flex items-center gap-2">
                        {ACCENT_COLORS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setField('accentColor', c.value)}
                            className={
                              'h-8 w-8 rounded-full border-2 transition ' +
                              (cv.accentColor === c.value ? 'border-ink scale-110' : 'border-white ring-1 ring-gray-200 hover:scale-105')
                            }
                            style={{ backgroundColor: c.value }}
                            aria-label={c.label}
                            title={c.label}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <MiniLabel>Font size</MiniLabel>
                      <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1">
                        {FONT_SIZES.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setField('fontSize', f.id)}
                            className={
                              'px-3 py-1.5 text-xs font-semibold rounded-lg transition ' +
                              ((cv.fontSize || 'md') === f.id
                                ? 'bg-white text-ink shadow-sm'
                                : 'text-muted hover:text-ink')
                            }
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scaled preview */}
                <div
                  ref={previewViewportRef}
                  className="rounded-xl bg-gray-100 border border-gray-200 overflow-auto p-3"
                  style={{ maxHeight: 'calc(100vh - 360px)' }}
                >
                  <div
                    style={{
                      width: 794 * previewScale,
                      height: 1123 * previewScale,
                      margin: '0 auto',
                    }}
                  >
                    <div
                      style={{
                        width: 794,
                        minHeight: 1123,
                        transform: `scale(${previewScale})`,
                        transformOrigin: 'top left',
                        boxShadow: '0 2px 8px rgba(16,26,77,0.10), 0 12px 28px rgba(16,26,77,0.10)',
                        backgroundColor: '#fff',
                      }}
                    >
                      <TemplateComponent cv={cv} accentColor={cv.accentColor} showWatermark={false} />
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-[11px] text-muted text-center">
                  This is a live preview. The downloaded PDF will be clean and A4-sized.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile full-screen preview */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-surface lg:hidden">
          <div className="h-full flex flex-col">
            <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">Preview</p>
                <p className="text-xs text-muted">How your CV looks</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="rounded-xl bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Back to editing
              </button>
            </div>

            <div className="px-4 py-3 bg-white border-b border-gray-100 space-y-3">
              <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setField('templateId', t.id)}
                    className={
                      'shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold border ' +
                      (cv.templateId === t.id
                        ? 'bg-primary-700 text-white border-primary-700'
                        : 'bg-white text-ink border-gray-200')
                    }
                  >
                    {t.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {ACCENT_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setField('accentColor', c.value)}
                      className={
                        'h-7 w-7 rounded-full border-2 ' +
                        (cv.accentColor === c.value ? 'border-ink' : 'border-white ring-1 ring-gray-200')
                      }
                      style={{ backgroundColor: c.value }}
                      aria-label={c.label}
                    />
                  ))}
                </div>
                <div className="ml-auto inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
                  {FONT_SIZES.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setField('fontSize', f.id)}
                      className={
                        'px-2.5 py-1.5 text-[11px] font-semibold rounded-md ' +
                        ((cv.fontSize || 'md') === f.id ? 'bg-white text-ink shadow-sm' : 'text-muted')
                      }
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <MobilePreview cv={cv} TemplateComponent={TemplateComponent} />
            </div>
          </div>
        </div>
      )}

      {/* Photo cropper */}
      {cropSrc && (
        <PhotoCropper
          src={cropSrc}
          onCancel={() => setCropSrc(null)}
          onSave={handleCropSave}
        />
      )}
    </div>
  )
}

function MobilePreview({ cv, TemplateComponent }) {
  const containerRef = useRef(null)
  const [scale, setScale] = useState(0.45)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => {
      const w = el.clientWidth
      setScale(Math.min(1, (w - 8) / 794))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div ref={containerRef} className="w-full overflow-auto">
      <div style={{ width: 794 * scale, height: 1123 * scale, margin: '0 auto' }}>
        <div
          style={{
            width: 794,
            minHeight: 1123,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            boxShadow: '0 2px 8px rgba(16,26,77,0.10), 0 12px 28px rgba(16,26,77,0.10)',
            backgroundColor: '#fff',
          }}
        >
          <TemplateComponent cv={cv} accentColor={cv.accentColor} showWatermark={false} />
        </div>
      </div>
    </div>
  )
}