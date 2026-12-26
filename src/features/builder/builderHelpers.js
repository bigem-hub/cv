export const STEPS = [
  { id: 'personal', label: 'Personal', short: 'Personal' },
  { id: 'summary', label: 'Summary', short: 'Summary' },
  { id: 'education', label: 'Education', short: 'Education' },
  { id: 'experience', label: 'Experience', short: 'Experience' },
  { id: 'skills', label: 'Skills & Languages', short: 'Skills' },
  { id: 'certifications', label: 'Certifications', short: 'Certs' },
  { id: 'references', label: 'References', short: 'Refs' },
]

export const SUMMARY_TEMPLATES = [
  {
    id: 'hardworking',
    label: 'Hardworking & reliable',
    text: 'Hardworking and reliable worker with hands-on experience in my field. Known for punctuality, teamwork, and a positive attitude. Seeking an opportunity to contribute my skills and support my family while growing professionally.',
  },
  {
    id: 'customer',
    label: 'Customer service',
    text: 'Friendly and customer-focused professional with experience serving people in busy environments. I communicate clearly, handle pressure calmly, and always aim to give customers a good experience.',
  },
  {
    id: 'fresher',
    label: 'Fresher / student',
    text: 'Motivated and quick-learning fresher with a strong willingness to take on new challenges. I am disciplined, eager to learn from experienced teammates, and ready to give my best in an entry-level role.',
  },
  {
    id: 'skilled',
    label: 'Skilled trade / technical',
    text: 'Skilled and safety-conscious worker with practical experience in technical work. I follow instructions carefully, maintain tools and equipment properly, and complete tasks on time with good quality.',
  },
  {
    id: 'abroad',
    label: 'Abroad job',
    text: 'Dedicated and physically fit worker seeking an overseas opportunity. I adapt quickly to new environments, respect workplace rules, and am committed to honest, long-term work that benefits both the employer and my family.',
  },
]

export const ACCENT_COLORS = [
  { id: 'blue', value: '#1a47ea', label: 'Blue' },
  { id: 'green', value: '#0f766e', label: 'Teal' },
  { id: 'maroon', value: '#9f1239', label: 'Maroon' },
  { id: 'slate', value: '#334155', label: 'Slate' },
  { id: 'orange', value: '#c2410c', label: 'Orange' },
  { id: 'purple', value: '#6d28d9', label: 'Purple' },
]

export const FONT_SIZES = [
  { id: 'sm', label: 'Small' },
  { id: 'md', label: 'Medium' },
  { id: 'lg', label: 'Large' },
]

export function makeEmptyEducation() {
  return { school: '', degree: '', year: '', grade: '' }
}

export function makeEmptyExperience() {
  return { company: '', role: '', from: '', to: '', bullets: [''] }
}

export function makeEmptyCertification() {
  return { name: '', issuer: '', year: '' }
}

export function makeEmptyReference() {
  return { name: '', contact: '' }
}

export function normalizeCv(cv) {
  const base = {
    personal: {
      fullName: '',
      phone: '',
      email: '',
      address: '',
      photo: '',
      dob: '',
      nationality: 'Nepali',
      maritalStatus: '',
      passportNo: '',
    },
    summary: '',
    education: [],
    experience: [],
    skills: [],
    languages: [],
    certifications: [],
    references: [],
    templateId: 'classic',
    accentColor: '#1a47ea',
    fontSize: 'md',
  }
  if (!cv || typeof cv !== 'object') return base
  return {
    ...base,
    ...cv,
    personal: { ...base.personal, ...(cv.personal || {}) },
    education: Array.isArray(cv.education) ? cv.education : [],
    experience: Array.isArray(cv.experience)
      ? cv.experience.map((e) => ({
          company: e?.company || '',
          role: e?.role || '',
          from: e?.from || '',
          to: e?.to || '',
          bullets: Array.isArray(e?.bullets) && e.bullets.length > 0 ? e.bullets : [''],
        }))
      : [],
    skills: Array.isArray(cv.skills) ? cv.skills : [],
    languages: Array.isArray(cv.languages) ? cv.languages : [],
    certifications: Array.isArray(cv.certifications) ? cv.certifications : [],
    references: Array.isArray(cv.references) ? cv.references : [],
    fontSize: cv.fontSize || 'md',
  }
}

export function parseListInput(value) {
  return value
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function listToInput(list) {
  return Array.isArray(list) ? list.join(', ') : ''
}
