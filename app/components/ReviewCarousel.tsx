'use client'

import {useCallback, useEffect, useRef, useState} from 'react'

import StarRating from '@/app/components/StarRating'
import type {ExtractPageBuilderType} from '@/sanity/lib/types'

type ReviewCarouselProps = {
  block: ExtractPageBuilderType<'reviewCarousel'>
  index: number
  pageId: string
  pageType: string
}

/** Page builder block: reviews in a swipeable carousel with star ratings. */
export default function ReviewCarousel({block}: ReviewCarouselProps) {
  const reviews = (block.reviews ?? []).filter((review) => review?.quote)
  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  const update = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setCanPrev(track.scrollLeft > 4)
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4)
  }, [])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update, reviews.length])

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    const card = track.querySelector<HTMLElement>('[data-review-card]')
    const step = card ? card.offsetWidth + 24 : track.clientWidth
    track.scrollBy({left: step * direction, behavior: 'smooth'})
  }

  if (reviews.length === 0) {
    return null
  }

  const headingId = `reviews-${block._key}`
  const arrowClass =
    'grid place-items-center w-11 h-11 rounded-full border border-gray-200 bg-white text-gray-900 transition-colors hover:bg-black hover:text-white disabled:opacity-30 disabled:pointer-events-none'

  return (
    <section aria-labelledby={headingId} className="py-12 sm:py-20 bg-gray-50 border-y border-gray-100">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            {block.heading && (
              <h2 id={headingId} className="text-3xl text-gray-900 sm:text-4xl lg:text-5xl">
                {block.heading}
              </h2>
            )}
            {block.subheading && (
              <p className="mt-2 text-lg leading-8 text-gray-600">{block.subheading}</p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className={arrowClass}
              onClick={() => scrollByCard(-1)}
              disabled={!canPrev}
              aria-label="Previous reviews"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              className={arrowClass}
              onClick={() => scrollByCard(1)}
              disabled={!canNext}
              aria-label="Next reviews"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          onScroll={update}
          className="mt-10 -mx-2 px-2 pb-4 flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth motion-reduce:scroll-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {reviews.map((review) => (
            <figure
              key={review._key}
              data-review-card
              className="snap-start shrink-0 w-[85%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] flex flex-col gap-4 rounded-sm border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <StarRating rating={review.rating ?? 0} />
                <span className="text-sm text-gray-600">{review.rating ?? 0} out of 5</span>
              </div>
              {review.title && <p className="text-lg font-bold text-gray-900">{review.title}</p>}
              <blockquote className="text-base leading-7 text-gray-700 flex-1">
                <p>&ldquo;{review.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="pt-4 border-t border-gray-100 text-sm">
                <span className="block font-medium text-gray-900">{review.author}</span>
                {review.role && <span className="block text-gray-500">{review.role}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
