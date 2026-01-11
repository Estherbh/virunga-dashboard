'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'

export default function LanguageSwitcher() {
  const router = useRouter()
  const pathname = usePathname()
  const [locale, setLocale] = useState<'fr' | 'en'>('fr')

  const switchLanguage = (newLocale: 'fr' | 'en') => {
    setLocale(newLocale)
    // Store preference in localStorage
    localStorage.setItem('locale', newLocale)
    // Reload page to apply new locale
    router.refresh()
  }

  return (
    <div className="flex items-center gap-2 bg-surface border border-border rounded-lg p-1">
      <button
        onClick={() => switchLanguage('fr')}
        className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
          locale === 'fr'
            ? 'bg-virunga-green text-white'
            : 'text-zinc-400 hover:text-white'
        }`}
      >
        🇫🇷 FR
      </button>
      <button
        onClick={() => switchLanguage('en')}
        className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
          locale === 'en'
            ? 'bg-virunga-green text-white'
            : 'text-zinc-400 hover:text-white'
        }`}
      >
        🇬🇧 EN
      </button>
    </div>
  )
}
