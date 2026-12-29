import { SITE_URL } from '@/lib/site'
import { QuizForm } from './QuizForm'
import { pageMeta } from '@/lib/page-meta'

/**
 * Server wrapper around the interactive quiz.
 *
 * The quiz itself has to be a client component, and client components cannot
 * export metadata — which left this page with no canonical tag while still
 * being listed in the sitemap. Splitting it lets the page declare its own
 * address and its English/Russian counterpart.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  // The quiz is English-only: /ru/quiz is just a note pointing to it, so it stays out
  // of Google and the English page doesn't claim a Russian version.
  if (locale === 'ru') {
    return { ...pageMeta(locale, 'quiz'), robots: { index: false, follow: true } }
  }
  return { ...pageMeta(locale, 'quiz'), alternates: { canonical: `${SITE_URL}/en/quiz` } }
}

export default function QuizPage() {
  return <QuizForm />
}
