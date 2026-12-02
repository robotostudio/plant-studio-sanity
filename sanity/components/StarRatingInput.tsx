'use client'

import {useCallback, useState} from 'react'
import {set, unset, type NumberInputProps} from 'sanity'

const STAR_PATH =
  'M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z'

/** One star, filled 0, half or fully, in the Amazon-style orange. */
function Star({fill, size = 28}: {fill: 0 | 0.5 | 1; size?: number}) {
  const id = `half-${size}`
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id}>
          <stop offset="50%" stopColor="#FFA41C" />
          <stop offset="50%" stopColor="transparent" />
        </linearGradient>
      </defs>
      <path
        d={STAR_PATH}
        fill={fill === 1 ? '#FFA41C' : fill === 0.5 ? `url(#${id})` : 'transparent'}
        stroke="#DE7921"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Star picker for a review's rating: click the left half of a star for a half
 * star, the right half for a whole one. Values run 0.5 to 5 in half steps.
 */
export function StarRatingInput(props: NumberInputProps) {
  const {value, onChange, readOnly} = props
  const [hover, setHover] = useState<number | null>(null)
  const shown = hover ?? value ?? 0

  const pick = useCallback(
    (next: number) => {
      if (readOnly) return
      onChange(set(next))
    },
    [onChange, readOnly],
  )

  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap'}}>
      <div
        role="radiogroup"
        aria-label="Rating"
        onMouseLeave={() => setHover(null)}
        style={{display: 'flex', cursor: readOnly ? 'default' : 'pointer'}}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = shown >= star ? 1 : shown >= star - 0.5 ? 0.5 : 0
          return (
            <span key={star} style={{position: 'relative', display: 'inline-flex'}}>
              <Star fill={fill} />
              {[star - 0.5, star].map((v, i) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={value === v}
                  aria-label={`${v} ${v === 1 ? 'star' : 'stars'}`}
                  title={`${v} ${v === 1 ? 'star' : 'stars'}`}
                  disabled={readOnly}
                  onMouseEnter={() => setHover(v)}
                  onFocus={() => setHover(v)}
                  onBlur={() => setHover(null)}
                  onClick={() => pick(v)}
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: i === 0 ? 0 : '50%',
                    width: '50%',
                    padding: 0,
                    border: 0,
                    background: 'transparent',
                    cursor: 'inherit',
                  }}
                />
              ))}
            </span>
          )
        })}
      </div>
      <span style={{fontSize: 13, opacity: 0.7}}>
        {shown ? `${shown} out of 5` : 'No rating yet'}
      </span>
      {value !== undefined && !readOnly && (
        <button
          type="button"
          onClick={() => onChange(unset())}
          style={{
            fontSize: 13,
            padding: '4px 8px',
            border: 0,
            borderRadius: 4,
            background: 'transparent',
            color: 'inherit',
            cursor: 'pointer',
            textDecoration: 'underline',
          }}
        >
          Clear
        </button>
      )}
    </div>
  )
}
