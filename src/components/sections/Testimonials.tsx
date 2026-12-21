'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { HangingBaubles, Snowflakes } from '@/components/shared/Christmas'

// Shows the review text with its strongest phrases in bold.
function withHighlights(text: string, phrases: string[] = []) {
  if (!phrases.length) return text
  const pattern = new RegExp(`(${phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`)
  return text.split(pattern).map((part, i) =>
    phrases.includes(part) ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    ),
  )
}

function ReviewCard({ name, initial, text, concern, title, date, highlights }: { name: string; initial: string; text: string; concern?: string; title?: string; date?: string; highlights?: string[] }) {
  return (
    <div className="bg-[#f5f0e0] rounded-2xl p-6 flex flex-col gap-3 shrink-0 snap-start w-[85%] sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-3rem)/3)]">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium text-sm bg-primary">
          {initial}
        </div>
        <div className="flex flex-col">
          <span className="text-base font-medium text-foreground">{name}</span>
          {concern && (
            <span className="text-xs text-primary font-medium">{concern}</span>
          )}
        </div>
      </div>
      {/* The review's own title, as on Trustpilot */}
      {title && <p className="text-base font-semibold text-primary leading-snug">{title}</p>}
      <p className="text-sm text-foreground leading-relaxed">{withHighlights(text, highlights)}</p>
      {/* The date the review was posted on Trustpilot */}
      {date && (
        <span className="self-start rounded-md bg-white/70 px-2.5 py-1 text-xs text-muted-foreground">{date}</span>
      )}
    </div>
  )
}

// Jim's and Kevin's reviews are from Trustpilot (6 November and 12 October 2026), word for word.
// The title is the review's opening, so the text starts after it rather than repeating it.
const reviewsEN = [
  {
    name: 'Jim',
    initial: 'J',
    title: 'Anna is the ideal dietician',
    date: '6 November 2026',
    text: "She is extremely painstaking and thorough, very enthusiastic, compassionate and a pleasure to deal with. She's amazingly supportive. She's happy to help on Whatsapp between consultations, will patiently answer any queries, and often contacts me to check that things are going ok. I have complete confidence in her, and she's brilliant value for what she charges. I'm so pleased to have found her.",
    highlights: ["very enthusiastic, compassionate", "amazingly supportive", "patiently answer any queries", "complete confidence in her", "pleased to have found her"],
  },
  {
    name: 'Kevin',
    initial: 'K',
    title: 'Had time to fully discuss my situation, rather than 2-3 minutes with a practice nurse or GP',
    date: '12 October 2026',
    text: "Listened well to my experience and provided an extensive report of food options, to try and improve my current dietary plans and plans for going forward.",
    highlights: ["Listened well to my experience and provided an extensive report"],
  },
  {
    name: 'Sarah',
    initial: 'S',
    concern: 'Meal planning',
    text: "Anna gives very good meal planning guide which is an excellent starting point for anyone looking to improve their diet. Realistic, practical and easy to follow.",
    highlights: ["excellent starting point for anyone", "Realistic, practical and easy to follow."],
  },
  {
    name: 'Kati',
    initial: 'K',
    concern: 'Nutrition education',
    text: "It was so engaging and fact induced that I had to sleep to get a better memory of it. Thanks for a thought-provoking session!",
    highlights: ["thought-provoking session!"],
  },
]

const reviewsRU = [
  {
    name: 'Джим',
    initial: 'Д',
    title: 'Анна — идеальный диетолог',
    date: '6 ноября 2026',
    text: "Она невероятно скрупулёзная и внимательная, полна энтузиазма, отзывчивая, и с ней очень приятно иметь дело. Она потрясающе поддерживает. Она с радостью помогает в WhatsApp между консультациями, терпеливо отвечает на любые вопросы и часто сама пишет, чтобы узнать, всё ли в порядке. Я полностью ей доверяю, и её услуги стоят каждого пенни. Я так рад, что нашёл её.",
    highlights: ["полна энтузиазма, отзывчивая", "потрясающе поддерживает", "терпеливо отвечает на любые вопросы", "полностью ей доверяю", "так рад, что нашёл её"],
  },
  {
    name: 'Кевин',
    initial: 'К',
    title: 'У меня было время подробно обсудить свою ситуацию, а не 2–3 минуты у медсестры или терапевта',
    date: '12 октября 2026',
    text: "Анна внимательно выслушала мой опыт и подготовила подробный отчёт с вариантами продуктов, чтобы улучшить мой нынешний рацион и планы на будущее.",
    highlights: ["Анна внимательно выслушала мой опыт и подготовила подробный отчёт"],
  },
  {
    name: 'Сара',
    initial: 'С',
    concern: 'Планирование питания',
    text: "Анна составляет отличные планы питания — прекрасная отправная точка для тех, кто хочет улучшить свой рацион. Реалистично, практично и легко следовать.",
    highlights: ["прекрасная отправная точка для тех, кто хочет улучшить свой рацион", "Реалистично, практично и легко следовать."],
  },
  {
    name: 'Кати',
    initial: 'К',
    concern: 'Знания о питании',
    text: "Было настолько увлекательно и насыщенно фактами, что мне нужно было поспать, чтобы лучше запомнить. Спасибо за сессию, которая заставляет задуматься!",
    highlights: ["сессию, которая заставляет задуматься!"],
  },
]

