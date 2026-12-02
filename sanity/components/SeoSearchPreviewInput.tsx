'use client'

import {useEffect, useMemo, useRef, useState, type CSSProperties} from 'react'
import {set, setIfMissing, unset, useClient, useFormValue, type ObjectInputProps} from 'sanity'

import {title as demoTitle} from '../lib/demo'

/**
 * A custom input for a post's SEO fields that looks like a search engine result.
 * Click the title or description to edit it in place. While editing, the words a
 * search engine would cut off are greyed out; otherwise the result is shown cut
 * off with an ellipsis, the way it appears on a results page.
 */

type SeoValue = {seoTitle?: string; seoDescription?: string}

// Desktop search results are about 600px wide. Titles are one line of 20px Arial,
// descriptions at most two lines of 14px Arial.
const RESULT_WIDTH = 600
const TITLE_FONT = '20px Arial, sans-serif'
const DESCRIPTION_FONT = '14px Arial, sans-serif'
const ELLIPSIS = ' ...'

type Cut = {cutAt: number | null; shown: string}

let canvas: HTMLCanvasElement | null = null
function measure(text: string, font: string): number {
  if (typeof document === 'undefined') return text.length * 8
  canvas ??= document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return text.length * 8
  ctx.font = font
  return ctx.measureText(text).width
}

/** Cut one line of text so it, plus an ellipsis, fits the width. Prefers a word break. */
function cutLine(text: string, font: string, maxWidth: number): Cut {
  if (measure(text, font) <= maxWidth) return {cutAt: null, shown: text}
  let lo = 0
  let hi = text.length
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2)
    if (measure(text.slice(0, mid).trimEnd() + ELLIPSIS, font) <= maxWidth) lo = mid
    else hi = mid - 1
  }
  const space = text.lastIndexOf(' ', lo)
  const cutAt = space > 0 ? space : lo
  return {cutAt, shown: text.slice(0, cutAt).trimEnd() + ELLIPSIS}
}

/** Wrap text into lines of the given width and cut it after `maxLines` lines. */
function cutLines(text: string, font: string, maxWidth: number, maxLines: number): Cut {
  let lineStart = 0
  for (let line = 1; line < maxLines; line++) {
    // Find where this line breaks: the last word that still fits.
    let end = lineStart
    let i = lineStart
    while (i <= text.length) {
      const next = text.indexOf(' ', i)
      const wordEnd = next === -1 ? text.length : next
      if (measure(text.slice(lineStart, wordEnd), font) > maxWidth) break
      end = wordEnd
      if (next === -1) return {cutAt: null, shown: text}
      i = next + 1
    }
    if (end === lineStart) break // one very long word: let the last line cut it
    lineStart = end + 1
  }
  const rest = cutLine(text.slice(lineStart), font, maxWidth)
  if (rest.cutAt === null) return {cutAt: null, shown: text}
  return {cutAt: lineStart + rest.cutAt, shown: text.slice(0, lineStart) + rest.shown}
}

const styles = {
  wrapper: {overflowX: 'auto'},
  card: {
    width: RESULT_WIDTH + 32,
    boxSizing: 'border-box',
    padding: 16,
    background: '#fff',
    color: '#202124',
    border: '1px solid #dadce0',
    borderRadius: 8,
    fontFamily: 'Arial, sans-serif',
  },
  site: {display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6},
  favicon: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: '#f1f3f4',
    border: '1px solid #dadce0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    color: '#5f6368',
    flexShrink: 0,
  },
  siteName: {fontSize: 14, lineHeight: '20px', color: '#202124'},
  url: {fontSize: 12, lineHeight: '18px', color: '#4d5156'},
  title: {font: TITLE_FONT, lineHeight: '26px', color: '#1a0dab'},
  description: {font: DESCRIPTION_FONT, lineHeight: '22px', color: '#4d5156'},
  status: {fontSize: 12, lineHeight: '18px', marginTop: 4, fontFamily: 'Arial, sans-serif'},
} satisfies Record<string, CSSProperties>

type EditableProps = {
  label: string
  value: string
  fallback: string
  fallbackNote: string
  textStyle: CSSProperties
  cut: Cut
  singleLine?: boolean
  readOnly?: boolean
  onChange: (next: string) => void
}

