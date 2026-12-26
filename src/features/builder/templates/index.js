import ClassicTemplate from './ClassicTemplate'
import ModernTemplate from './ModernTemplate'
import GulfTemplate from './GulfTemplate'
import FresherTemplate from './FresherTemplate'

export const TEMPLATES = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'ATS-friendly single column. Trusted and clear.',
    Component: ClassicTemplate,
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Accent sidebar with a fresh, professional look.',
    Component: ModernTemplate,
  },
  {
    id: 'gulf',
    name: 'Gulf / Overseas',
    description: 'Photo, passport and personal details for abroad jobs.',
    Component: GulfTemplate,
  },
  {
    id: 'fresher',
    name: 'Fresher',
    description: 'Education-first layout for students and new grads.',
    Component: FresherTemplate,
  },
]

export function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0]
}

export { ClassicTemplate, ModernTemplate, GulfTemplate, FresherTemplate }
