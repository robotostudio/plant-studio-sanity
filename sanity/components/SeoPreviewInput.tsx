import {useEffect, useMemo, useRef, useState} from 'react'
import {set, setIfMissing, unset, useClient, useFormValue, type ObjectInputProps} from 'sanity'

import {apiVersion} from '../lib/api'
import * as demo from '../lib/initialValues'

/**
 * Edits a post's SEO title and description inside a mock search result,
 * so editors see where a search engine cuts each one off with an ellipsis.
 * Widths follow a desktop results page: a title fits one line, a description two.
 */

const TITLE_FONT = '20px Arial, sans-serif'
const DESCRIPTION_FONT = '14px Arial, sans-serif'
const TITLE_MAX_WIDTH = 580
const DESCRIPTION_LINE_WIDTH = 600
const DESCRIPTION_MAX_LINES = 2
const ELLIPSIS = '…'

type SeoValue = {seoTitle?: string; seoDescription?: string}

let canvas: HTMLCanvasElement | null = null
function measure(text: string, font: string): number {
  if (typeof document === 'undefined') return text.length * 8
  canvas ??= document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return text.length * 8
  context.font = font
  return context.measureText(text).width
}

/** Longest start of `text` that fits `maxWidth` with an ellipsis after it, cut at a word if possible. */
function cutToWidth(text: string, font: string, maxWidth: number): string {
  let low = 0
  let high = text.length
  while (low < high) {
    const mid = Math.ceil((low + high) / 2)
    if (measure(text.slice(0, mid).trimEnd() + ' ' + ELLIPSIS, font) <= maxWidth) low = mid
    else high = mid - 1
  }
  let cut = text.slice(0, low)
  const lastSpace = cut.lastIndexOf(' ')
  if (lastSpace > low * 0.6) cut = cut.slice(0, lastSpace)
  return cut.trimEnd() + ' ' + ELLIPSIS
}

function truncateTitle(text: string): {shown: string; cut: boolean} {
  if (measure(text, TITLE_FONT) <= TITLE_MAX_WIDTH) return {shown: text, cut: false}
  return {shown: cutToWidth(text, TITLE_FONT, TITLE_MAX_WIDTH), cut: true}
}

function truncateDescription(text: string): {shown: string; cut: boolean} {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  let index = 0
  for (; index < words.length; index++) {
    const next = line ? `${line} ${words[index]}` : words[index]
    if (measure(next, DESCRIPTION_FONT) <= DESCRIPTION_LINE_WIDTH) {
      line = next
      continue
    }
    if (lines.length === DESCRIPTION_MAX_LINES - 1) break
    lines.push(line)
    line = words[index]
  }
  if (index >= words.length) return {shown: text, cut: false}
  const rest = [line, ...words.slice(index)].join(' ')
  lines.push(cutToWidth(rest, DESCRIPTION_FONT, DESCRIPTION_LINE_WIDTH))
  return {shown: lines.join(' '), cut: true}
}

const styles = {
  card: {
    background: '#fff',
    color: '#202124',
    border: '1px solid #dadce0',
    borderRadius: 8,
    padding: '16px 20px',
    fontFamily: 'Arial, sans-serif',
    maxWidth: 652,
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
    overflow: 'hidden',
  },
  siteName: {fontSize: 14, lineHeight: '20px', color: '#202124'},
  url: {fontSize: 12, lineHeight: '18px', color: '#4d5156'},
  editable: {
    display: 'block',
    width: '100%',
    boxSizing: 'border-box' as const,
    border: '1px dashed transparent',
    borderRadius: 4,
    background: 'transparent',
    padding: '2px 4px',
    margin: '0 -5px',
    textAlign: 'left' as const,
    cursor: 'text',
    fontFamily: 'Arial, sans-serif',
  },
  title: {fontSize: 20, lineHeight: '26px', color: '#1a0dab', maxWidth: TITLE_MAX_WIDTH + 10},
  description: {
    fontSize: 14,
    lineHeight: '22px',
    color: '#4d5156',
    maxWidth: DESCRIPTION_LINE_WIDTH + 10,
  },
  placeholder: {color: '#9aa0a6'},
  note: {fontSize: 12, lineHeight: '18px', color: '#5f6368', margin: '4px 0 10px'},
  warn: {color: '#b06000'},
}

