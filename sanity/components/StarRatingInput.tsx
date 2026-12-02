'use client'

import {useState} from 'react'
import {set, unset, type NumberInputProps} from 'sanity'

const STAR_PATH =
  'M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z'

/** One star, filled 0, half or whole, drawn the way Amazon draws its ratings. */
function Star({fill, size = 32}: {fill: 0 | 0.5 | 1; size?: number}) {
  const id = `half-${size}`
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id}>
          <stop offset="50%" stopColor="#FFA41C" />
          <stop offset="50%" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <path
        d={STAR_PATH}
        fill={fill === 1 ? '#FFA41C' : fill === 0.5 ? `url(#${id})` : '#ffffff'}
        stroke="#DE7921"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Studio input for a review's rating: five stars, where the left half of a star
 * sets a half star and the right half sets a whole one (0.5 to 5).
 */
export function StarRatingInput(props: NumberInputProps) {
  const {value, onChange, readOnly} = props
  const [hover, setHover] = useState<number | null>(null)
  const shown = hover ?? value ?? 0

  const pick = (rating: number) => {
    if (readOnly) return
    onChange(set(rating))
  }

  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap'}}>
      <div
        role="radiogroup"
        aria-label="Star rating"
        style={{display: 'flex', gap: 2}}
        onMouseLeave={() => setHover(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const fill: 0 | 0.5 | 1 = shown >= star ? 1 : shown >= star - 0.5 ? 0.5 : 0
          return (
            <span key={star} style={{position: 'relative', display: 'inline-flex'}}>
              <Star fill={fill} />
              {[star - 0.5, star].map((rating, i) => (
                <button
                  key={rating}
                  type="button"
                  role="radio"
                  aria-checked={value === rating}
                  aria-label={`${rating} ${rating === 1 ? 'star' : 'stars'}`}
                  title={`${rating} ${rating === 1 ? 'star' : 'stars'}`}
                  disabled={readOnly}
                  onMouseEnter={() => setHover(rating)}
                  onFocus={() => setHover(rating)}
                  onBlur={() => setHover(null)}
                  onClick={() => pick(rating)}
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: i === 0 ? 0 : '50%',
                    width: '50%',
                    padding: 0,
                    border: 0,
                    background: 'transparent',
                    cursor: readOnly ? 'default' : 'pointer',
                  }}
                />
              ))}
            </span>
          )
        })}
      </div>
      <span style={{fontSize: 14, fontVariantNumeric: 'tabular-nums', minWidth: 96}}>
        {shown ? `${shown} out of 5` : 'No rating yet'}
      </span>
      {value !== undefined && !readOnly && (
        <button
          type="button"
          onClick={() => onChange(unset())}
          style={{
            fontSize: 13,
            background: 'transparent',
            border: '1px solid currentColor',
            borderRadius: 4,
            padding: '2px 8px',
            cursor: 'pointer',
            opacity: 0.7,
          }}
        >
          Clear
        </button>
      )}
    </div>
  )
}
