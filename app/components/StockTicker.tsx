'use client'

import {useEffect, useState} from 'react'

import type {StockQuote} from '@/app/components/stockQuote'

export type TickerHolding = {key: string; symbol: string; shares: number; costPerShare: number}

const usd = (n: number) =>
  n.toLocaleString('en-US', {style: 'currency', currency: 'USD', minimumFractionDigits: 2})

const pct = (n: number) => `${n > 0 ? '+' : ''}${n.toFixed(1)}%`

/**
 * A stock-ticker strip pinned to the bottom of every page, showing each
 * holding's price and how far it is up or down. Refreshes every 15 seconds.
 * The holdings come from the Stock Ticker singleton in the Studio.
 */
export default function StockTicker({
  holdings,
  initialQuotes,
}: {
  holdings: TickerHolding[]
  initialQuotes: Record<string, StockQuote>
}) {
  // Prices fetched since the page loaded, laid over the ones the page arrived with
  const [fresh, setFresh] = useState<Record<string, StockQuote>>({})
  const quotes = {...initialQuotes, ...fresh}
  const symbols = [...new Set(holdings.map((h) => h.symbol))].join(',')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const res = await fetch(`/api/quotes?symbols=${encodeURIComponent(symbols)}`, {
          cache: 'no-store',
        })
        if (!res.ok) return
        const data = (await res.json()) as Record<string, StockQuote>
        if (active) setFresh((current) => ({...current, ...data}))
      } catch {
        // Keep showing the last prices we had
      }
    }
    const timer = setInterval(load, 15_000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [symbols])

  const items: {text: string; tone?: 'up' | 'down'}[] = []
  let totalValue = 0
  let totalCost = 0
  let priced = 0

  for (const holding of holdings) {
    const quote = quotes[holding.symbol]
    if (!quote) {
      items.push({text: `${holding.symbol} price unavailable right now`})
      continue
    }
    const value = quote.price * holding.shares
    const cost = holding.costPerShare * holding.shares
    const gain = value - cost
    const dayMove = quote.previousClose != null ? quote.price - quote.previousClose : null
    const dayPct = dayMove != null && quote.previousClose ? (dayMove / quote.previousClose) * 100 : null
    totalValue += value
    totalCost += cost
    priced += 1

    items.push({
      text: `${holding.symbol} ${usd(quote.price)}${dayPct != null ? ` ${dayPct < 0 ? '▼' : '▲'} ${Math.abs(dayPct).toFixed(2)}% today` : ''}`,
      tone: dayPct != null ? (dayPct < 0 ? 'down' : 'up') : undefined,
    })
    items.push({
      text:
        gain < 0
          ? `You are losing ${usd(-gain)} on ${holding.symbol} right now (${pct((gain / cost) * 100)})`
          : `You are up ${usd(gain)} on ${holding.symbol} right now (${pct((gain / cost) * 100)})`,
      tone: gain < 0 ? 'down' : 'up',
    })
    if (dayMove != null) {
      items.push({
        text: `${dayMove < 0 ? 'Lost' : 'Made'} ${usd(Math.abs(dayMove * holding.shares))} on ${holding.symbol} today alone`,
        tone: dayMove < 0 ? 'down' : 'up',
      })
    }
    items.push({
      text: `${holding.shares} ${holding.symbol} shares bought at ${usd(holding.costPerShare)} · now worth ${usd(value)}`,
    })
  }

  if (priced > 1) {
    const total = totalValue - totalCost
    items.push({
      text: `All holdings: ${total < 0 ? 'down' : 'up'} ${usd(Math.abs(total))} (${pct((total / totalCost) * 100)})`,
      tone: total < 0 ? 'down' : 'up',
    })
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
      aria-label="Stock ticker"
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
