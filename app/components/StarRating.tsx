import {useId} from 'react'

const STAR_PATH =
  'M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z'

/** Amazon-style row of five stars, filled to the nearest half star. */
export default function StarRating({rating, size = 20}: {rating: number; size?: number}) {
  const id = useId()
  const value = Math.max(0, Math.min(5, Math.round(rating * 2) / 2))

  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = value >= star ? '#FFA41C' : value >= star - 0.5 ? `url(#${id}-half)` : '#fff'
        return (
          <svg key={star} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            {star === 1 && (
              <defs>
                <linearGradient id={`${id}-half`}>
                  <stop offset="50%" stopColor="#FFA41C" />
                  <stop offset="50%" stopColor="#fff" />
                </linearGradient>
              </defs>
            )}
            <path d={STAR_PATH} fill={fill} stroke="#DE7921" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
        )
      })}
    </span>
  )
}
