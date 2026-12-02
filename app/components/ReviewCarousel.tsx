'use client'

import {useRef} from 'react'

import StarRating from '@/app/components/StarRating'
import type {ExtractPageBuilderType} from '@/sanity/lib/types'

/** Page builder block: reviews that slide sideways, each with its star rating. */
export default function ReviewCarousel({block}: {block: ExtractPageBuilderType<'reviewCarousel'>}) {
  const track = useRef<HTMLUListElement>(null)
  const reviews = (block.reviews ?? []).filter((review) => review?.quote)
  if (reviews.length === 0) {
    return null
  }

  const scrollBy = (direction: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('li')
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth
    el.scrollBy({left: direction * step, behavior: 'smooth'})
  }

  const headingId = `reviews-${block._key}`

  return (
    <section aria-labelledby={headingId} className="py-12 sm:py-20 bg-gray-50 border-y border-gray-100">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <h2 id={headingId} className="text-3xl text-gray-900 sm:text-4xl lg:text-5xl">
              {block.heading || 'Reviews'}
            </h2>
            {block.subheading && (
              <p className="mt-2 text-lg leading-8 text-gray-600">{block.subheading}</p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Previous reviews"
              className="size-12 rounded-full border border-gray-300 bg-white font-mono text-lg hover:bg-black hover:text-white transition-colors"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Next reviews"
              className="size-12 rounded-full border border-gray-300 bg-white font-mono text-lg hover:bg-black hover:text-white transition-colors"
            >
              →
            </button>
          </div>
        </div>

        <ul
          ref={track}
          className="mt-10 flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 [scrollbar-width:thin]"
        >
          {reviews.map((review) => (
            <li
              key={review._key}
              className="snap-start shrink-0 basis-[85%] sm:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)]"
            >
              <article className="h-full flex flex-col gap-4 rounded-sm border border-gray-200 bg-white p-6">
                <StarRating rating={review.rating ?? 0} id={`${block._key}-${review._key}`} />
                {review.title && (
                  <h3 className="text-lg font-bold text-gray-900">{review.title}</h3>
                )}
                <p className="text-base leading-7 text-gray-600 grow">
                  &ldquo;{review.quote}&rdquo;
                </p>
                <footer className="pt-4 border-t border-gray-100">
                  <p className="text-sm font-bold text-gray-900">{review.author}</p>
                  {review.role && (
                    <p className="text-sm font-mono text-gray-500">{review.role}</p>
                  )}
                </footer>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
