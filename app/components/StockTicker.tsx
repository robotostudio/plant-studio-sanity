'use client'

import {useEffect, useState} from 'react'

import type {NvdaQuote as Quote} from '@/app/components/nvdaQuote'

/** The holding the ticker reports on. */
const SHARES = 100
const COST_PER_SHARE = 195

const usd = (n: number) =>
  n.toLocaleString('en-US', {style: 'currency', currency: 'USD', minimumFractionDigits: 2})

/**
 * A stock-ticker strip pinned to the bottom of every page, showing Nvidia's
 * price and how far the holding above is up or down. Refreshes every 15 seconds.
 */
export default function StockTicker({initialQuote = null}: {initialQuote?: Quote | null}) {
  const [quote, setQuote] = useState<Quote | null>(initialQuote)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const res = await fetch('/api/nvda', {cache: 'no-store'})
        if (!res.ok) throw new Error()
        const data = (await res.json()) as Quote
        if (active) {
          setQuote(data)
          setFailed(false)
        }
      } catch {
        if (active) setFailed(true)
      }
    }
    load()
    const timer = setInterval(load, 15_000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  const items: {text: string; tone?: 'up' | 'down'}[] = []
  if (quote) {
    const value = quote.price * SHARES
    const cost = COST_PER_SHARE * SHARES
    const total = value - cost
    const totalPct = (total / cost) * 100
    const dayMove = quote.previousClose != null ? quote.price - quote.previousClose : null
    const dayPct = dayMove != null && quote.previousClose ? (dayMove / quote.previousClose) * 100 : null

    items.push({
      text: `NVDA ${usd(quote.price)}${dayPct != null ? ` ${dayPct < 0 ? '▼' : '▲'} ${Math.abs(dayPct).toFixed(2)}% today` : ''}`,
      tone: dayPct != null ? (dayPct < 0 ? 'down' : 'up') : undefined,
    })
    items.push({
      text:
        total < 0
          ? `You are losing ${usd(-total)} on Nvidia right now (${totalPct.toFixed(1)}%)`
          : `You are up ${usd(total)} on Nvidia right now (+${totalPct.toFixed(1)}%)`,
      tone: total < 0 ? 'down' : 'up',
    })
    if (dayMove != null) {
      items.push({
        text: `${dayMove < 0 ? 'Lost' : 'Made'} ${usd(Math.abs(dayMove * SHARES))} today alone`,
        tone: dayMove < 0 ? 'down' : 'up',
      })
    }
    items.push({text: `${SHARES} shares bought at ${usd(COST_PER_SHARE)} · now worth ${usd(value)}`})
    if (quote.marketTime) {
      items.push({
        text: `Last trade ${new Date(quote.marketTime).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit', second: '2-digit'})}`,
      })
    }
  } else {
    items.push({text: failed ? 'NVDA price unavailable right now' : 'Loading NVDA…'})
  }

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((item, i) => (
        <li
          key={i}
          className={`whitespace-nowrap ${item.tone === 'down' ? 'text-[#ff4d4d]' : item.tone === 'up' ? 'text-[#3ddc84]' : 'text-white/80'}`}
        >
          <span aria-hidden="true" className="mr-10 text-white/30">
            ◆
          </span>
          {item.text}
        </li>
      ))}
    </ul>
  )

  return (
    <div
      role="status"
      aria-label="Nvidia stock ticker"
      className="group fixed inset-x-0 bottom-0 z-40 flex h-9 items-center overflow-hidden border-t border-white/10 bg-black font-mono text-xs sm:text-sm"
    >
      <span className="relative z-10 flex h-full shrink-0 items-center gap-2 bg-[#ff4d4d] px-3 font-bold text-black">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-black motion-safe:animate-pulse" />
        LIVE
      </span>
      <div className="flex w-max ticker-scroll group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
