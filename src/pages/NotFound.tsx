import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

export default function NotFound() {
  const { t } = useTranslation()
  return (
    <section className="space-y-3">
      <h1 className="text-2xl text-green-deep">{t('notFound.title')}</h1>
      <Link to="/" className="font-semibold text-green-deep underline">
        {t('common.back')}
      </Link>
    </section>
  )
}
