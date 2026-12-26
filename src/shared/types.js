/**
 * CVNepal shared data contract.
 *
 * This file documents the canonical CV shape used across the app.
 * Other phases (builder, payment, admin) should import and follow this shape.
 * Keep it plain-JS friendly (no runtime dependency) so the bundle stays light.
 */

/**
 * @typedef {Object} PersonalInfo
 * @property {string} fullName        - Full name as it should appear on the CV
 * @property {string} phone           - Phone number (include country code for abroad applications)
 * @property {string} email           - Email address
 * @property {string} address         - Current address (city, country)
 * @property {string} photo           - Photo as a data URL (base64) or empty string
 * @property {string} dob             - Date of birth (ISO date string YYYY-MM-DD or empty)
 * @property {string} nationality     - Nationality, e.g. "Nepali"
 * @property {string} maritalStatus   - "Single" | "Married" | "" (optional)
 * @property {string} passportNo      - Passport number (optional, useful for abroad applications)
 */

/**
 * @typedef {Object} EducationEntry
 * @property {string} school   - School / college / university name
 * @property {string} degree   - Degree or qualification
 * @property {string} year     - Completion year or range, e.g. "2018 - 2022"
 * @property {string} grade    - Grade/GPA/percentage (optional)
 */

/**
 * @typedef {Object} ExperienceEntry
 * @property {string}   company  - Company or employer name
 * @property {string}   role     - Job title / role
 * @property {string}   from     - Start date (e.g. "Jan 2021" or "2021")
 * @property {string}   to       - End date or "Present"
 * @property {string[]} bullets  - Responsibility/achievement bullets (plain strings, no leading dash)
 */

/**
 * @typedef {Object} CertificationEntry
 * @property {string} name   - Certification name
 * @property {string} issuer - Issuing organization
 * @property {string} year   - Year obtained
 */

/**
 * @typedef {Object} ReferenceEntry
 * @property {string} name    - Reference person name
 * @property {string} contact - Phone/email/role line
 */

/**
 * @typedef {Object} CVData
 * @property {PersonalInfo}         personal
 * @property {string}               summary        - Short professional summary
 * @property {EducationEntry[]}     education
 * @property {ExperienceEntry[]}    experience
 * @property {string[]}             skills
 * @property {string[]}             languages
 * @property {CertificationEntry[]} certifications
 * @property {ReferenceEntry[]}     references
 * @property {string}               templateId     - Selected template id, e.g. "classic" | "modern" | "minimal"
 * @property {string}               accentColor    - Accent color hex, e.g. "#1a47ea"
 */

/** @type {CVData} */
export const emptyCv = {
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
}

/**
 * Create a fresh CV object (deep-cloned from emptyCv) so callers can mutate safely.
 * @returns {CVData}
 */
export function createEmptyCv() {
  return JSON.parse(JSON.stringify(emptyCv))
}
