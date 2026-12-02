const STAR_PATH =
  'M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z'

/**
 * Amazon-style star rating: five orange stars, filled in half-star steps.
 */
export default function StarRating({rating, id}: {rating: number; id: string}) {
  const value = Math.max(0, Math.min(5, Math.round(rating * 2) / 2))
  const gradientId = `star-half-${id}`

  return (
    <div className="flex items-center gap-2">
      <span className="sr-only">{`Rated ${value} out of 5 stars`}</span>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId}>
            <stop offset="50%" stopColor="#FFA41C" />
            <stop offset="50%" stopColor="#ffffff" />
          </linearGradient>
        </defs>
      </svg>
      <div className="flex gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => {
          const fill =
            value >= star ? '#FFA41C' : value >= star - 0.5 ? `url(#${gradientId})` : '#ffffff'
          return (
            <svg key={star} viewBox="0 0 24 24" className="size-5">
              <path
                d={STAR_PATH}
                fill={fill}
                stroke="#DE7921"
                strokeWidth={1.2}
                strokeLinejoin="round"
              />
            </svg>
          )
        })}
      </div>
      <span aria-hidden="true" className="text-sm font-mono text-[#007185]">
        {value.toFixed(1)} out of 5
      </span>
    </div>
  )
}