export function SeoPreviewInput(props: ObjectInputProps) {
  const {onChange, readOnly, elementProps} = props
  const value = (props.value ?? {}) as SeoValue

  const postTitle = useFormValue(['title']) as string | undefined
  const excerpt = useFormValue(['excerpt']) as string | undefined
  const slug = useFormValue(['slug', 'current']) as string | undefined

  const client = useClient({apiVersion})
  const [siteTitle, setSiteTitle] = useState<string>(demo.title)
  useEffect(() => {
    const subscription = client.observable
      .fetch<string | null>(`*[_id == "siteSettings"][0].title`)
      .subscribe({next: (title) => title && setSiteTitle(title), error: () => {}})
    return () => subscription.unsubscribe()
  }, [client])

  const origin = typeof window === 'undefined' ? '' : window.location.origin
  const host = origin.replace(/^https?:\/\//, '')

  const [editing, setEditing] = useState<'title' | 'description' | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (editing === 'title') titleRef.current?.focus()
    if (editing === 'description') descriptionRef.current?.focus()
  }, [editing])

  // With no SEO title the site uses "Post title | Site title"; with no SEO description, the excerpt.
  const fallbackTitle = postTitle ? `${postTitle} | ${siteTitle}` : ''
  const shownTitle = value.seoTitle || fallbackTitle
  const shownDescription = value.seoDescription || excerpt || ''

  const title = useMemo(() => truncateTitle(shownTitle), [shownTitle])
  const description = useMemo(() => truncateDescription(shownDescription), [shownDescription])

  const update = (field: keyof SeoValue, next: string) => {
    onChange(next ? [setIfMissing({}), set(next, [field])] : unset([field]))
  }

  const cutNote = (truncated: {shown: string; cut: boolean}, full: string) => {
    if (!full) return null
    if (!truncated.cut) return <div style={styles.note}>Fits — shown in full ({full.length} characters).</div>
    const keptChars = truncated.shown.length - 2
    return (
      <div style={{...styles.note, ...styles.warn}}>
        Cut off after about {keptChars} of {full.length} characters. Everything from “
        {full.slice(keptChars, keptChars + 24).trim()}
        {full.length > keptChars + 24 ? '…' : ''}” on is hidden.
      </div>
    )
  }

  return (
    <div {...elementProps} style={{display: 'grid', gap: 8}}>
      <div style={styles.card}>
        <div style={styles.site}>
          <div style={styles.favicon}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/favicon.ico" alt="" width={18} height={18} />
          </div>
          <div>
            <div style={styles.siteName}>{siteTitle}</div>
            <div style={styles.url}>
              {host}
              {' › posts › '}
              {slug || 'your-post-slug'}
            </div>
          </div>
        </div>

        {editing === 'title' ? (
          <>
            <input
              ref={titleRef}
              type="text"
              value={value.seoTitle ?? ''}
              placeholder={fallbackTitle || 'SEO title'}
              onChange={(event) => update('seoTitle', event.currentTarget.value)}
              onBlur={() => setEditing(null)}
              onKeyDown={(event) => event.key === 'Enter' && setEditing(null)}
              style={{...styles.editable, ...styles.title, border: '1px dashed #1a0dab'}}
            />
            {cutNote(title, shownTitle)}
          </>
        ) : (
          <button
            type="button"
            disabled={readOnly}
            onClick={() => setEditing('title')}
            title="Click to edit the SEO title"
            style={{...styles.editable, ...styles.title, whiteSpace: 'nowrap', overflow: 'hidden'}}
          >
            {title.shown ? (
              <span style={value.seoTitle ? undefined : styles.placeholder}>{title.shown}</span>
            ) : (
              <span style={styles.placeholder}>Add an SEO title</span>
            )}
          </button>
        )}

        {editing === 'description' ? (
          <>
            <textarea
              ref={descriptionRef}
              rows={3}
              value={value.seoDescription ?? ''}
              placeholder={excerpt || 'SEO description'}
              onChange={(event) => update('seoDescription', event.currentTarget.value)}
              onBlur={() => setEditing(null)}
              style={{
                ...styles.editable,
                ...styles.description,
                resize: 'vertical',
                border: '1px dashed #4d5156',
              }}
            />
            {cutNote(description, shownDescription)}
          </>
        ) : (
          <button
            type="button"
            disabled={readOnly}
            onClick={() => setEditing('description')}
            title="Click to edit the SEO description"
            style={{...styles.editable, ...styles.description}}
          >
            {description.shown ? (
              <span style={value.seoDescription ? undefined : styles.placeholder}>
                {description.shown}
              </span>
            ) : (
              <span style={styles.placeholder}>Add an SEO description</span>
            )}
          </button>
        )}
      </div>
      <div style={styles.note}>
        Click the title or description to edit it. Grey text is what search engines see when the
        field is empty: the post title and the excerpt.
      </div>
    </div>
  )
}
