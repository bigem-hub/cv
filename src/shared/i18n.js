import { createContext, createElement, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Minimal i18n helper for CVNepal.
 * - English (en) is the default.
 * - Nepali (ne) provides UI labels where helpful.
 * Content the user types (their CV data) is never translated.
 */

export const LANGUAGES = {
  en: { id: 'en', label: 'EN', name: 'English' },
  ne: { id: 'ne', label: 'ने', name: 'नेपाली' },
}

const translations = {
  en: {
    // Nav
    'nav.create': 'Create my CV',
    'nav.pricing': 'Pricing',
    'nav.faq': 'FAQ',

    // Hero
    'hero.eyebrow': 'Built for job seekers in Nepal',
    'hero.title': 'Make a professional CV in 5 minutes',
    'hero.subtitle':
      'A simple CV maker that works on your phone. Fill in your details, pick a template, and download a clean PDF ready for jobs in Nepal and abroad.',
    'hero.cta': 'Create my CV',
    'hero.secondary': 'See templates',
    'hero.note': 'Free to start. No sign-up needed.',
    'hero.trust1': 'Works on mobile',
    'hero.trust2': 'Made for abroad jobs',
    'hero.trust3': 'Your data stays on your phone',

    // Templates
    'templates.eyebrow': 'Templates',
    'templates.title': 'Clean templates that employers trust',
    'templates.subtitle': 'Pick a style that fits you. You can switch anytime while building.',
    'templates.classic': 'Classic',
    'templates.classicDesc': 'Traditional and trusted. Great for Gulf & factory jobs.',
    'templates.modern': 'Modern',
    'templates.modernDesc': 'Fresh and clear. Perfect for office and service roles.',
    'templates.minimal': 'Minimal',
    'templates.minimalDesc': 'Simple and sharp. Lets your experience speak.',
    'templates.use': 'Use this template',

    // How it works
    'how.eyebrow': 'How it works',
    'how.title': 'Three simple steps',
    'how.step1': 'Fill your details',
    'how.step1Desc': 'Name, experience, education - we guide you step by step.',
    'how.step2': 'Pick a template',
    'how.step2Desc': 'Choose a clean design that matches the job you want.',
    'how.step3': 'Download your CV',
    'how.step3Desc': 'Get a PDF ready to send on WhatsApp, email, or print.',

    // Pricing
    'pricing.eyebrow': 'Pricing',
    'pricing.title': 'Simple, honest pricing',
    'pricing.subtitle': 'Start free. Pay only when you want a clean PDF.',
    'pricing.free': 'Free',
    'pricing.freePrice': 'Rs. 0',
    'pricing.freeDesc': 'Good for trying it out',
    'pricing.freeF1': 'Build your full CV',
    'pricing.freeF2': 'All templates',
    'pricing.freeF3': 'Download with small watermark',
    'pricing.freeF4': 'Saved on your phone',
    'pricing.freeCta': 'Start free',
    'pricing.pro': 'Clean PDF',
    'pricing.proPrice': 'Rs. 150',
    'pricing.proPriceNote': 'one-time',
    'pricing.proDesc': 'For when you are ready to apply',
    'pricing.proF1': 'Everything in Free',
    'pricing.proF2': 'No watermark',
    'pricing.proF3': 'High-quality PDF',
    'pricing.proF4': 'Pay with eSewa or Khalti',
    'pricing.proCta': 'Get clean PDF',
    'pricing.badge': 'Most popular',

    // FAQ
    'faq.eyebrow': 'FAQ',
    'faq.title': 'Questions people ask',
    'faq.q1': 'Is CVNepal free?',
    'faq.a1': 'Yes. You can build your CV and download it for free with a small watermark. If you want a clean PDF with no watermark, it costs Rs. 150 one-time.',
    'faq.q2': 'Do I need to create an account?',
    'faq.a2': 'No. There is no sign-up. Your CV draft is saved on your own phone so you can come back and finish later.',
    'faq.q3': 'Will this work on my phone?',
    'faq.a3': 'Yes. CVNepal is made to work well on cheap Android phones and slow internet. It is small and fast.',
    'faq.q4': 'Is my information safe?',
    'faq.a4': 'Your CV draft stays on your device in your browser. We do not ask for your password or private documents. Only pay when you decide to download a clean PDF.',
    'faq.q5': 'Can I make a CV for jobs abroad?',
    'faq.a5': 'Yes. The templates include fields like passport number, nationality, and languages that are useful for Gulf, Malaysia, and other abroad applications.',

    // Footer
    'footer.tagline': 'A simple CV maker for Nepali job seekers.',
    'footer.privacy': 'Privacy',
    'footer.privacyNote':
      'Your CV draft is saved only on your device. We do not sell your personal information.',
    'footer.contact': 'Contact',
    'footer.made': 'Made in Nepal with care.',
    'footer.rights': '© 2026 CVNepal. All rights reserved.',

    // General
    'lang.switch': 'Language',

    // Hero mock
    'hero.mockLabel': 'Your CV',
    'hero.mockReady': 'Ready to apply',
    'hero.mockDownload': 'PDF download',

    // Bottom CTA
    'bottomCta.title': 'Ready to make your CV?',
    'bottomCta.subtitle': 'It takes just a few minutes. Start free, no sign-up needed.',

    // Pricing note
    'pricing.payNote': 'Pay securely with eSewa or Khalti',
  },
  ne: {
    // Nav
    'nav.create': 'CV बनाउनुहोस्',
    'nav.pricing': 'मूल्य',
    'nav.faq': 'प्रश्नहरू',

    // Hero
    'hero.eyebrow': 'नेपालका जागिर खोज्नेहरूका लागि',
    'hero.title': '५ मिनेटमै प्रोफेशनल CV बनाउनुहोस्',
    'hero.subtitle':
      'फोनमै सजिलै CV बनाउनुहोस्। आफ्नो विवरण भर्नुहोस्, टेम्प्लेट छान्नुहोस्, र नेपाल तथा विदेशको जागिरका लागि तयार PDF डाउनलोड गर्नुहोस्।',
    'hero.cta': 'CV बनाउनुहोस्',
    'hero.secondary': 'टेम्प्लेट हेर्नुहोस्',
    'hero.note': 'सुरु गर्न निःशुल्क। साइन-अप आवश्यक छैन।',
    'hero.trust1': 'मोबाइलमा चल्छ',
    'hero.trust2': 'विदेश जागिरका लागि उपयुक्त',
    'hero.trust3': 'तपाईंको डेटा तपाईंको फोनमै',

    // Templates
    'templates.eyebrow': 'टेम्प्लेटहरू',
    'templates.title': 'रोजगारदाताले विश्वास गर्ने सफा टेम्प्लेट',
    'templates.subtitle': 'आफूलाई मिल्ने शैली छान्नुहोस्। बनाउँदा कुनै पनि बेला बदल्न सक्नुहुन्छ।',
    'templates.classic': 'क्लासिक',
    'templates.classicDesc': 'परम्परागत र भरपर्दो। गल्फ र फ्याक्ट्री जागिरका लागि राम्रो।',
    'templates.modern': 'मोडर्न',
    'templates.modernDesc': 'ताजा र स्पष्ट। अफिस र सेवा कामका लागि उपयुक्त।',
    'templates.minimal': 'मिनिमल',
    'templates.minimalDesc': 'साधारण र सफा। तपाईंको अनुभवलाई बोल्न दिन्छ।',
    'templates.use': 'यो टेम्प्लेट प्रयोग गर्नुहोस्',

    // How it works
    'how.eyebrow': 'कसरी काम गर्छ',
    'how.title': 'तीन सजिलो चरण',
    'how.step1': 'विवरण भर्नुहोस्',
    'how.step1Desc': 'नाम, अनुभव, शिक्षा - हामी चरणबद्ध रूपमा मार्गदर्शन गर्छौं।',
    'how.step2': 'टेम्प्लेट छान्नुहोस्',
    'how.step2Desc': 'आफूले चाहेको जागिरसँग मिल्ने सफा डिजाइन छान्नुहोस्।',
    'how.step3': 'CV डाउनलोड गर्नुहोस्',
    'how.step3Desc': 'WhatsApp, इमेल वा प्रिन्टका लागि तयार PDF पाउनुहोस्।',

    // Pricing
    'pricing.eyebrow': 'मूल्य',
    'pricing.title': 'सिधा र इमानदार मूल्य',
    'pricing.subtitle': 'निःशुल्क सुरु गर्नुहोस्। सफा PDF चाहिँदा मात्रै तिर्नुहोस्।',
    'pricing.free': 'निःशुल्क',
    'pricing.freePrice': 'रु. ०',
    'pricing.freeDesc': 'प्रयोग गरेर हेर्न राम्रो',
    'pricing.freeF1': 'पूरा CV बनाउनुहोस्',
    'pricing.freeF2': 'सबै टेम्प्लेट',
    'pricing.freeF3': 'सानो वाटरमार्कसहित डाउनलोड',
    'pricing.freeF4': 'तपाईंको फोनमा सेभ हुन्छ',
    'pricing.freeCta': 'निःशुल्क सुरु गर्नुहोस्',
    'pricing.pro': 'सफा PDF',
    'pricing.proPrice': 'रु. १५०',
    'pricing.proPriceNote': 'एक पटक',
    'pricing.proDesc': 'आवेदन दिन तयार हुँदा',
    'pricing.proF1': 'निःशुल्कमा भएको सबै',
    'pricing.proF2': 'वाटरमार्क बिना',
    'pricing.proF3': 'उच्च गुणस्तर PDF',
    'pricing.proF4': 'eSewa वा Khalti बाट तिर्नुहोस्',
    'pricing.proCta': 'सफा PDF लिनुहोस्',
    'pricing.badge': 'सबैभन्दा लोकप्रिय',

    // FAQ
    'faq.eyebrow': 'प्रश्नहरू',
    'faq.title': 'धेरै सोधिने प्रश्नहरू',
    'faq.q1': 'के CVNepal निःशुल्क हो?',
    'faq.a1': 'हो। तपाईं सानो वाटरमार्कसहित CV निःशुल्क बनाउन र डाउनलोड गर्न सक्नुहुन्छ। वाटरमार्क बिना सफा PDF चाहियो भने एक पटक रु. १५० लाग्छ।',
    'faq.q2': 'के खाता खोल्नुपर्छ?',
    'faq.a2': 'पर्दैन। साइन-अप छैन। तपाईंको CV ड्राफ्ट तपाईंको फोनमै सेभ हुन्छ, पछि आएर सक्न सक्नुहुन्छ।',
    'faq.q3': 'के मेरो फोनमा चल्छ?',
    'faq.a3': 'चल्छ। CVNepal सस्तो Android फोन र ढिलो इन्टरनेटमा पनि राम्रो चल्ने बनाउन बनाइएको हो।',
    'faq.q4': 'के मेरो जानकारी सुरक्षित छ?',
    'faq.a4': 'तपाईंको CV ड्राफ्ट तपाईंको ब्राउजरमा तपाईंको डिभाइसमै रहन्छ। हामी तपाईंको पासवर्ड वा निजी कागजात माग्दैनौं।',
    'faq.q5': 'के विदेशको जागिरका लागि CV बनाउन सकिन्छ?',
    'faq.a5': 'सकिन्छ। टेम्प्लेटमा राहदानी नम्बर, राष्ट्रियता, भाषा जस्ता फिल्ड छन् जुन गल्फ, मलेसिया र अन्य विदेश आवेदनका लागि उपयोगी छन्।',

    // Footer
    'footer.tagline': 'नेपाली जागिर खोज्नेहरूका लागि सजिलो CV मेकर।',
    'footer.privacy': 'गोपनीयता',
    'footer.privacyNote':
      'तपाईंको CV ड्राफ्ट तपाईंको डिभाइसमा मात्रै सेभ हुन्छ। हामी तपाईंको व्यक्तिगत जानकारी बेच्दैनौं।',
    'footer.contact': 'सम्पर्क',
    'footer.made': 'नेपालमा माया गरेर बनाइएको।',
    'footer.rights': '© २०२६ CVNepal. सर्वाधिकार सुरक्षित।',

    // General
    'lang.switch': 'भाषा',

    // Hero mock
    'hero.mockLabel': 'तपाईंको CV',
    'hero.mockReady': 'आवेदन दिन तयार',
    'hero.mockDownload': 'PDF डाउनलोड',

    // Bottom CTA
    'bottomCta.title': 'आफ्नो CV बनाउन तयार हुनुहुन्छ?',
    'bottomCta.subtitle': 'केही मिनेट मात्रै लाग्छ। निःशुल्क सुरु गर्नुहोस्, साइन-अप आवश्यक छैन।',

    // Pricing note
    'pricing.payNote': 'eSewa वा Khalti बाट सुरक्षित भुक्तानी',
  },
}

const STORAGE_KEY = 'cvnepal_lang'

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (key) => key,
})

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved === 'ne' ? 'ne' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // ignore
    }
    document.documentElement.lang = lang === 'ne' ? 'ne' : 'en'
  }, [lang])

  const value = useMemo(() => {
    const t = (key) => {
      const dict = translations[lang] || translations.en
      return dict[key] ?? translations.en[key] ?? key
    }
    return { lang, setLang, t }
  }, [lang])

  return createElement(LanguageContext.Provider, { value }, children)
}

export function useI18n() {
  return useContext(LanguageContext)
}

/**
 * Non-hook translation helper (defaults to English). Useful outside React.
 */
export function tStatic(key, lang = 'en') {
  const dict = translations[lang] || translations.en
  return dict[key] ?? translations.en[key] ?? key
}
