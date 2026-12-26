/**
 * Local draft persistence.
 * Wrapped in try/catch so the app still works in private mode / restricted storage.
 */

const DRAFT_KEY = 'cvnepal_draft_v1'

/**
 * Save a CV draft to localStorage.
 * @param {import('./types').CVData} cv
 * @returns {boolean} true if saved
 */
export function saveDraft(cv) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(cv))
    return true
  } catch (err) {
    console.warn('CVNepal: could not save draft', err)
    return false
  }
}

/**
 * Load the saved CV draft from localStorage.
 * @returns {import('./types').CVData | null}
 */
export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch (err) {
    console.warn('CVNepal: could not load draft', err)
    return null
  }
}

/**
 * Clear the saved draft.
 * @returns {boolean} true if cleared
 */
export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY)
    return true
  } catch (err) {
    console.warn('CVNepal: could not clear draft', err)
    return false
  }
}