function EditableText({
  label,
  value,
  fallback,
  fallbackNote,
  textStyle,
  cut,
  singleLine,
  readOnly,
  onChange,
}: EditableProps) {
  const [editing, setEditing] = useState(false)
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const shownText = value || fallback

  useEffect(() => {
    if (editing) areaRef.current?.focus()
  }, [editing])

  // Grow the textarea to fit its text.
  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [editing, value])

  const box: CSSProperties = {
    ...textStyle,
    display: 'block',
    width: '100%',
    margin: 0,
    padding: '2px 4px',
    border: 0,
    boxSizing: 'border-box',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'break-word',
    letterSpacing: 'normal',
  }

  if (!editing) {
    return (
      <div>
        <div
          role="button"
          tabIndex={readOnly ? -1 : 0}
          aria-label={`Edit ${label}`}
          title={readOnly ? undefined : `Click to edit the ${label}`}
          onClick={() => !readOnly && setEditing(true)}
          onKeyDown={(e) => {
            if (!readOnly && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              setEditing(true)
            }
          }}
          style={{
            ...box,
            cursor: readOnly ? 'default' : 'text',
            borderRadius: 4,
            outline: '1px dashed transparent',
            opacity: value ? 1 : 0.6,
          }}
          onMouseEnter={(e) => !readOnly && (e.currentTarget.style.outlineColor = '#9aa0a6')}
          onMouseLeave={(e) => (e.currentTarget.style.outlineColor = 'transparent')}
        >
          {shownText ? cut.shown : `Add an ${label}`}
        </div>
        <Status label={label} value={value} cut={cut} fallbackNote={fallbackNote} />
      </div>
    )
  }

  const cutAt = value ? cut.cutAt : null
  return (
    <div>
      <div style={{position: 'relative'}}>
        {/* Backdrop: same text, with the cut-off part greyed out and struck through. */}
        <div aria-hidden style={{...box, position: 'absolute', inset: 0, pointerEvents: 'none'}}>
          {cutAt === null ? (
            value
          ) : (
            <>
              {value.slice(0, cutAt)}
              <span style={{color: '#b0b4b8', textDecoration: 'line-through', textDecorationColor: '#d93025'}}>
                {value.slice(cutAt)}
              </span>
            </>
          )}
        </div>
        <textarea
          ref={areaRef}
          aria-label={label}
          value={value}
          placeholder={fallback}
          rows={1}
          onChange={(e) => onChange(singleLine ? e.target.value.replace(/\n/g, ' ') : e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' || (singleLine && e.key === 'Enter')) {
              e.preventDefault()
              setEditing(false)
            }
          }}
          onBlur={() => setEditing(false)}
          style={{
            ...box,
            position: 'relative',
            resize: 'none',
            overflow: 'hidden',
            background: 'rgba(26, 115, 232, 0.06)',
            color: 'transparent',
            caretColor: '#202124',
            borderRadius: 4,
            outline: '2px solid #1a73e8',
          }}
        />
      </div>
      <Status label={label} value={value} cut={cut} fallbackNote={fallbackNote} />
    </div>
  )
}

function Status({label, value, cut, fallbackNote}: {label: string; value: string; cut: Cut; fallbackNote: string}) {
  if (!value) return <div style={{...styles.status, color: '#5f6368'}}>{fallbackNote}</div>
  const count = `${value.length} characters`
  if (cut.cutAt === null) {
    return <div style={{...styles.status, color: '#188038'}}>{count} · fits in full</div>
  }
  return (
    <div style={{...styles.status, color: '#d93025'}}>
      {count} · search engines cut the {label} off after about {cut.cutAt} characters
    </div>
  )
}

export function SeoSearchPreviewInput(props: ObjectInputProps) {
  const {onChange, readOnly} = props
  const value = (props.value ?? {}) as SeoValue
  const client = useClient({apiVersion: '2025-09-25'})

  const postTitle = (useFormValue(['title']) as string | undefined) ?? ''
  const excerpt = (useFormValue(['excerpt']) as string | undefined) ?? ''
  const slug = (useFormValue(['slug', 'current']) as string | undefined) ?? ''

  const [siteTitle, setSiteTitle] = useState(demoTitle)
  const [host, setHost] = useState(() => (typeof window === 'undefined' ? '' : window.location.host))

  useEffect(() => {
    let cancelled = false
    client
      .fetch<{title?: string; metadataBase?: string} | null>(
        `*[_type == "settings"][0]{title, "metadataBase": ogImage.metadataBase}`,
      )
      .then((settings) => {
        if (cancelled || !settings) return
        if (settings.title) setSiteTitle(settings.title)
        if (settings.metadataBase) {
          try {
            setHost(new URL(settings.metadataBase).host)
          } catch {
            // keep the current host
          }
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [client])

  const seoTitle = value.seoTitle ?? ''
  const seoDescription = value.seoDescription ?? ''
  // Without an SEO title, the site shows "Post title | Site title".
  const fallbackTitle = postTitle ? `${postTitle} | ${siteTitle}` : ''
  const fallbackDescription = excerpt.replace(/\s+/g, ' ').trim()

  const titleCut = useMemo(
    () => cutLine(seoTitle || fallbackTitle, TITLE_FONT, RESULT_WIDTH - 8),
    [seoTitle, fallbackTitle],
  )
  const descriptionCut = useMemo(
    () => cutLines((seoDescription || fallbackDescription).replace(/\n/g, ' '), DESCRIPTION_FONT, RESULT_WIDTH - 8, 2),
    [seoDescription, fallbackDescription],
  )

  const update = (field: keyof SeoValue, next: string) =>
    onChange(next ? [setIfMissing({}), set(next, [field])] : unset([field]))

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <div style={styles.site}>
          <div style={styles.favicon} aria-hidden>
            {siteTitle.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={styles.siteName}>{siteTitle}</div>
            <div style={styles.url}>
              {['https://' + (host || 'your-site.com'), 'posts', slug || 'post-slug'].join(' › ')}
            </div>
          </div>
        </div>
        <EditableText
          label="SEO title"
          value={seoTitle}
          fallback={fallbackTitle}
          fallbackNote="Using the post title until you write an SEO title. Click the title to write one."
          textStyle={styles.title}
          cut={titleCut}
          singleLine
          readOnly={readOnly}
          onChange={(next) => update('seoTitle', next)}
        />
        <div style={{height: 6}} />
        <EditableText
          label="SEO description"
          value={seoDescription}
          fallback={fallbackDescription}
          fallbackNote="Using the excerpt until you write an SEO description. Click the description to write one."
          textStyle={styles.description}
          cut={descriptionCut}
          readOnly={readOnly}
          onChange={(next) => update('seoDescription', next)}
        />
      </div>
    </div>
  )
}
