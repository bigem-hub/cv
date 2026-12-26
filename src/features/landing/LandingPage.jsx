import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { useI18n } from '../../shared/i18n'
import { PRICE_NPR } from '../../shared/config'
import TemplatePreview from './TemplatePreview'

function LanguageToggle() {
  const { lang, setLang } = useI18n()
  return (
    <div
      className="inline-flex items-center rounded-lg border border-gray-200 bg-white p-0.5 text-sm"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={[
          'px-2.5 py-1.5 rounded-md font-medium transition-colors min-w-[40px]',
          lang === 'en' ? 'bg-primary-700 text-white' : 'text-muted hover:text-ink',
        ].join(' ')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('ne')}
        className={[
          'px-2.5 py-1.5 rounded-md font-medium transition-colors min-w-[40px]',
          lang === 'ne' ? 'bg-primary-700 text-white' : 'text-muted hover:text-ink',
        ].join(' ')}
        aria-pressed={lang === 'ne'}
      >
        ने
      </button>
    </div>
  )
}

function BrandMark({ className = '' }) {
  return (
    <div className={['flex items-center gap-2', className].join(' ')}>
      <div className="w-9 h-9 rounded-xl bg-primary-700 flex items-center justify-center shadow-sm">
        <span className="text-white font-extrabold text-sm tracking-tight">CV</span>
      </div>
      <span className="text-xl font-extrabold tracking-tight text-ink">
        CV<span className="text-primary-700">Nepal</span>
      </span>
    </div>
  )
}

function CheckIcon({ className = 'w-5 h-5 text-primary-700' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M16.704 5.29a1 1 0 010 1.415l-7.2 7.2a1 1 0 01-1.415 0l-3.2-3.2a1 1 0 111.414-1.414l2.493 2.492 6.493-6.492a1 1 0 011.415 0z"
        clipRule="evenodd"
      />
    </svg>
  )
}

