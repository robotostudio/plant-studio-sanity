import StockTicker from '@/app/components/StockTicker'
import {getStockQuotes} from '@/app/components/stockQuote'
import {sanityFetch} from '@/sanity/lib/live'
import {stockTickerQuery} from '@/sanity/lib/queries'

/**
 * Reads the holdings from the Stock Ticker singleton in the Studio and gives
 * the ticker a first price for each, so it shows numbers before its own refresh runs.
 */
export default async function StockTickerServer() {
  const {data} = await sanityFetch({query: stockTickerQuery, stega: false})
  const holdings = (data?.holdings ?? []).flatMap((h) =>
    h.symbol && h.shares && h.costPerShare
      ? [{key: h._key, symbol: h.symbol.trim().toUpperCase(), shares: h.shares, costPerShare: h.costPerShare}]
      : [],
  )
  if (!data || data.enabled === false || holdings.length === 0) {
    return null
  }

  const quotes = await getStockQuotes(
    holdings.map((h) => h.symbol),
    60,
  )
  return <StockTicker holdings={holdings} initialQuotes={quotes} />
}
