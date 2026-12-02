import 'server-only'

export type StockQuote = {
  symbol: string
  price: number
  previousClose: number | null
  marketTime: number | null
}

/** Ticker symbols the price feed accepts, such as NVDA or BRK.B. */
export const SYMBOL_PATTERN = /^[A-Z][A-Z0-9.-]{0,9}$/

/**
 * A stock's latest share price from Yahoo Finance's free public chart feed
 * (no key needed). Shared across visitors for `revalidate` seconds.
 */
export async function getStockQuote(symbol: string, revalidate: number): Promise<StockQuote | null> {
  if (!SYMBOL_PATTERN.test(symbol)) return null
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1m&range=1d`,
      {
        headers: {'User-Agent': 'Mozilla/5.0 (compatible; site-ticker)'},
        next: {revalidate},
      },
    )
    if (!res.ok) return null
    const json = await res.json()
    const meta = json?.chart?.result?.[0]?.meta
    const price = Number(meta?.regularMarketPrice)
    const previousClose = Number(meta?.chartPreviousClose ?? meta?.previousClose)
    if (!Number.isFinite(price)) return null
    return {
      symbol,
      price,
      previousClose: Number.isFinite(previousClose) ? previousClose : null,
      marketTime: typeof meta?.regularMarketTime === 'number' ? meta.regularMarketTime * 1000 : null,
    }
  } catch {
    return null
  }
}

/** Latest prices for several symbols at once, keyed by symbol. */
export async function getStockQuotes(
  symbols: string[],
  revalidate: number,
): Promise<Record<string, StockQuote>> {
  const unique = [...new Set(symbols)].filter((s) => SYMBOL_PATTERN.test(s)).slice(0, 10)
  const quotes = await Promise.all(unique.map((s) => getStockQuote(s, revalidate)))
  return Object.fromEntries(quotes.filter((q): q is StockQuote => q !== null).map((q) => [q.symbol, q]))
}