function Header() {
  const { t } = useI18n()
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
      <div className="container-page">
        <div className="flex items-center justify-between gap-3 min-h-[64px] py-2">
          <Link to="/" className="shrink-0" aria-label="CVNepal home">
            <BrandMark />
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted">
            <a href="#templates" className="hover:text-ink transition-colors">
              {t('templates.eyebrow')}
            </a>
            <a href="#pricing" className="hover:text-ink transition-colors">
              {t('nav.pricing')}
            </a>
            <a href="#faq" className="hover:text-ink transition-colors">
              {t('nav.faq')}
            </a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <Button to="/create" size="md" className="hidden sm:inline-flex">
              {t('nav.create')}
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  const { t } = useI18n()
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary-50/70 via-white to-white">
      <div className="container-page pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 mb-4">
              <span className="w-2 h-2 rounded-full bg-accent-500" aria-hidden="true" />
              {t('hero.eyebrow')}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-ink leading-[1.15]">
              {t('hero.title')}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed max-w-lg">
              {t('hero.subtitle')}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Button to="/create" size="lg" className="w-full sm:w-auto">
                {t('hero.cta')}
                <svg
                  className="w-5 h-5 ml-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10.293 3.293a1 1 0 011.414 0l5 5a1 1 0 010 1.414l-5 5a1 1 0 01-1.414-1.414L13.586 10H4a1 1 0 110-2h9.586l-3.293-3.293a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </Button>
              <Button href="#templates" variant="outline" size="lg" className="w-full sm:w-auto">
                {t('hero.secondary')}
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted">{t('hero.note')}</p>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted">
              {['hero.trust1', 'hero.trust2', 'hero.trust3'].map((key) => (
                <span key={key} className="inline-flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-green-100 text-green-700">
                    <CheckIcon className="w-3.5 h-3.5 text-green-700" />
                  </span>
                  {t(key)}
                </span>
              ))}
            </div>
          </div>

          <div className="relative max-w-md mx-auto lg:max-w-none w-full">
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-accent-100 rounded-full blur-2xl opacity-70 pointer-events-none" />
            <div className="absolute -bottom-4 -left-4 w-28 h-28 bg-primary-100 rounded-full blur-2xl opacity-70 pointer-events-none" />
            <div className="relative bg-white rounded-2xl border border-gray-200 shadow-card p-3 sm:p-4">
              <div className="flex items-center justify-between gap-2 mb-3 px-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-200" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-200" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-200" />
                </div>
                <span className="text-[10px] font-medium text-muted tracking-wide uppercase">
                  {t('hero.mockLabel')}
                </span>
              </div>
              <div className="aspect-[210/297] w-full rounded-lg border border-gray-100 overflow-hidden bg-white">
                <TemplatePreview templateId="classic" />
              </div>
            </div>
            <div className="absolute left-2 sm:-left-4 bottom-6 sm:bottom-8 bg-white rounded-xl shadow-card border border-gray-100 px-3 py-2.5 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center text-green-700">
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-ink leading-tight">{t('hero.mockReady')}</p>
                <p className="text-[11px] text-muted">{t('hero.mockDownload')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function TemplatesSection() {
  const { t } = useI18n()
  const templates = [
    {
      id: 'classic',
      nameKey: 'templates.classic',
      descKey: 'templates.classicDesc',
      accent: 'bg-primary-700',
    },
    {
      id: 'modern',
      nameKey: 'templates.modern',
      descKey: 'templates.modernDesc',
      accent: 'bg-primary-900',
    },
    {
      id: 'minimal',
      nameKey: 'templates.minimal',
      descKey: 'templates.minimalDesc',
      accent: 'bg-gray-800',
    },
  ]

  return (
    <section id="templates" className="py-14 sm:py-20 bg-white scroll-mt-20">
      <div className="container-page">
        <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
          <p className="text-sm font-semibold text-primary-700 mb-2 tracking-wide uppercase">
            {t('templates.eyebrow')}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            {t('templates.title')}
          </h2>
          <p className="mt-3 text-base text-muted">{t('templates.subtitle')}</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <Card key={tpl.id} padded={false} className="overflow-hidden group">
              <div className="p-3 pb-0 bg-surface border-b border-gray-100">
                <div className="aspect-[210/260] w-full rounded-t-lg border border-b-0 border-gray-200 overflow-hidden bg-white shadow-sm group-hover:shadow transition-shadow">
                  <TemplatePreview templateId={tpl.id} />
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${tpl.accent}`} aria-hidden="true" />
                  <h3 className="text-lg font-bold text-ink">{t(tpl.nameKey)}</h3>
                </div>
                <p className="text-sm text-muted mb-4 min-h-[40px]">{t(tpl.descKey)}</p>
                <Button to={`/create?template=${tpl.id}`} variant="outline" size="md" fullWidth>
                  {t('templates.use')}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const { t } = useI18n()
  const steps = [
    {
      num: '1',
      titleKey: 'how.step1',
      descKey: 'how.step1Desc',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 20a8 8 0 0116 0"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      num: '2',
      titleKey: 'how.step2',
      descKey: 'how.step2Desc',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 5h16M4 12h10M4 19h7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <rect x="15" y="10" width="5" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      ),
    },
    {
      num: '3',
      titleKey: 'how.step3',
      descKey: 'how.step3Desc',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v1a2 2 0 002 2h10a2 2 0 002-2v-1"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
  ]

  return (
    <section className="py-14 sm:py-20 bg-surface border-y border-gray-100">
      <div className="container-page">
        <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
          <p className="text-sm font-semibold text-primary-700 mb-2 tracking-wide uppercase">
            {t('how.eyebrow')}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            {t('how.title')}
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
          {steps.map((step) => (
            <div key={step.num} className="relative bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
                  {step.icon}
                </div>
                <span className="text-xs font-bold text-primary-400 tracking-wider">
                  STEP {step.num}
                </span>
              </div>
              <h3 className="text-lg font-bold text-ink mb-2">{t(step.titleKey)}</h3>
              <p className="text-sm text-muted leading-relaxed">{t(step.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function PricingSection() {
  const { t } = useI18n()
  const freeFeatures = ['pricing.freeF1', 'pricing.freeF2', 'pricing.freeF3', 'pricing.freeF4']
  const proFeatures = ['pricing.proF1', 'pricing.proF2', 'pricing.proF3', 'pricing.proF4']

  return (
    <section id="pricing" className="py-14 sm:py-20 bg-white scroll-mt-20">
      <div className="container-page">
        <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
          <p className="text-sm font-semibold text-primary-700 mb-2 tracking-wide uppercase">
            {t('pricing.eyebrow')}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            {t('pricing.title')}
          </h2>
          <p className="mt-3 text-base text-muted">{t('pricing.subtitle')}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
          {/* Free */}
          <Card className="flex flex-col">
            <div className="mb-5">
              <p className="text-sm font-semibold text-muted mb-1">{t('pricing.free')}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-ink">{t('pricing.freePrice')}</span>
              </div>
              <p className="mt-2 text-sm text-muted">{t('pricing.freeDesc')}</p>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              {freeFeatures.map((key) => (
                <li key={key} className="flex items-start gap-3 text-sm text-ink">
                  <CheckIcon className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
            <Button to="/create" variant="outline" fullWidth>
              {t('pricing.freeCta')}
            </Button>
          </Card>

          {/* Paid */}
          <Card className="flex flex-col border-primary-200 ring-1 ring-primary-100 relative">
            <div className="absolute -top-3 left-6">
              <span className="inline-flex items-center rounded-full bg-accent-500 px-3 py-1 text-xs font-bold text-white shadow-sm">
                {t('pricing.badge')}
              </span>
            </div>
            <div className="mb-5">
              <p className="text-sm font-semibold text-primary-700 mb-1">{t('pricing.pro')}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-ink">{t('pricing.proPrice')}</span>
                <span className="text-sm text-muted">{t('pricing.proPriceNote')}</span>
              </div>
              <p className="mt-2 text-sm text-muted">{t('pricing.proDesc')}</p>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              {proFeatures.map((key) => (
                <li key={key} className="flex items-start gap-3 text-sm text-ink">
                  <CheckIcon className="w-5 h-5 text-primary-700 shrink-0 mt-0.5" />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
            <Button to="/create" fullWidth>
              {t('pricing.proCta')}
            </Button>
            <p className="mt-3 text-xs text-center text-muted">
              {t('pricing.payNote')}
            </p>
          </Card>
        </div>
      </div>
    </section>
  )
}

function FaqSection() {
  const { t } = useI18n()
  const items = [
    { q: 'faq.q1', a: 'faq.a1' },
    { q: 'faq.q2', a: 'faq.a2' },
    { q: 'faq.q3', a: 'faq.a3' },
    { q: 'faq.q4', a: 'faq.a4' },
    { q: 'faq.q5', a: 'faq.a5' },
  ]
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section id="faq" className="py-14 sm:py-20 bg-surface border-y border-gray-100 scroll-mt-20">
      <div className="container-page">
        <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
          <p className="text-sm font-semibold text-primary-700 mb-2 tracking-wide uppercase">
            {t('faq.eyebrow')}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            {t('faq.title')}
          </h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {items.map((item, index) => {
            const isOpen = openIndex === index
            return (
              <div
                key={item.q}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden"
              >
                <button
                  type="button"
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-gray-50 transition-colors"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${index}`}
                  id={`faq-button-${index}`}
                >
                  <span className="font-semibold text-ink pr-2">{t(item.q)}</span>
                  <span
                    className={[
                      'shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors',
                      isOpen ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500',
                    ].join(' ')}
                    aria-hidden="true"
                  >
                    <svg
                      className={[
                        'w-4 h-4 transition-transform duration-200',
                        isOpen ? 'rotate-180' : '',
                      ].join(' ')}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.51a.75.75 0 01-1.08 0l-4.25-4.51a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                </button>
                {isOpen && (
                  <div
                    id={`faq-panel-${index}`}
                    role="region"
                    aria-labelledby={`faq-button-${index}`}
                    className="px-5 pb-5 pt-0"
                  >
                    <p className="text-sm text-muted leading-relaxed pr-10">{t(item.a)}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function BottomCta() {
  const { t } = useI18n()
  return (
    <section className="py-14 sm:py-16 bg-primary-900 text-white">
      <div className="container-page">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t('bottomCta.title')}
          </h2>
          <p className="mt-3 text-primary-100 text-base sm:text-lg">
            {t('bottomCta.subtitle')}
          </p>
          <div className="mt-8">
            <Button
              to="/create"
              variant="white"
              size="lg"
              className="w-full sm:w-auto text-primary-800"
            >
              {t('hero.cta')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const { t } = useI18n()
  return (
    <footer className="bg-white border-t border-gray-100">
      <div className="container-page py-10 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-2">
            <BrandMark className="mb-3" />
            <p className="text-sm text-muted max-w-sm leading-relaxed">{t('footer.tagline')}</p>
            <p className="mt-4 text-sm text-muted">{t('footer.made')}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">{t('footer.privacy')}</h3>
            <p className="text-sm text-muted leading-relaxed">{t('footer.privacyNote')}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink mb-3">{t('footer.contact')}</h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <a href="mailto:hello@cvnepal.com" className="hover:text-primary-700 transition-colors">
                  hello@cvnepal.com
                </a>
              </li>
              <li>Kathmandu, Nepal</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm text-muted">
          <p>{t('footer.rights')}</p>
          <p className="text-xs">Price: NPR {PRICE_NPR} for a clean PDF.</p>
        </div>
      </div>
    </footer>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-ink">
      <Header />
      <main>
        <Hero />
        <TemplatesSection />
        <HowItWorks />
        <PricingSection />
        <FaqSection />
        <BottomCta />
      </main>
      <Footer />
    </div>
  )
}
