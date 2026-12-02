import 'server-only'

export type NvdaQuote = {price: number; previousClose: number | null; marketTime: number | null}

/**
 * Nvidia's latest share price from Yahoo Finance's free public chart feed
 * (no key needed). Shared across visitors for `revalidate` seconds.
 */
export async function getNvdaQuote(revalidate: number): Promise<NvdaQuote | null> {
  try {
    const res = await fetch(
      'https://query1.finance.yahoo.com/v8/finance/chart/NVDA?interval=1m&range=1d',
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
      price,
      previousClose: Number.isFinite(previousClose) ? previousClose : null,
      marketTime: typeof meta?.regularMarketTime === 'number' ? meta.regularMarketTime * 1000 : null,
    }
  } catch {
    return null
  }
}