export function Testimonials() {
  const t = useTranslations('sections')
  const tReviews = useTranslations('testimonials')
  const locale = useLocale()
  const reviews = locale === 'ru' ? reviewsRU : reviewsEN
  const isRu = locale === 'ru'

  // Sideways scrolling: arrows on larger screens, swipe and dots on phones.
  const rowRef = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [active, setActive] = useState(0)
  // The row is only as tall as the reviews on screen, so short reviews don't leave a gap below.
  const [rowHeight, setRowHeight] = useState<number>()

  const update = useCallback(() => {
    const row = rowRef.current
    if (!row) return
    const first = row.children[0] as HTMLElement | undefined
    const step = first ? first.offsetWidth + parseFloat(getComputedStyle(row).columnGap || '0') : row.clientWidth
    const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4
    setAtStart(row.scrollLeft <= 4)
    setAtEnd(end)
    setActive(end ? reviews.length - 1 : Math.round(row.scrollLeft / step))
    const viewLeft = row.scrollLeft
    const viewRight = viewLeft + row.clientWidth
    let tallest = 0
    for (const card of Array.from(row.children) as HTMLElement[]) {
      const left = card.offsetLeft - row.offsetLeft
      if (left < viewRight - 1 && left + card.offsetWidth > viewLeft + 1) tallest = Math.max(tallest, card.offsetHeight)
    }
    setRowHeight(tallest || undefined)
  }, [reviews.length])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update])

  const scrollByCard = (direction: 1 | -1) => {
    const row = rowRef.current
    const first = row?.children[0] as HTMLElement | undefined
    if (!row || !first) return
    const gap = parseFloat(getComputedStyle(row).columnGap || '0')
    row.scrollBy({ left: direction * (first.offsetWidth + gap), behavior: 'smooth' })
  }

  const scrollToCard = (index: number) => {
    const row = rowRef.current
    const card = row?.children[index] as HTMLElement | undefined
    if (!row || !card) return
    row.scrollTo({ left: card.offsetLeft - row.offsetLeft, behavior: 'smooth' })
  }

  const arrowClass =
    'hidden md:flex absolute top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-md items-center justify-center hover:bg-gray-50 transition-opacity disabled:opacity-0 disabled:pointer-events-none'

  return (
    <section id="testimonials" className="relative py-10 md:py-14 bg-card">
      <Snowflakes side="right" />
      <HangingBaubles side="left" />
      <div className="container mx-auto px-2 sm:px-4 max-w-6xl">
        <h2 className="font-[family-name:var(--font-heading)] text-[28px] sm:text-[36px] md:text-[42px] font-medium text-center text-foreground mb-4">
          {t('testimonials')}
        </h2>
        <div className="flex justify-center gap-3 sm:gap-4 mb-10 flex-wrap">
          <a
            href="https://uk.trustpilot.com/review/annadorandiet.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-border rounded-full px-4 sm:px-6 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
          >
            {tReviews('seeAll')}
          </a>
          <a
            href="https://uk.trustpilot.com/evaluate/annadorandiet.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white rounded-full px-4 sm:px-6 py-2.5 text-sm font-medium transition-colors"
          >
            {tReviews('addReview')}
          </a>
        </div>

        {/* Review cards in one row that scrolls sideways */}
        <div className="relative">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={atStart}
            aria-label={isRu ? 'Предыдущие отзывы' : 'Previous reviews'}
            className={`${arrowClass} left-0 -translate-x-3 lg:-translate-x-1/2`}
          >
            <ChevronLeft className="h-5 w-5 text-foreground" />
          </button>
          <div
            ref={rowRef}
            onScroll={update}
            role="region"
            aria-label={t('testimonials')}
            tabIndex={0}
            className="flex items-start gap-4 md:gap-6 overflow-x-auto overflow-y-hidden snap-x snap-mandatory scroll-smooth transition-[height] duration-300 [&::-webkit-scrollbar]:hidden focus:outline-none"
            style={{ scrollbarWidth: 'none', height: rowHeight }}
          >
            {reviews.map((review, i) => (
              <ReviewCard key={i} {...review} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={atEnd}
            aria-label={isRu ? 'Следующие отзывы' : 'Next reviews'}
            className={`${arrowClass} right-0 translate-x-3 lg:translate-x-1/2`}
          >
            <ChevronRight className="h-5 w-5 text-foreground" />
          </button>
        </div>

        {/* Dots on phones, to show there are more reviews to swipe to */}
        <div className="flex md:hidden justify-center gap-2 mt-5">
          {reviews.map((review, i) => (
            <button
              key={i}
              type="button"
              onClick={() => scrollToCard(i)}
              aria-label={isRu ? `Отзыв ${i + 1}: ${review.name}` : `Review ${i + 1}: ${review.name}`}
              aria-current={active === i}
              className={`h-2 rounded-full transition-all ${active === i ? 'w-5 bg-primary' : 'w-2 bg-primary/30'}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
