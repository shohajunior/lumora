import { useTranslation } from 'react-i18next'
import { LANGS, setLanguage } from '@/i18n'

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation()
  return (
    <div role="group" aria-label={t('common.language')} className="inline-flex rounded-md border border-line p-0.5">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLanguage(l)}
          aria-pressed={i18n.language === l}
          className="min-h-9 min-w-10 rounded-[6px] px-2 text-sm font-semibold uppercase text-muted aria-pressed:bg-green-light aria-pressed:text-green-deep"
        >
          {l}
        </button>
      ))}
    </div>
  )
}
